import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { generateBarcode } from '@/lib/utils';
import { createEmbedding, buildItemEmbeddingText, localSearch } from '@/lib/ai';
import { getSession } from '@/lib/auth';
import { getPostgresError, validateSku, validateFieldLength } from '@/lib/validation';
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
    const category = searchParams.get('category') || '';
    const location = searchParams.get('location') || '';
    const sortBy = searchParams.get('sortBy') || 'updated_at';
    const sortDir = searchParams.get('sortDir') || 'desc';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const allowedSorts = ['name', 'created_at', 'updated_at', 'quantity', 'category', 'location'];
    const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'updated_at';
    const safeDir = sortDir === 'asc' ? 'ASC' : 'DESC';

    let items: Item[];
    const conditions: string[] = ['deleted_at IS NULL'];
    const params: (string | number | string[])[] = [];
    let idx = 1;

    if (tagsParam) {
      const tagList = tagsParam.split(',').filter(Boolean);
      conditions.push(`tags && ${idx}::text[]`);
      params.push(tagList);
      idx++;
    }

    if (category) {
      conditions.push(`category = ${idx}`);
      params.push(category);
      idx++;
    }

    if (location) {
      conditions.push(`location = ${idx}`);
      params.push(location);
      idx++;
    }

    if (search) {
      const searchTerm = `%${search}%`;
      conditions.push(`(name ILIKE ${idx} OR sku ILIKE ${idx} OR barcode ILIKE ${idx} OR location ILIKE ${idx} OR category ILIKE ${idx})`);
      params.push(searchTerm);
      idx++;
    }

    const whereClause = conditions.join(' AND ');
    const sql = `SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, created_at, updated_at, deleted_at FROM items WHERE ${whereClause} ORDER BY ${safeSort} ${safeDir} LIMIT ${idx} OFFSET ${idx + 1}`;
    params.push(limit, offset);

    if (tagsParam) {
      const tagList = tagsParam.split(',').filter(Boolean);
      items = await query<Item>(
        `SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, created_at, updated_at, deleted_at FROM items WHERE deleted_at IS NULL AND tags && $1::text[] ORDER BY ${safeSort} ${safeDir} LIMIT $2 OFFSET $3`,
        [tagList, limit, offset]
      );
    } else if (mode === 'ai' && search) {
      const { aiSearch } = await import('@/lib/ai');
      const result = await aiSearch(search);
      items = result.items;
    } else if (search || category || location) {
      items = await query<Item>(sql, params);
    } else {
      items = await query<Item>(
        `SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, created_at, updated_at, deleted_at FROM items WHERE deleted_at IS NULL ORDER BY ${safeSort} ${safeDir} LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
    }

    // Eager-load first image for each item
    if (items.length > 0) {
      const itemIds = items.map(i => i.id);
      const images = await query<{ item_id: string; filename: string }>(
        `SELECT DISTINCT ON (item_id) item_id, filename FROM images WHERE item_id = ANY($1::uuid[]) ORDER BY item_id, position ASC`,
        [itemIds]
      );
      const imageMap = new Map(images.map(img => [img.item_id, img.filename]));
      items = items.map(item => ({
        ...item,
        _firstImage: imageMap.get(item.id) || null,
      }));
    }

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('Items list error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const { name, location, description, sku, tags, category, note, quantity, pendingImages } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }

    const nameTrimmed = name.trim();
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

    let cleanedSku = sku ? sku.toUpperCase().replace(/[^A-Z0-9]/g, '') : null;
    if (cleanedSku) {
      const skuErr = validateSku(cleanedSku);
      if (skuErr) return NextResponse.json({ success: false, error: skuErr }, { status: 400 });
    }

    if (tags && typeof tags === 'string') {
      const firstTag = tags.split(',')[0].trim();
      const tagErr = validateFieldLength(firstTag, 60, 'Tags');
      if (tagErr) return NextResponse.json({ success: false, error: tagErr }, { status: 400 });
    }

    const barcode = generateBarcode();
    const tagArray = tags
      ? (typeof tags === 'string' ? tags.split(',').map((t: string) => t.trim()).filter(Boolean) : tags)
      : [];

    const itemData = {
      name: nameTrimmed,
      location: location || null,
      description: description || null,
      sku: cleanedSku,
      barcode,
      category: category || null,
      note: note || null,
      quantity: quantity ?? 1,
      tags: tagArray,
    };

    const item = await queryOne<Item>(
      `INSERT INTO items (name, location, description, sku, barcode, tags, category, note, quantity)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, name, location, description, sku, barcode, tags, category, note, quantity, created_at, updated_at, deleted_at`,
      [itemData.name, itemData.location, itemData.description, itemData.sku, itemData.barcode, itemData.tags, itemData.category, itemData.note, itemData.quantity]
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

export async function DELETE() {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await execute('DELETE FROM images', []);
    await execute('DELETE FROM items', []);

    return NextResponse.json({ success: true, data: { message: 'All data deleted' } });
  } catch (error) {
    console.error('Delete all error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
