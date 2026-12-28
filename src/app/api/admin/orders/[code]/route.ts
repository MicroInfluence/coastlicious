import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { getOrderByTrackingCode, getStoreSettings } from "@/lib/data";
import {
  CustomerStatusEmailType,
  sendCustomerOrderStatusEmail,
} from "@/lib/email";
import { cleanMultilineText, TRACKING_CODE_RE } from "@/lib/sanitize";

const UpdateOrderSchema = z.object({
  status: z.enum([
    "pending_payment",
    "awaiting_verification",
    "payment_declined",
    "confirmed",
    "preparing",
    "ready",
    "out_for_delivery",
    "completed",
    "cancelled",
  ]),
  reviewNote: z.string().max(300).optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await context.params;
  const normalizedCode = code.trim().toUpperCase();
  if (!TRACKING_CODE_RE.test(normalizedCode)) {
    return NextResponse.json({ error: "Invalid tracking code." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = UpdateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order status update." }, { status: 400 });
  }

  const existing = await getOrderByTrackingCode(normalizedCode);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const reviewNote =
    parsed.data.reviewNote !== undefined && parsed.data.reviewNote !== null
      ? cleanMultilineText(parsed.data.reviewNote, 300) || null
      : null;

  const now = new Date().toISOString();
  await db
    .prepare(
      "UPDATE orders SET status = ?, review_note = ?, updated_at = ? WHERE tracking_code = ?"
    )
    .bind(parsed.data.status, reviewNote, now, normalizedCode)
    .run();

  const updated = await getOrderByTrackingCode(normalizedCode);

  const notifyStatuses: ReadonlyArray<CustomerStatusEmailType> = [
    "confirmed",
    "out_for_delivery",
    "ready",
    "payment_declined",
  ];
  if (
    existing.status !== parsed.data.status &&
    existing.customer_email &&
    notifyStatuses.includes(parsed.data.status as CustomerStatusEmailType)
  ) {
    const settings = await getStoreSettings();
    await sendCustomerOrderStatusEmail({
      to: existing.customer_email,
      trackingCode: normalizedCode,
      customerName: existing.customer_name,
      fulfillmentType: existing.fulfillment_type,
      status: parsed.data.status as CustomerStatusEmailType,
      totalNgn: existing.total_ngn,
      reviewNote,
      pickupAddress: settings.pickup_address,
      mapsUrl: settings.maps_url,
      replyTo: settings.business_email,
    });
  }

  return NextResponse.json({ order: updated });
}
