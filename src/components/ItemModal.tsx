'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Item, ItemFormData, Image } from '@/types';
import ImageUploader from './ImageUploader';

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item?: Item | null;
  categories: string[];
  onSubmit: (data: ItemFormData & { pendingImages?: string[] }) => Promise<void>;
  isSubmitting: boolean;
}

export default function ItemModal({ isOpen, onClose, item, categories, onSubmit, isSubmitting }: ItemModalProps) {
  const [formData, setFormData] = useState<ItemFormData>({
    name: '', location: '', description: '', sku: '', tags: '', category: '', note: '', quantity: 1,
  });
  const [images, setImages] = useState<Image[]>([]);
  const [categoryInput, setCategoryInput] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);
  const isEdit = !!item;

  useEffect(() => {
    if (isOpen) {
      if (item) {
        setFormData({
          name: item.name,
          location: item.location || '',
          description: item.description || '',
          sku: item.sku || '',
          tags: item.tags?.join(', ') || '',
          category: item.category || '',
          note: item.note || '',
          quantity: item.quantity,
        });
        setCategoryInput(item.category || '');
        setImages(item.images || []);
      } else {
        setFormData({ name: '', location: '', description: '', sku: '', tags: '', category: '', note: '', quantity: 1 });
        setCategoryInput('');
        setImages([]);
      }
    }
  }, [isOpen, item]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSkuChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, sku: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) }));
  }, []);

  const handleQuantityChange = useCallback((delta: number) => {
    setFormData(prev => ({ ...prev, quantity: Math.min(99999, Math.max(0, prev.quantity + delta)) }));
  }, []);

  const handleCategoryChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCategoryInput(e.target.value);
    setFormData(prev => ({ ...prev, category: e.target.value }));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const pendingImages = images.filter(img => img.id.startsWith('pending_')).map(img => img.filename);
    await onSubmit({ ...formData, pendingImages });
  }, [formData, images, onSubmit]);

  const handleImagesChange = useCallback((newImages: Image[]) => {
    setImages(newImages);
  }, []);

  if (!isOpen) return null;

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto pt-10 pb-10" onClick={e => { if (e.target === overlayRef.current) onClose(); }}>
      <div className="bg-surface rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col animate-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-default">
          <h2 className="text-lg font-bold text-text-primary tracking-tight">{isEdit ? 'Edit Item' : 'New Item'}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-bg-subtle rounded-md transition-colors">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <form id="item-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-1">Name <span className="text-danger">*</span></label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required maxLength={60} className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Location</label>
                <input type="text" name="location" value={formData.location} onChange={handleChange} maxLength={60} className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">SKU</label>
                <input type="text" name="sku" value={formData.sku} onChange={handleSkuChange} maxLength={8} placeholder="e.g. TOOL001" className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base uppercase" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Category</label>
                <input type="text" name="category" value={categoryInput} onChange={handleCategoryChange} list="modal-category-list" maxLength={60} className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base" />
                <datalist id="modal-category-list">
                  {categories.map(cat => <option key={cat} value={cat} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Quantity</label>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => handleQuantityChange(-1)} disabled={formData.quantity <= 0} className="w-9 h-9 flex items-center justify-center text-lg font-medium text-text-secondary bg-bg-subtle border border-border-default rounded-md hover:bg-bg-subtle disabled:opacity-50 transition-colors">-</button>
                  <input type="number" name="quantity" value={formData.quantity} onChange={e => { const v = parseInt(e.target.value) || 0; setFormData(p => ({ ...p, quantity: Math.min(99999, Math.max(0, v)) })); }} min="0" max="99999" className="w-20 px-3 py-2 text-sm text-center border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                  <button type="button" onClick={() => handleQuantityChange(1)} className="w-9 h-9 flex items-center justify-center text-lg font-medium text-secondary bg-secondary/10 border border-secondary/20 rounded-md hover:bg-secondary/20 transition-colors">+</button>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-1">Tags (comma separated)</label>
                <input type="text" name="tags" value={formData.tags} onChange={handleChange} placeholder="e.g., power tools, bosch, cordless" maxLength={60} className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows={2} maxLength={2000} className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base resize-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-text-primary mb-1">Note</label>
                <textarea name="note" value={formData.note} onChange={handleChange} rows={2} maxLength={2000} className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base resize-none" />
              </div>
              {isEdit && item && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1">Barcode</label>
                    <p className="px-3 py-2 text-sm text-text-tertiary bg-bg-base border border-border-default rounded-md">{item.barcode}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1">Created</label>
                    <p className="px-3 py-2 text-sm text-text-tertiary bg-bg-base border border-border-default rounded-md">{new Date(item.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1">Updated</label>
                    <p className="px-3 py-2 text-sm text-text-tertiary bg-bg-base border border-border-default rounded-md">{new Date(item.updated_at).toLocaleString()}</p>
                  </div>
                </>
              )}
            </div>

            <ImageUploader itemId={item?.id} images={images} onImagesChange={handleImagesChange} />
          </form>
        </div>

        {/* Footer */}
        <div className="flex gap-3 justify-end px-6 py-4 border-t border-border-default">
          <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-medium text-text-primary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors">Cancel</button>
          <button type="submit" form="item-form" disabled={isSubmitting || !formData.name.trim()} className="px-5 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Item' : 'Create Item'}
          </button>
        </div>
      </div>
    </div>
  );
}
