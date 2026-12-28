import { NextResponse } from "next/server";
import { getOrderByTrackingCode, getStoreSettings } from "@/lib/data";
import { maskFirstName, maskPhone, ORDER_STATUS_META } from "@/lib/format";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { TRACKING_CODE_RE } from "@/lib/sanitize";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`orders:track:${ip}`, 30, 300);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { code } = await context.params;
  const normalizedCode = code.trim().toUpperCase();
  if (!TRACKING_CODE_RE.test(normalizedCode)) {
    return NextResponse.json({ error: "Invalid tracking code format." }, { status: 400 });
  }

  const [order, settings] = await Promise.all([
    getOrderByTrackingCode(normalizedCode),
    getStoreSettings(),
  ]);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const needsPayment =
    order.status === "pending_payment" || order.status === "payment_declined";

  return NextResponse.json({
    trackingCode: order.tracking_code,
    status: order.status,
    statusMeta: ORDER_STATUS_META[order.status],
    fulfillmentType: order.fulfillment_type,
    customerFirstName: maskFirstName(order.customer_name),
    maskedPhone: maskPhone(order.customer_phone),
    subtotalNgn: order.subtotal_ngn,
    discountNgn: order.discount_ngn ?? 0,
    promoCode: order.promo_code ?? null,
    deliveryFeeNgn: order.delivery_fee_ngn,
    totalNgn: order.total_ngn,
    hasReceipt: Boolean(order.receipt_key),
    receiptUploadedAt: order.receipt_uploaded_at,
    reviewNote: order.status === "payment_declined" ? order.review_note : null,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    items: (order.items ?? []).map((item) => ({
      itemName: item.item_name,
      unitPriceNgn: item.unit_price_ngn,
      quantity: item.quantity,
      lineTotalNgn: item.line_total_ngn,
    })),
    bank: needsPayment
      ? {
          bankName: settings.bank_name,
          accountNumber: settings.bank_account_number,
          accountName: settings.bank_account_name,
        }
      : null,
    pickupAddress:
      order.fulfillment_type === "pickup" || order.fulfillment_type === "in_shop"
        ? settings.pickup_address
        : null,
    mapsUrl:
      order.fulfillment_type === "pickup" || order.fulfillment_type === "in_shop"
        ? settings.maps_url
        : null,
    whatsappPhone: settings.whatsapp_phone,
  });
}
