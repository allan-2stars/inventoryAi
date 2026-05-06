import { NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';
import type { StoreSettings } from '@/types/commerce';

export async function GET() {
  try {
    const settings = await queryOne<StoreSettings>('SELECT * FROM store_settings WHERE id = 1');

    if (!settings) {
      return NextResponse.json(
        { success: false, error: 'Store settings not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Public store settings error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
