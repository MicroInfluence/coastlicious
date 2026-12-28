import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";
import { getMenuItems, getStoreSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your COAST guest order without creating an account.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [settings, menuItems] = await Promise.all([
    getStoreSettings(),
    getMenuItems(false),
  ]);

  return (
    <div className="coast-container py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
          GUEST ORDERING
        </p>
        <h1 className="font-serif-display text-5xl font-semibold text-[#4D3423]">
          Checkout
        </h1>
        <p className="text-sm text-[#786557]">
          No sign-up needed. Place your order, transfer the total, and track everything with your
          tracking code.
        </p>
      </div>

      <CheckoutClient settings={settings} menuItems={menuItems} />
    </div>
  );
}
