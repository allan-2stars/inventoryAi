import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import type { Order } from '@/types/commerce';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      console.error('STRIPE_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { success: false, error: 'Webhook not configured' },
        { status: 500 }
      );
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2026-04-22.dahlia',
    });

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature || '',
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Handle checkout.session.completed
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      if (!session.metadata?.order_id && !session.metadata?.order_number) {
        console.warn('Stripe session missing order metadata:', session.id);
        return NextResponse.json({ success: true, received: true });
      }

      // Find order by stripe_checkout_session_id or metadata
      const orderId = session.metadata.order_id;
      const order = await queryOne<Order>(
        'SELECT * FROM orders WHERE id = $1 OR stripe_checkout_session_id = $2',
        [orderId, session.id]
      );

      if (!order) {
        console.warn('Order not found for Stripe session:', session.id);
        return NextResponse.json({ success: true, received: true });
      }

      // Update payment status to paid
      await execute(
        `UPDATE orders SET
          payment_status = 'paid',
          stripe_payment_intent_id = $1,
          stripe_checkout_session_id = $2,
          updated_at = NOW()
        WHERE id = $3`,
        [session.payment_intent as string, session.id, order.id]
      );

      // Decrement stock for physical products
      const orderItems = await query<{ product_id: string; quantity: number }>(
        `SELECT oi.product_id, oi.quantity
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = $1 AND p.product_type = 'physical'`,
        [order.id]
      );

      for (const item of orderItems) {
        await execute(
          'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2 AND stock_quantity >= $1',
          [item.quantity, item.product_id]
        );
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
