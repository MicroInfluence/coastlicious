"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";
import { MenuItemCard } from "./MenuItemCard";
import { formatNgn } from "@/lib/format";
import { CATEGORY_META, CATEGORY_ORDER, MenuCategory, MenuItem } from "@/lib/seed-data";

export function MenuCatalog({
  items,
  initialCategory = "all",
}: {
  items: MenuItem[];
  initialCategory?: string;
}) {
  const validInitial =
    initialCategory === "all" || CATEGORY_ORDER.includes(initialCategory as MenuCategory)
      ? initialCategory
      : "all";
  const [activeCategory, setActiveCategory] = useState<string>(validInitial);
  const [searchQuery, setSearchQuery] = useState("");
  const { totalCount, subtotalNgn, setDrawerOpen } = useCart();

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.portion_size.toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, searchQuery]);

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#EDE5D8] bg-white p-3.5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Menu categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
              activeCategory === "all"
                ? "bg-[#5C1E2B] text-white"
                : "bg-[#FAF7F2] text-[#4D3423] hover:bg-[#EDE5D8]"
            }`}
          >
            All ({items.length})
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                activeCategory === cat
                  ? "bg-[#5C1E2B] text-white"
                  : "bg-[#FAF7F2] text-[#4D3423] hover:bg-[#EDE5D8]"
              }`}
            >
              {CATEGORY_META[cat].title}
            </button>
          ))}
        </div>

        <label className="relative w-full md:w-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#786557]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu..."
            className="w-full rounded-full border border-[#DFD3C0] bg-[#FAF7F2] py-1.5 pl-9 pr-3.5 text-xs text-[#4D3423] placeholder:text-[#786557] focus:border-[#5C1E2B] focus:outline-none"
          />
        </label>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DFD3C0] bg-white p-10 text-center">
          <p className="font-serif-display text-2xl text-[#4D3423]">No dishes matched that search</p>
          <p className="mt-1 text-xs text-[#786557]">
            Clear your filter to see all fresh COAST offerings.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setSearchQuery("");
            }}
            className="mt-4 rounded-full bg-[#4D3423] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#5C1E2B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {filteredItems.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {totalCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 md:hidden">
          <div className="flex items-center justify-between rounded-full bg-[#4D3423] px-5 py-3 text-white shadow-xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2.5 text-left"
            >
              <ShoppingBag className="h-4 w-4 text-[#FAF7F2]" />
              <span className="text-sm font-medium">
                {totalCount} {totalCount === 1 ? "item" : "items"} · {formatNgn(subtotalNgn)}
              </span>
            </button>
            <Link
              href="/checkout"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5C1E2B] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
            >
              Checkout
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
