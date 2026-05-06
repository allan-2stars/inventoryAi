import { NextRequest, NextResponse } from 'next/server';
import { queryOne, query, execute } from '@/lib/db';
import { createEmbedding, buildItemEmbeddingText } from '@/lib/ai';
import { getSession } from '@/lib/auth';
import { setPendingDeletion } from '@/lib/pendingDeletions';
import { getPostgresError, validateSku, validateFieldLength } from '@/lib/validation';
import { rateLimit, validateText, validateNumber, validateStringArray, sanitize } from '@/lib/security';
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
      'SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at FROM items WHERE id = $1 AND deleted_at IS NULL',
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
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateCheck = rateLimit(`items:update:${ip}`, 30, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false, error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const sanitizedBody: Record<string, unknown> = {};
    if (body.name !== undefined) {
      const v = validateText(body.name, 60);
      if (!v) return NextResponse.json({ success: false, error: 'Invalid name' }, { status: 400 });
      sanitizedBody.name = v;
    }
    if (body.location !== undefined) {
      const v = validateText(body.location, 60);
      sanitizedBody.location = v;
    }
    if (body.category !== undefined) {
      const v = validateText(body.category, 60);
      sanitizedBody.category = v;
    }
    if (body.description !== undefined) {
      const v = validateText(body.description, 2000);
      sanitizedBody.description = v;
    }
    if (body.note !== undefined) {
      const v = validateText(body.note, 2000);
      sanitizedBody.note = v;
    }
    if (body.sku !== undefined) {
      const s = String(body.sku).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      const skuErr = validateSku(s);
      if (skuErr) return NextResponse.json({ success: false, error: skuErr }, { status: 400 });
      sanitizedBody.sku = s;
    }
    if (body.quantity !== undefined) {
      const v = validateNumber(body.quantity, 0, 99999);
      if (v === null) return NextResponse.json({ success: false, error: 'Invalid quantity' }, { status: 400 });
      sanitizedBody.quantity = v;
    }
    if (body.price_cents !== undefined) {
      const v = validateNumber(body.price_cents, 0, 99999999);
      if (v === null) return NextResponse.json({ success: false, error: 'Invalid price' }, { status: 400 });
      sanitizedBody.price_cents = v;
    }
    if (body.tags !== undefined) {
      const tags = validateStringArray(typeof body.tags === 'string' ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : body.tags);
      sanitizedBody.tags = tags || [];
    }

    if (sanitizedBody.name) {
      const nameErr = validateFieldLength(sanitizedBody.name as string, 60, 'Name');
      if (nameErr) return NextResponse.json({ success: false, error: nameErr }, { status: 400 });
    }
    if (sanitizedBody.location) {
      const locErr = validateFieldLength(sanitizedBody.location as string, 60, 'Location');
      if (locErr) return NextResponse.json({ success: false, error: locErr }, { status: 400 });
    }
    if (sanitizedBody.category) {
      const catErr = validateFieldLength(sanitizedBody.category as string, 60, 'Category');
      if (catErr) return NextResponse.json({ success: false, error: catErr }, { status: 400 });
    }
    if (sanitizedBody.description) {
      const descErr = validateFieldLength(sanitizedBody.description as string, 2000, 'Description');
      if (descErr) return NextResponse.json({ success: false, error: descErr }, { status: 400 });
    }
    if (sanitizedBody.note) {
      const noteErr = validateFieldLength(sanitizedBody.note as string, 2000, 'Note');
      if (noteErr) return NextResponse.json({ success: false, error: noteErr }, { status: 400 });
    }

    const allowedFields = ['name', 'location', 'description', 'sku', 'tags', 'category', 'note', 'quantity', 'price_cents'];
    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (sanitizedBody[field] !== undefined) {
        if (field === 'tags') {
          const tagArray = sanitizedBody.tags as string[];
          updates.push(`${field} = $${idx}::text[]`);
          values.push(tagArray);
        } else {
          updates.push(`${field} = $${idx}`);
          values.push(sanitizedBody[field]);
        }
        idx++;
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 });
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const sql = `UPDATE items SET ${updates.join(', ')} WHERE id = $${idx} AND deleted_at IS NULL RETURNING id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at`;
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
