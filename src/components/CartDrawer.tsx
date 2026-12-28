"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./CartContext";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { formatNgn } from "@/lib/format";
import { MenuItem } from "@/lib/seed-data";

interface CartDrawerProps {
  pairingSuggestions: MenuItem[];
}

export function CartDrawer({ pairingSuggestions }: CartDrawerProps) {
  const {
    items,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    addItem,
    subtotalNgn,
    totalCount,
  } = useCart();

  useBodyScrollLock(isDrawerOpen);

  useEffect(() => {
    if (!isDrawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, setDrawerOpen]);

  if (!isDrawerOpen) return null;

  const hasDrink = items.some((i) => i.category === "smoothies" || i.category === "juice");
  const hasShawarma = items.some((i) => i.category === "shawarma");

  const suggestedDrinks = pairingSuggestions.filter(
    (s) =>
      (s.category === "smoothies" || s.category === "juice" || s.category === "fruit_salad") &&
      !items.some((cartItem) => cartItem.menuItemId === s.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] justify-end overscroll-none">
      <button
        type="button"
        aria-label="Close bag overlay"
        onClick={() => setDrawerOpen(false)}
        className="fixed inset-0 touch-none bg-[#3B2A20]/45 backdrop-blur-[2px] transition-opacity"
      />
      <aside
        aria-label="Your COAST Order Bag"
        className="relative z-10 flex h-full max-h-[100dvh] w-full max-w-md flex-col overflow-hidden bg-[#FAF7F2] shadow-2xl border-l border-[#EDE5D8]"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#EDE5D8] px-6 py-5 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#5C1E2B]" />
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              Your Bag ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close bag"
            className="rounded-full p-2 text-[#786557] hover:bg-[#EDE5D8] hover:text-[#4D3423] transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-6 py-5 space-y-5"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8CBB8] bg-white p-8 text-center">
              <ShoppingBag className="mx-auto mb-3 h-8 w-8 text-[#786557]" />
              <p className="font-serif-display text-xl text-[#4D3423]">Your bag is empty</p>
              <p className="mt-1 text-sm text-[#786557]">
                Explore fresh shawarma, chilled smoothies, cold-pressed juice, or fruit salad.
              </p>
              <Link
                href="/menu"
                onClick={() => setDrawerOpen(false)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#43131e] transition"
              >
                Browse Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.menuItemId}
                  className="flex gap-3.5 rounded-2xl border border-[#EDE5D8] bg-white p-3.5"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-18 w-18 shrink-0 rounded-xl object-cover bg-[#EDE5D8]"
                  />
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-[#4D3423] leading-snug">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.menuItemId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#786557] hover:text-[#5C1E2B] p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#DFD3C0] bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="p-1.5 text-[#4D3423] hover:text-[#5C1E2B]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-[#4D3423]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="p-1.5 text-[#4D3423] hover:text-[#5C1E2B]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#4D3423]">
                        {formatNgn(item.priceNgn * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && !hasDrink && suggestedDrinks.length > 0 && (
            <div className="rounded-2xl border border-[#DFD3C0] bg-[#EDE5D8]/55 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
                <span>The Little Pairing Guide</span>
              </div>
              <p className="mt-1 text-xs text-[#4D3423]">
                {hasShawarma
                  ? "Pair your shawarma with something bright and chilled:"
                  : "Complete your COAST stop with a fresh pour:"}
              </p>
              <div className="mt-3 space-y-2">
                {suggestedDrinks.slice(0, 2).map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-[#EDE5D8]"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-medium text-[#4D3423]">
                        {suggestion.name}
                      </p>
                      <p className="text-xs text-[#786557]">{formatNgn(suggestion.price_ngn)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addItem({
                          menuItemId: suggestion.id,
                          slug: suggestion.slug,
                          name: suggestion.name,
                          category: suggestion.category,
                          priceNgn: suggestion.price_ngn,
                          imageUrl: suggestion.image_url,
                        })
                      }
                      className="shrink-0 rounded-full bg-[#4D3423] px-3 py-1 text-xs font-medium text-white hover:bg-[#5C1E2B] transition"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="shrink-0 border-t border-[#EDE5D8] bg-white px-6 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#786557]">Subtotal (before delivery)</span>
              <span className="text-lg font-semibold text-[#4D3423]">{formatNgn(subtotalNgn)}</span>
            </div>
            <p className="text-xs text-[#786557]">
              Pay and track directly on site.
            </p>
            <Link
              href="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#43131e] transition"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
