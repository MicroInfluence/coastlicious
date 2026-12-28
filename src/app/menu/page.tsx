import React from "react";
import type { Metadata } from "next";
import { MenuCatalog } from "@/components/MenuCatalog";
import { getMenuItems, getStoreSettings } from "@/lib/data";
import { buildBreadcrumbJsonLd, buildMenuJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore the full COAST menu: chicken, beef, and jumbo shawarma, chilled smoothies, cold-pressed juice, bottled water, and fresh fruit salad.",
  alternates: {
    canonical: "/menu",
  },
  openGraph: {
    url: "/menu",
    title: "COAST Menu · Shawarma, Smoothies, Juice & Fruit Salad",
    description:
      "Browse chicken, beef, and jumbo shawarma, smoothies, fresh juice, and fruit salad. Order online in seconds with live tracking.",
  },
};

export const dynamic = "force-dynamic";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, items, settings] = await Promise.all([
    searchParams,
    getMenuItems(false),
    getStoreSettings(),
  ]);

  return (
    <div className="coast-container py-6 sm:py-8 space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            buildMenuJsonLd(items),
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Menu", path: "/menu" },
            ]),
          ]),
        }}
      />
      {settings.accepting_orders !== 1 && (
        <div
          role="status"
          className="rounded-2xl border border-[#E7B5BC] bg-[#FCE8EA] px-5 py-3.5 text-sm text-[#8E2430]"
        >
          <span className="font-semibold">Orders Paused: </span>
          {settings.closed_message} ({settings.opening_hours})
        </div>
      )}

      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h1 className="font-serif-display text-4xl font-semibold text-[#4D3423]">
          COAST Menu
        </h1>
        <p className="text-xs sm:text-sm text-[#786557]">
          Tap any item to add to your bag. No account needed.
        </p>
      </div>

      <MenuCatalog items={items} initialCategory={category ?? "all"} />
    </div>
  );
}
