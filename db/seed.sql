-- COAST Initial Seed Data (Idempotent)

INSERT OR IGNORE INTO menu_items (
  slug, name, category, portion_size, description, price_ngn, image_url, is_available, is_featured, sort_order
) VALUES
  (
    'chicken-shawarma-single',
    'Chicken shawarma · single sausage',
    'shawarma',
    'Regular Wrap · 1 Sausage',
    'Spiced grilled chicken, crisp cabbage and carrot slaw, garlic cream sauce, and 1 grilled sausage in toasted pita.',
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
    'Double Wrap · 2 Sausages',
    'Loaded spiced grilled chicken wrap with double grilled sausages, garden slaw, and creamy garlic sauce.',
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
    'Regular Wrap · 1 Sausage',
    'Seasoned seared beef strips, crunchy veggies, house dressing, and 1 grilled sausage in warm flatbread.',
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
    'Double Wrap · 2 Sausages',
    'Hearty seared beef strips paired with 2 grilled sausages, crisp slaw, and rich house sauce.',
    4000,
    '/images/menu/beef-shawarma-double.jpg',
    1,
    0,
    40
  ),
  (
    'jumbo-shawarma',
    'Jumbo shawarma',
    'shawarma',
    'Jumbo Wrap · Chicken & Beef · 2 Sausages',
    'Our biggest loaded wrap stacked with spiced chicken and seared beef, double grilled sausages, crisp slaw, and creamy garlic sauce.',
    5000,
    '/images/menu/jumbo-shawarma.jpg',
    1,
    1,
    45
  ),
  (
    'watermelon-smoothie',
    'Watermelon smoothie',
    'smoothies',
    '500ml Cup',
    'Thick chilled blend of ripe sweet watermelon poured fresh to order for a cool, hydrating sip.',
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
    '500ml Cup',
    'Velvety cold-blended golden pineapple with natural tropical sweetness and smooth texture.',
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
    '500ml Cup',
    'Creamy ripe banana blended chilled and silky for a rich, naturally sweet treat.',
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
    '350ml Bottle',
    '100% freshly pressed golden pineapple juice, served ice-cold with bright citrusy finish.',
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
    '350ml Bottle',
    'Pure cold-pressed ripe watermelon juice, light, crisp, and served chilled.',
    1200,
    '/images/menu/watermelon-juice.jpg',
    1,
    0,
    90
  ),
  (
    'bottled-water',
    'Bottled water',
    'juice',
    '500ml Bottle',
    'Pure chilled table water, sealed fresh and served ice-cold.',
    300,
    '/images/menu/bottled-water.jpg',
    1,
    0,
    95
  ),
  (
    'fresh-fruit-salad',
    'Fresh fruit salad',
    'fruit_salad',
    '500ml Bowl',
    'Chilled bowl of fresh diced watermelon, sweet pineapple, banana slices, and seasonal fruit medley.',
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
  business_email,
  maps_url,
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
  'coastmjay@gmail.com',
  'https://maps.app.goo.gl/q6muov4yuPHrGq679',
  '@coastlicious.v',
  '@coastmj',
  'Moniepoint Microfinance Bank',
  '5371181038',
  'Muhammad Jamiu Habibullah',
  1000,
  'COAST Counter (Pickup & In-Shop)',
  'Daily · 3:00 PM - 11:00 PM'
);

INSERT OR IGNORE INTO poll_votes (question_key, option_a_count, option_b_count) VALUES
  ('q1_last_bite', 12, 18),
  ('q2_smoothie_time', 9, 24),
  ('q3_one_bite', 11, 21),
  ('q4_double_sausage', 8, 27);
