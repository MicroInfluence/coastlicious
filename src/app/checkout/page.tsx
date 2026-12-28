import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";
import { getMenuItems, getStoreSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your COAST order.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [settings, menuItems] = await Promise.all([
    getStoreSettings(),
    getMenuItems(false),
  ]);

  return (
    <div className="coast-container py-8 sm:py-10 space-y-6">
      <h1 className="font-serif-display text-4xl font-semibold text-[#4D3423]">
        Checkout
      </h1>
      <CheckoutClient settings={settings} menuItems={menuItems} />
    </div>
  );
}
