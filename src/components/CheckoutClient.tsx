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
  Sparkles,
  Store,
  Trash2,
} from "lucide-react";
import { useCart } from "./CartContext";
import { formatNgn } from "@/lib/format";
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

  const [fulfillmentType, setFulfillmentType] = useState<"pickup" | "delivery">("delivery");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [kitchenNote, setKitchenNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const deliveryFeeNgn = fulfillmentType === "delivery" ? settings.delivery_fee_ngn : 0;
  const totalNgn = subtotalNgn + deliveryFeeNgn;

  const hasDrink = items.some((i) => i.category === "smoothies" || i.category === "juice");
  const pairingDrinks = menuItems.filter(
    (m) =>
      (m.category === "smoothies" || m.category === "juice") &&
      !items.some((c) => c.menuItemId === m.id)
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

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
          items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        }),
      });

      const payload = (await res.json()) as {
        trackingCode?: string;
        totalNgn?: number;
        fulfillmentType?: "pickup" | "delivery";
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
          Your bag is currently empty
        </h2>
        <p className="text-sm text-[#786557]">
          Pick out your favourite shawarma, smoothie, fresh juice, or fruit salad before checking out.
        </p>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#43131e] transition"
        >
          Browse COAST Menu
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-6">
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
              Guest Checkout · No Account Required
            </p>
            <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#4D3423]">
              How would you like your order?
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setFulfillmentType("delivery")}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                fulfillmentType === "delivery"
                  ? "border-[#5C1E2B] bg-[#FAF7F2] ring-1 ring-[#5C1E2B]"
                  : "border-[#EDE5D8] bg-white hover:border-[#DFD3C0]"
              }`}
            >
              <Bike className="mt-0.5 h-5 w-5 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-sm font-semibold text-[#4D3423]">Delivery</p>
                <p className="text-xs text-[#786557]">
                  Sent straight to you (+{formatNgn(settings.delivery_fee_ngn)})
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentType("pickup")}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                fulfillmentType === "pickup"
                  ? "border-[#5C1E2B] bg-[#FAF7F2] ring-1 ring-[#5C1E2B]"
                  : "border-[#EDE5D8] bg-white hover:border-[#DFD3C0]"
              }`}
            >
              <Store className="mt-0.5 h-5 w-5 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-sm font-semibold text-[#4D3423]">Pickup</p>
                <p className="text-xs text-[#786557]">Collect fresh at COAST (Free)</p>
              </div>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-[#4D3423]">Your Name *</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Amara Okafor"
                className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="font-medium text-[#4D3423]">Phone / WhatsApp *</span>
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

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-[#4D3423]">Email (optional)</span>
            <input
              type="email"
              maxLength={254}
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Optional. Your tracking code works without email"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
            />
          </label>

          {fulfillmentType === "delivery" ? (
            <div className="space-y-4">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-[#4D3423]">Delivery Address *</span>
                <textarea
                  required
                  rows={3}
                  minLength={6}
                  maxLength={400}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street address, estate, landmark, or hostel/apartment details"
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-[#4D3423]">Delivery Note (optional)</span>
                <input
                  type="text"
                  maxLength={300}
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder="e.g. Call at the gate when arriving"
                  className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
                />
              </label>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 text-sm text-[#4D3423]">
              <p className="font-semibold text-[#5C1E2B]">Pickup Info</p>
              <p className="mt-1 text-xs leading-relaxed text-[#786557]">
                {settings.pickup_address} · Hours: {settings.opening_hours}
              </p>
            </div>
          )}

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-[#4D3423]">Kitchen Note (optional)</span>
            <input
              type="text"
              maxLength={300}
              value={kitchenNote}
              onChange={(e) => setKitchenNote(e.target.value)}
              placeholder="e.g. Extra pepper, light dressing, chilled drink"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
            />
          </label>
        </div>

        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            Payment Method · Bank Transfer
          </p>
          <p className="text-sm leading-relaxed text-[#4D3423]">
            After placing your order, you will receive your unique{" "}
            <span className="font-semibold">CST-XXXXXX</span> tracking code and our bank transfer
            details ({settings.bank_name}). Upload your transfer screenshot or PDF receipt directly
            on the next screen to confirm your order.
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-[#EDE5D8] pb-4">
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

          <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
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
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
                <Sparkles className="h-3.5 w-3.5" />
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

          <div className="space-y-2 border-t border-[#EDE5D8] pt-4 text-sm">
            <div className="flex justify-between text-[#786557]">
              <span>Subtotal</span>
              <span>{formatNgn(subtotalNgn)}</span>
            </div>
            <div className="flex justify-between text-[#786557]">
              <span>{fulfillmentType === "delivery" ? "Delivery Fee" : "Pickup"}</span>
              <span>{deliveryFeeNgn === 0 ? "Free" : formatNgn(deliveryFeeNgn)}</span>
            </div>
            <div className="flex justify-between border-t border-[#EDE5D8] pt-3 text-base font-semibold text-[#4D3423]">
              <span>Total to Transfer</span>
              <span className="text-lg text-[#5C1E2B]">{formatNgn(totalNgn)}</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-[#E7B5BC] bg-[#FCE8EA] p-3.5 text-xs text-[#8E2430]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#43131e] disabled:opacity-60 transition"
          >
            {submitting ? "Creating Your Order..." : "Place Order & Get Payment Details"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
