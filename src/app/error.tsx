"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="coast-container py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-[#EDE5D8] bg-white p-10 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
          Something paused
        </p>
        <h1 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
          We hit a small snag
        </h1>
        <p className="text-sm text-[#786557]">
          Try refreshing this page or return to the menu.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#5C1E2B] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Try Again
          </button>
          <Link
            href="/menu"
            className="rounded-full border border-[#DFD3C0] px-5 py-2.5 text-xs font-semibold text-[#4D3423]"
          >
            Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
