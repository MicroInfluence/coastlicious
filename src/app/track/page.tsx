import React from "react";
import type { Metadata } from "next";
import { TrackLookupClient } from "@/components/TrackLookupClient";
import { getMenuItems } from "@/lib/data";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Track Order",
  description:
    "Track your COAST order live using your CST tracking code or your recent device history, with one-tap Order Again.",
  alternates: {
    canonical: "/track",
  },
  openGraph: {
    url: "/track",
    title: "Track Order · COAST",
    description:
      "Check live COAST order status and payment confirmation with your tracking code.",
  },
};

export const dynamic = "force-dynamic";

export default async function TrackPage() {
  const menuItems = await getMenuItems(false);

  return (
    <div className="coast-container py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Track Order", path: "/track" },
            ])
          ),
        }}
      />
      <div className="mx-auto max-w-2xl text-center space-y-1.5">
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#4D3423]">
          Track Order
        </h1>
        <p className="text-sm text-[#786557]">
          Enter your tracking code or tap a recent order saved on this device.
        </p>
      </div>

      <TrackLookupClient menuItems={menuItems} />
    </div>
  );
}
