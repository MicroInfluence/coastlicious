import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getMenuItems, getStoreSettings } from "@/lib/data";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const baseUrl = process.env.APP_URL || "https://coastlicious.com";

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "COAST · Fresh Shawarma, Smoothies, Juice & Fruit Salad",
    template: "%s · COAST",
  },
  description:
    "Order fresh shawarma, chilled smoothies, cold-pressed juice, and fruit salad from COAST. Fast delivery, pickup, or in-shop ordering with live order tracking.",
  keywords: [
    "COAST",
    "Coastlicious",
    "shawarma",
    "jumbo shawarma",
    "chicken shawarma",
    "beef shawarma",
    "smoothies",
    "fresh juice",
    "fruit salad",
    "order shawarma online",
    "food delivery",
  ],
  authors: [{ name: "COAST", url: baseUrl }],
  creator: "COAST",
  publisher: "COAST",
  category: "food",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    siteName: "COAST",
    title: "COAST · Fresh Shawarma, Smoothies, Juice & Fruit Salad",
    description:
      "Order fresh shawarma, chilled smoothies, cold-pressed juice, and fruit salad from COAST. Fast delivery, pickup, or in-shop ordering with live order tracking.",
    images: [
      {
        url: "/images/og-coast-logo.png?v=2",
        width: 1200,
        height: 630,
        alt: "COAST · A little escape, served fresh.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "COAST · Fresh Shawarma, Smoothies, Juice & Fruit Salad",
    description:
      "Fresh shawarma, smoothies, cold-pressed juice, and fruit salad made to order.",
    images: ["/images/og-coast-logo.png?v=2"],
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#5C1E2B",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, menuItems] = await Promise.all([
    getStoreSettings(),
    getMenuItems(false),
  ]);

  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#3B2A20]">
        <CartProvider>
          <SiteHeader settings={settings} />
          <main className="flex-1">{children}</main>
          <SiteFooter settings={settings} />
          <CartDrawer pairingSuggestions={menuItems} />
        </CartProvider>
      </body>
    </html>
  );
}
