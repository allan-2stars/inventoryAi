'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useItems, useAiSearch, useCategories, useCreateItem } from '@/hooks/useItems';
import SearchBar from '@/components/SearchBar';
import ItemCard from '@/components/ItemCard';
import ItemListItem from '@/components/ItemListItem';
import LeftPane from '@/components/LeftPane';
import ItemModal from '@/components/ItemModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { showToast } from '@/components/Toast';
import type { Item, ItemFormData } from '@/types';

export default function ItemsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchFromUrl = searchParams.get('search') || '';
  const scanned = searchParams.get('scanned') === 'true';

  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [aiResults, setAiResults] = useState<{
    items: Item[]; explanation: string; fallbackUsed: boolean;
  } | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete state
  const [deletingItem, setDeletingItem] = useState<Item | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { createItem } = useCreateItem();
  const { categories } = useCategories();

  const params: Record<string, string> = {};
  if (searchQuery) params.search = searchQuery;
  if (selectedCategory) params.category = selectedCategory;
  if (selectedLocation) params.location = selectedLocation;
  if (selectedTags.length > 0) params.tags = selectedTags.join(',');
  if (sortBy) params.sortBy = sortBy;
  if (sortDir) params.sortDir = sortDir;

  const { items: localItems, isLoading, mutate } = useItems(
    Object.keys(params).length > 0 ? params : undefined
  );

  useEffect(() => {
    setSearchQuery(searchFromUrl);
  }, [searchFromUrl]);

  useEffect(() => {
    const handleRestore = () => mutate();
    window.addEventListener('item-restored', handleRestore);
    return () => window.removeEventListener('item-restored', handleRestore);
  }, [mutate]);

  // Reset filters when modal closes
  useEffect(() => {
    if (!modalOpen) {
      setEditingItem(null);
    }
  }, [modalOpen]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setAiResults(null);
  }, []);

  const handleAiSearch = useCallback(async (query: string) => {
    setIsAiSearching(true);
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (json.success) {
        setAiResults(json.data);
      } else {
        showToast({ message: 'AI search failed', type: 'error' });
      }
    } catch {
      showToast({ message: 'AI search failed', type: 'error' });
    } finally {
      setIsAiSearching(false);
    }
  }, []);

  const handleTagToggle = useCallback((tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
    setAiResults(null);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch {}
  }, [router]);

  const toggleSortDir = useCallback(() => {
    setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
  }, []);

  const openCreateModal = useCallback(() => {
    setEditingItem(null);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback(async (item: Item) => {
    // Fetch full item with images
    try {
      const res = await fetch(`/api/items/${item.id}`);
      const json = await res.json();
      if (json.success) {
        setEditingItem(json.data);
        setModalOpen(true);
      }
    } catch {
      showToast({ message: 'Failed to load item', type: 'error' });
    }
  }, []);

  const handleModalSubmit = useCallback(async (data: ItemFormData & { pendingImages?: string[] }) => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        // Update
        const res = await fetch(`/api/items/${editingItem.id}`, {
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
          setModalOpen(false);
          mutate();
        } else {
          showToast({ message: result.error || 'Failed to update', type: 'error' });
        }
      } else {
        // Create
        const result = await createItem({
          name: data.name,
          location: data.location || null,
          description: data.description || null,
          sku: data.sku || null,
          tags: data.tags,
          category: data.category || null,
          note: data.note || null,
          quantity: data.quantity,
          pendingImages: data.pendingImages,
        });
        if (result.success) {
          showToast({ message: 'Item created successfully', type: 'success' });
          setModalOpen(false);
          mutate();
        } else {
          showToast({ message: result.error || 'Failed to create item', type: 'error' });
        }
      }
    } catch (err) {
      showToast({ message: err instanceof Error ? err.message : 'Operation failed', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  }, [editingItem, createItem, mutate]);

  const handleDelete = useCallback(async () => {
    if (!deletingItem) return;
    setShowDeleteModal(false);
    try {
      const res = await fetch(`/api/items/${deletingItem.id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        mutate();
        setTimeout(() => {
          showToast({
            message: 'Item deleted. Undo available for 8 seconds.',
            type: 'undo',
            duration: 8000,
            action: {
              label: 'Undo',
              onClick: async () => {
                const undoRes = await fetch(`/api/items/${deletingItem.id}/restore`, { method: 'POST' });
                const undoJson = await undoRes.json();
                if (undoJson?.success) {
                  window.dispatchEvent(new CustomEvent('item-restored'));
                  showToast({ message: 'Item restored', type: 'success' });
                }
              },
            },
          });
        }, 100);
      }
    } catch {
      showToast({ message: 'Failed to delete', type: 'error' });
    }
    setDeletingItem(null);
  }, [deletingItem, mutate]);

  const displayItems = aiResults?.items || localItems || [];
  const aiExplanation = aiResults?.explanation || null;
  const aiFallback = aiResults?.fallbackUsed || false;
  const noResultsForScanned = scanned && searchFromUrl && displayItems.length === 0;
  const recordCount = displayItems.length;

  // Determine sort options for sort-by dropdown
  const sortOptions = [
    { value: 'updated_at', label: 'Updated' },
    { value: 'created_at', label: 'Created' },
    { value: 'name', label: 'Name' },
    { value: 'quantity', label: 'Quantity' },
    { value: 'category', label: 'Category' },
    { value: 'location', label: 'Location' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Left Pane */}
      <LeftPane
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onLogout={handleLogout}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        selectedTags={selectedTags}
        onTagToggle={handleTagToggle}
      />

      {/* Right Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar with search */}
        <div className="bg-surface border-b border-border-default px-6 py-3">
          <SearchBar onSearch={handleSearch} onAiSearch={handleAiSearch} isAiSearching={isAiSearching} />
        </div>

        {/* Sort and count row */}
        <div className="bg-surface border-b border-border-default px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="text-xs border border-border-default rounded-md px-2 py-1.5 bg-bg-base text-text-primary focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              >
                {sortOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <button
                onClick={toggleSortDir}
                className="w-7 h-7 flex items-center justify-center border border-border-default rounded-md hover:bg-bg-subtle transition-colors text-text-secondary"
                title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
              >
                {sortDir === 'asc' ? '↑' : '↓'}
              </button>
            </div>
            <span className="text-xs text-text-secondary">
              {isLoading ? (
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  Loading...
                </span>
              ) : (
                `${recordCount} record${recordCount !== 1 ? 's' : ''}`
              )}
            </span>
          </div>

          {/* Active filters */}
          <div className="flex items-center gap-2 flex-wrap">
            {selectedCategory && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-primary bg-primary/10 rounded-full">
                {selectedCategory}
                <button onClick={() => setSelectedCategory('')} className="hover:text-primary-hover">×</button>
              </span>
            )}
            {selectedLocation && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-primary bg-primary/10 rounded-full">
                {selectedLocation}
                <button onClick={() => setSelectedLocation('')} className="hover:text-primary-hover">×</button>
              </span>
            )}
            {selectedTags.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-primary bg-primary/10 rounded-full">
                {tag}
                <button onClick={() => handleTagToggle(tag)} className="hover:text-primary-hover">×</button>
              </span>
            ))}
          </div>
        </div>

        {/* AI explanation banner */}
        {aiExplanation && (
          <div className={`px-6 py-2 text-xs ${aiFallback ? 'bg-warning/10 border-b border-warning/20 text-warning' : 'bg-primary/10 border-b border-primary/20 text-primary'}`}>
            <p>{aiExplanation}</p>
          </div>
        )}

        {/* No results for scanned barcode */}
        {noResultsForScanned && (
          <div className="px-6 py-3 text-xs text-warning bg-warning/10 border-b border-warning/20 flex items-center justify-between">
            <span>No item found with barcode: <strong>{searchFromUrl}</strong></span>
            <button onClick={() => { setEditingItem(null); setModalOpen(true); }} className="ml-4 px-3 py-1 text-xs font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors shrink-0">
              Add New Item
            </button>
          </div>
        )}

        {/* Main content area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : displayItems.length === 0 && !noResultsForScanned ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-bg-subtle flex items-center justify-center">
                <svg className="w-8 h-8 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-sm text-text-secondary mb-1">No items found</p>
              <p className="text-xs text-text-tertiary mb-4">Add your first item to get started</p>
              <button onClick={openCreateModal} className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors">
                + Add Item
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayItems.map(item => (
                <div key={item.id} className="relative group/item">
                  <ItemCard item={item} />
                  {/* Quick action buttons */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover/item:opacity-100 transition-opacity flex gap-1">
                    <button
                      onClick={e => { e.preventDefault(); e.stopPropagation(); openEditModal(item); }}
                      className="w-7 h-7 flex items-center justify-center bg-surface border border-border-default rounded-md hover:bg-bg-subtle text-text-secondary text-xs shadow-sm transition-colors"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={e => { e.preventDefault(); e.stopPropagation(); setDeletingItem(item); setShowDeleteModal(true); }}
                      className="w-7 h-7 flex items-center justify-center bg-surface border border-danger/20 rounded-md hover:bg-danger/10 text-danger text-xs shadow-sm transition-colors"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {displayItems.map(item => (
                <div key={item.id} className="relative group/item">
                  <ItemListItem item={item} onTagClick={handleTagToggle} />
                  {/* Quick action buttons */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover/item:opacity-100 transition-opacity flex gap-1">
                    <button
                      onClick={e => { e.preventDefault(); e.stopPropagation(); openEditModal(item); }}
                      className="w-7 h-7 flex items-center justify-center bg-surface border border-border-default rounded-md hover:bg-bg-subtle text-text-secondary text-xs shadow-sm transition-colors"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={e => { e.preventDefault(); e.stopPropagation(); setDeletingItem(item); setShowDeleteModal(true); }}
                      className="w-7 h-7 flex items-center justify-center bg-surface border border-danger/20 rounded-md hover:bg-danger/10 text-danger text-xs shadow-sm transition-colors"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Floating Action Button */}
        <button
          onClick={openCreateModal}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-primary text-white shadow-lg hover:bg-primary-hover hover:shadow-xl transition-all flex items-center justify-center text-2xl"
          title="Add Item"
        >
          +
        </button>
      </div>

      {/* Create/Edit Modal */}
      <ItemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        item={editingItem}
        categories={categories}
        onSubmit={handleModalSubmit}
        isSubmitting={isSubmitting}
      />

      {/* Delete Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        itemName={deletingItem?.name || ''}
        onConfirm={handleDelete}
        onCancel={() => { setShowDeleteModal(false); setDeletingItem(null); }}
      />
    </div>
  );
}
