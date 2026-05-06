'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    short_description: '',
    description: '',
    price_cents: '',
    currency: 'AUD',
    stock_quantity: '0',
    category: '',
    tags: '',
    status: 'draft' as const,
    is_featured: false,
    product_type: 'physical' as const,
  });

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(json => {
        if (json.success) setCategories(json.data);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('Product name is required');
      return;
    }

    setSaving(true);
    try {
      const body = {
        ...form,
        price_cents: parseInt(form.price_cents) || 0,
        stock_quantity: parseInt(form.stock_quantity) || 0,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.success) {
        router.push(`/admin/products/${json.data.id}`);
      } else {
        alert(json.error || 'Failed to create product');
      }
    } catch (err) {
      console.error('Create error:', err);
      alert('Failed to create product');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-text-secondary hover:text-text-primary mb-2 inline-block">
          ← Back to Products
        </Link>
        <h1 className="text-2xl font-bold text-text-primary">New Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-surface border border-border-default rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-text-primary">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
              placeholder="Product name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">SKU</label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => updateField('sku', e.target.value)}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
              placeholder="Optional SKU"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Short Description</label>
            <textarea
              value={form.short_description}
              onChange={(e) => updateField('short_description', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary resize-none"
              placeholder="Brief description for listings"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Full Description</label>
            <textarea
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              rows={4}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary resize-none"
              placeholder="Detailed product description"
            />
          </div>
        </div>

        <div className="bg-surface border border-border-default rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-text-primary">Pricing & Inventory</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Price (cents)</label>
              <input
                type="number"
                value={form.price_cents}
                onChange={(e) => updateField('price_cents', e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                placeholder="e.g. 1999 = $19.99"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => updateField('currency', e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
              >
                <option value="AUD">AUD</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Stock Quantity</label>
              <input
                type="number"
                value={form.stock_quantity}
                onChange={(e) => updateField('stock_quantity', e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Product Type</label>
              <select
                value={form.product_type}
                onChange={(e) => updateField('product_type', e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
              >
                <option value="physical">Physical</option>
                <option value="digital">Digital</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-surface border border-border-default rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-text-primary">Classification</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Category</label>
              <input
                type="text"
                list="categories"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
                placeholder="Select or type new"
              />
              <datalist id="categories">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Tags (comma-separated)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => updateField('tags', e.target.value)}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
              placeholder="e.g. featured, sale, new"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => updateField('is_featured', e.target.checked)}
              className="rounded border-border-default text-primary focus:ring-primary"
            />
            <span className="text-sm text-text-primary">Featured product</span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Creating...' : 'Create Product'}
          </button>
          <Link
            href="/admin/products"
            className="px-6 py-2.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
