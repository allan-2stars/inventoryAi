import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { generateBarcode } from '@/lib/utils';
import { createEmbedding, buildItemEmbeddingText, localSearch } from '@/lib/ai';
import { getSession } from '@/lib/auth';
import { getPostgresError, validateSku, validateFieldLength } from '@/lib/validation';
import { rateLimit, validateText, validateNumber, validateStringArray, sanitize } from '@/lib/security';
import type { Item } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const mode = searchParams.get('mode') || 'local';
    const tagsParam = searchParams.get('tags') || '';
    const categoryParam = searchParams.get('category') || '';
    const locationParam = searchParams.get('location') || '';
    const tagParam = searchParams.get('tag') || '';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let items: Item[];

    // Build dynamic WHERE clause for filters
    const conditions: string[] = ['deleted_at IS NULL'];
    const values: unknown[] = [];
    let paramIdx = 1;

    if (tagsParam) {
      const tagList = tagsParam.split(',').filter(Boolean);
      conditions.push(`tags && $${paramIdx}::text[]`);
      values.push(tagList);
      paramIdx++;
    }

    if (categoryParam) {
      conditions.push(`category = $${paramIdx}`);
      values.push(categoryParam);
      paramIdx++;
    }

    if (locationParam) {
      conditions.push(`location = $${paramIdx}`);
      values.push(locationParam);
      paramIdx++;
    }

    if (tagParam) {
      conditions.push(`$${paramIdx} = ANY(tags)`);
      values.push(tagParam);
      paramIdx++;
    }

    if (search && mode !== 'ai') {
      items = await localSearch(search);
      if (conditions.length > 1) {
        items = items.filter(item => {
          if (categoryParam && item.category !== categoryParam) return false;
          if (locationParam && item.location !== locationParam) return false;
          if (tagParam && !item.tags?.includes(tagParam)) return false;
          return true;
        });
      }
    } else if (mode === 'ai' && search) {
      const { aiSearch } = await import('@/lib/ai');
      const result = await aiSearch(search);
      items = result.items;
    } else if (conditions.length > 1) {
      items = await query<Item>(
        `SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at FROM items WHERE ${conditions.join(' AND ')} ORDER BY updated_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
        [...values, limit, offset]
      );
    } else {
      items = await query<Item>(
        `SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at FROM items WHERE deleted_at IS NULL ORDER BY updated_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
    }

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('Items list error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateCheck = rateLimit(`items:create:${ip}`, 20, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false, error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const name = validateText(body.name, 60);
    const location = validateText(body.location, 60);
    const description = validateText(body.description, 2000);
    const sku_raw = body.sku ? String(body.sku).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) : null;
    const category = validateText(body.category, 60);
    const note = validateText(body.note, 2000);
    const tags = validateStringArray(typeof body.tags === 'string' ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : body.tags);
    const quantity = validateNumber(body.quantity, 0, 99999);
    const price_cents = validateNumber(body.price_cents, 0, 99999999);
    const pendingImages = body.pendingImages;

    if (!name) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }

    const nameTrimmed = name;
    const nameErr = validateFieldLength(nameTrimmed, 60, 'Name');
    if (nameErr) return NextResponse.json({ success: false, error: nameErr }, { status: 400 });
    const locErr = location ? validateFieldLength(location, 60, 'Location') : null;
    if (locErr) return NextResponse.json({ success: false, error: locErr }, { status: 400 });
    const catErr = category ? validateFieldLength(category, 60, 'Category') : null;
    if (catErr) return NextResponse.json({ success: false, error: catErr }, { status: 400 });
    const descErr = description ? validateFieldLength(description, 2000, 'Description') : null;
    if (descErr) return NextResponse.json({ success: false, error: descErr }, { status: 400 });
    const noteErr = note ? validateFieldLength(note, 2000, 'Note') : null;
    if (noteErr) return NextResponse.json({ success: false, error: noteErr }, { status: 400 });

    let cleanedSku = sku_raw;
    if (cleanedSku) {
      const skuErr = validateSku(cleanedSku);
      if (skuErr) return NextResponse.json({ success: false, error: skuErr }, { status: 400 });
    }

    const barcode = generateBarcode();
    const tagArray = tags || [];

    const itemData = {
      name: nameTrimmed,
      location: location || null,
      description: description || null,
      sku: cleanedSku,
      barcode,
      category: category || null,
      note: note || null,
      quantity: quantity ?? 1,
      price_cents: price_cents ?? 0,
      tags: tagArray,
    };

    const item = await queryOne<Item>(
      `INSERT INTO items (name, location, description, sku, barcode, tags, category, note, quantity, price_cents)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at`,
      [itemData.name, itemData.location, itemData.description, itemData.sku, itemData.barcode, itemData.tags, itemData.category, itemData.note, itemData.quantity, itemData.price_cents]
    );

    if (item) {
      if (pendingImages?.length) {
        for (let i = 0; i < pendingImages.length; i++) {
          await execute(
            `INSERT INTO images (item_id, filename, original_filename, stored_path, width, height, position)
             VALUES ($1, $2, $3, $4, 0, 0, $5)`,
            [item.id, pendingImages[i], pendingImages[i], pendingImages[i], i]
          );
        }
      }
      try {
        const embedText = buildItemEmbeddingText(item);
        const embedding = await createEmbedding(embedText);
        const embeddingStr = `[${embedding.join(',')}]`;
        await execute('UPDATE items SET embedding = $1::vector WHERE id = $2', [embeddingStr, item.id]);
      } catch (err) {
        console.error('Embedding generation failed:', err);
      }
    }

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error('Item create error:', error);
    const pgErr = getPostgresError(error);
    if (pgErr) return NextResponse.json({ success: false, error: pgErr }, { status: 409 });
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
