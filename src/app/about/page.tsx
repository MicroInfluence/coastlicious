import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { CoastlinePoll } from "@/components/CoastlinePoll";
import { getPollResults } from "@/lib/data";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "The story behind COAST: fresh shawarma, chilled smoothies, cold-pressed juice, and fruit salad made to order.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    url: "/about",
    title: "Our Story · COAST",
    description:
      "Good food. Good moods. Good moments. Discover what makes COAST worth stopping for.",
  },
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const pollQuestions = await getPollResults();

  return (
    <div className="coast-container py-10 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Our Story", path: "/about" },
            ])
          ),
        }}
      />
      <section className="grid gap-8 rounded-3xl border border-[#EDE5D8] bg-white p-7 md:grid-cols-12 md:p-10">
        <div className="md:col-span-7 space-y-4">
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#4D3423]">
            Welcome to COAST.
          </h1>
          <p className="font-serif-display text-2xl italic text-[#5C1E2B]">
            We&apos;re glad you found your way here.
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-[#4D3423]/90">
            Whether you&apos;re here for a quick bite, a refreshing drink, or a little treat,
            there&apos;s room for you at our table.
          </p>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#43131e] transition"
          >
            Explore Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="md:col-span-5 flex flex-col justify-between gap-4 rounded-2xl border border-[#DFD3C0] bg-[#FAF7F2] p-6">
          <blockquote className="font-serif-display text-xl italic leading-snug text-[#5C1E2B]">
            “Good food has a way of making an ordinary moment feel a little special.”
          </blockquote>
          <p className="font-serif-display text-2xl font-semibold leading-tight text-[#4D3423]">
            Fresh moments. Generous flavour. A welcoming place to pause.
          </p>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-7 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            THE CURIOUS CORNER
          </p>
          <p className="text-sm leading-relaxed text-[#786557]">
            Watermelon is made up mostly of water, which is one reason it feels so refreshing on a
            warm day. A lovely reminder that simple things can be brilliant.
          </p>
        </div>

        <div className="rounded-3xl border border-[#DFD3C0] bg-[#EDE5D8]/55 p-7 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            A NOTE FOR TODAY
          </p>
          <p className="font-serif-display text-xl italic leading-relaxed text-[#4D3423]">
            Sometimes a good meal, a kind word, and a few quiet minutes are more than enough.
          </p>
        </div>
      </section>

      <CoastlinePoll initialQuestions={pollQuestions} />
    </div>
  );
}
