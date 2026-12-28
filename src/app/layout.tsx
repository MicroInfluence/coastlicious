import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "COAST · A little escape, served fresh.",
    template: "%s · COAST",
  },
  description:
    "Order fresh shawarma, smoothies, cold-pressed juice, and fruit salad from COAST without creating an account. Track your order live with a personal tracking code.",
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
