import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Sparkles, UtensilsCrossed } from "lucide-react";
import { CoastLogo } from "@/components/CoastLogo";
import { MenuItemCard } from "@/components/MenuItemCard";
import { getMenuItems, getStoreSettings } from "@/lib/data";
import { formatNgn } from "@/lib/format";
import { CATEGORY_META, CATEGORY_ORDER } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [menuItems, settings] = await Promise.all([
    getMenuItems(false),
    getStoreSettings(),
  ]);

  const featuredItems = menuItems.filter((item) => item.is_featured === 1).slice(0, 4);
  const showcaseItems = featuredItems.length > 0 ? featuredItems : menuItems.slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#EDE5D8]">
        <div className="coast-container grid items-center gap-10 py-12 md:grid-cols-12 md:py-18">
          <div className="md:col-span-6 space-y-6">
            <div className="space-y-3">
              <h1 className="font-serif-display text-5xl font-semibold leading-[1.05] text-[#4D3423] sm:text-6xl">
                A little escape,{" "}
                <span className="italic font-normal text-[#5C1E2B]">served fresh.</span>
              </h1>
              <p className="font-serif-display text-2xl italic text-[#786557]">
                Come for the cravings. Stay for the feeling.
              </p>
            </div>

            <p className="max-w-lg text-base leading-relaxed text-[#4D3423]/90">
              Hand-wrapped shawarma, chilled smoothies, cold-pressed juice, and fresh fruit salad
              made to order. Pick your favourites, transfer directly, and follow every step with
              your personal tracking code.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#43131e] transition"
              >
                Order from Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-full border border-[#4D3423]/25 bg-white px-6 py-3.5 text-sm font-semibold text-[#4D3423] hover:border-[#5C1E2B] hover:text-[#5C1E2B] transition"
              >
                Track an Order
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#786557]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#5C1E2B]" />
                {settings.opening_hours}
              </span>
              <span>Pickup &amp; Delivery ({formatNgn(settings.delivery_fee_ngn)} delivery)</span>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#DFD3C0] bg-white p-2.5 shadow-xl">
              <img
                src="/images/hero-coast.jpg"
                alt="COAST fresh shawarma, smoothies, and fruit salad spread"
                className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Jump Strip */}
      <section className="border-b border-[#EDE5D8] bg-white">
        <div className="coast-container py-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const count = menuItems.filter((i) => i.category === cat).length;
              return (
                <Link
                  key={cat}
                  href={`/menu?category=${cat}`}
                  className="group flex items-center justify-between rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] px-5 py-4 transition hover:border-[#5C1E2B] hover:bg-white"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
                      {meta.eyebrow}
                    </p>
                    <p className="mt-0.5 font-serif-display text-2xl font-semibold text-[#4D3423]">
                      {meta.title}
                    </p>
                    <p className="text-xs text-[#786557]">{count} fresh options</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#786557] transition group-hover:translate-x-1 group-hover:text-[#5C1E2B]" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Menu */}
      <section className="coast-container py-16 space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
              THE GOOD STUFF
            </p>
            <h2 className="mt-1 font-serif-display text-4xl font-semibold text-[#4D3423]">
              House Favourites
            </h2>
            <p className="mt-1 text-sm text-[#786557]">
              No complicated decisions. Just good things made fresh when you order.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C1E2B] hover:underline underline-offset-4"
          >
            View full menu ({menuItems.length} items)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {showcaseItems.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* The Little Pairing Guide */}
      <section className="border-y border-[#EDE5D8] bg-white">
        <div className="coast-container py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
              THE LITTLE PAIRING GUIDE
            </p>
            <h2 className="mt-2 font-serif-display text-4xl font-semibold text-[#4D3423]">
              Pick your mood
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-[#EDE5D8] bg-[#FAF7F2] p-6 space-y-2.5">
              <Sparkles className="h-5 w-5 text-[#5C1E2B]" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
                Need a refreshing pause?
              </h3>
              <p className="text-sm leading-relaxed text-[#786557]">
                Try a watermelon smoothie ({formatNgn(1500)}) or fresh watermelon juice (
                {formatNgn(1200)}).
              </p>
            </div>

            <div className="rounded-3xl border border-[#EDE5D8] bg-[#FAF7F2] p-6 space-y-2.5">
              <UtensilsCrossed className="h-5 w-5 text-[#5C1E2B]" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
                Want something bright &amp; tropical?
              </h3>
              <p className="text-sm leading-relaxed text-[#786557]">
                Pineapple smoothie ({formatNgn(1500)}) or cold-pressed pineapple juice (
                {formatNgn(1200)}) is calling.
              </p>
            </div>

            <div className="rounded-3xl border border-[#EDE5D8] bg-[#FAF7F2] p-6 space-y-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#5C1E2B]" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#4D3423]">
                Feeling like a proper treat?
              </h3>
              <p className="text-sm leading-relaxed text-[#786557]">
                Make it a shawarma moment, or add a bowl of fresh fruit salad ({formatNgn(2700)}).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Guest Ordering Works */}
      <section className="coast-container py-16">
        <div className="grid gap-10 rounded-[2rem] border border-[#DFD3C0] bg-[#EDE5D8]/45 p-8 md:grid-cols-12 md:p-12">
          <div className="md:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
                OUR LITTLE PROMISE
              </p>
              <h2 className="mt-2 font-serif-display text-4xl font-semibold leading-tight text-[#4D3423]">
                Fresh moments. Generous flavour. Zero sign-up friction.
              </h2>
              <p className="mt-4 font-serif-display text-xl italic text-[#5C1E2B]">
                “Good food has a way of making an ordinary moment feel a little special.”
              </p>
            </div>
            <CoastLogo className="self-start" />
          </div>

          <div className="md:col-span-7 grid gap-4">
            <div className="rounded-2xl bg-white p-5 border border-[#EDE5D8]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
                Step 01 · Build Your Bag
              </p>
              <p className="mt-1 text-sm text-[#4D3423]">
                Choose shawarma, smoothies, juice, or fresh fruit salad and select Pickup or
                Delivery. No passwords or accounts required.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-[#EDE5D8]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
                Step 02 · Transfer &amp; Upload Receipt
              </p>
              <p className="mt-1 text-sm text-[#4D3423]">
                Make a quick bank transfer using the exact total shown at checkout and upload your
                transfer screenshot or PDF receipt directly on your order page.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 border border-[#EDE5D8]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
                Step 03 · Follow Your Tracking Code
              </p>
              <p className="mt-1 text-sm text-[#4D3423]">
                Every order receives a unique <code className="font-semibold">CST-XXXXXX</code>{" "}
                code saved automatically to this device so you can watch it go from kitchen to
                pickup or delivery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
