import React from "react";
import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Music2, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { InstagramIcon } from "@/components/SocialIcons";
import { getStoreSettings } from "@/lib/data";
import { buildWhatsAppUrl, normalizeSocialUrl } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, WhatsApp, or follow COAST. Find us and say hello.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_phone, "Hello COAST!");
  const instagramUrl = normalizeSocialUrl(settings.instagram_handle, "instagram");
  const tiktokUrl = normalizeSocialUrl(settings.tiktok_handle, "tiktok");

  return (
    <div className="coast-container py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
          UNTIL NEXT TIME · FIND US &amp; SAY HELLO
        </p>
        <h1 className="font-serif-display text-5xl font-semibold text-[#4D3423]">
          Don&apos;t be a stranger.
        </h1>
        <p className="font-serif-display text-xl italic text-[#786557]">
          The best little moments are even better when you come back for more, or bring someone
          along.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
              Direct Channels
            </h2>
            <a
              href={`tel:${settings.whatsapp_phone}`}
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 hover:border-[#5C1E2B] transition"
            >
              <Phone className="h-5 w-5 text-[#5C1E2B]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]">
                  Call / WhatsApp
                </p>
                <p className="text-sm font-semibold text-[#4D3423]">{settings.whatsapp_phone}</p>
              </div>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 hover:border-[#5C1E2B] transition"
            >
              <MessageCircle className="h-5 w-5 text-[#5C1E2B]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]">
                  WhatsApp Chat
                </p>
                <p className="text-sm font-semibold text-[#4D3423]">Message COAST directly</p>
              </div>
            </a>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 hover:border-[#5C1E2B] transition"
            >
              <InstagramIcon className="h-5 w-5 text-[#5C1E2B]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]">
                  Instagram
                </p>
                <p className="text-sm font-semibold text-[#4D3423]">{settings.instagram_handle}</p>
              </div>
            </a>

            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 hover:border-[#5C1E2B] transition"
            >
              <Music2 className="h-5 w-5 text-[#5C1E2B]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]">
                  TikTok
                </p>
                <p className="text-sm font-semibold text-[#4D3423]">{settings.tiktok_handle}</p>
              </div>
            </a>
          </div>

          <div className="rounded-3xl border border-[#EDE5D8] bg-white p-6 space-y-3">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]">
                  Pickup
                </p>
                <p className="text-sm text-[#4D3423]">{settings.pickup_address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#5C1E2B]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#786557]">
                  Opening Hours
                </p>
                <p className="text-sm text-[#4D3423]">{settings.opening_hours}</p>
              </div>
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
