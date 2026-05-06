'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CartProvider, useCart } from '@/lib/CartContext';
import type { StoreSettings } from '@/types/commerce';

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function CheckoutFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, getCartTotal, clearCart } = useCart();
  const canceled = searchParams.get('canceled') === 'true';

  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/store-settings')
      .then(r => r.json())
      .then(json => {
        if (json.success) setStoreSettings(json.data);
      })
      .catch(() => {});
  }, []);

  // If no items in cart, show fallback
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary mb-4">Your cart is empty</p>
          <Link href="/" className="text-primary text-sm hover:underline">Browse products</Link>
        </div>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const shippingFee = storeSettings?.fixed_shipping_fee_cents ?? 0;
  const total = subtotal + shippingFee;
  const hasOutOfStock = items.some(i => i.stock_quantity <= 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
          customer_email: email,
          customer_name: name,
          customer_phone: phone,
          shipping_address: address,
        }),
      });

      const json = await res.json();
      if (json.success && json.data?.sessionUrl) {
        clearCart();
        window.location.href = json.data.sessionUrl;
      } else {
        setError(json.error || 'Checkout failed');
      }
    } catch {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base">
      <header className="border-b border-border-default">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/cart" className="text-sm text-text-tertiary hover:text-primary transition-colors">
            ← Back to Cart
          </Link>
          <Link href="/" className="font-bold text-lg text-text-primary tracking-tight">My Store</Link>
          <div />
        </div>
      </header>

      {canceled && (
        <div className="max-w-4xl mx-auto px-4 pt-4">
          <div className="p-3 bg-warning/10 border border-warning/30 rounded-lg text-sm text-warning">
            Payment was canceled. You can try again.
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-text-primary mb-8">Checkout</h1>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Customer info form */}
          <form onSubmit={handleSubmit} className="md:col-span-3 space-y-4">
            <div className="bg-surface border border-border-default rounded-lg p-6 space-y-4">
              <h2 className="font-semibold text-text-primary">Customer Information</h2>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  placeholder="John Doe"
                  className="w-full px-3 py-2 text-sm bg-bg-base border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="john@example.com"
                  className="w-full px-3 py-2 text-sm bg-bg-base border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3 py-2 text-sm bg-bg-base border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1">Shipping Address</label>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  rows={3}
                  placeholder="Street, City, State, ZIP"
                  className="w-full px-3 py-2 text-sm bg-bg-base border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary resize-none"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-danger/10 border border-danger/30 rounded-lg text-sm text-danger">{error}</div>
            )}

            <button
              type="submit"
              disabled={submitting || hasOutOfStock}
              className="w-full py-3 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Processing...' : hasOutOfStock ? 'Remove out-of-stock items' : `Place Order — ${formatPrice(total)}`}
            </button>
          </form>

          {/* Order summary */}
          <div className="md:col-span-2">
            <div className="bg-surface border border-border-default rounded-lg p-6 space-y-3 sticky top-24">
              <h2 className="font-semibold text-text-primary">Order Summary</h2>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {items.map(item => (
                  <div key={item.product_id} className="flex gap-3">
                    <div className="w-12 h-12 flex-shrink-0 rounded-md overflow-hidden bg-bg-subtle">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-tertiary text-[10px]">N/A</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-text-primary line-clamp-1">{item.name}</p>
                      <p className="text-xs text-text-tertiary">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-xs font-medium text-text-primary flex-shrink-0">
                      {formatPrice(item.price_cents * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="border-t border-border-default pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Shipping</span>
                  <span>{shippingFee > 0 ? formatPrice(shippingFee) : 'Free'}</span>
                </div>
                <div className="border-t border-border-default pt-1.5 flex justify-between font-bold text-text-primary">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <CartProvider>
      <Suspense fallback={<div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
        <CheckoutFormContent />
      </Suspense>
    </CartProvider>
  );
}
