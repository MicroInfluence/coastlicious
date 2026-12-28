"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  RefreshCw,
  Upload,
} from "lucide-react";
import { useCart } from "./CartContext";
import { CoastlinePoll } from "./CoastlinePoll";
import {
  buildWhatsAppUrl,
  formatFulfillmentLabel,
  formatNgn,
  FulfillmentType,
  ORDER_STATUS_META,
  OrderStatus,
} from "@/lib/format";
import { PollQuestion } from "@/lib/seed-data";

export interface PublicOrderState {
  trackingCode: string;
  status: OrderStatus;
  statusMeta: { label: string; description: string; badgeClass: string; step: number };
  fulfillmentType: FulfillmentType;
  customerFirstName: string;
  maskedPhone: string;
  subtotalNgn: number;
  discountNgn: number;
  promoCode: string | null;
  deliveryFeeNgn: number;
  totalNgn: number;
  hasReceipt: boolean;
  receiptUploadedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    itemName: string;
    unitPriceNgn: number;
    quantity: number;
    lineTotalNgn: number;
  }>;
  bank: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  } | null;
  pickupAddress: string | null;
  mapsUrl: string | null;
  whatsappPhone: string;
}

export function OrderTrackerClient({
  initialOrder,
  pollQuestions,
  isNewOrder,
}: {
  initialOrder: PublicOrderState;
  pollQuestions: PollQuestion[];
  isNewOrder: boolean;
}) {
  const { saveRecentOrder } = useCart();
  const [order, setOrder] = useState<PublicOrderState>(initialOrder);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    saveRecentOrder({
      trackingCode: order.trackingCode,
      totalNgn: order.totalNgn,
      fulfillmentType: order.fulfillmentType,
      createdAt: order.createdAt,
    });
  }, [order.trackingCode, order.totalNgn, order.fulfillmentType, order.createdAt, saveRecentOrder]);

  const refreshOrder = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${order.trackingCode}`, { cache: "no-store" });
      if (res.ok) {
        const latest = (await res.json()) as PublicOrderState;
        setOrder(latest);
      }
    } finally {
      setRefreshing(false);
    }
  }, [order.trackingCode]);

  useEffect(() => {
    if (order.status === "completed" || order.status === "cancelled") return;
    const id = window.setInterval(() => {
      void refreshOrder();
    }, 15000);
    return () => window.clearInterval(id);
  }, [order.status, refreshOrder]);

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard fallback unavailable
    }
  }

  async function handleReceiptUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadSuccess(false);
    setUploading(true);

    try {
      const form = new FormData();
      form.append("receipt", file);
      const res = await fetch(`/api/orders/${order.trackingCode}/receipt`, {
        method: "POST",
        body: form,
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        setUploadError(payload.error ?? "Upload failed. Try a JPG, PNG, WebP, or PDF.");
        return;
      }
      setUploadSuccess(true);
      await refreshOrder();
    } catch {
      setUploadError("Network error while uploading receipt.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const meta = ORDER_STATUS_META[order.status];
  const needsPayment =
    order.status === "pending_payment" || order.status === "payment_declined";

  const steps = [
    { step: 1, label: "Order Placed" },
    { step: 2, label: "Payment Confirmed" },
    {
      step: 3,
      label: order.fulfillmentType === "delivery" ? "Out for Delivery" : "Order Ready",
    },
  ];

  const whatsappHelpUrl = buildWhatsAppUrl(
    order.whatsappPhone,
    `Hi COAST, checking on order ${order.trackingCode} (${formatNgn(order.totalNgn)}).`
  );

  return (
    <div className="space-y-6">
      {isNewOrder && (
        <div className="rounded-2xl border border-[#BBDAC5] bg-[#E9F3EC] px-5 py-3.5 text-sm text-[#235C36] flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Saved on this device. Open Track Order anytime to check progress.</span>
        </div>
      )}

      {/* Status Card */}
      <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-7 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#786557]">
              {formatFulfillmentLabel(order.fulfillmentType)} · {order.customerFirstName} ({order.maskedPhone})
            </p>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="font-mono text-3xl font-bold tracking-wider text-[#4D3423]">
                {order.trackingCode}
              </h1>
              <button
                type="button"
                onClick={() => copyText("code", order.trackingCode)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#4D3423] hover:border-[#5C1E2B]"
              >
                {copiedKey === "code" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#235C36]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
            <button
              type="button"
              onClick={() => void refreshOrder()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD3C0] bg-white px-3 py-1 text-xs font-medium text-[#4D3423] hover:bg-[#FAF7F2]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <p className="text-sm text-[#4D3423]">{meta.description}</p>

        {order.status !== "cancelled" && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            {steps.map((s) => {
              const done = meta.step >= s.step;
              return (
                <div
                  key={s.step}
                  className={`rounded-2xl border p-3 text-center transition ${
                    done
                      ? "border-[#5C1E2B] bg-[#5C1E2B] text-white"
                      : "border-[#EDE5D8] bg-[#FAF7F2] text-[#786557]"
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] opacity-80">
                    0{s.step}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">{s.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment & Receipt Upload */}
      {needsPayment && order.bank && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-3xl border border-[#DFD3C0] bg-white p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              Transfer {formatNgn(order.totalNgn)}
            </h2>

            {order.status === "payment_declined" && order.reviewNote && (
              <div className="flex items-start gap-2 rounded-2xl border border-[#E7B5BC] bg-[#FCE8EA] p-3.5 text-xs text-[#8E2430]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{order.reviewNote}</span>
              </div>
            )}

            <div className="space-y-2.5 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#786557]">Bank</span>
                <span className="font-semibold text-[#4D3423]">{order.bank.bankName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#786557]">Account Number</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-[#4D3423]">
                    {order.bank.accountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("acct", order.bank?.accountNumber ?? "")}
                    className="rounded-full border border-[#DFD3C0] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#4D3423]"
                  >
                    {copiedKey === "acct" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#786557]">Account Name</span>
                <span className="font-semibold text-[#4D3423]">{order.bank.accountName}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#DFD3C0] pt-2">
                <span className="text-[#786557]">Amount</span>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-[#5C1E2B]">
                    {formatNgn(order.totalNgn)}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("amt", String(order.totalNgn))}
                    className="rounded-full border border-[#DFD3C0] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#4D3423]"
                  >
                    {copiedKey === "amt" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#DFD3C0] bg-white p-6 flex flex-col justify-between space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              Upload Transfer Receipt
            </h2>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFD3C0] bg-[#FAF7F2] px-6 py-7 text-center hover:border-[#5C1E2B] transition">
              <Upload className="h-6 w-6 text-[#5C1E2B]" />
              <span className="mt-2 text-sm font-semibold text-[#4D3423]">
                {uploading ? "Uploading..." : "Select Receipt Image or PDF"}
              </span>
              <span className="mt-1 text-xs text-[#786557]">JPG, PNG, WebP, or PDF (max 3 MB)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                onChange={handleReceiptUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {uploadError && (
              <div className="rounded-xl border border-[#E7B5BC] bg-[#FCE8EA] p-3 text-xs text-[#8E2430]">
                {uploadError}
              </div>
            )}
            {uploadSuccess && (
              <div className="rounded-xl border border-[#BBDAC5] bg-[#E9F3EC] p-3 text-xs text-[#235C36]">
                Receipt uploaded. Awaiting confirmation.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Summary */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
            Items
          </h2>
          <ul className="divide-y divide-[#EDE5D8]">
            {order.items.map((item, idx) => (
              <li key={`${item.itemName}-${idx}`} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-[#4D3423]">{item.itemName}</p>
                  <p className="text-xs text-[#786557]">
                    {item.quantity} × {formatNgn(item.unitPriceNgn)}
                  </p>
                </div>
                <span className="font-semibold text-[#4D3423]">
                  {formatNgn(item.lineTotalNgn)}
                </span>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 border-t border-[#EDE5D8] pt-3 text-sm">
            <div className="flex justify-between text-[#786557]">
              <span>Subtotal</span>
              <span>{formatNgn(order.subtotalNgn)}</span>
            </div>
            {order.discountNgn > 0 && (
              <div className="flex justify-between text-[#235C36] font-medium">
                <span>Promo{order.promoCode ? ` (${order.promoCode})` : ""}</span>
                <span>-{formatNgn(order.discountNgn)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#786557]">
              <span>{formatFulfillmentLabel(order.fulfillmentType)}</span>
              <span>{order.deliveryFeeNgn === 0 ? "Free" : formatNgn(order.deliveryFeeNgn)}</span>
            </div>
            <div className="flex justify-between pt-1.5 text-base font-bold text-[#4D3423]">
              <span>Total</span>
              <span className="text-[#5C1E2B]">{formatNgn(order.totalNgn)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#EDE5D8] bg-white p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              {formatFulfillmentLabel(order.fulfillmentType)}
            </h2>
            <p className="text-sm text-[#786557]">
              {order.fulfillmentType === "delivery"
                ? "Delivering to your submitted address."
                : order.pickupAddress ?? "COAST Counter (Pickup & In-Shop)"}
            </p>
            {order.mapsUrl && (
              <a
                href={order.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C1E2B] underline underline-offset-4"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Open Directions on Google Maps</span>
              </a>
            )}
          </div>

          <p className="border-t border-[#EDE5D8] pt-4 text-xs text-[#786557]">
            Order delayed or need help?{" "}
            <a
              href={whatsappHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#5C1E2B] underline underline-offset-4"
            >
              Message on WhatsApp
            </a>
          </p>
        </div>
      </div>

      <CoastlinePoll initialQuestions={pollQuestions} />
    </div>
  );
}
