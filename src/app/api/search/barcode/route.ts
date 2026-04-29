import { NextRequest, NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';
import { getSession } from '@/lib/auth';
import type { Item } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    if (!code || !/^\d+$/.test(code)) {
      return NextResponse.json({ success: false, error: 'Invalid barcode' }, { status: 400 });
    }

    const item = await queryOne<Item>(
      'SELECT id FROM items WHERE barcode = $1 AND deleted_at IS NULL',
      [code]
    );

    return NextResponse.json({
      success: true,
      data: { found: !!item, itemId: item?.id || null },
    });
  } catch (error) {
    console.error('Barcode search error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
