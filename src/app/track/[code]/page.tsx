import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { OrderTrackerClient, PublicOrderState } from "@/components/OrderTrackerClient";
import { getOrderByTrackingCode, getPollResults, getStoreSettings } from "@/lib/data";
import { maskFirstName, maskPhone, ORDER_STATUS_META } from "@/lib/format";
import { TRACKING_CODE_RE } from "@/lib/sanitize";

export const metadata: Metadata = {
  title: "Order Status",
  description: "Live COAST order tracking and payment receipt upload.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function TrackOrderCodePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const normalizedCode = code.trim().toUpperCase();

  if (!TRACKING_CODE_RE.test(normalizedCode)) {
    return (
      <div className="coast-container py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#EDE5D8] bg-white p-8 text-center space-y-4">
          <h1 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
            Invalid tracking code
          </h1>
          <p className="text-sm text-[#786557]">
            COAST tracking codes look like <code className="font-semibold">CST-7K9M2P</code>.
          </p>
          <Link
            href="/track"
            className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Try Again
          </Link>
        </div>
      </div>
    );
  }

  const [order, settings, pollQuestions] = await Promise.all([
    getOrderByTrackingCode(normalizedCode),
    getStoreSettings(),
    getPollResults(),
  ]);

  if (!order) {
    return (
      <div className="coast-container py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#EDE5D8] bg-white p-8 text-center space-y-4">
          <h1 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
            Order not found
          </h1>
          <p className="text-sm text-[#786557]">
            We couldn&apos;t find an order matching{" "}
            <span className="font-mono font-semibold text-[#4D3423]">{normalizedCode}</span>.
          </p>
          <Link
            href="/track"
            className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Order Lookup
          </Link>
        </div>
      </div>
    );
  }

  const needsPayment =
    order.status === "pending_payment" || order.status === "payment_declined";

  const publicOrder: PublicOrderState = {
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
  };

  return (
    <div className="coast-container py-12 space-y-6">
      <Link
        href="/track"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#786557] hover:text-[#5C1E2B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Tracked Orders
      </Link>

      <OrderTrackerClient
        initialOrder={publicOrder}
        pollQuestions={pollQuestions}
        isNewOrder={query.new === "1"}
      />
    </div>
  );
}
