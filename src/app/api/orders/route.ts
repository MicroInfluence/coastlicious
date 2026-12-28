import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getStoreSettings } from "@/lib/data";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  cleanMultilineText,
  cleanText,
  generateTrackingCode,
  normalizePhone,
  sanitizeEmail,
} from "@/lib/sanitize";
import { MenuItem } from "@/lib/seed-data";

const CreateOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(10).max(30),
  customerEmail: z.string().max(254).optional().or(z.literal("")),
  fulfillmentType: z.enum(["pickup", "delivery", "in_shop"]),
  deliveryAddress: z.string().max(400).optional().or(z.literal("")),
  deliveryNote: z.string().max(300).optional().or(z.literal("")),
  kitchenNote: z.string().max(300).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`orders:create:${ip}`, 6, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many orders placed recently. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your order details and try again." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const customerName = cleanText(data.customerName, 120);
  if (customerName.length < 2) {
    return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  }

  const customerPhone = normalizePhone(data.customerPhone);
  if (!customerPhone) {
    return NextResponse.json(
      { error: "Please enter a valid phone or WhatsApp number." },
      { status: 400 }
    );
  }

  let customerEmail: string | null = null;
  if (data.customerEmail && data.customerEmail.trim().length > 0) {
    customerEmail = sanitizeEmail(data.customerEmail);
    if (!customerEmail) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
  }

  const deliveryAddress =
    data.fulfillmentType === "delivery" ? cleanMultilineText(data.deliveryAddress ?? "", 400) : null;
  if (data.fulfillmentType === "delivery" && (!deliveryAddress || deliveryAddress.length < 6)) {
    return NextResponse.json(
      { error: "Please enter a complete delivery address." },
      { status: 400 }
    );
  }

  const deliveryNote = cleanMultilineText(data.deliveryNote ?? "", 300) || null;
  const kitchenNote = cleanMultilineText(data.kitchenNote ?? "", 300) || null;

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json(
      { error: "Order database is temporarily unavailable." },
      { status: 503 }
    );
  }

  // Merge duplicate menuItemId lines safely
  const qtyByItemId = new Map<number, number>();
  for (const line of data.items) {
    const nextQty = (qtyByItemId.get(line.menuItemId) ?? 0) + line.quantity;
    if (nextQty > 25) {
      return NextResponse.json(
        { error: "Maximum quantity per item is 25." },
        { status: 400 }
      );
    }
    qtyByItemId.set(line.menuItemId, nextQty);
  }

  const itemIds = Array.from(qtyByItemId.keys());
  const placeholders = itemIds.map(() => "?").join(", ");
  const menuRes = await db
    .prepare(`SELECT * FROM menu_items WHERE id IN (${placeholders})`)
    .bind(...itemIds)
    .all<MenuItem>();

  const menuById = new Map<number, MenuItem>();
  for (const row of menuRes.results ?? []) {
    menuById.set(row.id, row);
  }

  const resolvedLines: Array<{
    menuItemId: number;
    itemName: string;
    unitPriceNgn: number;
    quantity: number;
    lineTotalNgn: number;
  }> = [];

  let subtotalNgn = 0;
  for (const [menuItemId, quantity] of qtyByItemId.entries()) {
    const item = menuById.get(menuItemId);
    if (!item) {
      return NextResponse.json(
        { error: "One or more selected menu items could not be found." },
        { status: 400 }
      );
    }
    if (item.is_available !== 1) {
      return NextResponse.json(
        { error: `${item.name} is currently sold out.` },
        { status: 400 }
      );
    }
    const lineTotalNgn = item.price_ngn * quantity;
    subtotalNgn += lineTotalNgn;
    resolvedLines.push({
      menuItemId: item.id,
      itemName: item.name,
      unitPriceNgn: item.price_ngn,
      quantity,
      lineTotalNgn,
    });
  }

  const settings = await getStoreSettings();
  const deliveryFeeNgn = data.fulfillmentType === "delivery" ? settings.delivery_fee_ngn : 0;
  const totalNgn = subtotalNgn + deliveryFeeNgn;

  let trackingCode = "";
  let orderId = 0;
  const now = new Date().toISOString();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateTrackingCode();
    try {
      const insertRes = await db
        .prepare(
          `INSERT INTO orders (
            tracking_code, customer_name, customer_phone, customer_email,
            fulfillment_type, delivery_address, delivery_note, kitchen_note,
            subtotal_ngn, delivery_fee_ngn, total_ngn, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?, ?)`
        )
        .bind(
          candidate,
          customerName,
          customerPhone,
          customerEmail,
          data.fulfillmentType,
          deliveryAddress,
          deliveryNote,
          kitchenNote,
          subtotalNgn,
          deliveryFeeNgn,
          totalNgn,
          now,
          now
        )
        .run();

      trackingCode = candidate;
      orderId = Number(insertRes.meta.last_row_id);
      break;
    } catch {
      // Retry on rare tracking code collision
    }
  }

  if (!trackingCode || !orderId) {
    return NextResponse.json(
      { error: "Unable to create order right now. Please try again." },
      { status: 500 }
    );
  }

  for (const line of resolvedLines) {
    await db
      .prepare(
        `INSERT INTO order_items (
          order_id, menu_item_id, item_name, unit_price_ngn, quantity, line_total_ngn
        ) VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(
        orderId,
        line.menuItemId,
        line.itemName,
        line.unitPriceNgn,
        line.quantity,
        line.lineTotalNgn
      )
      .run();
  }

  return NextResponse.json(
    {
      trackingCode,
      status: "pending_payment",
      fulfillmentType: data.fulfillmentType,
      subtotalNgn,
      deliveryFeeNgn,
      totalNgn,
      items: resolvedLines,
      bank: {
        bankName: settings.bank_name,
        accountNumber: settings.bank_account_number,
        accountName: settings.bank_account_name,
      },
    },
    { status: 201 }
  );
}
