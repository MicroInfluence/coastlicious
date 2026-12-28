export type MenuCategory = "shawarma" | "smoothies" | "juice" | "fruit_salad";

export interface MenuItem {
  id: number;
  slug: string;
  name: string;
  category: MenuCategory;
  portion_size: string;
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
  business_email: string;
  maps_url: string;
  instagram_handle: string;
  tiktok_handle: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  delivery_fee_ngn: number;
  pickup_address: string;
  opening_hours: string;
  accepting_orders: number;
  closed_message: string;
}

export interface PromoCodeRecord {
  id: number;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_ngn: number;
  max_uses: number | null;
  used_count: number;
  is_active: number;
  created_at: string;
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
    title: "Juice & Water",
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
    portion_size: "Regular Wrap · 1 Sausage",
    description:
      "Spiced grilled chicken, crisp cabbage and carrot slaw, garlic cream sauce, and 1 grilled sausage in toasted pita.",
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
    portion_size: "Double Wrap · 2 Sausages",
    description:
      "Loaded spiced grilled chicken wrap with double grilled sausages, garden slaw, and creamy garlic sauce.",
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
    portion_size: "Regular Wrap · 1 Sausage",
    description:
      "Seasoned seared beef strips, crunchy veggies, house dressing, and 1 grilled sausage in warm flatbread.",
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
    portion_size: "Double Wrap · 2 Sausages",
    description:
      "Hearty seared beef strips paired with 2 grilled sausages, crisp slaw, and rich house sauce.",
    price_ngn: 4000,
    image_url: "/images/menu/beef-shawarma-double.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 40,
  },
  {
    id: 11,
    slug: "jumbo-shawarma",
    name: "Jumbo shawarma",
    category: "shawarma",
    portion_size: "Jumbo Wrap · Chicken & Beef · 2 Sausages",
    description:
      "Our biggest loaded wrap stacked with spiced chicken and seared beef, double grilled sausages, crisp slaw, and creamy garlic sauce.",
    price_ngn: 5000,
    image_url: "/images/menu/jumbo-shawarma.jpg",
    is_available: 1,
    is_featured: 1,
    sort_order: 45,
  },
  {
    id: 5,
    slug: "watermelon-smoothie",
    name: "Watermelon smoothie",
    category: "smoothies",
    portion_size: "500ml Cup",
    description:
      "Thick chilled blend of ripe sweet watermelon poured fresh to order for a cool, hydrating sip.",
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
    portion_size: "500ml Cup",
    description:
      "Velvety cold-blended golden pineapple with natural tropical sweetness and smooth texture.",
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
    portion_size: "500ml Cup",
    description:
      "Creamy ripe banana blended chilled and silky for a rich, naturally sweet treat.",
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
    portion_size: "350ml Bottle",
    description:
      "100% freshly pressed golden pineapple juice, served ice-cold with bright citrusy finish.",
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
    portion_size: "350ml Bottle",
    description:
      "Pure cold-pressed ripe watermelon juice, light, crisp, and served chilled.",
    price_ngn: 1200,
    image_url: "/images/menu/watermelon-juice.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 90,
  },
  {
    id: 12,
    slug: "bottled-water",
    name: "Bottled water",
    category: "juice",
    portion_size: "500ml Bottle",
    description: "Pure chilled table water, sealed fresh and served ice-cold.",
    price_ngn: 300,
    image_url: "/images/menu/bottled-water.jpg",
    is_available: 1,
    is_featured: 0,
    sort_order: 95,
  },
  {
    id: 10,
    slug: "fresh-fruit-salad",
    name: "Fresh fruit salad",
    category: "fruit_salad",
    portion_size: "500ml Bowl",
    description:
      "Chilled bowl of fresh diced watermelon, sweet pineapple, banana slices, and seasonal fruit medley.",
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
  business_email: "coastmjay@gmail.com",
  maps_url: "https://maps.app.goo.gl/q6muov4yuPHrGq679",
  instagram_handle: "@coastlicious.v",
  tiktok_handle: "@coastmj",
  bank_name: "Moniepoint Microfinance Bank",
  bank_account_number: "5371181038",
  bank_account_name: "Muhammad Jamiu Habibullah",
  delivery_fee_ngn: 1000,
  pickup_address: "COAST Counter (Pickup & In-Shop)",
  opening_hours: "Daily · 3:00 PM - 11:00 PM",
  accepting_orders: 1,
  closed_message: "We are currently closed for orders. Check back during opening hours.",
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
