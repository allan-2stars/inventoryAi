#!/bin/sh
# ============================================================
# Inventory AI — Docker Entrypoint
# Waits for PostgreSQL, initializes the schema, then starts app
# ============================================================

set -e

echo "[entrypoint] Waiting for PostgreSQL to be ready..."
# Extract host from DATABASE_URL (e.g. postgresql://user:pass@db:5432/dbname)
DB_HOST=$(echo "$DATABASE_URL" | sed -n 's/.*@\([^:]*\).*/\1/p')

until pg_isready -h "$DB_HOST" -U "${POSTGRES_USER:-inventory}" -d "${POSTGRES_DB:-inventory}" >/dev/null 2>&1; do
  printf '.'
  sleep 1
done
echo ""
echo "[entrypoint] PostgreSQL is ready."

# Apply schema
echo "[entrypoint] Initializing database schema..."
psql "$DATABASE_URL" <<'EOSQL'
-- Inventory core tables
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    location TEXT,
    description TEXT,
    sku TEXT UNIQUE,
    barcode TEXT UNIQUE NOT NULL,
    tags TEXT[] DEFAULT '{}',
    category TEXT,
    note TEXT,
    quantity INTEGER DEFAULT 1 NOT NULL,
    price_cents INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    embedding VECTOR(1536)
);
CREATE INDEX IF NOT EXISTS idx_items_barcode ON items(barcode) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    stored_path TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auth (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recovery (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    key_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Products
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    sku TEXT,
    short_description TEXT DEFAULT '',
    description TEXT DEFAULT '',
    price_cents INTEGER NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'AUD',
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    category TEXT DEFAULT '',
    tags TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
    is_featured BOOLEAN DEFAULT FALSE,
    product_type TEXT NOT NULL DEFAULT 'physical' CHECK (product_type IN ('physical', 'digital')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Product Images
CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    alt_text TEXT DEFAULT '',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Orders
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    customer_email TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT DEFAULT '',
    shipping_address TEXT DEFAULT '',
    subtotal_cents INTEGER NOT NULL DEFAULT 0,
    shipping_fee_cents INTEGER NOT NULL DEFAULT 0,
    discount_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'AUD',
    payment_provider TEXT NOT NULL DEFAULT 'stripe' CHECK (payment_provider IN ('stripe', 'paypal', 'wechat_pay', 'alipay')),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded', 'cancelled')),
    fulfillment_status TEXT NOT NULL DEFAULT 'unfulfilled' CHECK (fulfillment_status IN ('unfulfilled', 'processing', 'shipped', 'completed', 'cancelled')),
    stripe_checkout_session_id TEXT,
    stripe_payment_intent_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    product_name_snapshot TEXT NOT NULL,
    sku_snapshot TEXT DEFAULT '',
    price_cents_snapshot INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    image_url_snapshot TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Stock Notifications
CREATE TABLE IF NOT EXISTS stock_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'notified', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    notified_at TIMESTAMPTZ
);

-- Commerce: Coupons
CREATE TABLE IF NOT EXISTS coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('percentage', 'fixed')),
    value INTEGER NOT NULL DEFAULT 0,
    min_order_amount_cents INTEGER,
    usage_limit INTEGER,
    used_count INTEGER NOT NULL DEFAULT 0,
    starts_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    marketing_consent BOOLEAN DEFAULT FALSE,
    source TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commerce: Store Settings
CREATE TABLE IF NOT EXISTS store_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    store_name TEXT NOT NULL DEFAULT 'PEGA store',
    currency TEXT NOT NULL DEFAULT 'AUD',
    fixed_shipping_fee_cents INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default store settings if not exists
INSERT INTO store_settings (id, store_name, currency, fixed_shipping_fee_cents)
VALUES (1, 'PEGA store', 'AUD', 0)
ON CONFLICT (id) DO NOTHING;

-- Add price_cents column if missing on existing tables
ALTER TABLE items ADD COLUMN IF NOT EXISTS price_cents INTEGER DEFAULT 0;

-- Seed 20 test products (only if products table is empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM products LIMIT 1) THEN
    INSERT INTO products (name, slug, sku, short_description, description, price_cents, currency, stock_quantity, category, tags, status, is_featured, product_type, created_at) VALUES
      ('Cordless Drill 18V', 'cordless-drill-18v', 'TOOL-001', 'Powerful 18V cordless drill', 'Professional-grade 18V cordless drill with keyless chuck, variable speed trigger, and LED work light. Includes 2x 4.0Ah batteries and fast charger.', 14999, 'AUD', 15, 'Tools', ARRAY['power-tools', 'drills'], 'active', true, 'physical', NOW() - INTERVAL '1 day'),
      ('Heavy-Duty Utility Knife', 'heavy-duty-utility-knife', 'TOOL-042', 'Retractable utility knife', 'Quick-change retractable utility knife with ergonomic rubber grip. Storage compartment holds 5 spare blades. Ideal for warehouse and construction use.', 1299, 'AUD', 35, 'Tools', ARRAY['hand-tools', 'cutting'], 'active', false, 'physical', NOW() - INTERVAL '2 days'),
      ('Industrial Extension Cord 50ft', 'extension-cord-50ft', 'ELEC-017', 'Heavy-duty 50ft extension cord', '12-gauge heavy-duty extension cord rated for 20 amps. SJTW outdoor-rated jacket with lighted end indicator. 3 grounded outlets.', 4499, 'AUD', 20, 'Electrical', ARRAY['cords', 'outdoor'], 'active', true, 'physical', NOW() - INTERVAL '3 days'),
      ('LED Shop Light 4ft', 'led-shop-light-4ft', 'ELEC-088', 'Linkable 4ft LED shop light', '4000 lumens at 5000K daylight color temperature. Linkable design lets you daisy-chain up to 6 units. Flush mount or hang with included chains.', 2999, 'AUD', 12, 'Electrical', ARRAY['lighting', 'workshop'], 'active', false, 'physical', NOW() - INTERVAL '5 days'),
      ('Adjustable Wrench 10-inch', 'adjustable-wrench-10in', 'HARD-067', '10-inch adjustable wrench', 'Drop-forged steel adjustable wrench with laser-etched measurement scale. Ergonomic comfort grip handle. Corrosion-resistant black oxide finish.', 2499, 'AUD', 25, 'Hardware', ARRAY['hand-tools', 'wrenches'], 'active', false, 'physical', NOW() - INTERVAL '7 days'),
      ('Safety Glasses Anti-Fog', 'safety-glasses-anti-fog', 'SAFE-023', 'Anti-fog safety glasses', 'ANSI Z87.1 certified safety glasses with anti-fog coating. Wraparound design for full eye protection. Lightweight at only 28g.', 799, 'AUD', 5, 'Safety', ARRAY['ppe', 'eye-protection'], 'active', true, 'physical', NOW() - INTERVAL '8 days'),
      ('Work Gloves Leather Palm', 'work-gloves-leather-palm', 'SAFE-056', 'Leather palm work gloves', 'Goatskin leather palm work gloves with reinforced stitching. Breathable spandex back. Ideal for handling tools and materials.', 1899, 'AUD', 4, 'Safety', ARRAY['ppe', 'hand-protection'], 'active', false, 'physical', NOW() - INTERVAL '9 days'),
      ('Brass Ball Valve 1/2-inch', 'brass-ball-valve-1-2', 'PLUM-033', '1/2-inch brass ball valve', 'Full-port brass ball valve with chrome-plated handle. Rated for 600 WOG. NPT threaded ends. Suitable for water, oil, and gas applications.', 899, 'AUD', 30, 'Plumbing', ARRAY['valves', 'brass'], 'active', false, 'physical', NOW() - INTERVAL '10 days'),
      ('PEX Pipe 100ft Coil 1/2-inch', 'pex-pipe-100ft', 'PLUM-012', '1/2-inch PEX pipe 100ft coil', 'Red PEX-B pipe for hot water lines. 100-foot coil, 1/2-inch diameter. ASTM F876/F877 certified. 100 PSI at 180°F rated.', 3499, 'AUD', 8, 'Plumbing', ARRAY['pipes', 'pex'], 'active', false, 'physical', NOW() - INTERVAL '12 days'),
      ('Machine Screws Assortment Kit', 'machine-screws-assortment', 'HARD-029', '320pc machine screw assortment', '320-piece machine screw assortment in a divided storage case. Includes M3 through M6 sizes in various lengths. 18-8 stainless steel.', 1999, 'AUD', 3, 'Hardware', ARRAY['screws', 'fasteners'], 'active', false, 'physical', NOW() - INTERVAL '14 days'),
      ('Bubble Wrap Roll 12-inch x 175ft', 'bubble-wrap-12in-175ft', 'PACK-044', '12-inch x 175ft bubble wrap', 'Small-bubble cushioning wrap for shipping fragile items. 12 inches wide, 175 feet long. Recyclable polyethylene. 3/16-inch bubble size.', 2499, 'AUD', 2, 'Packaging Materials', ARRAY['packaging', 'shipping'], 'active', false, 'physical', NOW() - INTERVAL '16 days'),
      ('All-Purpose Cleaner 1 Gallon', 'all-purpose-cleaner-1gal', 'SUPP-009', 'Concentrated all-purpose cleaner', 'Industrial-grade concentrated all-purpose cleaner. Dilutable up to 1:64 for light cleaning. Effective on grease, oil, and grime. 1 gallon (128 oz).', 1499, 'AUD', 2, 'Cleaning Supplies', ARRAY['cleaners', 'janitorial'], 'active', false, 'physical', NOW() - INTERVAL '18 days'),
      ('Stainless Steel Shelving Unit', 'ss-shelving-unit', 'HARD-099', 'Heavy-duty 4-shelf shelving unit', 'Commercial-grade stainless steel shelving. 4 adjustable shelves, 48"W x 18"D x 72"H. 800 lbs capacity per shelf. NSF certified.', 29999, 'AUD', 6, 'Hardware', ARRAY['shelving', 'storage'], 'active', true, 'physical', NOW() - INTERVAL '20 days'),
      ('Heat Shrink Tubing Kit', 'heat-shrink-tubing-kit', 'ELEC-034', '240pc heat shrink tubing kit', 'Dual-wall adhesive-lined heat shrink tubing assortment. 240 pieces across 10 sizes (1/16 to 1 inch). 3:1 shrink ratio. Waterproof seal.', 999, 'AUD', 18, 'Electrical', ARRAY['wire', 'insulation'], 'active', false, 'physical', NOW() - INTERVAL '22 days'),
      ('Combination Padlock 4-digit', 'combination-padlock', 'HARD-045', '4-digit combination padlock', 'Weather-resistant combination padlock with resettable 4-digit code. Hardened steel shackle. Ideal for lockers, gates, and toolboxes.', 1299, 'AUD', 22, 'Hardware', ARRAY['locks', 'security'], 'active', false, 'physical', NOW() - INTERVAL '24 days'),
      ('Industrial Paper Towels 6-roll', 'industrial-paper-towels', 'SUPP-022', '6-roll industrial paper towels', 'Hardwound industrial paper towel rolls. 6 rolls per case, 800 sheets per roll. High absorbency, low lint. Compatible with standard dispensers.', 2799, 'AUD', 0, 'Cleaning Supplies', ARRAY['towels', 'janitorial'], 'active', false, 'physical', NOW() - INTERVAL '26 days'),
      ('Staples 5000ct Standard', 'staples-5000ct', 'OFFC-003', '5000-count standard staples', 'Premium chisel-point standard staples. 5000 staples per box. Fits all standard staplers. 26/6 gauge. Rust-resistant coating.', 499, 'AUD', 0, 'Office Supplies', ARRAY['office', 'supplies'], 'active', false, 'physical', NOW() - INTERVAL '28 days'),
      ('Ballpoint Pens 12-pack Blue', 'ballpoint-pens-12pk', 'OFFC-008', 'Medium point blue ballpoint pens', 'Smooth-writing medium-point (1.0mm) ballpoint pens. 12 pens per pack. Blue ink. Comfortable rubber grip. Retractable with pocket clip.', 699, 'AUD', 0, 'Office Supplies', ARRAY['office', 'pens'], 'active', false, 'physical', NOW() - INTERVAL '29 days'),
      ('PVC Pipe Cutter 2-inch', 'pvc-pipe-cutter-2in', 'PLUM-077', 'Ratchet PVC pipe cutter', 'Ratcheting PVC pipe cutter handles up to 2-inch diameter. Sharp stainless steel blade. Ergonomic handles with soft-grip. Ideal for plumbing work.', 3499, 'AUD', 10, 'Plumbing', ARRAY['cutters', 'pvc'], 'active', false, 'physical', NOW() - INTERVAL '30 days'),
      ('Tape Measure 25ft', 'tape-measure-25ft', 'TOOL-088', '25-foot tape measure', 'Heavy-duty 25-foot tape measure with 1-inch wide blade. Double-sided printing with 16-inch and 19.2-inch stud markers. Magnetic tip with shock absorber.', 1599, 'AUD', 28, 'Tools', ARRAY['hand-tools', 'measuring'], 'active', true, 'physical', NOW() - INTERVAL '15 days');
  END IF;
END
$$;
EOSQL
echo "[entrypoint] Schema initialized with seed data."

echo "[entrypoint] Starting Next.js app..."
exec npm run start
