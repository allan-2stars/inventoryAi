import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { Product, ProductImage } from '@/types/commerce';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;

    const product = await queryOne<Product>('SELECT * FROM products WHERE id = $1', [id]);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const images = await query<ProductImage>(
      'SELECT * FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC',
      [id]
    );
    product.images = images;

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product get error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await queryOne<Product>('SELECT * FROM products WHERE id = $1', [id]);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const body = await request.json();

    // Build dynamic update
    const allowedFields = [
      'name', 'sku', 'short_description', 'description', 'price_cents',
      'currency', 'stock_quantity', 'category', 'tags', 'status',
      'is_featured', 'product_type',
    ];

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIdx = 1;

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = $${paramIdx}`);
        values.push(body[field]);
        paramIdx++;
      }
    }

    // Regenerate slug if name changed
    if (body.name) {
      let slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const slugConflict = await queryOne<{ id: string }>(
        'SELECT id FROM products WHERE slug = $1 AND id != $2',
        [slug, id]
      );
      if (slugConflict) {
        slug = `${slug}-${Date.now()}`;
      }
      updates.push(`slug = $${paramIdx}`);
      values.push(slug);
      paramIdx++;
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 });
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const product = await queryOne<Product>(
      `UPDATE products SET ${updates.join(', ')} WHERE id = $${paramIdx} RETURNING *`,
      values
    );

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product update error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;

    const existing = await queryOne<Product>('SELECT * FROM products WHERE id = $1', [id]);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    await execute('DELETE FROM products WHERE id = $1', [id]);

    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    console.error('Admin product delete error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
