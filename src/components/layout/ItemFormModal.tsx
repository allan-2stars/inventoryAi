'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useItem, useCategories, useCreateItem } from '@/hooks/useItems';
import ItemForm from '@/components/ItemForm';
import { showToast } from '@/components/Toast';
import type { ItemFormData, Item } from '@/types';

interface ItemFormModalProps {
  editItemId?: string | null;
  barcode?: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function ItemFormModal({ editItemId, barcode, onClose, onSaved }: ItemFormModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const { item, isLoading: isItemLoading } = useItem(editItemId || '');
  const { createItem } = useCreateItem();
  const { categories } = useCategories();

  const attemptClose = useCallback(() => {
    if (isDirty) {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  }, [isDirty, onClose]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') attemptClose();
  }, [attemptClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) attemptClose();
  };

  const handleDirtyChange = useCallback((dirty: boolean) => {
    setIsDirty(dirty);
  }, []);

  const handleSubmit = async (data: ItemFormData & { pendingImages?: string[] }) => {
    if (editItemId) {
      setIsSubmitting(true);
      try {
        const res = await fetch(`/api/items/${editItemId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.name, location: data.location || null,
            description: data.description || null, sku: data.sku || null,
            tags: data.tags, category: data.category || null,
            note: data.note || null, quantity: data.quantity,
          }),
        });
        const result = await res.json();
        if (result.success) {
          showToast({ message: 'Item updated', type: 'success' });
          onSaved();
          onClose();
        } else {
          showToast({ message: result.error || 'Update failed', type: 'error' });
        }
      } catch {
        showToast({ message: 'Update failed', type: 'error' });
      } finally {
        setIsSubmitting(false);
      }
    } else {
      try {
        const result = await createItem({
          name: data.name, location: data.location || null,
          description: data.description || null, sku: data.sku || null,
          tags: data.tags, category: data.category || null,
          note: data.note || null, quantity: data.quantity,
          pendingImages: data.pendingImages,
        });
        if (result.success) {
          showToast({ message: 'Item created', type: 'success' });
          onSaved();
          onClose();
        } else {
          showToast({ message: result.error || 'Create failed', type: 'error' });
        }
      } catch (err) {
        showToast({ message: err instanceof Error ? err.message : 'Create failed', type: 'error' });
      }
    }
  };

  const showModal = !editItemId || (editItemId && !isItemLoading && item);

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 z-50 flex items-start justify-center pt-8 pb-8 bg-black/50 overflow-y-auto cursor-pointer"
        onClick={handleOverlayClick}
      >
        <div
          className="w-full max-w-2xl mx-4 bg-surface rounded-lg shadow-xl flex flex-col cursor-default max-h-[90vh]"
          onClick={e => e.stopPropagation()}
        >
          {/* Header — fixed */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-default shrink-0">
            <h2 className="text-lg font-semibold text-text-primary">
              {editItemId ? 'Edit Item' : 'New Item'}
            </h2>
            <button
              onClick={attemptClose}
              className="p-1 text-text-secondary hover:text-text-primary rounded-md hover:bg-bg-subtle transition-colors cursor-pointer"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body — scrollable */}
          <div className="overflow-y-auto px-6 py-4">
            {editItemId && isItemLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : editItemId && !item ? (
              <p className="text-sm text-text-secondary text-center py-4">Item not found</p>
            ) : showModal ? (
              <>
                {barcode && (
                  <div className="mb-4 px-3 py-2 rounded-md bg-primary/10 border border-primary/20 text-sm text-primary">
                    Barcode: <strong className="font-mono">{barcode}</strong>
                  </div>
                )}
                <ItemForm
                  initialData={item || undefined}
                  categories={categories}
                  onSubmit={handleSubmit}
                  isSubmitting={isSubmitting}
                  onCancel={attemptClose}
                  onDirtyChange={handleDirtyChange}
                />
              </>
            ) : null}
          </div>
        </div>
      </div>

      {showExitConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="bg-surface rounded-lg shadow-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-text-primary mb-2">Unsaved Changes</h3>
            <p className="text-sm text-text-secondary mb-4">
              You are editing. Do you want to exit?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-text-primary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                onClick={() => { setShowExitConfirm(false); setIsDirty(false); onClose(); }}
                className="px-4 py-2 text-sm font-medium text-white bg-danger rounded-lg hover:bg-danger transition-colors cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
