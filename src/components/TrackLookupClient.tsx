"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, RotateCcw, Search } from "lucide-react";
import { useCart } from "./CartContext";
import { formatFulfillmentLabel, formatNgn } from "@/lib/format";
import { MenuItem } from "@/lib/seed-data";

export function TrackLookupClient({ menuItems }: { menuItems: MenuItem[] }) {
  const router = useRouter();
  const { recentOrders, clearCart, addItem } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [reorderingCode, setReorderingCode] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!/^CST-[A-Z0-9]{6}$/.test(cleaned)) {
      setError("Enter a valid tracking code (example: CST-7K9M2P).");
      return;
    }
    setError("");
    router.push(`/track/${cleaned}`);
  }

  async function handleOrderAgain(entry: (typeof recentOrders)[number]) {
    setReorderingCode(entry.trackingCode);
    setError("");
    try {
      const matchedItems: Array<{ menu: MenuItem; quantity: number }> = [];

      if (entry.items && entry.items.length > 0) {
        for (const saved of entry.items) {
          const found = menuItems.find(
            (m) => m.id === saved.menuItemId && m.is_available === 1
          );
          if (found) matchedItems.push({ menu: found, quantity: saved.quantity });
        }
      } else {
        const res = await fetch(`/api/orders/${entry.trackingCode}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            items?: Array<{ itemName: string; quantity: number }>;
          };
          for (const line of data.items ?? []) {
            const found = menuItems.find(
              (m) =>
                m.name.toLowerCase() === line.itemName.toLowerCase() && m.is_available === 1
            );
            if (found) matchedItems.push({ menu: found, quantity: line.quantity });
          }
        }
      }

      if (matchedItems.length === 0) {
        setError("None of those items are currently available. Pick fresh items from the menu.");
        return;
      }

      clearCart();
      for (const { menu, quantity } of matchedItems) {
        addItem(
          {
            menuItemId: menu.id,
            slug: menu.slug,
            name: menu.name,
            category: menu.category,
            priceNgn: menu.price_ngn,
            imageUrl: menu.image_url,
          },
          quantity
        );
      }
      router.push("/checkout");
    } finally {
      setReorderingCode(null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3 shadow-xs"
      >
        <label className="block space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
            Tracking Code
          </span>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#786557]" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CST-XXXXXX"
                maxLength={12}
                className="w-full rounded-full border border-[#DFD3C0] bg-[#FAF7F2] py-2.5 pl-11 pr-4 text-sm font-semibold uppercase tracking-widest text-[#4D3423] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#786557] focus:border-[#5C1E2B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#43131e] transition"
            >
              Track
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </label>
        {error && <p className="text-xs font-medium text-[#8E2430]">{error}</p>}
      </form>

      <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
          <Clock className="h-4 w-4" />
          <span>Your Orders on This Device</span>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-xs text-[#786557]">
            Orders placed from this browser appear here automatically.
          </p>
        ) : (
          <div className="divide-y divide-[#EDE5D8]">
            {recentOrders.map((entry) => (
              <div
                key={entry.trackingCode}
                className="flex items-center justify-between gap-3 py-3"
              >
                <Link
                  href={`/track/${entry.trackingCode}`}
                  className="min-w-0 flex-1 hover:text-[#5C1E2B] transition"
                >
                  <p className="font-mono text-sm font-semibold text-[#4D3423]">
                    {entry.trackingCode}
                  </p>
                  <p className="text-xs text-[#786557]">
                    {formatFulfillmentLabel(entry.fulfillmentType)} · {formatNgn(entry.totalNgn)}
                  </p>
                </Link>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={reorderingCode === entry.trackingCode}
                    onClick={() => void handleOrderAgain(entry)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DFD3C0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#4D3423] hover:border-[#5C1E2B] hover:text-[#5C1E2B] transition"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{reorderingCode === entry.trackingCode ? "Loading..." : "Order Again"}</span>
                  </button>
                  <Link
                    href={`/track/${entry.trackingCode}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#5C1E2B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#43131e] transition"
                  >
                    View
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
