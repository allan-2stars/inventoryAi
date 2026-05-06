import { NextRequest, NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import type { StockNotification } from '@/types/commerce';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { product_id, email } = body;

    // Validate required fields
    if (!product_id?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (!email?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Check product exists and is out of stock
    const product = await queryOne<{ id: string; name: string; stock_quantity: number }>(
      "SELECT id, name, stock_quantity FROM products WHERE id = $1 AND status = 'active'",
      [product_id]
    );

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    if (product.stock_quantity > 0) {
      return NextResponse.json(
        { success: false, error: 'Product is already in stock' },
        { status: 400 }
      );
    }

    // Check if already subscribed
    const existing = await queryOne<StockNotification>(
      "SELECT * FROM stock_notifications WHERE product_id = $1 AND email = $2 AND status = 'pending'",
      [product_id, email.trim()]
    );

    if (existing) {
      return NextResponse.json({
        success: true,
        data: { message: 'You are already subscribed for a notification' },
      });
    }

    // Create subscription
    const notification = await queryOne<StockNotification>(
      `INSERT INTO stock_notifications (product_id, email, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [product_id, email.trim()]
    );

    return NextResponse.json(
      { success: true, data: notification },
      { status: 201 }
    );
  } catch (error) {
    console.error('Stock notification subscribe error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
