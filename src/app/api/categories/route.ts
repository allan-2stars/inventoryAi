import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const rows = await query<{ category: string }>(
      `SELECT DISTINCT category FROM items WHERE category IS NOT NULL ORDER BY category`
    );

    const categories = rows.map(r => r.category);
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error('Categories error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
