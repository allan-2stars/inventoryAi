'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Order, OrderItem } from '@/types/commerce';

function formatPrice(cents: number, currency: string = 'USD') {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function paymentStatusBadge(status: string) {
  const colors: Record<string, string> = {
    paid: 'bg-secondary/20 text-secondary',
    pending: 'bg-warning/20 text-warning',
    failed: 'bg-danger/20 text-danger',
    refunded: 'bg-text-tertiary/20 text-text-tertiary',
    cancelled: 'bg-text-tertiary/20 text-text-tertiary',
  };
  return colors[status] || 'bg-text-tertiary/20 text-text-tertiary';
}

function fulfillmentStatusBadge(status: string) {
  const colors: Record<string, string> = {
    completed: 'bg-secondary/20 text-secondary',
    shipped: 'bg-primary/20 text-primary',
    processing: 'bg-warning/20 text-warning',
    unfulfilled: 'bg-text-tertiary/20 text-text-tertiary',
    cancelled: 'bg-danger/20 text-danger',
  };
  return colors[status] || 'bg-text-tertiary/20 text-text-tertiary';
}

export default function OrderLookupPage() {
  const [email, setEmail] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch('/api/orders/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, orderNumber }),
      });
      const json = await res.json();
      if (json.success) {
        setOrder(json.data);
      } else {
        setError(json.error || 'Order not found');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-default bg-bg-base/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-text-primary tracking-tight">My Store</Link>
          <Link href="/cart" className="text-xs text-text-secondary hover:text-primary">Cart</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Order Lookup</h1>
        <p className="text-sm text-text-secondary mb-8">Enter your email and order number to check your order status.</p>

        {/* Search form */}
        <form onSubmit={handleSubmit} className="bg-surface border border-border-default rounded-lg p-6 space-y-4 mb-8">
          <div>
            <label className="block text-sm text-text-secondary mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-sm bg-bg-base border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">Order Number</label>
            <input
              type="text"
              value={orderNumber}
              onChange={e => setOrderNumber(e.target.value)}
              required
              placeholder="e.g. ORD-XXXX-XXXX"
              className="w-full px-3 py-2 text-sm bg-bg-base border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {loading ? 'Searching...' : 'Look Up Order'}
          </button>
        </form>

        {/* Error */}
        {error && searched && (
          <div className="p-4 bg-danger/10 border border-danger/30 rounded-lg text-sm text-danger mb-6">
            {error}
          </div>
        )}

        {/* Order details */}
        {order && (
          <div className="bg-surface border border-border-default rounded-lg overflow-hidden">
            <div className="p-6 border-b border-border-default">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">Order #{order.order_number}</h2>
                  <p className="text-xs text-text-tertiary mt-1">Placed on {formatDate(order.created_at)}</p>
                </div>
                <div className="text-right space-y-1">
                  <div className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded-full ${paymentStatusBadge(order.payment_status)}`}>
                    {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                  </div>
                  <div className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded-full ${fulfillmentStatusBadge(order.fulfillment_status)}`}>
                    {order.fulfillment_status.charAt(0).toUpperCase() + order.fulfillment_status.slice(1)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-text-tertiary text-xs">Customer</p>
                  <p className="text-text-primary">{order.customer_name}</p>
                  <p className="text-text-secondary">{order.customer_email}</p>
                  {order.customer_phone && <p className="text-text-secondary">{order.customer_phone}</p>}
                </div>
                {order.shipping_address && (
                  <div>
                    <p className="text-text-tertiary text-xs">Shipping Address</p>
                    <p className="text-text-primary whitespace-pre-line">{order.shipping_address}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Order items */}
            {order.items && order.items.length > 0 && (
              <div className="divide-y divide-border-default">
                {order.items.map((item: OrderItem) => (
                  <div key={item.id} className="flex gap-4 p-4">
                    <div className="w-14 h-14 flex-shrink-0 rounded-md overflow-hidden bg-bg-subtle">
                      {item.image_url_snapshot ? (
                        <img src={item.image_url_snapshot} alt={item.product_name_snapshot} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-tertiary text-[10px]">N/A</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary">{item.product_name_snapshot}</p>
                      {item.sku_snapshot && <p className="text-xs text-text-tertiary">SKU: {item.sku_snapshot}</p>}
                      <p className="text-xs text-text-secondary">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-text-primary flex-shrink-0">
                      {formatPrice(item.price_cents_snapshot * item.quantity, order.currency)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Totals */}
            <div className="p-6 border-t border-border-default space-y-1.5 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal_cents, order.currency)}</span>
              </div>
              {order.shipping_fee_cents > 0 && (
                <div className="flex justify-between text-text-secondary">
                  <span>Shipping</span>
                  <span>{formatPrice(order.shipping_fee_cents, order.currency)}</span>
                </div>
              )}
              {order.discount_cents > 0 && (
                <div className="flex justify-between text-text-secondary">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount_cents, order.currency)}</span>
                </div>
              )}
              <div className="border-t border-border-default pt-1.5 flex justify-between font-bold text-text-primary text-base">
                <span>Total</span>
                <span>{formatPrice(order.total_cents, order.currency)}</span>
              </div>
            </div>
          </div>
        )}

        {searched && !loading && !error && !order && (
          <div className="text-center py-12 text-text-tertiary">
            <p>No order found with those details.</p>
          </div>
        )}
      </main>
    </div>
  );
}
