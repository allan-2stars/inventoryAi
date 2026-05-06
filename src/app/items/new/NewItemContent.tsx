'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCreateItem, useCategories } from '@/hooks/useItems';
import ItemForm from '@/components/ItemForm';
import { showToast } from '@/components/Toast';
import type { ItemFormData } from '@/types';

export default function NewItemContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scannedBarcode = searchParams.get('barcode') || '';

  const { createItem, isCreating } = useCreateItem();
  const { categories } = useCategories();

  const handleSubmit = async (data: ItemFormData & { pendingImages?: string[] }) => {
    try {
      const result = await createItem({
        name: data.name,
        location: data.location || null,
        description: data.description || null,
        sku: data.sku || null,
        tags: data.tags,
        category: data.category || null,
        note: data.note || null,
        quantity: data.quantity,
        price_cents: data.price_cents,
        pendingImages: data.pendingImages,
      });

      if (result.success) {
        showToast({ message: 'Item created successfully', type: 'success' });
        router.push('/items');
      } else {
        showToast({ message: result.error || 'Failed to create item', type: 'error' });
      }
    } catch (err) {
      showToast({ message: err instanceof Error ? err.message : 'Failed to create item', type: 'error' });
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-8 py-3 border-b border-border-default bg-surface">
        <button onClick={() => router.push('/items')} className="text-sm text-primary hover:text-primary-hover">&larr; Back</button>
        <h1 className="text-lg font-semibold text-text-primary">New Item</h1>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6">
          {scannedBarcode && (
            <div className="mb-4 px-3 py-2 rounded-md bg-primary/10 border border-primary/20 text-sm text-primary">
              Scanning barcode: <strong className="font-mono">{scannedBarcode}</strong>
            </div>
          )}
          <ItemForm
            categories={categories}
            onSubmit={handleSubmit}
            isSubmitting={isCreating}
          />
        </div>
      </div>
    </div>
  );
}
