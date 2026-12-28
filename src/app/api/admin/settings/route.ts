import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getStoreSettings } from "@/lib/data";
import { cleanMultilineText, cleanText, sanitizeEmail, sanitizeSafeUrl } from "@/lib/sanitize";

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

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const d = parsed.data;
  const now = new Date().toISOString();

  await db
    .prepare(
      `UPDATE store_settings
       SET whatsapp_phone = ?, business_email = ?, maps_url = ?,
           instagram_handle = ?, tiktok_handle = ?,
           bank_name = ?, bank_account_number = ?, bank_account_name = ?,
           delivery_fee_ngn = ?, pickup_address = ?, opening_hours = ?, updated_at = ?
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
      now
    )
    .run();

  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}
