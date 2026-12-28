import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { CoastlinePoll } from "@/components/CoastlinePoll";
import { getPollResults } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Story",
  description: "Welcome to COAST: Good food. Good moods. Good moments.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const pollQuestions = await getPollResults();

  return (
    <div className="coast-container py-12 space-y-12">
      <section className="grid gap-10 rounded-[2rem] border border-[#EDE5D8] bg-white p-8 md:grid-cols-12 md:p-12">
        <div className="md:col-span-7 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
            A SEAT AT OUR TABLE
          </p>
          <h1 className="font-serif-display text-5xl font-semibold text-[#4D3423]">
            Welcome to COAST.
          </h1>
          <p className="font-serif-display text-2xl italic text-[#5C1E2B]">
            We&apos;re glad you found your way here.
          </p>
          <p className="text-base leading-relaxed text-[#4D3423]/90">
            Some days are busy. Some are beautiful. Some are simply a lot. Whatever kind of day
            you&apos;re having, we hope this little stop gives you something good to look forward
            to.
          </p>
          <p className="text-base leading-relaxed text-[#4D3423]/90">
            Come hungry, take your time, and make yourself comfortable. Whether you&apos;re here
            for a quick bite, a refreshing drink or a little treat, there&apos;s room for you at
            our table.
          </p>
          <div className="pt-2">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#43131e] transition"
            >
              Explore the Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col justify-between gap-6 rounded-3xl border border-[#DFD3C0] bg-[#FAF7F2] p-7">
          <blockquote className="font-serif-display text-2xl italic leading-snug text-[#5C1E2B]">
            “Good food has a way of making an ordinary moment feel a little special.”
          </blockquote>
          <div className="border-t border-[#DFD3C0] pt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
              OUR LITTLE PROMISE
            </p>
            <p className="font-serif-display text-3xl font-semibold leading-tight text-[#4D3423]">
              Fresh moments. Generous flavour. A welcoming place to pause.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#EDE5D8] bg-white p-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
            A LITTLE SOMETHING · THE CURIOUS CORNER
          </p>
          <h2 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
            Tiny food fact, big conversation starter.
          </h2>
          <p className="text-sm leading-relaxed text-[#786557]">
            Watermelon is made up mostly of water, which is one reason it feels so refreshing on a
            warm day. A lovely reminder that simple things can be brilliant.
          </p>
        </div>

        <div className="rounded-3xl border border-[#DFD3C0] bg-[#EDE5D8]/55 p-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
            A NOTE FOR TODAY
          </p>
          <p className="font-serif-display text-2xl italic leading-relaxed text-[#4D3423]">
            You don&apos;t have to turn every day into something extraordinary. Sometimes a good
            meal, a kind word and a few quiet minutes are more than enough.
          </p>
          <p className="text-xs text-[#786557]">
            Pass this page to someone who needs a little reminder to take a breather.
          </p>
        </div>
      </section>

      <CoastlinePoll initialQuestions={pollQuestions} />
    </div>
  );
}
