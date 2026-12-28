import type { MetadataRoute } from "next";
import { SEED_MENU_ITEMS } from "@/lib/seed-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.APP_URL || "https://coastlicious.com").replace(/\/+$/, "");
  const now = new Date();
  const menuImages = SEED_MENU_ITEMS.map((item) => `${baseUrl}${item.image_url}`);

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
      images: [
        `${baseUrl}/images/hero-coast.jpg`,
        `${baseUrl}/images/og-coast-logo.png?v=2`,
      ],
    },
    {
      url: `${baseUrl}/menu`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
      images: menuImages,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/track`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ];
}
