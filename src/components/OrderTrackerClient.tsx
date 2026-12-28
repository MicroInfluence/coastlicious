"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  RefreshCw,
  Upload,
} from "lucide-react";
import { useCart } from "./CartContext";
import { CoastlinePoll } from "./CoastlinePoll";
import { buildWhatsAppUrl, formatNgn, ORDER_STATUS_META, OrderStatus } from "@/lib/format";
import { PollQuestion } from "@/lib/seed-data";

export interface PublicOrderState {
  trackingCode: string;
  status: OrderStatus;
  statusMeta: { label: string; description: string; badgeClass: string; step: number };
  fulfillmentType: "pickup" | "delivery";
  customerFirstName: string;
  maskedPhone: string;
  subtotalNgn: number;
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
        setUploadError(payload.error ?? "Receipt upload failed. Try a JPG, PNG, WebP, or PDF.");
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
    { step: 2, label: "Receipt Sent" },
    { step: 3, label: "Payment Confirmed" },
    { step: 4, label: "Preparing Fresh" },
    {
      step: 5,
      label: order.fulfillmentType === "delivery" ? "Out for Delivery" : "Ready for Pickup",
    },
  ];

  const whatsappHelpUrl = buildWhatsAppUrl(
    order.whatsappPhone,
    `Hi COAST! Checking on order ${order.trackingCode} (${formatNgn(order.totalNgn)}).`
  );

  return (
    <div className="space-y-8">
      {isNewOrder && (
        <div className="rounded-3xl border border-[#BBDAC5] bg-[#E9F3EC] p-5 text-sm text-[#235C36] flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Order placed! Save your tracking code below.</p>
            <p className="mt-0.5 text-xs">
              We&apos;ve also saved it on this browser so you can return anytime without logging in.
            </p>
          </div>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#786557]">
              Tracking Number · {order.customerFirstName} ({order.maskedPhone})
            </p>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="font-mono text-3xl font-bold tracking-wider text-[#4D3423] sm:text-4xl">
                {order.trackingCode}
              </h1>
              <button
                type="button"
                onClick={() => copyText("code", order.trackingCode)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#4D3423] hover:border-[#5C1E2B]"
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

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
            <button
              type="button"
              onClick={() => void refreshOrder()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD3C0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#4D3423] hover:bg-[#FAF7F2]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <p className="text-sm text-[#4D3423]">{meta.description}</p>

        {order.status !== "cancelled" && (
          <div className="grid gap-2 sm:grid-cols-5 pt-2">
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
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80">
                    0{s.step}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">{s.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bank Transfer & Receipt Upload */}
      {needsPayment && order.bank && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-3xl border border-[#DFD3C0] bg-white p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
                Step 1 · Bank Transfer
              </p>
              <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#4D3423]">
                Transfer {formatNgn(order.totalNgn)}
              </h2>
            </div>

            {order.status === "payment_declined" && order.reviewNote && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#E7B5BC] bg-[#FCE8EA] p-4 text-xs text-[#8E2430]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Staff Note:</p>
                  <p className="mt-0.5">{order.reviewNote}</p>
                </div>
              </div>
            )}

            <div className="space-y-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#786557]">Bank Name</span>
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
              <div className="flex items-center justify-between border-t border-[#DFD3C0] pt-2.5">
                <span className="text-[#786557]">Exact Amount</span>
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

            <p className="text-xs text-[#786557]">
              Include <span className="font-semibold text-[#4D3423]">{order.trackingCode}</span> in
              your transfer narration if your bank app allows a note.
            </p>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#DFD3C0] bg-white p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
                Step 2 · Upload Payment Receipt
              </p>
              <h2 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
                Confirm your transfer
              </h2>
              <p className="text-sm text-[#786557]">
                Upload a screenshot or PDF of your bank transfer receipt (JPG, PNG, WebP, AVIF, or
                PDF up to 3 MB).
              </p>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DFD3C0] bg-[#FAF7F2] px-6 py-8 text-center hover:border-[#5C1E2B] transition">
              <Upload className="h-7 w-7 text-[#5C1E2B]" />
              <span className="mt-2 text-sm font-semibold text-[#4D3423]">
                {uploading ? "Uploading Receipt..." : "Choose Receipt Image or PDF"}
              </span>
              <span className="mt-1 text-xs text-[#786557]">
                Tap to select from phone gallery or files
              </span>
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
                Receipt uploaded! Our team is verifying your transfer now.
              </div>
            )}

            <a
              href={whatsappHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DFD3C0] bg-white px-5 py-2.5 text-xs font-semibold text-[#4D3423] hover:border-[#5C1E2B]"
            >
              <MessageCircle className="h-4 w-4 text-[#5C1E2B]" />
              <span>Need help? Message COAST on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Order Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
            Items in this Order
          </h2>
          <ul className="divide-y divide-[#EDE5D8]">
            {order.items.map((item, idx) => (
              <li key={`${item.itemName}-${idx}`} className="flex items-center justify-between py-3 text-sm">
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
          <div className="space-y-1.5 border-t border-[#EDE5D8] pt-4 text-sm">
            <div className="flex justify-between text-[#786557]">
              <span>Subtotal</span>
              <span>{formatNgn(order.subtotalNgn)}</span>
            </div>
            <div className="flex justify-between text-[#786557]">
              <span>{order.fulfillmentType === "delivery" ? "Delivery Fee" : "Pickup"}</span>
              <span>{order.deliveryFeeNgn === 0 ? "Free" : formatNgn(order.deliveryFeeNgn)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-[#4D3423]">
              <span>Total</span>
              <span className="text-[#5C1E2B]">{formatNgn(order.totalNgn)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
            {order.fulfillmentType === "pickup" ? "Pickup Information" : "Delivery Details"}
          </h2>
          {order.fulfillmentType === "pickup" ? (
            <p className="text-sm text-[#786557] leading-relaxed">
              {order.pickupAddress ?? "Pickup details shared via WhatsApp."}
            </p>
          ) : (
            <p className="text-sm text-[#786557] leading-relaxed">
              Delivering to your submitted address. For privacy, your full street address is hidden on
              this public tracking page.
            </p>
          )}
          <a
            href={whatsappHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4D3423] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C1E2B] transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat on WhatsApp ({order.whatsappPhone})</span>
          </a>
        </div>
      </div>

      {/* Interactive Coastline Poll while waiting */}
      <CoastlinePoll initialQuestions={pollQuestions} />
    </div>
  );
}
