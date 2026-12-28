import { getCloudflareEnv } from "./cloudflare";
import { OrderStatus } from "./format";
import {
  COASTLINE_POLL_META,
  MenuItem,
  PollQuestion,
  SEED_MENU_ITEMS,
  SEED_STORE_SETTINGS,
  StoreSettings,
} from "./seed-data";

export interface OrderItemRecord {
  id: number;
  order_id: number;
  menu_item_id: number | null;
  item_name: string;
  unit_price_ngn: number;
  quantity: number;
  line_total_ngn: number;
}

export interface OrderRecord {
  id: number;
  tracking_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  fulfillment_type: "pickup" | "delivery" | "in_shop";
  delivery_address: string | null;
  delivery_note: string | null;
  kitchen_note: string | null;
  subtotal_ngn: number;
  discount_ngn: number;
  promo_code: string | null;
  delivery_fee_ngn: number;
  total_ngn: number;
  status: OrderStatus;
  receipt_key: string | null;
  receipt_uploaded_at: string | null;
  review_note: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItemRecord[];
}

export async function getMenuItems(includeUnavailable = false): Promise<MenuItem[]> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    return includeUnavailable
      ? SEED_MENU_ITEMS
      : SEED_MENU_ITEMS.filter((item) => item.is_available === 1);
  }

  try {
    const query = includeUnavailable
      ? "SELECT * FROM menu_items ORDER BY sort_order ASC, id ASC"
      : "SELECT * FROM menu_items WHERE is_available = 1 ORDER BY sort_order ASC, id ASC";
    const res = await db.prepare(query).all<MenuItem>();
    if (res.results && res.results.length > 0) {
      return res.results;
    }
    return includeUnavailable
      ? SEED_MENU_ITEMS
      : SEED_MENU_ITEMS.filter((item) => item.is_available === 1);
  } catch {
    return includeUnavailable
      ? SEED_MENU_ITEMS
      : SEED_MENU_ITEMS.filter((item) => item.is_available === 1);
  }
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const { db } = await getCloudflareEnv();
  if (!db) {
    return SEED_STORE_SETTINGS;
  }

  try {
    const row = await db
      .prepare("SELECT * FROM store_settings WHERE id = 1")
      .first<Partial<StoreSettings>>();
    if (!row) return SEED_STORE_SETTINGS;
    return {
      ...SEED_STORE_SETTINGS,
      ...row,
      business_email: row.business_email || SEED_STORE_SETTINGS.business_email,
      maps_url: row.maps_url || SEED_STORE_SETTINGS.maps_url,
      accepting_orders: row.accepting_orders ?? 1,
      closed_message: row.closed_message || SEED_STORE_SETTINGS.closed_message,
    };
  } catch {
    return SEED_STORE_SETTINGS;
  }
}

export async function getOrderByTrackingCode(code: string): Promise<OrderRecord | null> {
  const { db } = await getCloudflareEnv();
  if (!db) return null;

  try {
    const order = await db
      .prepare("SELECT * FROM orders WHERE tracking_code = ?")
      .bind(code)
      .first<OrderRecord>();

    if (!order) return null;

    const itemsRes = await db
      .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC")
      .bind(order.id)
      .all<OrderItemRecord>();

    return {
      ...order,
      items: itemsRes.results ?? [],
    };
  } catch {
    return null;
  }
}

export async function getPollResults(): Promise<PollQuestion[]> {
  const { db } = await getCloudflareEnv();
  const countsMap = new Map<string, { a: number; b: number }>();

  if (db) {
    try {
      const res = await db
        .prepare("SELECT question_key, option_a_count, option_b_count FROM poll_votes")
        .all<{ question_key: string; option_a_count: number; option_b_count: number }>();
      for (const row of res.results ?? []) {
        countsMap.set(row.question_key, { a: row.option_a_count, b: row.option_b_count });
      }
    } catch {
      // Fallback to defaults
    }
  }

  return COASTLINE_POLL_META.map((meta) => {
    const counts = countsMap.get(meta.question_key) ?? { a: 12, b: 18 };
    return {
      ...meta,
      option_a_count: counts.a,
      option_b_count: counts.b,
    };
  });
}
