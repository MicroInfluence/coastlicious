import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { getStoreSettings } from "@/lib/data";
import { cleanMultilineText, cleanText, sanitizeEmail, sanitizeSafeUrl } from "@/lib/sanitize";

const ToggleOrdersSchema = z.object({
  acceptingOrders: z.boolean(),
  closedMessage: z.string().max(240).optional(),
});

const SettingsSchema = z.object({
  whatsappPhone: z.string().min(7).max(30),
  businessEmail: z.string().min(5).max(254),
  mapsUrl: z.string().min(8).max(500),
  instagramHandle: z.string().min(2).max(120),
  tiktokHandle: z.string().min(2).max(120),
  bankName: z.string().min(2).max(120),
  bankAccountNumber: z.string().min(6).max(30),
  bankAccountName: z.string().min(2).max(120),
  deliveryFeeNgn: z.number().int().min(0).max(100000),
  pickupAddress: z.string().min(4).max(300),
  openingHours: z.string().min(4).max(160),
  acceptingOrders: z.boolean().optional(),
  closedMessage: z.string().max(240).optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const now = new Date().toISOString();

  // Fast 1-click toggle path when only acceptingOrders is submitted
  if (body && typeof body === "object" && !("whatsappPhone" in body)) {
    const toggleParsed = ToggleOrdersSchema.safeParse(body);
    if (!toggleParsed.success) {
      return NextResponse.json({ error: "Invalid store status payload." }, { status: 400 });
    }
    const nextClosedMsg =
      toggleParsed.data.closedMessage !== undefined
        ? cleanText(toggleParsed.data.closedMessage, 240)
        : undefined;

    if (nextClosedMsg !== undefined) {
      await db
        .prepare(
          "UPDATE store_settings SET accepting_orders = ?, closed_message = ?, updated_at = ? WHERE id = 1"
        )
        .bind(toggleParsed.data.acceptingOrders ? 1 : 0, nextClosedMsg, now)
        .run();
    } else {
      await db
        .prepare("UPDATE store_settings SET accepting_orders = ?, updated_at = ? WHERE id = 1")
        .bind(toggleParsed.data.acceptingOrders ? 1 : 0, now)
        .run();
    }
    const settings = await getStoreSettings();
    return NextResponse.json({ settings });
  }

  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your store settings." }, { status: 400 });
  }

  const email = sanitizeEmail(parsed.data.businessEmail);
  const safeMapsUrl = sanitizeSafeUrl(parsed.data.mapsUrl);
  if (!email || !safeMapsUrl || !safeMapsUrl.startsWith("https://")) {
    return NextResponse.json(
      { error: "Provide a valid business email and HTTPS Google Maps link." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const current = await getStoreSettings();
  const nextAccepting =
    d.acceptingOrders !== undefined ? (d.acceptingOrders ? 1 : 0) : current.accepting_orders;
  const nextClosedMsg =
    d.closedMessage !== undefined
      ? cleanText(d.closedMessage, 240) || current.closed_message
      : current.closed_message;

  await db
    .prepare(
      `UPDATE store_settings
       SET whatsapp_phone = ?, business_email = ?, maps_url = ?,
           instagram_handle = ?, tiktok_handle = ?,
           bank_name = ?, bank_account_number = ?, bank_account_name = ?,
           delivery_fee_ngn = ?, pickup_address = ?, opening_hours = ?,
           accepting_orders = ?, closed_message = ?, updated_at = ?
       WHERE id = 1`
    )
    .bind(
      cleanText(d.whatsappPhone, 30),
      email,
      safeMapsUrl,
      cleanText(d.instagramHandle, 120),
      cleanText(d.tiktokHandle, 120),
      cleanText(d.bankName, 120),
      cleanText(d.bankAccountNumber, 30),
      cleanText(d.bankAccountName, 120),
      d.deliveryFeeNgn,
      cleanMultilineText(d.pickupAddress, 300),
      cleanText(d.openingHours, 160),
      nextAccepting,
      nextClosedMsg,
      now
    )
    .run();

  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}
