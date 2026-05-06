'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CartProvider, useCart } from '@/lib/CartContext';
import type { Product } from '@/types/commerce';

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [added, setAdded] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifySent, setNotifySent] = useState(false);
  const [notifyError, setNotifyError] = useState('');

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setProduct(json.data);
        } else {
          setError(json.error || 'Product not found');
        }
      })
      .catch(() => setError('Failed to load product'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-4">
        <p className="text-text-secondary">{error || 'Product not found'}</p>
        <Link href="/" className="text-primary text-sm hover:underline">Back to store</Link>
      </div>
    );
  }

  const inStock = product.stock_quantity > 0;
  const images = product.images || [];

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      price_cents: product.price_cents,
      quantity,
      image_url: images[0] ? `/api/images/${product.id}/${images[0].filename}` : '',
      stock_quantity: product.stock_quantity,
      product_type: product.product_type,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotifyError('');
    try {
      const res = await fetch('/api/stock-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.id, email: notifyEmail }),
      });
      const json = await res.json();
      if (json.success) {
        setNotifySent(true);
      } else {
        setNotifyError(json.error || 'Failed to subscribe');
      }
    } catch {
      setNotifyError('Network error');
    }
  };

  const imgUrl = (index: number) =>
    images[index] ? `/api/images/${product.id}/${images[index].filename}` : null;

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-default bg-bg-base/95 backdrop-blur-sm sticky top-0 z-40">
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

      <main className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-text-tertiary hover:text-primary mb-6 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to store
        </Link>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image gallery */}
          <div>
            <div className="aspect-square bg-bg-subtle rounded-lg overflow-hidden mb-3">
              {imgUrl(selectedImage) ? (
                <img
                  src={imgUrl(selectedImage)!}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-tertiary">No image</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 flex-shrink-0 rounded-md overflow-hidden border-2 transition-colors ${
                      idx === selectedImage ? 'border-primary' : 'border-border-default'
                    }`}
                  >
                    <img
                      src={`/api/images/${product.id}/${img.filename}`}
                      alt={img.alt_text || product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col gap-4">
            <div>
              {product.category && (
                <span className="text-xs text-text-tertiary uppercase tracking-wider">{product.category}</span>
              )}
              <h1 className="text-2xl font-bold text-text-primary mt-1">{product.name}</h1>
            </div>

            <div className="text-3xl font-bold text-primary">{formatPrice(product.price_cents)}</div>

            <div className={`inline-flex items-center gap-1.5 text-sm ${inStock ? 'text-secondary' : 'text-danger'}`}>
              <span className={`w-2 h-2 rounded-full ${inStock ? 'bg-secondary' : 'bg-danger'}`} />
              {inStock ? `In Stock (${product.stock_quantity} available)` : 'Out of Stock'}
            </div>

            {product.short_description && (
              <p className="text-text-secondary text-sm">{product.short_description}</p>
            )}

            {product.description && (
              <div className="text-text-secondary text-sm leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            )}

            {inStock ? (
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center border border-border-default rounded-lg">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-3 py-2 text-text-primary hover:bg-bg-subtle transition-colors"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 text-sm text-text-primary font-medium min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock_quantity, q + 1))}
                    className="px-3 py-2 text-text-primary hover:bg-bg-subtle transition-colors"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  className={`flex-1 py-3 text-sm font-medium rounded-lg transition-all ${
                    added
                      ? 'bg-secondary text-white'
                      : 'bg-primary text-white hover:bg-primary-hover'
                  }`}
                >
                  {added ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
              </div>
            ) : (
              <div className="mt-4 p-4 bg-bg-subtle border border-border-default rounded-lg">
                {notifySent ? (
                  <p className="text-sm text-secondary">✓ You&apos;ll be notified when this item is back in stock!</p>
                ) : (
                  <form onSubmit={handleNotifySubmit} className="space-y-2">
                    <p className="text-sm text-text-secondary">Notify me when back in stock:</p>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={notifyEmail}
                        onChange={e => setNotifyEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="flex-1 px-3 py-2 text-sm bg-surface border border-border-default rounded-md text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
                      >
                        Notify Me
                      </button>
                    </div>
                    {notifyError && <p className="text-xs text-danger">{notifyError}</p>}
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <CartProvider>
      <ProductDetailContent />
    </CartProvider>
  );
}
