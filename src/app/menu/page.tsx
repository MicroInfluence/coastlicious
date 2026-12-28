import React from "react";
import type { Metadata } from "next";
import { MenuCatalog } from "@/components/MenuCatalog";
import { getMenuItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore COAST shawarma, smoothies, cold-pressed fresh juice, and fresh fruit salad.",
};

export const dynamic = "force-dynamic";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, items] = await Promise.all([searchParams, getMenuItems(false)]);

  return (
    <div className="coast-container py-6 sm:py-8 space-y-5">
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
