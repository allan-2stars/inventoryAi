import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { Product, ProductImage } from '@/types/commerce';

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0'), 0);

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIdx = 1;

    if (search) {
      conditions.push(`(name ILIKE $${paramIdx} OR sku ILIKE $${paramIdx} OR short_description ILIKE $${paramIdx})`);
      values.push(`%${search}%`);
      paramIdx++;
    }

    if (category) {
      conditions.push(`category = $${paramIdx}`);
      values.push(category);
      paramIdx++;
    }

    if (status) {
      conditions.push(`status = $${paramIdx}`);
      values.push(status);
      paramIdx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*) FROM products ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0');

    const products = await query<Product>(
      `SELECT * FROM products ${whereClause} ORDER BY created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...values, limit, offset]
    );

    // Fetch images for all products
    if (products.length > 0) {
      const productIds = products.map(p => p.id);
      const images = await query<ProductImage>(
        'SELECT * FROM product_images WHERE product_id = ANY($1::uuid[]) ORDER BY sort_order ASC',
        [productIds]
      );
      const imageMap = new Map<string, ProductImage[]>();
      for (const img of images) {
        if (!imageMap.has(img.product_id)) imageMap.set(img.product_id, []);
        imageMap.get(img.product_id)!.push(img);
      }
      for (const product of products) {
        product.images = imageMap.get(product.id) || [];
      }
    }

    return NextResponse.json({ success: true, data: { products, total, limit, offset } });
  } catch (error) {
    console.error('Admin products list error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      sku,
      short_description,
      description,
      price_cents,
      currency,
      stock_quantity,
      category,
      tags,
      status,
      is_featured,
      product_type,
    } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }

    const nameTrimmed = name.trim();
    let slug = nameTrimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // Ensure unique slug
    const existing = await queryOne<{ id: string }>('SELECT id FROM products WHERE slug = $1', [slug]);
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const product = await queryOne<Product>(
      `INSERT INTO products (name, slug, sku, short_description, description, price_cents, currency, stock_quantity, category, tags, status, is_featured, product_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        nameTrimmed,
        slug,
        sku || null,
        short_description || '',
        description || '',
        price_cents ?? 0,
        currency || 'AUD',
        stock_quantity ?? 0,
        category || '',
        tags || [],
        status || 'draft',
        is_featured ?? false,
        product_type || 'physical',
      ]
    );

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error) {
    console.error('Admin product create error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
