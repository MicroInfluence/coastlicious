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
        item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, searchQuery]);

  const categoriesToRender =
    activeCategory === "all"
      ? CATEGORY_ORDER
      : CATEGORY_ORDER.filter((c) => c === activeCategory);

  return (
    <div className="space-y-10 pb-24 md:pb-8">
      <div className="flex flex-col gap-4 rounded-3xl border border-[#EDE5D8] bg-white p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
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
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                activeCategory === cat
                  ? "bg-[#5C1E2B] text-white"
                  : "bg-[#FAF7F2] text-[#4D3423] hover:bg-[#EDE5D8]"
              }`}
            >
              {CATEGORY_META[cat].title}
            </button>
          ))}
        </div>

        <label className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#786557]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shawarma, juice..."
            className="w-full rounded-full border border-[#DFD3C0] bg-[#FAF7F2] py-2 pl-10 pr-4 text-sm text-[#4D3423] placeholder:text-[#786557] focus:border-[#5C1E2B] focus:outline-none"
          />
        </label>
      </div>

      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DFD3C0] bg-white p-12 text-center">
          <p className="font-serif-display text-2xl text-[#4D3423]">No dishes matched that search</p>
          <p className="mt-1 text-sm text-[#786557]">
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
        <div className="space-y-14">
          {categoriesToRender.map((category) => {
            const categoryItems = filteredItems.filter((i) => i.category === category);
            if (categoryItems.length === 0) return null;
            const meta = CATEGORY_META[category];

            return (
              <section key={category} id={category} className="space-y-6">
                <div className="flex flex-col gap-2 border-b border-[#DFD3C0] pb-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
                      {meta.eyebrow}
                    </p>
                    <h2 className="mt-1 font-serif-display text-4xl font-semibold text-[#4D3423]">
                      {meta.title}
                    </h2>
                    <p className="mt-0.5 font-serif-display text-lg italic text-[#786557]">
                      {meta.subtitle}
                    </p>
                  </div>
                  {meta.tip && (
                    <div className="max-w-md rounded-2xl border border-[#EDE5D8] bg-white px-4 py-3 text-xs leading-relaxed text-[#4D3423]">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[#5C1E2B]">
                        A Little Coast Tip:{" "}
                      </span>
                      {meta.tip}
                    </div>
                  )}
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryItems.map((item) => (
                    <MenuItemCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            );
          })}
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
