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
      `SELECT category as label, COUNT(*)::int as count
       FROM items
       WHERE deleted_at IS NULL AND category IS NOT NULL AND category != ''
       GROUP BY category
       ORDER BY count DESC, category ASC`
    );

    return NextResponse.json({ success: true, data: rows });
  } catch (error) {
    console.error('Stats categories error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
