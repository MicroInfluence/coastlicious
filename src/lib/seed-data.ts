export type MenuCategory = "shawarma" | "smoothies" | "juice" | "fruit_salad";

export interface MenuItem {
  id: number;
  slug: string;
  name: string;
  category: MenuCategory;
  description: string;
  price_ngn: number;
  image_url: string;
  is_available: number;
  is_featured: number;
  sort_order: number;
}

export interface StoreSettings {
  id: number;
  business_name: string;
  tagline: string;
  whatsapp_phone: string;
  instagram_handle: string;
  tiktok_handle: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  delivery_fee_ngn: number;
  pickup_address: string;
  opening_hours: string;
}

export interface PollQuestion {
  question_key: string;
  prompt: string;
  option_a_label: string;
  option_b_label: string;
  option_a_count: number;
  option_b_count: number;
}

export const CATEGORY_META: Record<
  MenuCategory,
  { title: string; eyebrow: string; subtitle: string; tip?: string }
> = {
  shawarma: {
    title: "Shawarma",
    eyebrow: "THE GOOD STUFF",
    subtitle: "Wrapped up in something good.",
    tip: "Double sausage when you're extra hungry. Single sausage when you're keeping it classic. Either way, you're in good hands.",
  },
  smoothies: {
    title: "The smoothie bar",
    eyebrow: "SIP SOMETHING LOVELY",
    subtitle: "A little sunshine in a cup.",
  },
  juice: {
    title: "The juice bar",
    eyebrow: "SIP SOMETHING LOVELY",
    subtitle: "Fresh, simple and full of flavour.",
  },
  fruit_salad: {
    title: "Fruit salad",
    eyebrow: "FRESH FROM NATURE",
    subtitle: "Freshness, one spoonful at a time.",
  },
};

export const CATEGORY_ORDER: MenuCategory[] = ["shawarma", "smoothies", "juice", "fruit_salad"];

export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    slug: "chicken-shawarma-single",
    name: "Chicken shawarma · single sausage",
    category: "shawarma",
    description:
      "Spiced grilled chicken, crisp garden slaw, creamy garlic sauce, and one hearty grilled sausage wrapped in warm toasted flatbread.",
    price_ngn: 3500,
    image_url: "/images/menu/chicken-shawarma-single.jpg",
    is_available: 1,
    is_featured: 1,
    sort_order: 10,
  },
  {
    id: 2,
    slug: "chicken-shawarma-double",
    name: "Chicken shawarma · double sausage",
    category: "shawarma",
    description:
      "Our classic spiced chicken wrap loaded with double grilled sausages for extra hunger. Rich, saucy, and toasted golden.",
    price_ngn: 4000,
    image_url: "/images/menu/chicken-shawarma-double.jpg",
    is_available: 1,
    is_featured: 1,
    sort_order: 20,
  },
  {
    id: 3,
    slug: "beef-shawarma-single",
    name: "Beef shawarma · single sausage",
    category: "shawarma",
    description:
      "Tender seasoned beef strips, crunchy cabbage and carrots, house dressing, and a single grilled sausage folded into warm pita.",
    price_ngn: 3500,
    image_url: "/images/menu/beef-shawarma-single.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 30,
  },
  {
    id: 4,
    slug: "beef-shawarma-double",
    name: "Beef shawarma · double sausage",
    category: "shawarma",
    description:
      "Boldly seasoned grilled beef paired with two juicy sausages and creamy house sauce, wrapped up in something good.",
    price_ngn: 4000,
    image_url: "/images/menu/beef-shawarma-double.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 40,
  },
  {
    id: 5,
    slug: "watermelon-smoothie",
    name: "Watermelon smoothie",
    category: "smoothies",
    description:
      "Chilled ripe watermelon blended smooth and bright. A crisp, sun-soaked pour made to cool down a warm afternoon.",
    price_ngn: 1500,
    image_url: "/images/menu/watermelon-smoothie.jpg",
    is_available: 1,
    is_featured: 1,
    sort_order: 50,
  },
  {
    id: 6,
    slug: "pineapple-smoothie",
    name: "Pineapple smoothie",
    category: "smoothies",
    description:
      "Sweet golden pineapple whipped velvety and cold. A little tropical sunshine in a cup.",
    price_ngn: 1500,
    image_url: "/images/menu/pineapple-smoothie.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 60,
  },
  {
    id: 7,
    slug: "banana-smoothie",
    name: "Banana smoothie",
    category: "smoothies",
    description:
      "Naturally sweet ripe bananas blended silky and comforting. Smooth enough for breakfast, lunch, or whenever.",
    price_ngn: 1500,
    image_url: "/images/menu/banana-smoothie.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 70,
  },
  {
    id: 8,
    slug: "pineapple-juice",
    name: "Pineapple juice",
    category: "juice",
    description:
      "Freshly pressed golden pineapple juice. Bright, tangy, and chilled with zero fuss.",
    price_ngn: 1200,
    image_url: "/images/menu/pineapple-juice.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 80,
  },
  {
    id: 9,
    slug: "watermelon-juice",
    name: "Watermelon juice",
    category: "juice",
    description:
      "Pure, freshly pressed watermelon juice served ice-cold. Clean, light, and effortlessly refreshing.",
    price_ngn: 1200,
    image_url: "/images/menu/watermelon-juice.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 90,
  },
  {
    id: 10,
    slug: "fresh-fruit-salad",
    name: "Fresh fruit salad",
    category: "fruit_salad",
    description:
      "A generous chilled medley of crisp watermelon, sweet pineapple, ripe banana, and seasonal orchard fruit. Freshness, one spoonful at a time.",
    price_ngn: 2700,
    image_url: "/images/menu/fresh-fruit-salad.jpg",
    is_available: 1,
    is_featured: 1,
    sort_order: 100,
  },
];

export const SEED_STORE_SETTINGS: StoreSettings = {
  id: 1,
  business_name: "COAST",
  tagline: "Good food. Good moods. Good moments.",
  whatsapp_phone: "08142589822",
  instagram_handle: "@coastlicious.v",
  tiktok_handle: "@coastmj",
  bank_name: "Update Bank in Admin",
  bank_account_number: "0000000000",
  bank_account_name: "COAST Kitchen",
  delivery_fee_ngn: 1000,
  pickup_address: "Pickup details shared upon confirmation via WhatsApp (08142589822)",
  opening_hours: "Mon - Sun · 9:00 AM - 9:00 PM",
};

export const COASTLINE_POLL_META: Omit<PollQuestion, "option_a_count" | "option_b_count">[] = [
  {
    question_key: "q1_last_bite",
    prompt: "1. Is the last bite of shawarma the best bite?",
    option_a_label: "A. Absolutely.",
    option_b_label: "B. Every bite is the best bite.",
  },
  {
    question_key: "q2_smoothie_time",
    prompt: "2. Smoothie with breakfast, lunch or whenever?",
    option_a_label: "A. Breakfast person.",
    option_b_label: "B. Anytime is smoothie time.",
  },
  {
    question_key: "q3_one_bite",
    prompt: "3. When someone says “just one bite”…",
    option_a_label: "A. I share.",
    option_b_label: "B. I guard my plate politely.",
  },
  {
    question_key: "q4_double_sausage",
    prompt: "4. Double sausage: extra or essential?",
    option_a_label: "A. Extra.",
    option_b_label: "B. Essential. No further questions.",
  },
];
