import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getOrderByTrackingCode, getStoreSettings } from "@/lib/data";
import { sendReceiptUploadedAlert } from "@/lib/email";
import { storeMedia } from "@/lib/media-storage";
import { generateMediaKey, validateUploadedFileBytes } from "@/lib/media-validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { TRACKING_CODE_RE } from "@/lib/sanitize";

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`orders:receipt:${ip}`, 5, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many receipt uploads. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { code } = await context.params;
  const normalizedCode = code.trim().toUpperCase();
  if (!TRACKING_CODE_RE.test(normalizedCode)) {
    return NextResponse.json({ error: "Invalid tracking code." }, { status: 400 });
  }

  const order = await getOrderByTrackingCode(normalizedCode);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (order.status !== "pending_payment" && order.status !== "payment_declined") {
    return NextResponse.json(
      { error: "Payment receipt has already been submitted or confirmed for this order." },
      { status: 400 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 3.5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File exceeds maximum 3 MB upload limit." },
      { status: 413 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = formData.get("receipt");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select a receipt image or PDF." }, { status: 400 });
  }
  if (file.size > 3 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File exceeds maximum 3 MB upload limit." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validation = validateUploadedFileBytes(bytes, true);
  if (!validation.ok || !validation.mime || !validation.ext) {
    return NextResponse.json(
      { error: validation.error ?? "Invalid receipt file." },
      { status: 400 }
    );
  }

  const key = generateMediaKey("receipts", validation.ext);
  const saved = await storeMedia(key, validation.mime, bytes);
  if (!saved) {
    return NextResponse.json({ error: "Storage unavailable for receipt upload." }, { status: 503 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE orders
       SET receipt_key = ?, receipt_uploaded_at = ?, status = 'awaiting_verification',
           review_note = NULL, updated_at = ?
       WHERE tracking_code = ?`
    )
    .bind(key, now, now, normalizedCode)
    .run();

  const settings = await getStoreSettings();
  await sendReceiptUploadedAlert({
    trackingCode: normalizedCode,
    customerName: order.customer_name,
    totalNgn: order.total_ngn,
    fulfillmentType: order.fulfillment_type,
    fallbackAlertEmail: settings.business_email,
  });

  return NextResponse.json({
    ok: true,
    status: "awaiting_verification",
    receiptUploadedAt: now,
  });
}
