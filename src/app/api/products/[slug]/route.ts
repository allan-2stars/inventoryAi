import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import type { Product, ProductImage } from '@/types/commerce';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await queryOne<Product>(
      "SELECT * FROM products WHERE slug = $1 AND status = 'active'",
      [slug]
    );

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const images = await query<ProductImage>(
      'SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC',
      [product.id]
    );
    product.images = images || [];

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error('Public product get error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
