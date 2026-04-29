import { NextRequest, NextResponse } from 'next/server';
import { queryOne, query, execute } from '@/lib/db';
import { createEmbedding, buildItemEmbeddingText } from '@/lib/ai';
import { getSession } from '@/lib/auth';
import { setPendingDeletion } from '@/lib/pendingDeletions';
import { getPostgresError, validateSku, validateFieldLength } from '@/lib/validation';
import type { Item, Image } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;
    const item = await queryOne<Item>(
      'SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, created_at, updated_at, deleted_at FROM items WHERE id = $1 AND deleted_at IS NULL',
      [id]
    );

    if (!item) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    const images = await query<Image>(
      'SELECT id, item_id, filename, original_filename, stored_path, width, height, position, created_at FROM images WHERE item_id = $1 ORDER BY position ASC',
      [id]
    );

    return NextResponse.json({ success: true, data: { ...item, images } });
  } catch (error) {
    console.error('Item get error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    if (body.name) {
      const nameErr = validateFieldLength(body.name, 60, 'Name');
      if (nameErr) return NextResponse.json({ success: false, error: nameErr }, { status: 400 });
    }
    if (body.location) {
      const locErr = validateFieldLength(body.location, 60, 'Location');
      if (locErr) return NextResponse.json({ success: false, error: locErr }, { status: 400 });
    }
    if (body.category) {
      const catErr = validateFieldLength(body.category, 60, 'Category');
      if (catErr) return NextResponse.json({ success: false, error: catErr }, { status: 400 });
    }
    if (body.description) {
      const descErr = validateFieldLength(body.description, 2000, 'Description');
      if (descErr) return NextResponse.json({ success: false, error: descErr }, { status: 400 });
    }
    if (body.note) {
      const noteErr = validateFieldLength(body.note, 2000, 'Note');
      if (noteErr) return NextResponse.json({ success: false, error: noteErr }, { status: 400 });
    }

    if (body.sku) {
      body.sku = body.sku.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const skuErr = validateSku(body.sku);
      if (skuErr) return NextResponse.json({ success: false, error: skuErr }, { status: 400 });
    }

    const allowedFields = ['name', 'location', 'description', 'sku', 'tags', 'category', 'note', 'quantity'];
    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === 'tags') {
          const tagArray = typeof body.tags === 'string'
            ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
            : body.tags;
          updates.push(`${field} = $${idx}::text[]`);
          values.push(tagArray);
        } else {
          updates.push(`${field} = $${idx}`);
          values.push(body[field]);
        }
        idx++;
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 });
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const sql = `UPDATE items SET ${updates.join(', ')} WHERE id = $${idx} AND deleted_at IS NULL RETURNING id, name, location, description, sku, barcode, tags, category, note, quantity, created_at, updated_at, deleted_at`;
    const item = await queryOne<Item>(sql, values);

    if (!item) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    try {
      const embedText = buildItemEmbeddingText(item);
      const embedding = await createEmbedding(embedText);
      const embeddingStr = `[${embedding.join(',')}]`;
      await execute('UPDATE items SET embedding = $1::vector WHERE id = $2', [embeddingStr, item.id]);
    } catch (err) {
      console.error('Embedding regeneration failed:', err);
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error('Item update error:', error);
    const pgErr = getPostgresError(error);
    if (pgErr) return NextResponse.json({ success: false, error: pgErr }, { status: 409 });
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;
    const item = await queryOne<Item>('SELECT id, name FROM items WHERE id = $1 AND deleted_at IS NULL', [id]);

    if (!item) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    await execute('UPDATE items SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1', [id]);

    const timeout = setTimeout(() => {}, 8000);
    setPendingDeletion(id, timeout);

    return NextResponse.json({
      success: true,
      data: { id, message: 'Item deleted. Undo available for 8 seconds.' },
    });
  } catch (error) {
    console.error('Item delete error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
