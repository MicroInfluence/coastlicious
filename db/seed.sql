-- COAST Initial Seed Data (Idempotent)

INSERT OR IGNORE INTO menu_items (
  slug, name, category, description, price_ngn, image_url, is_available, is_featured, sort_order
) VALUES
  (
    'chicken-shawarma-single',
    'Chicken shawarma · single sausage',
    'shawarma',
    'Spiced grilled chicken, crisp garden slaw, creamy garlic sauce, and one hearty grilled sausage wrapped in warm toasted flatbread.',
    3500,
    '/images/menu/chicken-shawarma-single.jpg',
    1,
    1,
    10
  ),
  (
    'chicken-shawarma-double',
    'Chicken shawarma · double sausage',
    'shawarma',
    'Our classic spiced chicken wrap loaded with double grilled sausages for extra hunger. Rich, saucy, and toasted golden.',
    4000,
    '/images/menu/chicken-shawarma-double.jpg',
    1,
    1,
    20
  ),
  (
    'beef-shawarma-single',
    'Beef shawarma · single sausage',
    'shawarma',
    'Tender seasoned beef strips, crunchy cabbage and carrots, house dressing, and a single grilled sausage folded into warm pita.',
    3500,
    '/images/menu/beef-shawarma-single.jpg',
    1,
    0,
    30
  ),
  (
    'beef-shawarma-double',
    'Beef shawarma · double sausage',
    'shawarma',
    'Boldly seasoned grilled beef paired with two juicy sausages and creamy house sauce, wrapped up in something good.',
    4000,
    '/images/menu/beef-shawarma-double.jpg',
    1,
    0,
    40
  ),
  (
    'watermelon-smoothie',
    'Watermelon smoothie',
    'smoothies',
    'Chilled ripe watermelon blended smooth and bright. A crisp, sun-soaked pour made to cool down a warm afternoon.',
    1500,
    '/images/menu/watermelon-smoothie.jpg',
    1,
    1,
    50
  ),
  (
    'pineapple-smoothie',
    'Pineapple smoothie',
    'smoothies',
    'Sweet golden pineapple whipped velvety and cold. A little tropical sunshine in a cup.',
    1500,
    '/images/menu/pineapple-smoothie.jpg',
    1,
    0,
    60
  ),
  (
    'banana-smoothie',
    'Banana smoothie',
    'smoothies',
    'Naturally sweet ripe bananas blended silky and comforting. Smooth enough for breakfast, lunch, or whenever.',
    1500,
    '/images/menu/banana-smoothie.jpg',
    1,
    0,
    70
  ),
  (
    'pineapple-juice',
    'Pineapple juice',
    'juice',
    'Freshly pressed golden pineapple juice. Bright, tangy, and chilled with zero fuss.',
    1200,
    '/images/menu/pineapple-juice.jpg',
    1,
    0,
    80
  ),
  (
    'watermelon-juice',
    'Watermelon juice',
    'juice',
    'Pure, freshly pressed watermelon juice served ice-cold. Clean, light, and effortlessly refreshing.',
    1200,
    '/images/menu/watermelon-juice.jpg',
    1,
    0,
    90
  ),
  (
    'fresh-fruit-salad',
    'Fresh fruit salad',
    'fruit_salad',
    'A generous chilled medley of crisp watermelon, sweet pineapple, ripe banana, and seasonal orchard fruit. Freshness, one spoonful at a time.',
    2700,
    '/images/menu/fresh-fruit-salad.jpg',
    1,
    1,
    100
  );

INSERT OR IGNORE INTO store_settings (
  id,
  business_name,
  tagline,
  whatsapp_phone,
  instagram_handle,
  tiktok_handle,
  bank_name,
  bank_account_number,
  bank_account_name,
  delivery_fee_ngn,
  pickup_address,
  opening_hours
) VALUES (
  1,
  'COAST',
  'Good food. Good moods. Good moments.',
  '08142589822',
  '@coastlicious.v',
  '@coastmj',
  'Update Bank in Admin',
  '0000000000',
  'COAST Kitchen',
  1000,
  'Pickup details shared upon confirmation via WhatsApp (08142589822)',
  'Mon - Sun · 9:00 AM - 9:00 PM'
);

INSERT OR IGNORE INTO poll_votes (question_key, option_a_count, option_b_count) VALUES
  ('q1_last_bite', 12, 18),
  ('q2_smoothie_time', 9, 24),
  ('q3_one_bite', 11, 21),
  ('q4_double_sausage', 8, 27);
