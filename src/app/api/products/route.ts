import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Product, ProductImage } from '@/types/commerce';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'newest';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0'), 0);

    const conditions: string[] = ["status = 'active'"];
    const values: unknown[] = [];
    let paramIdx = 1;

    if (search) {
      conditions.push(
        `(name ILIKE $${paramIdx} OR sku ILIKE $${paramIdx} OR short_description ILIKE $${paramIdx} OR description ILIKE $${paramIdx})`
      );
      values.push(`%${search}%`);
      paramIdx++;
    }

    if (category) {
      conditions.push(`category = $${paramIdx}`);
      values.push(category);
      paramIdx++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    let orderClause: string;
    switch (sort) {
      case 'price_asc':
        orderClause = 'ORDER BY price_cents ASC';
        break;
      case 'price_desc':
        orderClause = 'ORDER BY price_cents DESC';
        break;
      case 'newest':
      default:
        orderClause = 'ORDER BY created_at DESC';
        break;
    }

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM products ${whereClause}`,
      values
    );
    const total = parseInt(countResult[0]?.count || '0');

    const products = await query<Product>(
      `SELECT * FROM products ${whereClause} ${orderClause} LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...values, limit, offset]
    );

    // Fetch first image for each product
    if (products.length > 0) {
      const productIds = products.map((p) => p.id);
      const images = await query<ProductImage>(
        `SELECT DISTINCT ON (product_id) * FROM product_images WHERE product_id = ANY($1::uuid[]) ORDER BY product_id, sort_order ASC`,
        [productIds]
      );
      const imageMap = new Map<string, ProductImage>();
      for (const img of images) {
        if (!imageMap.has(img.product_id)) {
          imageMap.set(img.product_id, img);
        }
      }
      for (const product of products) {
        const firstImage = imageMap.get(product.id);
        product.images = firstImage ? [firstImage] : [];
      }
    }

    return NextResponse.json({ success: true, data: { products, total, limit, offset } });
  } catch (error) {
    console.error('Public products list error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
