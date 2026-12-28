import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="coast-container py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-[#EDE5D8] bg-white p-10 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">404</p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#4D3423]">
          Page not found
        </h1>
        <p className="text-sm text-[#786557]">
          Let&apos;s bring you back to our fresh menu or order tracker.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-full bg-[#5C1E2B] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Back Home
          </Link>
          <Link
            href="/menu"
            className="rounded-full border border-[#DFD3C0] px-5 py-2.5 text-xs font-semibold text-[#4D3423]"
          >
            View Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
