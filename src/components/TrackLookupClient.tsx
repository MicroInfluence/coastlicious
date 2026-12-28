"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Search } from "lucide-react";
import { useCart } from "./CartContext";
import { formatNgn } from "@/lib/format";

export function TrackLookupClient() {
  const router = useRouter();
  const { recentOrders } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!/^CST-[A-Z0-9]{6}$/.test(cleaned)) {
      setError("Enter a valid COAST tracking code (for example: CST-7K9M2P).");
      return;
    }
    setError("");
    router.push(`/track/${cleaned}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-4 shadow-xs"
      >
        <label className="block space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            Enter Tracking Code
          </span>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#786557]" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CST-XXXXXX"
                maxLength={12}
                className="w-full rounded-full border border-[#DFD3C0] bg-[#FAF7F2] py-3 pl-11 pr-4 text-sm font-semibold uppercase tracking-widest text-[#4D3423] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#786557] focus:border-[#5C1E2B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5C1E2B] px-7 py-3 text-sm font-semibold text-white hover:bg-[#43131e] transition"
            >
              Track Order
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </label>
        {error && <p className="text-xs font-medium text-[#8E2430]">{error}</p>}
      </form>

      {recentOrders.length > 0 && (
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            <Clock className="h-4 w-4" />
            <span>Recent Orders on This Device</span>
          </div>
          <p className="text-xs text-[#786557]">
            Saved locally so you never need an account to check your order.
          </p>
          <div className="divide-y divide-[#EDE5D8]">
            {recentOrders.map((entry) => (
              <Link
                key={entry.trackingCode}
                href={`/track/${entry.trackingCode}`}
                className="flex items-center justify-between py-3.5 hover:text-[#5C1E2B] transition"
              >
                <div>
                  <p className="font-mono text-sm font-semibold text-[#4D3423]">
                    {entry.trackingCode}
                  </p>
                  <p className="text-xs text-[#786557]">
                    {entry.fulfillmentType === "delivery" ? "Delivery" : "Pickup"} ·{" "}
                    {formatNgn(entry.totalNgn)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1E2B]">
                  View Status
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
