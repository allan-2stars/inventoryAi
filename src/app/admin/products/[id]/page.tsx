'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string;
  description: string;
  price_cents: number;
  currency: string;
  stock_quantity: number;
  category: string;
  tags: string[];
  status: 'draft' | 'active' | 'archived';
  is_featured: boolean;
  product_type: 'physical' | 'digital';
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
}

interface ProductImage {
  id: string;
  product_id: string;
  filename: string;
  original_filename: string;
  alt_text: string;
  sort_order: number;
  created_at: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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
            status: 'draft' as Product['status'],
    is_featured: false,
    product_type: 'physical' as Product['product_type'],
  });

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(json => { if (json.success) setCategories(json.data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/admin/products/${id}`);
        const json = await res.json();
        if (json.success) {
          const p = json.data as Product;
          setProduct(p);
          setForm({
            name: p.name,
            sku: p.sku || '',
            short_description: p.short_description,
            description: p.description,
            price_cents: String(p.price_cents),
            currency: p.currency,
            stock_quantity: String(p.stock_quantity),
            category: p.category,
            tags: p.tags.join(', '),
            status: p.status,
            is_featured: p.is_featured,
            product_type: p.product_type,
          });
        } else {
          alert('Product not found');
          router.push('/admin/products');
        }
      } catch (err) {
        console.error('Load product error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { alert('Product name is required'); return; }

    setSaving(true);
    try {
      const body = {
        ...form,
        price_cents: parseInt(form.price_cents) || 0,
        stock_quantity: parseInt(form.stock_quantity) || 0,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      };

      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.success) {
        setProduct(json.data);
        alert('Product updated!');
      } else {
        alert(json.error || 'Failed to update');
      }
    } catch (err) {
      console.error('Update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`/api/admin/products/${id}/images`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        // Reload product to show new image
        const reload = await fetch(`/api/admin/products/${id}`);
        const reloadJson = await reload.json();
        if (reloadJson.success) setProduct(reloadJson.data);
      } else {
        alert(json.error || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleImageDelete = async (imageId: string) => {
    if (!confirm('Delete this image?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}/images?imageId=${imageId}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        const reload = await fetch(`/api/admin/products/${id}`);
        const reloadJson = await reload.json();
        if (reloadJson.success) setProduct(reloadJson.data);
      }
    } catch (err) {
      console.error('Delete image error:', err);
    }
  };

  const updateField = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  const imageUrl = (filename: string) => `/uploads/${filename}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-text-secondary hover:text-text-primary mb-2 inline-block">
          ← Back to Products
        </Link>
        <h1 className="text-2xl font-bold text-text-primary">Edit: {product.name}</h1>
        <p className="text-sm text-text-secondary">Slug: {product.slug} | Created: {new Date(product.created_at).toLocaleDateString()}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-surface border border-border-default rounded-xl p-6 space-y-5">
              <h2 className="text-lg font-semibold text-text-primary">Basic Information</h2>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">SKU</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => updateField('sku', e.target.value)}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Short Description</label>
                <textarea
                  value={form.short_description}
                  onChange={(e) => updateField('short_description', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Full Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary resize-none"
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

              <div className="grid grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Category</label>
                  <input
                    type="text"
                    list="categories"
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                  />
                  <datalist id="categories">
                    {categories.map((cat) => (<option key={cat} value={cat} />))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => updateField('tags', e.target.value)}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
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
                className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <Link href="/admin/products" className="px-6 py-2.5 text-sm text-text-secondary hover:text-text-primary">
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Sidebar: Images */}
        <div className="space-y-6">
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Images</h2>

            {/* Existing images */}
            <div className="space-y-3 mb-4">
              {(product.images || []).map((img) => (
                <div key={img.id} className="relative group">
                  <img
                    src={imageUrl(img.filename)}
                    alt={img.alt_text || img.original_filename}
                    className="w-full h-32 object-cover rounded-lg border border-border-default"
                  />
                  <button
                    onClick={() => handleImageDelete(img.id)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/60 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-danger"
                  >
                    ✕
                  </button>
                  <p className="text-xs text-text-tertiary mt-1 truncate">{img.original_filename}</p>
                </div>
              ))}
              {(!product.images || product.images.length === 0) && (
                <p className="text-sm text-text-tertiary text-center py-6">No images yet</p>
              )}
            </div>

            {/* Upload */}
            {(product.images?.length || 0) < 5 && (
              <label className="block">
                <div className="flex items-center justify-center w-full h-24 border-2 border-dashed border-border-default rounded-lg cursor-pointer hover:border-primary/60 transition-colors">
                  {uploading ? (
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="text-sm text-text-tertiary">+ Upload Image ({(product.images?.length || 0)}/5)</span>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Product info card */}
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-3">Product Info</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-text-secondary">ID</dt>
                <dd className="text-text-primary font-mono text-xs">{product.id.slice(0, 8)}…</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Slug</dt>
                <dd className="text-text-primary text-xs truncate max-w-[140px]">{product.slug}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Created</dt>
                <dd className="text-text-primary text-xs">{new Date(product.created_at).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Updated</dt>
                <dd className="text-text-primary text-xs">{new Date(product.updated_at).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Current Price</dt>
                <dd className="text-text-primary font-mono">{formatPrice(product.price_cents)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
