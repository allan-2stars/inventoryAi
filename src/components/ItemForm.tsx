'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Item, ItemFormData, Image } from '@/types';
import ImageUploader from './ImageUploader';

interface ItemFormProps {
  initialData?: Item;
  categories: string[];
  onSubmit: (data: ItemFormData & { pendingImages?: string[] }) => Promise<void>;
  isSubmitting: boolean;
  onCancel?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

export default function ItemForm({ initialData, categories, onSubmit, isSubmitting, onCancel, onDirtyChange }: ItemFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<ItemFormData>({
    name: initialData?.name || '',
    location: initialData?.location || '',
    description: initialData?.description || '',
    sku: initialData?.sku || '',
    tags: initialData?.tags?.join(', ') || '',
    category: initialData?.category || '',
    note: initialData?.note || '',
    quantity: initialData?.quantity || 1,
    price_cents: initialData?.price_cents || 0,
  });
  const [images, setImages] = useState<Image[]>(initialData?.images || []);
  const [categoryInput, setCategoryInput] = useState(formData.category);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Notify parent when form becomes dirty
  useEffect(() => {
    if (hasInteracted) {
      onDirtyChange?.(true);
    }
  }, [formData, images, hasInteracted, onDirtyChange]);

  const markDirty = () => { if (!hasInteracted) setHasInteracted(true); };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    markDirty();
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkuChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    markDirty();
    const cleaned = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    setFormData(prev => ({ ...prev, sku: cleaned }));
  };

  const handleQuantityChange = (delta: number) => {
    markDirty();
    setFormData(prev => ({
      ...prev,
      quantity: Math.min(99999, Math.max(0, prev.quantity + delta)),
    }));
  };

  const handleQuantityInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    markDirty();
    const val = parseInt(e.target.value) || 0;
    setFormData(prev => ({ ...prev, quantity: Math.min(99999, Math.max(0, val)) }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    markDirty();
    setCategoryInput(e.target.value);
    setFormData(prev => ({ ...prev, category: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pendingImages = images.filter(img => img.id.startsWith('pending_')).map(img => img.filename);
    await onSubmit({ ...formData, pendingImages });
  };

  const handleImagesChange = (newImages: Image[]) => {
    markDirty();
    setImages(newImages);
  };

  const isEdit = !!initialData;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="name" className="block text-sm font-medium text-text-primary mb-1">
            Name <span className="text-danger">*</span>
          </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              maxLength={60}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
        </div>

        <div>
          <label htmlFor="location" className="block text-sm font-medium text-text-primary mb-1">
            Location
          </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              maxLength={60}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
          </div>

          <div>
            <label htmlFor="sku" className="block text-sm font-medium text-text-primary mb-1">
              SKU
            </label>
            <input
              type="text"
              id="sku"
              name="sku"
              value={formData.sku}
              onChange={handleSkuChange}
              maxLength={8}
              placeholder="e.g. TOOL001"
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary uppercase"
            />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-text-primary mb-1">
            Category
          </label>
            <input
              type="text"
              id="category"
              name="category"
              value={categoryInput}
              onChange={handleCategoryChange}
              list="category-list"
              maxLength={60}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
          <datalist id="category-list">
            {categories.map(cat => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="quantity" className="block text-sm font-medium text-text-primary mb-1">
            Quantity
          </label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleQuantityChange(-1)}
              disabled={formData.quantity <= 0}
              className="w-9 h-9 flex items-center justify-center text-lg font-medium text-text-secondary bg-bg-subtle border border-border-default rounded-md hover:bg-bg-subtle disabled:opacity-50 transition-colors cursor-pointer"
            >
              -
            </button>
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={formData.quantity}
              onChange={handleQuantityInput}
              min="0"
              max="99999"
              className="w-20 px-3 py-2 text-sm text-center border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => handleQuantityChange(1)}
              className="w-9 h-9 flex items-center justify-center text-lg font-medium text-secondary bg-secondary/10 border border-secondary/20 rounded-md hover:bg-secondary/20 transition-colors cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="price_cents" className="block text-sm font-medium text-text-primary mb-1">
            Price ($)
          </label>
          <input
            type="number"
            id="price_cents"
            name="price_cents"
            value={formData.price_cents === 0 ? '' : (formData.price_cents / 100).toFixed(2)}
            onChange={(e) => {
              markDirty();
              const val = Math.round(parseFloat(e.target.value) * 100) || 0;
              setFormData(prev => ({ ...prev, price_cents: Math.min(99999999, Math.max(0, val)) }));
            }}
            min="0"
            step="0.01"
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="tags" className="block text-sm font-medium text-text-primary mb-1">
            Tags (comma separated)
          </label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="e.g., power tools, bosch, cordless"
              maxLength={60}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-text-primary mb-1">
            Description
          </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              maxLength={2000}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="note" className="block text-sm font-medium text-text-primary mb-1">
              Note
            </label>
            <textarea
              id="note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              rows={2}
              maxLength={2000}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary resize-none"
            />
        </div>

        {isEdit && initialData && (
          <>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Barcode</label>
              <p className="px-3 py-2 text-sm text-text-tertiary bg-bg-subtle border border-border-default rounded-md">
                {initialData.barcode}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Created</label>
              <p className="px-3 py-2 text-sm text-text-tertiary bg-bg-subtle border border-border-default rounded-md">
                {new Date(initialData.created_at).toLocaleString()}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Updated</label>
              <p className="px-3 py-2 text-sm text-text-tertiary bg-bg-subtle border border-border-default rounded-md">
                {new Date(initialData.updated_at).toLocaleString()}
              </p>
            </div>
          </>
        )}
      </div>

      <ImageUploader
        itemId={initialData?.id}
        images={images}
        onImagesChange={handleImagesChange}
      />

      <div className="flex gap-3 justify-end pt-4 border-t border-border-default">
        <button
          type="button"
          onClick={() => onCancel ? onCancel() : router.push('/items')}
          className="px-6 py-2 text-sm font-medium text-text-primary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors cursor-pointer"
        >
          {onCancel ? 'Cancel' : 'Back'}
        </button>
        <button
          type="submit"
          disabled={isSubmitting || !formData.name.trim()}
          className="px-6 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {isSubmitting ? 'Saving...' : isEdit ? 'Update Item' : 'Create Item'}
        </button>
      </div>
    </form>
  );
}
