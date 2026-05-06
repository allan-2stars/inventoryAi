import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

export async function query<T = any>(text: string, params?: any[]): Promise<T[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result.rows as T[];
  } finally {
    client.release();
  }
}

export async function queryOne<T = any>(text: string, params?: any[]): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function execute(text: string, params?: any[]): Promise<number> {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result.rowCount ?? 0;
  } finally {
    client.release();
  }
}

export async function initializeDatabase(): Promise<void> {
  const sql = `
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
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        deleted_at TIMESTAMPTZ,
        embedding VECTOR(1536)
    );
    CREATE INDEX IF NOT EXISTS idx_items_barcode ON items(barcode) WHERE deleted_at IS NULL;
    CREATE INDEX IF NOT EXISTS idx_items_embedding ON items USING ivfflat (embedding vector_cosine_ops);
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

    -- Commerce: Coupons (placeholder)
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

    -- Commerce: Newsletter Subscribers (placeholder)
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
        store_name TEXT NOT NULL DEFAULT 'My Store',
        currency TEXT NOT NULL DEFAULT 'AUD',
        fixed_shipping_fee_cents INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Insert default store settings if not exists
    INSERT INTO store_settings (id, store_name, currency, fixed_shipping_fee_cents)
    VALUES (1, 'My Store', 'AUD', 0)
    ON CONFLICT (id) DO NOTHING;
  `;
  await execute(sql);

  // Add price_cents column to items table if not exists (migration for existing DBs)
  try {
    await execute('ALTER TABLE items ADD COLUMN IF NOT EXISTS price_cents INTEGER DEFAULT 0');
  } catch (err) {
    console.error('Migration: could not add price_cents column', err);
  }
}

export default pool;
