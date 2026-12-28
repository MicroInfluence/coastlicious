"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Music2,
  Phone,
  ShoppingBag,
  X,
} from "lucide-react";
import { CoastLogo } from "./CoastLogo";
import { InstagramIcon } from "./SocialIcons";
import { useCart } from "./CartContext";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { buildWhatsAppUrl, normalizeSocialUrl } from "@/lib/format";
import { StoreSettings } from "@/lib/seed-data";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/track", label: "Track Order" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ settings }: { settings: StoreSettings }) {
  const pathname = usePathname();
  const { totalCount, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useBodyScrollLock(menuOpen);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const whatsappHref = buildWhatsAppUrl(settings.whatsapp_phone, "Hello COAST!");
  const instagramHref = normalizeSocialUrl(settings.instagram_handle, "instagram");
  const tiktokHref = normalizeSocialUrl(settings.tiktok_handle, "tiktok");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#EDE5D8] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="coast-container flex h-18 items-center justify-between gap-4">
          <Link href="/" className="focus:outline-none" aria-label="COAST Home">
            <CoastLogo compact />
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    active
                      ? "text-[#5C1E2B] underline underline-offset-8 decoration-2"
                      : "text-[#4D3423] hover:text-[#5C1E2B]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open bag with ${totalCount} items`}
              className="relative inline-flex items-center gap-2 rounded-full border border-[#DFD3C0] bg-white px-4 py-2 text-sm font-medium text-[#4D3423] hover:border-[#5C1E2B] hover:text-[#5C1E2B] transition"
            >
              <ShoppingBag className="h-4 w-4 text-[#5C1E2B]" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#5C1E2B] px-1.5 text-xs font-semibold text-white">
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center rounded-full border border-[#DFD3C0] bg-white p-2.5 text-[#4D3423] hover:bg-[#EDE5D8] transition"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 flex h-[100dvh] justify-end overscroll-none">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 touch-none bg-[#3B2A20]/45 backdrop-blur-[2px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative z-10 flex h-full max-h-[100dvh] w-full max-w-xs flex-col overflow-hidden border-l border-[#EDE5D8] bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#EDE5D8] px-6 py-4">
              <CoastLogo compact />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-[#786557] hover:bg-[#EDE5D8] hover:text-[#4D3423]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-6 py-5 pb-[calc(2rem+env(safe-area-inset-bottom))]"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => {
                  const active =
                    link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`rounded-xl px-4 py-2.5 text-base font-medium transition ${
                        active
                          ? "bg-[#5C1E2B] text-white"
                          : "text-[#4D3423] hover:bg-[#EDE5D8]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  href="/checkout"
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-base font-medium transition ${
                    pathname.startsWith("/checkout")
                      ? "bg-[#5C1E2B] text-white"
                      : "text-[#4D3423] hover:bg-[#EDE5D8]"
                  }`}
                >
                  Checkout
                </Link>
              </nav>

              <div className="mt-5 space-y-2.5 border-t border-[#EDE5D8] pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#786557]">
                  Find Us &amp; Say Hello
                </p>
                <a
                  href={`tel:${settings.whatsapp_phone}`}
                  className="flex items-center gap-3 rounded-xl border border-[#EDE5D8] bg-white px-3.5 py-2.5 text-sm text-[#4D3423] hover:border-[#5C1E2B]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#5C1E2B]" />
                  <span>{settings.whatsapp_phone}</span>
                </a>
                <a
                  href={`mailto:${settings.business_email}`}
                  className="flex items-center gap-3 rounded-xl border border-[#EDE5D8] bg-white px-3.5 py-2.5 text-sm text-[#4D3423] hover:border-[#5C1E2B]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#5C1E2B]" />
                  <span className="truncate">{settings.business_email}</span>
                </a>
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#EDE5D8] bg-white px-3.5 py-2.5 text-sm text-[#4D3423] hover:border-[#5C1E2B]"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#5C1E2B]" />
                  <span>Directions (Google Maps)</span>
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#EDE5D8] bg-white px-3.5 py-2.5 text-sm text-[#4D3423] hover:border-[#5C1E2B]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#5C1E2B]" />
                  <span>WhatsApp COAST</span>
                </a>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#EDE5D8] bg-white px-3.5 py-2.5 text-sm text-[#4D3423] hover:border-[#5C1E2B]"
                >
                  <InstagramIcon className="h-4 w-4 shrink-0 text-[#5C1E2B]" />
                  <span>Instagram {settings.instagram_handle}</span>
                </a>
                <a
                  href={tiktokHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#EDE5D8] bg-white px-3.5 py-2.5 text-sm text-[#4D3423] hover:border-[#5C1E2B]"
                >
                  <Music2 className="h-4 w-4 shrink-0 text-[#5C1E2B]" />
                  <span>TikTok {settings.tiktok_handle}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
