import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getStoreSettings } from "@/lib/data";
import { sendCustomerOrderPlacedEmail, sendNewOrderAlert } from "@/lib/email";
import { calculatePromoDiscount, normalizePromoCode } from "@/lib/promo";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  cleanMultilineText,
  cleanText,
  generateTrackingCode,
  normalizePhone,
  sanitizeEmail,
} from "@/lib/sanitize";
import { MenuItem, PromoCodeRecord } from "@/lib/seed-data";

const CreateOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(10).max(30),
  customerEmail: z.string().max(254).optional().or(z.literal("")),
  fulfillmentType: z.enum(["pickup", "delivery", "in_shop"]),
  deliveryAddress: z.string().max(400).optional().or(z.literal("")),
  deliveryNote: z.string().max(300).optional().or(z.literal("")),
  kitchenNote: z.string().max(300).optional().or(z.literal("")),
  promoCode: z.string().max(40).optional().or(z.literal("")),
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

  const settings = await getStoreSettings();
  if (settings.accepting_orders !== 1) {
    return NextResponse.json(
      { error: settings.closed_message || "Orders are currently paused." },
      { status: 403 }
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

  let appliedPromoCode: string | null = null;
  let appliedPromoId: number | null = null;
  let discountNgn = 0;

  const rawPromo = normalizePromoCode(data.promoCode ?? "");
  if (rawPromo.length > 0) {
    const promoRow = await db
      .prepare("SELECT * FROM promo_codes WHERE upper(code) = ?")
      .bind(rawPromo)
      .first<PromoCodeRecord>();
    if (!promoRow) {
      return NextResponse.json({ error: "Promo code not found." }, { status: 400 });
    }
    const calc = calculatePromoDiscount(promoRow, subtotalNgn);
    if (!calc.ok) {
      return NextResponse.json({ error: calc.error }, { status: 400 });
    }
    const claimRes = await db
      .prepare(
        "UPDATE promo_codes SET used_count = used_count + 1 WHERE id = ? AND is_active = 1 AND (max_uses IS NULL OR used_count < max_uses)"
      )
      .bind(promoRow.id)
      .run();
    if ((claimRes.meta?.changes ?? 0) !== 1) {
      return NextResponse.json(
        { error: "This promo code is no longer available." },
        { status: 400 }
      );
    }
    appliedPromoCode = promoRow.code;
    appliedPromoId = promoRow.id;
    discountNgn = calc.discountNgn;
  }

  const deliveryFeeNgn = data.fulfillmentType === "delivery" ? settings.delivery_fee_ngn : 0;
  const totalNgn = Math.max(0, subtotalNgn - discountNgn + deliveryFeeNgn);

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
            subtotal_ngn, discount_ngn, promo_code, delivery_fee_ngn, total_ngn,
            status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?, ?)`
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
          discountNgn,
          appliedPromoCode,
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
    if (appliedPromoId !== null) {
      await db
        .prepare("UPDATE promo_codes SET used_count = MAX(0, used_count - 1) WHERE id = ?")
        .bind(appliedPromoId)
        .run();
    }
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

  const emailTasks: Promise<void>[] = [
    sendNewOrderAlert({
      trackingCode,
      customerName,
      customerPhone,
      fulfillmentType: data.fulfillmentType,
      deliveryAddress,
      kitchenNote,
      items: resolvedLines,
      subtotalNgn,
      discountNgn,
      promoCode: appliedPromoCode,
      deliveryFeeNgn,
      totalNgn,
      fallbackAlertEmail: settings.business_email,
    }),
  ];

  if (customerEmail) {
    emailTasks.push(
      sendCustomerOrderPlacedEmail({
        to: customerEmail,
        trackingCode,
        customerName,
        fulfillmentType: data.fulfillmentType,
        deliveryAddress,
        items: resolvedLines,
        subtotalNgn,
        discountNgn,
        promoCode: appliedPromoCode,
        deliveryFeeNgn,
        totalNgn,
        bankName: settings.bank_name,
        bankAccountNumber: settings.bank_account_number,
        bankAccountName: settings.bank_account_name,
        pickupAddress: settings.pickup_address,
        mapsUrl: settings.maps_url,
        replyTo: settings.business_email,
      })
    );
  }

  await Promise.all(emailTasks);

  return NextResponse.json(
    {
      trackingCode,
      status: "pending_payment",
      fulfillmentType: data.fulfillmentType,
      subtotalNgn,
      discountNgn,
      promoCode: appliedPromoCode,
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
