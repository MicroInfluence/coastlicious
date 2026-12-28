import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Clock, Sparkles, UtensilsCrossed } from "lucide-react";
import { CoastLogo } from "@/components/CoastLogo";
import { MenuItemCard } from "@/components/MenuItemCard";
import { getMenuItems, getStoreSettings } from "@/lib/data";
import { formatNgn } from "@/lib/format";
import { CATEGORY_META, CATEGORY_ORDER } from "@/lib/seed-data";
import { buildRestaurantJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
  },
};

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildRestaurantJsonLd(settings)),
        }}
      />
      {/* Hero */}
      <section className="border-b border-[#EDE5D8]">
        <div className="coast-container grid items-center gap-8 py-10 md:grid-cols-12 md:py-14">
          <div className="md:col-span-6 space-y-5">
            <div className="space-y-2">
              <h1 className="font-serif-display text-5xl font-semibold leading-[1.05] text-[#4D3423] sm:text-6xl">
                A little escape,{" "}
                <span className="italic font-normal text-[#5C1E2B]">served fresh.</span>
              </h1>
              <p className="font-serif-display text-2xl italic text-[#786557]">
                Come for the cravings. Stay for the feeling.
              </p>
            </div>

            <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#4D3423]/90">
              Shawarma, smoothies, fresh juice, and fruit salad. Order online, pay and track
              everything here, no account needed.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#43131e] transition"
              >
                Order Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-full border border-[#4D3423]/25 bg-white px-6 py-3 text-sm font-semibold text-[#4D3423] hover:border-[#5C1E2B] hover:text-[#5C1E2B] transition"
              >
                Track Order
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-[#786557]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#5C1E2B]" />
                {settings.opening_hours}
              </span>
              <span>Delivery · Pickup · In-Shop</span>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#DFD3C0] bg-white p-2 shadow-lg">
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
        <div className="coast-container py-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const count = menuItems.filter((i) => i.category === cat).length;
              return (
                <Link
                  key={cat}
                  href={`/menu?category=${cat}`}
                  className="group flex items-center justify-between rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] px-4 py-3.5 transition hover:border-[#5C1E2B] hover:bg-white"
                >
                  <div>
                    <p className="font-serif-display text-xl sm:text-2xl font-semibold text-[#4D3423]">
                      {meta.title}
                    </p>
                    <p className="text-xs text-[#786557]">{count} items</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#786557] transition group-hover:translate-x-1 group-hover:text-[#5C1E2B]" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Menu */}
      <section className="coast-container py-12 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#4D3423]">
            House Favourites
          </h2>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5C1E2B] hover:underline underline-offset-4"
          >
            Full menu ({menuItems.length})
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
        <div className="coast-container py-12">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
              THE LITTLE PAIRING GUIDE
            </p>
            <h2 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-[#4D3423]">
              Pick your mood
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-5 space-y-1.5">
              <Sparkles className="h-5 w-5 text-[#5C1E2B]" />
              <h3 className="font-serif-display text-xl font-semibold text-[#4D3423]">
                Need a refreshing pause?
              </h3>
              <p className="text-xs sm:text-sm text-[#786557]">
                Watermelon smoothie ({formatNgn(1500)}) or watermelon juice ({formatNgn(1200)}).
              </p>
            </div>

            <div className="rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-5 space-y-1.5">
              <UtensilsCrossed className="h-5 w-5 text-[#5C1E2B]" />
              <h3 className="font-serif-display text-xl font-semibold text-[#4D3423]">
                Bright &amp; tropical?
              </h3>
              <p className="text-xs sm:text-sm text-[#786557]">
                Pineapple smoothie ({formatNgn(1500)}) or pineapple juice ({formatNgn(1200)}).
              </p>
            </div>

            <div className="rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-5 space-y-1.5">
              <CheckCircle2 className="h-5 w-5 text-[#5C1E2B]" />
              <h3 className="font-serif-display text-xl font-semibold text-[#4D3423]">
                Proper treat?
              </h3>
              <p className="text-xs sm:text-sm text-[#786557]">
                Grab a shawarma wrap and add fresh fruit salad ({formatNgn(2700)}).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Ordering Works */}
      <section className="coast-container py-12">
        <div className="grid gap-8 rounded-3xl border border-[#DFD3C0] bg-[#EDE5D8]/45 p-7 md:grid-cols-12 md:p-10">
          <div className="md:col-span-5 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold leading-tight text-[#4D3423]">
                Order &amp; track without creating an account.
              </h2>
              <p className="mt-2 font-serif-display text-lg italic text-[#5C1E2B]">
                No passwords, no sign-ups. Everything happens right here.
              </p>
            </div>
            <CoastLogo className="self-start" />
          </div>

          <div className="md:col-span-7 grid gap-3">
            <div className="rounded-2xl bg-white p-4 border border-[#EDE5D8]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
                01 · Pick &amp; Choose Fulfillment
              </p>
              <p className="mt-0.5 text-sm text-[#4D3423]">
                Add items and choose Delivery, Pickup, or In-Shop.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-[#EDE5D8]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
                02 · Transfer &amp; Upload Receipt
              </p>
              <p className="mt-0.5 text-sm text-[#4D3423]">
                Send your bank transfer and upload the receipt directly on your order page.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-[#EDE5D8]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C1E2B]">
                03 · Track Live Anytime
              </p>
              <p className="mt-0.5 text-sm text-[#4D3423]">
                Your <code className="font-semibold">CST-XXXXXX</code> code saves to this device so
                you can revisit <Link href="/track" className="underline text-[#5C1E2B]">Track Order</Link> anytime.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
