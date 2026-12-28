-- Migration: Store accepting_orders toggle, promo_codes table, and order promo discount columns

ALTER TABLE store_settings ADD COLUMN accepting_orders INTEGER NOT NULL DEFAULT 1;
ALTER TABLE store_settings ADD COLUMN closed_message TEXT NOT NULL DEFAULT 'We are currently closed for orders. Check back during opening hours.';

ALTER TABLE orders ADD COLUMN promo_code TEXT;
ALTER TABLE orders ADD COLUMN discount_ngn INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS promo_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  min_order_ngn INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
