import React from "react";
import { CoastLogo } from "./CoastLogo";
import { StoreSettings } from "@/lib/seed-data";

export function SiteFooter({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="border-t border-[#DFD3C0] bg-[#EDE5D8]/50 text-[#4D3423]">
      <div className="coast-container py-9">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CoastLogo compact />
            <p className="mt-2 font-serif-display text-lg italic text-[#5C1E2B]">
              {settings.tagline}
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4D3423]">
            {settings.opening_hours}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-[#DFD3C0] pt-5 text-xs text-[#786557] sm:flex-row sm:items-center sm:justify-between">
          <p>COAST · GOOD FOOD. GOOD MOODS. GOOD MOMENTS.</p>
          <p>
            Designed by{" "}
            <a
              href="https://microinfluence.com.ng"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#4D3423] underline underline-offset-4 hover:text-[#5C1E2B]"
            >
              MicroInfluence
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
