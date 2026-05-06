import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { processAndSaveImage, deleteImage, ensureUploadDir } from '@/lib/storage';
import type { ProductImage } from '@/types/commerce';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id: productId } = await params;

    // Verify product exists
    const product = await queryOne<{ id: string }>('SELECT id FROM products WHERE id = $1', [productId]);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // Check image limit (max 5)
    const existingCount = await queryOne<{ count: string }>(
      'SELECT COUNT(*) FROM product_images WHERE product_id = $1',
      [productId]
    );
    const currentCount = parseInt(existingCount?.count || '0');
    if (currentCount >= 5) {
      return NextResponse.json({ success: false, error: 'Maximum 5 images per product' }, { status: 400 });
    }

    await ensureUploadDir();

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const processed = await processAndSaveImage(buffer, file.name, productId);

    const image = await queryOne<ProductImage>(
      `INSERT INTO product_images (product_id, filename, original_filename, alt_text, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [productId, processed.filename, file.name, '', currentCount]
    );

    return NextResponse.json({ success: true, data: image }, { status: 201 });
  } catch (error) {
    console.error('Admin product image upload error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id: productId } = await params;
    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get('imageId');

    if (!imageId) {
      return NextResponse.json({ success: false, error: 'imageId query param required' }, { status: 400 });
    }

    const img = await queryOne<ProductImage>(
      'SELECT * FROM product_images WHERE id = $1 AND product_id = $2',
      [imageId, productId]
    );
    if (!img) {
      return NextResponse.json({ success: false, error: 'Image not found' }, { status: 404 });
    }

    await deleteImage(img.filename);
    await execute('DELETE FROM product_images WHERE id = $1', [imageId]);

    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    console.error('Admin product image delete error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
