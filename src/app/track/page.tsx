import React from "react";
import type { Metadata } from "next";
import { TrackLookupClient } from "@/components/TrackLookupClient";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Track your COAST order without logging in using your tracking code.",
};

export default function TrackPage() {
  return (
    <div className="coast-container py-12 space-y-8">
      <div className="mx-auto max-w-2xl text-center space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
          LIVE ORDER STATUS
        </p>
        <h1 className="font-serif-display text-5xl font-semibold text-[#4D3423]">
          Track your COAST order
        </h1>
        <p className="text-sm text-[#786557]">
          Enter your <code className="font-semibold text-[#4D3423]">CST-XXXXXX</code> code to see
          real-time progress or upload your payment transfer receipt.
        </p>
      </div>

      <TrackLookupClient />
    </div>
  );
}
