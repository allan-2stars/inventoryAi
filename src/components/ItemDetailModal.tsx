'use client';

import { useState, useCallback, useEffect } from 'react';
import type { Item, Image } from '@/types';
import BarcodeDisplay from '@/components/BarcodeDisplay';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { showToast } from '@/components/Toast';

interface ItemDetailModalProps {
  item: Item;
  isOpen: boolean;
  onClose: () => void;
  onItemUpdated: () => void;
  onEdit?: (itemId: string) => void;
}

export default function ItemDetailModal({ item, isOpen, onClose, onItemUpdated, onEdit }: ItemDetailModalProps) {
  const [fullItem, setFullItem] = useState<Item | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen || !item) return;

    const fetchDetail = async () => {
      setIsLoadingDetail(true);
      try {
        const res = await fetch(`/api/items/${item.id}`);
        const json = await res.json();
        if (json.success) {
          setFullItem(json.data);
        } else {
          setFullItem(item);
        }
      } catch {
        setFullItem(item);
      } finally {
        setIsLoadingDetail(false);
      }
    };

    fetchDetail();
  }, [isOpen, item]);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const handleDelete = useCallback(async () => {
    if (!item || isDeleting) return;
    setShowDeleteModal(false);
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/items/${item.id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        const restoreFn = async () => {
          const restoreRes = await fetch(`/api/items/${item.id}/restore`, { method: 'POST' });
          const restoreResult = await restoreRes.json();
          if (restoreResult?.success) {
            onItemUpdated();
            showToast({ message: 'Item restored', type: 'success' });
          }
        };

        showToast({
          message: 'Item deleted. Undo available for 8 seconds.',
          type: 'undo',
          duration: 8000,
          action: {
            label: 'Undo',
            onClick: restoreFn,
          },
        });

        onItemUpdated();
        onClose();
      }
    } catch {
      showToast({ message: 'Failed to delete item', type: 'error' });
    } finally {
      setIsDeleting(false);
    }
  }, [item, isDeleting, onItemUpdated, onClose]);

  if (!isOpen) return null;

  const displayItem = fullItem || item;

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50" onClick={onClose}>
        <div
          className="bg-surface rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[85vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header — fixed */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-default shrink-0">
            <h2 className="text-lg font-bold text-text-primary tracking-tight truncate">{displayItem.name}</h2>
            <button
              onClick={onClose}
              className="p-1 text-text-secondary hover:text-text-primary rounded-md hover:bg-bg-subtle transition-colors cursor-pointer"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body — scrollable */}
          <div className="p-6 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-text-primary mb-3">Details</h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <DetailItem label="Name" value={displayItem.name} />
                    <DetailItem label="Location" value={displayItem.location} />
                    <DetailItem label="SKU" value={displayItem.sku} />
                    <DetailItem label="Barcode" value={displayItem.barcode} mono />
                    <DetailItem label="Category" value={displayItem.category} />
                    <DetailItem label="Quantity" value={String(displayItem.quantity)} />
                    <DetailItem label="Price" value={displayItem.price_cents ? `$${(displayItem.price_cents / 100).toFixed(2)}` : '—'} />
                    <div className="sm:col-span-2">
                      <DetailItem label="Description" value={displayItem.description} />
                    </div>
                    <div className="sm:col-span-2">
                      <DetailItem label="Note" value={displayItem.note} />
                    </div>
                    {displayItem.tags && displayItem.tags.length > 0 && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-medium text-text-secondary mb-1">Tags</dt>
                        <dd className="flex flex-wrap gap-1.5">
                          {displayItem.tags.map(tag => (
                            <span key={tag} className="text-xs text-text-secondary bg-bg-subtle px-2 py-0.5 rounded-full">
                              {tag}
                            </span>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {isLoadingDetail && !displayItem.images?.length && (
                  <div className="flex items-center gap-2 text-sm text-text-secondary py-4">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    Loading details...
                  </div>
                )}

                {displayItem.images && displayItem.images.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary mb-3">Photos</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {displayItem.images.map((image: Image) => (
                        <button
                          key={image.id}
                          onClick={() => setEnlargedImage(`/api/images/${displayItem.id}/${image.filename}`)}
                          className="aspect-[320/520] bg-bg-subtle rounded-md overflow-hidden hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <img
                            src={`/api/images/${displayItem.id}/${image.filename}`}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => { onEdit?.(item.id); onClose(); }}
                    className="inline-block px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors cursor-pointer"
                  >
                    Edit Item
                  </button>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    disabled={isDeleting}
                    className="px-4 py-2 text-sm font-medium text-danger bg-surface border border-danger/20 rounded-lg hover:bg-danger/10 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="bg-surface border border-border-default rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-text-primary mb-3">Barcode</h3>
                  <BarcodeDisplay value={displayItem.barcode} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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
    </>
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
