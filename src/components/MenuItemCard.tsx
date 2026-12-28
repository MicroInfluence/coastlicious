"use client";

import React from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";
import { formatNgn } from "@/lib/format";
import { MenuItem } from "@/lib/seed-data";

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { items, addItem, updateQuantity } = useCart();
  const inBag = items.find((i) => i.menuItemId === item.id);
  const available = item.is_available === 1;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EDE5D8] bg-white shadow-xs transition hover:border-[#DFD3C0] hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE5D8]">
        <img
          src={item.image_url}
          alt={item.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {!available && (
          <span className="absolute inset-0 flex items-center justify-center bg-[#3B2A20]/55 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif-display text-base sm:text-lg font-semibold leading-snug text-[#4D3423]">
              {item.name}
            </h3>
            <span className="shrink-0 text-xs sm:text-sm font-semibold text-[#5C1E2B]">
              {formatNgn(item.price_ngn)}
            </span>
          </div>
          {item.portion_size && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C1E2B]/85">
              {item.portion_size}
            </p>
          )}
          <p className="text-xs leading-relaxed text-[#786557] line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#FAF7F2]">
          {!available ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-full bg-[#EDE5D8] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#786557]"
            >
              Unavailable
            </button>
          ) : inBag ? (
            <div className="flex items-center justify-between rounded-full border border-[#5C1E2B] bg-[#5C1E2B] px-2 py-1 text-white">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, inBag.quantity - 1)}
                aria-label={`Remove one ${item.name}`}
                className="rounded-full p-1 hover:bg-[#43131e] transition"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-xs font-semibold">{inBag.quantity} in bag</span>
              <button
                type="button"
                onClick={() => updateQuantity(item.id, inBag.quantity + 1)}
                aria-label={`Add one more ${item.name}`}
                className="rounded-full p-1 hover:bg-[#43131e] transition"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                addItem({
                  menuItemId: item.id,
                  slug: item.slug,
                  name: item.name,
                  category: item.category,
                  priceNgn: item.price_ngn,
                  imageUrl: item.image_url,
                })
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#4D3423] px-3 py-2 text-xs font-medium text-white hover:bg-[#5C1E2B] transition"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add to Bag</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
