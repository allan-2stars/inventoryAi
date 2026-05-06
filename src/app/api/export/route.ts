import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { Item } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { format, includeDeleted, dateFrom, dateTo } = await request.json();

    let sql = 'SELECT id, name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at, updated_at, deleted_at FROM items';
    const conditions: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (!includeDeleted) {
      conditions.push('deleted_at IS NULL');
    }

    if (dateFrom) {
      conditions.push(`created_at >= $${idx}`);
      params.push(dateFrom);
      idx++;
    }

    if (dateTo) {
      conditions.push(`created_at <= $${idx}`);
      params.push(dateTo);
      idx++;
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC';

    const items = await query<Item>(sql, params);

    const APP_URL = process.env.APP_URL || 'http://localhost:3000';

    const itemsWithImageUrls = await Promise.all(
      items.map(async (item) => {
        const { query: imgQuery } = await import('@/lib/db');
        const images = await imgQuery<{ filename: string }>(
          'SELECT filename FROM images WHERE item_id = $1 ORDER BY position',
          [item.id]
        );
        return {
          ...item,
          imageUrls: images.map(img => `${APP_URL}/api/images/${item.id}/${img.filename}`),
        };
      })
    );

    if (format === 'csv') {
      const headers = [
        'id', 'name', 'location', 'description', 'sku', 'barcode',
        'tags', 'category', 'note', 'quantity', 'price_cents', 'created_at', 'updated_at', 'deleted_at', 'image_urls',
      ];

      const csvRows = [headers.join(',')];
      for (const item of itemsWithImageUrls) {
        const row = headers.map(h => {
          const val = (item as any)[h] ?? '';
          const strVal = Array.isArray(val) ? val.join('; ') : String(val);
          return `"${strVal.replace(/"/g, '""')}"`;
        });
        csvRows.push(row.join(','));
      }

      const csvContent = csvRows.join('\n');
      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="inventory-export-${Date.now()}.csv"`,
        },
      });
    } else {
      return NextResponse.json(itemsWithImageUrls, {
        headers: {
          'Content-Disposition': `attachment; filename="inventory-export-${Date.now()}.json"`,
        },
      });
    }
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ success: false, error: 'Export failed' }, { status: 500 });
  }
}
