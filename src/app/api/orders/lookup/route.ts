import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import type { Order, OrderItem } from '@/types/commerce';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, orderNumber } = body;

    // Validate required fields
    if (!email?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    if (!orderNumber?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Order number is required' },
        { status: 400 }
      );
    }

    // Find order where customer_email matches AND order_number matches
    const order = await queryOne<Order>(
      'SELECT * FROM orders WHERE customer_email = $1 AND order_number = $2',
      [email.trim(), orderNumber.trim()]
    );

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found. Please check your email and order number.' },
        { status: 404 }
      );
    }

    // Fetch order items
    const items = await query<OrderItem>(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at ASC',
      [order.id]
    );
    order.items = items || [];

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error('Order lookup error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
