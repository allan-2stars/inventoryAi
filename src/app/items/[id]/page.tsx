'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useItem, useDeleteItem, useRestoreItem } from '@/hooks/useItems';
import BarcodeDisplay from '@/components/BarcodeDisplay';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { showToast } from '@/components/Toast';
import type { Image } from '@/types';

export default function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string | null>(null);
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    params.then(p => setId(p.id));
  }, [params]);

  const router = useRouter();
  const { item, isLoading: isItemLoading } = useItem(id || '');
  const { deleteItem } = useDeleteItem();
  const { restoreItem } = useRestoreItem();

  const handleDelete = async () => {
    if (!item) return;
    setShowDeleteModal(false);

    try {
      const result = await deleteItem({ id: item.id });
      if (result.success) {
        router.push('/items');
        setTimeout(() => {
          showToast({
            message: 'Item deleted. Undo available for 8 seconds.',
            type: 'undo',
            duration: 8000,
            action: {
              label: 'Undo',
              onClick: async () => {
                const undoResult = await restoreItem({ id: item.id });
                if (undoResult?.success) {
                  window.dispatchEvent(new CustomEvent('item-restored'));
                  showToast({ message: 'Item restored', type: 'success' });
                }
              },
            },
          });
        }, 100);
      }
    } catch {
      showToast({ message: 'Failed to delete item', type: 'error' });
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/items" className="text-sm text-primary hover:text-primary-hover">
              &larr; Back
            </Link>
            <h1 className="text-xl font-bold text-text-primary tracking-tight truncate">{item.name}</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6">
              <h2 className="text-sm font-semibold text-text-primary mb-4">Details</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DetailItem label="Name" value={item.name} />
                <DetailItem label="Location" value={item.location} />
                <DetailItem label="SKU" value={item.sku} />
                <DetailItem label="Barcode" value={item.barcode} mono />
                <DetailItem label="Category" value={item.category} />
                <DetailItem label="Quantity" value={String(item.quantity)} />
                <div className="sm:col-span-2">
                  <DetailItem label="Description" value={item.description} />
                </div>
                <div className="sm:col-span-2">
                  <DetailItem label="Note" value={item.note} />
                </div>
                {item.tags && item.tags.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-text-secondary mb-1">Tags</dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {item.tags.map(tag => (
                        <span key={tag} className="text-xs text-text-secondary bg-bg-subtle px-2 py-0.5 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {item.images && item.images.length > 0 && (
              <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6">
                <h2 className="text-sm font-semibold text-text-primary mb-4">Photos</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {item.images.map((image: Image) => (
                    <button
                      key={image.id}
                      onClick={() => setEnlargedImage(`/api/images/${item.id}/${image.filename}`)}
                      className="aspect-[320/520] bg-bg-subtle rounded-md overflow-hidden hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={`/api/images/${item.id}/${image.filename}`}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Link
                href={`/items/edit/${item.id}`}
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
              >
                Edit Item
              </Link>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 text-sm font-medium text-danger bg-surface border border-danger/20 rounded-lg hover:bg-danger/10 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-surface border border-border-default rounded-lg shadow-sm p-4">
              <h2 className="text-sm font-semibold text-text-primary mb-3">Barcode</h2>
              <BarcodeDisplay value={item.barcode} />
            </div>
          </div>
        </div>
      </main>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        itemName={item.name}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {enlargedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 cursor-pointer"
          onClick={() => setEnlargedImage(null)}
        >
          <img src={enlargedImage} alt="Enlarged" className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg" />
        </div>
      )}
    </div>
  );
}

function DetailItem({ label, value, mono }: { label: string; value: string | null; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-medium text-text-secondary mb-1">{label}</dt>
      <dd className={`text-sm text-text-primary ${mono ? 'font-mono' : ''}`}>
        {value || <span className="text-text-tertiary italic">—</span>}
      </dd>
    </div>
  );
}
