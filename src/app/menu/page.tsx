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
    <div className="coast-container py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
          COAST MENU
        </p>
        <h1 className="font-serif-display text-5xl font-semibold text-[#4D3423]">
          No complicated decisions. Just good things.
        </h1>
        <p className="text-sm text-[#786557] leading-relaxed">
          Tap any dish to add it to your bag. Order as a guest in under a minute and track your
          order live with your personal tracking code.
        </p>
      </div>

      <MenuCatalog items={items} initialCategory={category ?? "all"} />
    </div>
  );
}
