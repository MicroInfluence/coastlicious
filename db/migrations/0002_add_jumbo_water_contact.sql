-- Migration: Add Jumbo Shawarma (5000), Bottled Water (300), 3 PM - 11 PM hours, Gmail, and Google Maps link

ALTER TABLE store_settings ADD COLUMN business_email TEXT NOT NULL DEFAULT 'coastmjay@gmail.com';
ALTER TABLE store_settings ADD COLUMN maps_url TEXT NOT NULL DEFAULT 'https://maps.app.goo.gl/q6muov4yuPHrGq679';

UPDATE store_settings
SET opening_hours = 'Daily · 3:00 PM - 11:00 PM',
    business_email = 'coastmjay@gmail.com',
    maps_url = 'https://maps.app.goo.gl/q6muov4yuPHrGq679'
WHERE id = 1;

UPDATE menu_items
SET portion_size = 'Double Wrap · 2 Sausages'
WHERE slug IN ('chicken-shawarma-double', 'beef-shawarma-double');

INSERT OR IGNORE INTO menu_items (
  slug, name, category, portion_size, description, price_ngn, image_url, is_available, is_featured, sort_order
) VALUES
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
  );
