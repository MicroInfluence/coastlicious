import React from "react";
import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Music2, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { InstagramIcon } from "@/components/SocialIcons";
import { getStoreSettings } from "@/lib/data";
import { buildWhatsAppUrl, normalizeSocialUrl } from "@/lib/format";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Visit COAST Daily from 3:00 PM to 11:00 PM, view directions on Google Maps, or reach us via phone, email, WhatsApp, Instagram, and TikTok.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    url: "/contact",
    title: "Contact & Location · COAST",
    description:
      "Find COAST hours, Google Maps directions, phone, email, and social channels.",
  },
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_phone, "Hello COAST!");
  const instagramUrl = normalizeSocialUrl(settings.instagram_handle, "instagram");
  const tiktokUrl = normalizeSocialUrl(settings.tiktok_handle, "tiktok");

  return (
    <div className="coast-container py-10 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" },
            ])
          ),
        }}
      />
      <div className="max-w-xl space-y-1.5">
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#4D3423]">
          Don&apos;t be a stranger.
        </h1>
        <p className="text-sm text-[#786557]">
          Need help with a delayed order, bulk request, or catering? Reach out below.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
            <a
              href={`tel:${settings.whatsapp_phone}`}
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-3.5 hover:border-[#5C1E2B] transition"
            >
              <Phone className="h-4 w-4 text-[#5C1E2B]" />
              <span className="text-sm font-semibold text-[#4D3423]">
                Call: {settings.whatsapp_phone}
              </span>
            </a>

            <a
              href={`mailto:${settings.business_email}`}
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-3.5 hover:border-[#5C1E2B] transition"
            >
              <Mail className="h-4 w-4 text-[#5C1E2B]" />
              <span className="text-sm font-semibold text-[#4D3423]">
                Email: {settings.business_email}
              </span>
            </a>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-3.5 hover:border-[#5C1E2B] transition"
            >
              <InstagramIcon className="h-4 w-4 text-[#5C1E2B]" />
              <span className="text-sm font-semibold text-[#4D3423]">
                Instagram: {settings.instagram_handle}
              </span>
            </a>

            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-3.5 hover:border-[#5C1E2B] transition"
            >
              <Music2 className="h-4 w-4 text-[#5C1E2B]" />
              <span className="text-sm font-semibold text-[#4D3423]">
                TikTok: {settings.tiktok_handle}
              </span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-white p-3.5 hover:border-[#5C1E2B] transition"
            >
              <MessageCircle className="h-4 w-4 text-[#786557]" />
              <span className="text-xs font-medium text-[#786557]">
                WhatsApp Support (delays or special inquiries)
              </span>
            </a>
          </div>

          <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3 text-sm">
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-[#4D3423] hover:text-[#5C1E2B] transition"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1E2B]" />
              <span className="flex-1 underline underline-offset-4">
                {settings.pickup_address} (View on Google Maps)
              </span>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#786557]" />
            </a>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#5C1E2B]" />
              <span className="text-[#4D3423]">{settings.opening_hours}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
