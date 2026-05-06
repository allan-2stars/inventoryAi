'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CartProvider, useCart } from '@/lib/CartContext';
import type { StoreSettings } from '@/types/commerce';

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function CartContent() {
  const { items, updateQuantity, removeItem, getCartTotal, getCartCount } = useCart();
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    fetch('/api/store-settings')
      .then(r => r.json())
      .then(json => {
        if (json.success) setStoreSettings(json.data);
      })
      .catch(() => {});
  }, []);

  const subtotal = getCartTotal();
  const shippingFee = storeSettings?.fixed_shipping_fee_cents ?? 0;
  const total = subtotal + shippingFee;
  const hasOutOfStock = items.some(i => i.stock_quantity <= 0);

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      // Redirect to checkout page with cart data as query params
      const cartData = encodeURIComponent(JSON.stringify(items));
      window.location.href = `/checkout?items=${cartData}`;
    } catch {
      setCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-bg-base">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-bg-subtle flex items-center justify-center">
            <svg className="w-8 h-8 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Your cart is empty</h2>
          <p className="text-text-secondary text-sm mb-6">Add some products to get started</p>
          <Link href="/" className="inline-block px-6 py-2.5 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors">
            Browse Products
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-text-primary mb-6">Shopping Cart ({getCartCount()} items)</h1>

        <div className="space-y-4">
          {items.map(item => {
            const itemImg = item.image_url;
            const outOfStock = item.stock_quantity <= 0;

            return (
              <div key={item.product_id} className="flex gap-4 p-4 bg-surface border border-border-default rounded-lg">
                <div className="w-20 h-20 flex-shrink-0 rounded-md overflow-hidden bg-bg-subtle">
                  {itemImg ? (
                    <img src={itemImg} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-tertiary text-xs">No img</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.slug}`} className="text-sm font-medium text-text-primary hover:text-primary transition-colors line-clamp-1">
                    {item.name}
                  </Link>
                  <p className="text-sm font-semibold text-text-primary mt-1">{formatPrice(item.price_cents)}</p>
                  {outOfStock && (
                    <p className="text-xs text-danger mt-1">⚠ Out of stock — remove to checkout</p>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-border-default rounded-md">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="px-2 py-1 text-text-primary hover:bg-bg-subtle text-sm"
                      >
                        −
                      </button>
                      <span className="px-3 py-1 text-sm text-text-primary">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="px-2 py-1 text-text-primary hover:bg-bg-subtle text-sm"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.product_id)}
                      className="text-xs text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right text-sm font-semibold text-text-primary flex-shrink-0">
                  {formatPrice(item.price_cents * item.quantity)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary */}
        <div className="mt-8 bg-surface border border-border-default rounded-lg p-6 space-y-2">
          <div className="flex justify-between text-sm text-text-secondary">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-text-secondary">
            <span>Shipping</span>
            <span>{shippingFee > 0 ? formatPrice(shippingFee) : 'Free'}</span>
          </div>
          <div className="border-t border-border-default pt-2 flex justify-between text-base font-bold text-text-primary">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={hasOutOfStock}
            className="w-full mt-4 py-3 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {checkingOut ? 'Processing...' : hasOutOfStock ? 'Remove out-of-stock items to checkout' : 'Proceed to Checkout'}
          </button>

          <div className="text-center">
            <Link href="/" className="text-xs text-text-tertiary hover:text-primary transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 bg-bg-base/95 backdrop-blur-sm border-b border-border-default">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg text-text-primary tracking-tight">
          My Store
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/orders/lookup" className="text-xs text-text-secondary hover:text-primary">Orders</Link>
          <Link href="/cart" className="relative">
            <svg className="w-6 h-6 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function CartPage() {
  return (
    <CartProvider>
      <CartContent />
    </CartProvider>
  );
}
