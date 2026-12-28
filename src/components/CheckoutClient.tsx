"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Utensils,
} from "lucide-react";
import { useCart } from "./CartContext";
import { formatNgn, FulfillmentType } from "@/lib/format";
import { MenuItem, StoreSettings } from "@/lib/seed-data";

export function CheckoutClient({
  settings,
  menuItems,
}: {
  settings: StoreSettings;
  menuItems: MenuItem[];
}) {
  const router = useRouter();
  const { items, subtotalNgn, updateQuantity, removeItem, addItem, clearCart, saveRecentOrder } =
    useCart();

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("delivery");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [kitchenNote, setKitchenNote] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountNgn: number;
    label: string;
  } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isStoreOpen = settings.accepting_orders === 1;
  const discountNgn = appliedPromo ? Math.min(subtotalNgn, appliedPromo.discountNgn) : 0;
  const deliveryFeeNgn = fulfillmentType === "delivery" ? settings.delivery_fee_ngn : 0;
  const totalNgn = Math.max(0, subtotalNgn - discountNgn + deliveryFeeNgn);

  const hasDrink = items.some((i) => i.category === "smoothies" || i.category === "juice");
  const pairingDrinks = menuItems.filter(
    (m) =>
      (m.category === "smoothies" || m.category === "juice") &&
      !items.some((c) => c.menuItemId === m.id)
  );

  async function applyPromo() {
    setPromoError("");
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setApplyingPromo(true);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotalNgn }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        code?: string;
        discountNgn?: number;
        label?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.code || data.discountNgn === undefined) {
        setAppliedPromo(null);
        setPromoError(data.error ?? "Invalid promo code.");
        return;
      }
      setAppliedPromo({
        code: data.code,
        discountNgn: data.discountNgn,
        label: data.label ?? "Applied",
      });
    } catch {
      setPromoError("Could not verify promo code right now.");
    } finally {
      setApplyingPromo(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isStoreOpen) {
      setError(settings.closed_message || "Orders are currently paused.");
      return;
    }

    if (items.length === 0) {
      setError("Your bag is empty. Add items from the menu first.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentType,
          deliveryAddress: fulfillmentType === "delivery" ? deliveryAddress : "",
          deliveryNote,
          kitchenNote,
          promoCode: appliedPromo?.code ?? "",
          items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        }),
      });

      const payload = (await res.json()) as {
        trackingCode?: string;
        totalNgn?: number;
        fulfillmentType?: FulfillmentType;
        error?: string;
      };

      if (!res.ok || !payload.trackingCode) {
        setError(payload.error ?? "Unable to place order. Please check your details.");
        return;
      }

      saveRecentOrder({
        trackingCode: payload.trackingCode,
        totalNgn: payload.totalNgn ?? totalNgn,
        fulfillmentType: payload.fulfillmentType ?? fulfillmentType,
        createdAt: new Date().toISOString(),
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
      });
      clearCart();
      router.push(`/track/${payload.trackingCode}?new=1`);
    } catch {
      setError("Network error while creating your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#EDE5D8] bg-white p-10 text-center space-y-4">
        <ShoppingBag className="mx-auto h-10 w-10 text-[#5C1E2B]" />
        <h2 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
          Your bag is empty
        </h2>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#43131e] transition"
        >
          Browse Menu
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!isStoreOpen && (
        <div
          role="status"
          className="rounded-2xl border border-[#E7B5BC] bg-[#FCE8EA] px-5 py-3.5 text-sm text-[#8E2430]"
        >
          <span className="font-semibold">Orders Paused: </span>
          {settings.closed_message} ({settings.opening_hours})
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-5">
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-5">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#4D3423]">
            Order Details
          </h2>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setFulfillmentType("delivery")}
              className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                fulfillmentType === "delivery"
                  ? "border-[#5C1E2B] bg-[#FAF7F2] ring-1 ring-[#5C1E2B]"
                  : "border-[#EDE5D8] bg-white hover:border-[#DFD3C0]"
              }`}
            >
              <Bike className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-sm font-semibold text-[#4D3423]">Delivery</p>
                <p className="text-xs text-[#786557]">+{formatNgn(settings.delivery_fee_ngn)}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentType("pickup")}
              className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                fulfillmentType === "pickup"
                  ? "border-[#5C1E2B] bg-[#FAF7F2] ring-1 ring-[#5C1E2B]"
                  : "border-[#EDE5D8] bg-white hover:border-[#DFD3C0]"
              }`}
            >
              <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-sm font-semibold text-[#4D3423]">Pickup</p>
                <p className="text-xs text-[#786557]">Free</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentType("in_shop")}
              className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                fulfillmentType === "in_shop"
                  ? "border-[#5C1E2B] bg-[#FAF7F2] ring-1 ring-[#5C1E2B]"
                  : "border-[#EDE5D8] bg-white hover:border-[#DFD3C0]"
              }`}
            >
              <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-sm font-semibold text-[#4D3423]">In-Shop</p>
                <p className="text-xs text-[#786557]">At COAST · Free</p>
              </div>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-[#4D3423]">Name *</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium text-[#4D3423]">Phone *</span>
              <input
                type="tel"
                required
                minLength={10}
                maxLength={25}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 0814 258 9822"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium text-[#4D3423]">
              Email (optional, for order confirmation &amp; updates)
            </span>
            <input
              type="email"
              maxLength={254}
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
            />
          </label>

          {fulfillmentType === "delivery" && (
            <div className="space-y-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium text-[#4D3423]">Delivery Address *</span>
                <textarea
                  required
                  rows={2}
                  minLength={6}
                  maxLength={400}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street, estate, or landmark"
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-sm">
                <span className="font-medium text-[#4D3423]">Delivery Note (optional)</span>
                <input
                  type="text"
                  maxLength={300}
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder="Gate or call instructions"
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
                />
              </label>
            </div>
          )}

          <label className="block space-y-1 text-sm">
            <span className="font-medium text-[#4D3423]">
              {fulfillmentType === "in_shop" ? "Table / Kitchen Note (optional)" : "Kitchen Note (optional)"}
            </span>
            <input
              type="text"
              maxLength={300}
              value={kitchenNote}
              onChange={(e) => setKitchenNote(e.target.value)}
              placeholder={
                fulfillmentType === "in_shop"
                  ? "Table number or food preferences"
                  : "Extra pepper, light dressing..."
              }
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-[#EDE5D8] pb-3.5">
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              Order Summary
            </h2>
            <Link
              href="/menu"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1E2B] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Edit Bag
            </Link>
          </div>

          <ul className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.menuItemId} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[#4D3423]">{item.name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="inline-flex items-center rounded-full border border-[#DFD3C0] bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                        aria-label={`Decrease ${item.name}`}
                        className="px-2 py-0.5 text-[#4D3423]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-1.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                        aria-label={`Increase ${item.name}`}
                        className="px-2 py-0.5 text-[#4D3423]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.menuItemId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#786557] hover:text-[#5C1E2B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <span className="shrink-0 font-semibold text-[#4D3423]">
                  {formatNgn(item.priceNgn * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {!hasDrink && pairingDrinks.length > 0 && (
            <div className="rounded-2xl border border-[#DFD3C0] bg-[#FAF7F2] p-3.5 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
                <span>Add a chilled drink?</span>
              </div>
              {pairingDrinks.slice(0, 2).map((drink) => (
                <div key={drink.id} className="flex items-center justify-between text-xs">
                  <span className="text-[#4D3423]">
                    {drink.name} · {formatNgn(drink.price_ngn)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addItem({
                        menuItemId: drink.id,
                        slug: drink.slug,
                        name: drink.name,
                        category: drink.category,
                        priceNgn: drink.price_ngn,
                        imageUrl: drink.image_url,
                      })
                    }
                    className="rounded-full bg-[#4D3423] px-2.5 py-1 font-medium text-white hover:bg-[#5C1E2B]"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-[#EDE5D8] pt-3.5 text-sm">
            <div className="space-y-1.5 pb-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  disabled={Boolean(appliedPromo)}
                  className="flex-1 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-3.5 py-1.5 text-xs uppercase text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none disabled:opacity-60"
                />
                {appliedPromo ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput("");
                      setPromoError("");
                    }}
                    className="rounded-full border border-[#DFD3C0] px-3.5 py-1.5 text-xs font-semibold text-[#8E2430]"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={applyingPromo || !promoInput.trim()}
                    onClick={() => void applyPromo()}
                    className="rounded-full bg-[#4D3423] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#5C1E2B] disabled:opacity-50"
                  >
                    {applyingPromo ? "..." : "Apply"}
                  </button>
                )}
              </div>
              {promoError && <p className="text-[11px] text-[#8E2430]">{promoError}</p>}
              {appliedPromo && (
                <p className="text-[11px] font-medium text-[#235C36]">
                  {appliedPromo.code} applied ({appliedPromo.label})
                </p>
              )}
            </div>

            <div className="flex justify-between text-[#786557]">
              <span>Subtotal</span>
              <span>{formatNgn(subtotalNgn)}</span>
            </div>
            {discountNgn > 0 && appliedPromo && (
              <div className="flex justify-between text-[#235C36] font-medium">
                <span>Discount ({appliedPromo.code})</span>
                <span>-{formatNgn(discountNgn)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#786557]">
              <span>
                {fulfillmentType === "delivery"
                  ? "Delivery Fee"
                  : fulfillmentType === "in_shop"
                    ? "In-Shop"
                    : "Pickup"}
              </span>
              <span>{deliveryFeeNgn === 0 ? "Free" : formatNgn(deliveryFeeNgn)}</span>
            </div>
            <div className="flex justify-between border-t border-[#EDE5D8] pt-2.5 text-base font-semibold text-[#4D3423]">
              <span>Total</span>
              <span className="text-lg text-[#5C1E2B]">{formatNgn(totalNgn)}</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-[#E7B5BC] bg-[#FCE8EA] p-3 text-xs text-[#8E2430]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-xs text-[#786557]">
            Bank transfer details &amp; receipt upload appear on the next step.
          </p>

          <button
            type="submit"
            disabled={submitting || !isStoreOpen}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#43131e] disabled:opacity-60 transition"
          >
            {!isStoreOpen
              ? "Store Currently Closed"
              : submitting
                ? "Placing Order..."
                : "Place Order & Pay"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </form>
    </div>
  );
}
