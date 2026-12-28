import type { MenuCategory, MenuItem, StoreSettings } from "./seed-data";

export const SITE_URL = (process.env.APP_URL || "https://coastlicious.com").replace(/\/+$/, "");

const MENU_SECTION_DEFS: ReadonlyArray<{ key: MenuCategory; name: string }> = [
  { key: "shawarma", name: "Shawarma" },
  { key: "smoothies", name: "The smoothie bar" },
  { key: "juice", name: "Juice & Water" },
  { key: "fruit_salad", name: "Fruit salad" },
];

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function formatE164Ng(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`;
  }
  if (digits.startsWith("234") && digits.length === 13) {
    return `+${digits}`;
  }
  return phone.trim();
}

function formatSocialUrl(handle: string, platform: "instagram" | "tiktok"): string {
  const clean = handle.trim().replace(/^@/, "");
  if (clean.startsWith("https://")) return clean;
  return platform === "instagram"
    ? `https://instagram.com/${clean}`
    : `https://tiktok.com/@${clean}`;
}

export function buildRestaurantJsonLd(settings: StoreSettings): Record<string, unknown> {
  const sameAs = [
    formatSocialUrl(settings.instagram_handle, "instagram"),
    formatSocialUrl(settings.tiktok_handle, "tiktok"),
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: settings.business_name,
        alternateName: "Coastlicious",
        description: settings.tagline,
        inLanguage: "en-NG",
      },
      {
        "@type": "FastFoodRestaurant",
        "@id": `${SITE_URL}/#restaurant`,
        name: settings.business_name,
        alternateName: "Coastlicious",
        url: SITE_URL,
        logo: absoluteUrl("/images/coast-logo.png"),
        image: [
          absoluteUrl("/images/hero-coast.jpg"),
          absoluteUrl("/images/og-coast-logo.png?v=2"),
        ],
        description:
          "Fresh shawarma, chilled smoothies, cold-pressed juice, and fruit salad made to order. Guest checkout with live tracking.",
        telephone: formatE164Ng(settings.whatsapp_phone),
        email: settings.business_email,
        priceRange: "₦300 - ₦5,000",
        currenciesAccepted: "NGN",
        paymentAccepted: "Bank Transfer",
        servesCuisine: ["Shawarma", "Smoothies", "Fresh Juice", "Fruit Salad"],
        hasMap: settings.maps_url,
        sameAs,
        hasMenu: absoluteUrl("/menu"),
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "15:00",
            closes: "23:00",
          },
        ],
        potentialAction: {
          "@type": "OrderAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: absoluteUrl("/menu"),
            actionPlatform: [
              "http://schema.org/DesktopWebPlatform",
              "http://schema.org/MobileWebPlatform",
            ],
          },
          deliveryMethod: [
            "http://purl.org/goodrelations/v1#DeliveryModeOwnFleet",
            "http://purl.org/goodrelations/v1#DeliveryModePickUp",
          ],
        },
      },
    ],
  };
}

export function buildMenuJsonLd(items: MenuItem[]): Record<string, unknown> {
  const available = items.filter((item) => item.is_available === 1);
  const sections = MENU_SECTION_DEFS.map((section) => {
    const sectionItems = available.filter((item) => item.category === section.key);
    if (sectionItems.length === 0) return null;
    return {
      "@type": "MenuSection",
      name: section.name,
      hasMenuItem: sectionItems.map((item) => ({
        "@type": "MenuItem",
        name: item.name,
        description: item.portion_size
          ? `${item.portion_size}. ${item.description}`
          : item.description,
        image: absoluteUrl(item.image_url),
        offers: {
          "@type": "Offer",
          price: item.price_ngn,
          priceCurrency: "NGN",
          availability: "https://schema.org/InStock",
        },
      })),
    };
  }).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "COAST Menu",
    url: absoluteUrl("/menu"),
    hasMenuSection: sections,
  };
}

export function buildBreadcrumbJsonLd(
  crumbs: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}
