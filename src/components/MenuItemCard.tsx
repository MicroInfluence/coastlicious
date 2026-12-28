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
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#EDE5D8] bg-white shadow-xs transition hover:border-[#DFD3C0] hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE5D8]">
        <img
          src={item.image_url}
          alt={item.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {!available && (
          <span className="absolute inset-0 flex items-center justify-center bg-[#3B2A20]/55 text-xs font-semibold uppercase tracking-[0.2em] text-white">
            Sold Out Today
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-serif-display text-2xl font-semibold leading-tight text-[#4D3423]">
              {item.name}
            </h3>
            <span className="shrink-0 text-base font-semibold text-[#5C1E2B]">
              {formatNgn(item.price_ngn)}
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[#786557]">{item.description}</p>
        </div>

        <div className="mt-5 pt-4 border-t border-[#FAF7F2]">
          {!available ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-full bg-[#EDE5D8] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]"
            >
              Unavailable
            </button>
          ) : inBag ? (
            <div className="flex items-center justify-between rounded-full border border-[#5C1E2B] bg-[#5C1E2B] px-3 py-1.5 text-white">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, inBag.quantity - 1)}
                aria-label={`Remove one ${item.name}`}
                className="rounded-full p-1.5 hover:bg-[#43131e] transition"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold">{inBag.quantity} in bag</span>
              <button
                type="button"
                onClick={() => updateQuantity(item.id, inBag.quantity + 1)}
                aria-label={`Add one more ${item.name}`}
                className="rounded-full p-1.5 hover:bg-[#43131e] transition"
              >
                <Plus className="h-4 w-4" />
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4D3423] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5C1E2B] transition"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Bag</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
