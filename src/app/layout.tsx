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

const baseUrl = process.env.APP_URL || "https://coast.microinfluence.com.ng";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "COAST · A little escape, served fresh.",
    template: "%s · COAST",
  },
  description:
    "Order fresh shawarma, smoothies, cold-pressed juice, and fruit salad from COAST without creating an account. Track your order live with a personal tracking code.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/images/hero-coast.jpg",
  },
  openGraph: {
    type: "website",
    siteName: "COAST",
    title: "COAST · A little escape, served fresh.",
    description:
      "Fresh shawarma, smoothies, cold-pressed juice, and fruit salad made to order. Guest checkout with live tracking code.",
    images: [
      {
        url: "/images/hero-coast.jpg",
        width: 1200,
        height: 900,
        alt: "COAST fresh shawarma, smoothies, and fruit salad spread",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "COAST · A little escape, served fresh.",
    description:
      "Fresh shawarma, smoothies, cold-pressed juice, and fruit salad made to order.",
    images: ["/images/hero-coast.jpg"],
  },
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
