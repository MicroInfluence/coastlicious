import React from "react";
import type { Metadata } from "next";
import { TrackLookupClient } from "@/components/TrackLookupClient";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your COAST order with your tracking code or device history.",
};

export default function TrackPage() {
  return (
    <div className="coast-container py-10 space-y-6">
      <div className="mx-auto max-w-2xl text-center space-y-1.5">
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#4D3423]">
          Track Order
        </h1>
        <p className="text-sm text-[#786557]">
          Enter your tracking code or select a recent order saved on this device.
        </p>
      </div>

      <TrackLookupClient />
    </div>
  );
}
