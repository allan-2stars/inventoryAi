import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const categories = await query<{ value: string; count: number }>(
      `SELECT category as value, COUNT(*) as count FROM items WHERE deleted_at IS NULL AND category IS NOT NULL GROUP BY category ORDER BY category`
    );

    const locations = await query<{ value: string; count: number }>(
      `SELECT location as value, COUNT(*) as count FROM items WHERE deleted_at IS NULL AND location IS NOT NULL GROUP BY location ORDER BY location`
    );

    const tags = await query<{ value: string; count: number }>(
      `SELECT unnest(tags) as value, COUNT(*) as count FROM items WHERE deleted_at IS NULL AND tags IS NOT NULL GROUP BY value ORDER BY value`
    );

    const totalItems = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM items WHERE deleted_at IS NULL`
    );

    return NextResponse.json({
      success: true,
      data: {
        categories: categories.map(r => ({ value: r.value, count: Number(r.count) })),
        locations: locations.map(r => ({ value: r.value, count: Number(r.count) })),
        tags: tags.map(r => ({ value: r.value, count: Number(r.count) })),
        totalItems: Number(totalItems[0]?.count || 0),
      },
    });
  } catch (error) {
    console.error('Filters error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
