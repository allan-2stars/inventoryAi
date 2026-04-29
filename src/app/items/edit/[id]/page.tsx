'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useItem, useCategories } from '@/hooks/useItems';
import ItemForm from '@/components/ItemForm';
import { showToast } from '@/components/Toast';
import type { ItemFormData } from '@/types';

export default function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  useEffect(() => {
    params.then(p => setId(p.id));
  }, [params]);

  const router = useRouter();
  const { item, isLoading: isItemLoading } = useItem(id || '');
  const { categories } = useCategories();

  const handleSubmit = async (data: ItemFormData & { pendingImages?: string[] }) => {
    if (!id) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          location: data.location || null,
          description: data.description || null,
          sku: data.sku || null,
          tags: data.tags,
          category: data.category || null,
          note: data.note || null,
          quantity: data.quantity,
        }),
      });

      const result = await res.json();

      if (result.success) {
        showToast({ message: 'Item updated successfully', type: 'success' });
        router.push(`/items/${id}`);
      } else {
        showToast({ message: result.error || 'Failed to update item', type: 'error' });
      }
    } catch (err) {
      showToast({ message: err instanceof Error ? err.message : 'Failed to update item', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  if (isItemLoading || !id) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base">
        <p className="text-sm text-text-secondary">Item not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <header className="bg-surface border-b border-border-default">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/items')} className="text-sm text-primary hover:text-primary-hover">&larr; Back</button>
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Edit Item</h1>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6">
          <ItemForm
            initialData={item}
            categories={categories}
            onSubmit={handleSubmit}
            isSubmitting={isUpdating}
          />
        </div>
      </main>
    </div>
  );
}
