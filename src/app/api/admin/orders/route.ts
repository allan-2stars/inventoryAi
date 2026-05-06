import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { Order, OrderItem } from '@/types/commerce';

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const payment_status = searchParams.get('payment_status') || '';
    const fulfillment_status = searchParams.get('fulfillment_status') || '';
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0'), 0);

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIdx = 1;

    if (search) {
      conditions.push(
        `(customer_email ILIKE $${paramIdx} OR customer_name ILIKE $${paramIdx} OR order_number ILIKE $${paramIdx})`
      );
      values.push(`%${search}%`);
      paramIdx++;
    }

    if (payment_status) {
      conditions.push(`payment_status = $${paramIdx}`);
      values.push(payment_status);
      paramIdx++;
    }

    if (fulfillment_status) {
      conditions.push(`fulfillment_status = $${paramIdx}`);
      values.push(fulfillment_status);
      paramIdx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*) FROM orders ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0');

    const orders = await query<Order>(
      `SELECT * FROM orders ${whereClause} ORDER BY created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...values, limit, offset]
    );

    return NextResponse.json({ success: true, data: { orders, total, limit, offset } });
  } catch (error) {
    console.error('Admin orders list error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
