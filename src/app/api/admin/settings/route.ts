import { NextRequest, NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { StoreSettings } from '@/types/commerce';

export async function GET() {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const settings = await queryOne<StoreSettings>('SELECT * FROM store_settings WHERE id = 1');
    if (!settings) {
      return NextResponse.json({ success: false, error: 'Store settings not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Admin settings get error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const allowedFields = ['store_name', 'currency', 'fixed_shipping_fee_cents'];

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIdx = 1;

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = $${paramIdx}`);
        values.push(body[field]);
        paramIdx++;
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: 'No fields to update' }, { status: 400 });
    }

    updates.push('updated_at = NOW()');

    const settings = await queryOne<StoreSettings>(
      `UPDATE store_settings SET ${updates.join(', ')} WHERE id = 1 RETURNING *`,
      values
    );

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('Admin settings update error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
