import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const rows = await query<{ label: string; count: number }>(
      `SELECT unnest(tags) as label, COUNT(*)::int as count
       FROM items
       WHERE deleted_at IS NULL AND array_length(tags, 1) > 0
       GROUP BY label
       ORDER BY count DESC, label ASC
       LIMIT 30`
    );

    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('Stats tags error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
