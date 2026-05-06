import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query<{ category: string }>(
      `SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND status = 'active' ORDER BY category`
    );

    const categories = rows.map(r => r.category);
    return NextResponse.json({ success: true, data: { categories } });
  } catch (error) {
    console.error('Public categories error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
