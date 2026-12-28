import React from "react";
import Link from "next/link";
import { MessageCircle, Music2, Phone } from "lucide-react";
import { CoastLogo } from "./CoastLogo";
import { InstagramIcon } from "./SocialIcons";
import { buildWhatsAppUrl, normalizeSocialUrl } from "@/lib/format";
import { StoreSettings } from "@/lib/seed-data";

export function SiteFooter({ settings }: { settings: StoreSettings }) {
  const whatsappHref = buildWhatsAppUrl(settings.whatsapp_phone, "Hello COAST!");
  const instagramHref = normalizeSocialUrl(settings.instagram_handle, "instagram");
  const tiktokHref = normalizeSocialUrl(settings.tiktok_handle, "tiktok");

  return (
    <footer className="border-t border-[#DFD3C0] bg-[#EDE5D8]/50 text-[#4D3423]">
      <div className="coast-container py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <CoastLogo compact />
            <p className="mt-3 font-serif-display text-lg italic text-[#5C1E2B]">
              {settings.tagline}
            </p>
            <p className="mt-2 text-sm text-[#786557] leading-relaxed">
              A little escape, served fresh. Shawarma, smoothies, cold-pressed juice, and fresh
              fruit salad made to order without the wait.
            </p>
            <p className="mt-3 text-xs font-medium text-[#4D3423]">{settings.opening_hours}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#786557]">
              Navigate
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/menu" className="hover:text-[#5C1E2B] transition">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-[#5C1E2B] transition">
                  Guest Checkout
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#5C1E2B] transition">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#5C1E2B] transition">
                  Our Story &amp; Coastline
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#5C1E2B] transition">
                  Contact &amp; Pickup
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#786557]">
              Find Us &amp; Say Hello
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${settings.whatsapp_phone}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#5C1E2B] transition"
                >
                  <Phone className="h-4 w-4 text-[#5C1E2B]" />
                  <span>Call: {settings.whatsapp_phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#5C1E2B] transition"
                >
                  <MessageCircle className="h-4 w-4 text-[#5C1E2B]" />
                  <span>WhatsApp: {settings.whatsapp_phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#5C1E2B] transition"
                >
                  <InstagramIcon className="h-4 w-4 text-[#5C1E2B]" />
                  <span>Instagram: {settings.instagram_handle}</span>
                </a>
              </li>
              <li>
                <a
                  href={tiktokHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#5C1E2B] transition"
                >
                  <Music2 className="h-4 w-4 text-[#5C1E2B]" />
                  <span>TikTok: {settings.tiktok_handle}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#DFD3C0] pt-6 text-xs text-[#786557] sm:flex-row sm:items-center sm:justify-between">
          <p>COAST · GOOD FOOD. GOOD MOODS. GOOD MOMENTS.</p>
          <div className="flex items-center gap-4">
            <span>No account required to order</span>
            <Link href="/admin" className="hover:text-[#5C1E2B] underline underline-offset-4">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
