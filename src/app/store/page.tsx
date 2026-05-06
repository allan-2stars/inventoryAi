'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CartProvider, useCart } from '@/lib/CartContext';
import type { Product } from '@/types/commerce';

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const imgUrl = product.images?.[0]
    ? `/api/images/${product.id}/${product.images[0].filename}`
    : null;
  const inStock = product.stock_quantity > 0;

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      price_cents: product.price_cents,
      quantity: 1,
      image_url: imgUrl || '',
      stock_quantity: product.stock_quantity,
      product_type: product.product_type,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const formatPrice = (cents: number) =>
    `$${(cents / 100).toFixed(2)}`;

  return (
    <div className="bg-surface border border-border-default rounded-lg overflow-hidden hover:border-primary/50 transition-colors flex flex-col">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="aspect-square bg-bg-subtle flex items-center justify-center overflow-hidden">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="text-text-tertiary text-sm">No image</div>
          )}
        </div>
      </Link>
      <div className="p-4 flex flex-col flex-1 gap-2">
        <Link href={`/product/${product.slug}`} className="block">
          <h3 className="font-medium text-text-primary text-sm leading-tight line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        {product.short_description && (
          <p className="text-xs text-text-tertiary line-clamp-2">{product.short_description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold text-text-primary">{formatPrice(product.price_cents)}</span>
          <span className={`text-xs ${inStock ? 'text-secondary' : 'text-danger'}`}>
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={!inStock}
          className={`w-full py-2 text-sm font-medium rounded-lg transition-all ${
            added
              ? 'bg-secondary text-white'
              : inStock
              ? 'bg-primary text-white hover:bg-primary-hover'
              : 'bg-border-default text-text-tertiary cursor-not-allowed'
          }`}
        >
          {added ? '✓ Added' : inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}

function CartBadge() {
  const { getCartCount } = useCart();
  const count = getCartCount();
  if (count === 0) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 bg-danger text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
      {count > 99 ? '99+' : count}
    </span>
  );
}

function StoreContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (selectedCategory) params.set('category', selectedCategory);
    params.set('limit', '50');
    params.set('sort', 'newest');

    setLoading(true);
    fetch(`/api/products?${params.toString()}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setProducts(json.data.products || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, selectedCategory]);

  useEffect(() => {
    fetch('/api/store-categories')
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setCategories(json.data?.categories || []);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-bg-base/95 backdrop-blur-sm border-b border-border-default">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link href="/store" className="font-bold text-lg text-text-primary tracking-tight">
            PEGA store
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs text-text-secondary hover:text-primary transition-colors">
              Admin
            </Link>
            <Link href="/orders/lookup" className="text-xs text-text-secondary hover:text-primary transition-colors">
              Orders
            </Link>
            <Link href="/cart" className="relative">
              <svg className="w-6 h-6 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <CartBadge />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-bg-subtle to-bg-base border-b border-border-default">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-text-primary tracking-tight mb-4">
            Welcome to PEGA store
          </h1>
          <p className="text-text-secondary text-lg max-w-lg mx-auto mb-8">
            Discover our curated collection of products
          </p>
          {/* Search */}
          <div className="max-w-md mx-auto">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-surface border border-border-default rounded-lg text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </section>

      {/* Category filters */}
      {categories.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
              !selectedCategory
                ? 'bg-primary text-white border-primary'
                : 'bg-surface text-text-secondary border-border-default hover:border-text-tertiary'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface text-text-secondary border-border-default hover:border-text-tertiary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Product grid */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-text-tertiary">
            <p className="text-lg">No products found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border-default py-8 text-center text-xs text-text-tertiary">
        <p>PEGA store &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default function StorePage() {
  return (
    <CartProvider>
      <StoreContent />
    </CartProvider>
  );
}
