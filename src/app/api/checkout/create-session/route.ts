import { NextRequest, NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import type { Product, StoreSettings, Order, OrderItem } from '@/types/commerce';
import Stripe from 'stripe';

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${ts}-${rand}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, customer_email, customer_name, customer_phone, shipping_address } = body;

    // Validate required fields
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Items array is required with at least one item' },
        { status: 400 }
      );
    }

    if (!customer_email?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer email is required' },
        { status: 400 }
      );
    }

    if (!customer_name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer name is required' },
        { status: 400 }
      );
    }

    // Fetch store settings
    const storeSettings = await queryOne<StoreSettings>(
      'SELECT * FROM store_settings WHERE id = 1'
    );
    if (!storeSettings) {
      return NextResponse.json(
        { success: false, error: 'Store settings not configured' },
        { status: 500 }
      );
    }

    // Fetch all products from DB - DO NOT TRUST CLIENT PRICES
    const productIds = items.map((item: { product_id: string }) => item.product_id);
    const dbProducts = await Promise.all(
      productIds.map((id: string) =>
        queryOne<Product>('SELECT * FROM products WHERE id = $1', [id])
      )
    );

    // Validate products exist and check stock
    const orderItems: OrderItem[] = [];
    let subtotalCents = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const product = dbProducts[i];

      if (!product) {
        return NextResponse.json(
          { success: false, error: `Product not found: ${item.product_id}` },
          { status: 400 }
        );
      }

      if (product.stock_quantity <= 0) {
        return NextResponse.json(
          { success: false, error: `Product "${product.name}" is out of stock` },
          { status: 400 }
        );
      }

      if (item.quantity < 1) {
        return NextResponse.json(
          { success: false, error: `Invalid quantity for product "${product.name}"` },
          { status: 400 }
        );
      }

      const lineTotal = product.price_cents * item.quantity;
      subtotalCents += lineTotal;

      // Fetch first image for snapshot
      const firstImage = await queryOne<{ filename: string }>(
        'SELECT filename FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC LIMIT 1',
        [product.id]
      );

      orderItems.push({
        id: '',
        order_id: '',
        product_id: product.id,
        product_name_snapshot: product.name,
        sku_snapshot: product.sku || '',
        price_cents_snapshot: product.price_cents,
        quantity: item.quantity,
        image_url_snapshot: firstImage?.filename || '',
        created_at: '',
      });
    }

    const shippingFeeCents = storeSettings.fixed_shipping_fee_cents;
    const totalCents = subtotalCents + shippingFeeCents;
    const currency = storeSettings.currency;

    // Generate order number
    const orderNumber = generateOrderNumber();

    // Create pending order in DB
    const order = await queryOne<Order>(
      `INSERT INTO orders (
        order_number, customer_email, customer_name, customer_phone,
        shipping_address, subtotal_cents, shipping_fee_cents, discount_cents,
        total_cents, currency, payment_provider, payment_status, fulfillment_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *`,
      [
        orderNumber,
        customer_email.trim(),
        customer_name.trim(),
        customer_phone || '',
        shipping_address || '',
        subtotalCents,
        shippingFeeCents,
        0,
        totalCents,
        currency,
        'stripe',
        'pending',
        'unfulfilled',
      ]
    );

    if (!order) {
      throw new Error('Failed to create order');
    }

    // Insert order items
    for (const item of orderItems) {
      await execute(
        `INSERT INTO order_items (
          order_id, product_id, product_name_snapshot, sku_snapshot,
          price_cents_snapshot, quantity, image_url_snapshot
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          order.id,
          item.product_id,
          item.product_name_snapshot,
          item.sku_snapshot,
          item.price_cents_snapshot,
          item.quantity,
          item.image_url_snapshot,
        ]
      );
    }

    // Check if Stripe is configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({
        success: false,
        error: 'Payment not configured',
      });
    }

    // Create Stripe Checkout Session
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2026-04-22.dahlia',
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: customer_email.trim(),
      line_items: items.map((item: { product_id: string; quantity: number }) => {
        const product = dbProducts.find(
          (p): p is Product => p !== null && p.id === item.product_id
        )!;
        return {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: product.name,
              description: product.short_description || undefined,
            },
            unit_amount: product.price_cents,
          },
          quantity: item.quantity,
        };
      }),
      ...(shippingFeeCents > 0
        ? {
            shipping_options: [
              {
                shipping_rate_data: {
                  type: 'fixed_amount',
                  fixed_amount: { amount: shippingFeeCents, currency: currency.toLowerCase() },
                  display_name: 'Shipping',
                },
              },
            ],
          }
        : {}),
      metadata: {
        order_id: order.id,
        order_number: order.order_number,
      },
      success_url: `${process.env.APP_URL || 'http://localhost:3000'}/checkout/success`,
      cancel_url: `${process.env.APP_URL || 'http://localhost:3000'}/checkout/cancel`,
    });

    // Update order with Stripe session ID
    await execute(
      'UPDATE orders SET stripe_checkout_session_id = $1 WHERE id = $2',
      [session.id, order.id]
    );

    return NextResponse.json({
      success: true,
      data: {
        sessionUrl: session.url,
        sessionId: session.id,
        orderNumber: order.order_number,
      },
    });
  } catch (error) {
    console.error('Checkout create session error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
