'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useItems, useAiSearch } from '@/hooks/useItems';
import SearchBar from '@/components/SearchBar';
import ItemCard from '@/components/ItemCard';
import ItemListItem from '@/components/ItemListItem';
import ItemDetailModal from '@/components/ItemDetailModal';
import ItemFormModal from '@/components/layout/ItemFormModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { showToast } from '@/components/Toast';
import type { Item } from '@/types';

export default function RightPane() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchFromUrl = searchParams.get('search') || '';
  const scanned = searchParams.get('scanned') === 'true';
  const viewModeParam = searchParams.get('view') || 'grid';
  const categoryFilter = searchParams.get('category');
  const locationFilter = searchParams.get('location');
  const tagFilter = searchParams.get('tag');

  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortDir, setSortDir] = useState('DESC');
  const [aiResults, setAiResults] = useState<{ items: Item[]; explanation: string; fallbackUsed: boolean } | null>(null);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [showNewItemForm, setShowNewItemForm] = useState(false);
  const [editItemId, setEditItemId] = useState<string | null>(null);
  const [barcodeForNew, setBarcodeForNew] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setSearchQuery(searchFromUrl); }, [searchFromUrl]);

  const params: Record<string, string> = {};
  if (searchQuery) params.search = searchQuery;
  if (selectedTag) params.tags = selectedTag;
  if (categoryFilter) params.category = categoryFilter;
  if (locationFilter) params.location = locationFilter;
  if (tagFilter) params.tag = tagFilter;

  const { items: localItems, isLoading, mutate } = useItems(Object.keys(params).length > 0 ? params : undefined);
  const { aiSearch, isSearching } = useAiSearch();

  useEffect(() => {
    const handleRestore = () => mutate();
    window.addEventListener('item-restored', handleRestore);
    return () => window.removeEventListener('item-restored', handleRestore);
  }, [mutate]);

  // Ref for searchParams to break the RSC re-fetch loop:
  // handleSearch depends on searchParams to preserve other URL params,
  // but listing searchParams in useCallback deps causes it to change
  // on every router.push(), which triggers SearchBar's onSearch effect
  // which calls handleSearch again — infinite loop.
  const searchParamsRef = useRef(searchParams);
  useEffect(() => { searchParamsRef.current = searchParams; }, [searchParams]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setAiResults(null);
    const p = new URLSearchParams(searchParamsRef.current.toString());
    if (query) p.set('search', query); else p.delete('search');
    const newUrl = `${pathname}?${p.toString()}`;
    const currentUrl = `${pathname}?${searchParamsRef.current.toString()}`;
    if (newUrl !== currentUrl) {
      router.push(newUrl);
    }
  }, [router, pathname]);

  const handleAiSearch = useCallback(async (query: string) => {
    try {
      const result = await aiSearch({ query });
      if (result.success) setAiResults(result.data);
    } catch { showToast({ message: 'AI search failed', type: 'error' }); }
  }, [aiSearch]);

  const handleTagClick = useCallback((tag: string) => {
    setSelectedTag(prev => prev === tag ? null : tag);
    setAiResults(null);
    setSelectedIndex(-1);
  }, []);

  const handleItemClick = useCallback((item: Item) => {
    setSelectedItem(item);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleOpenNewItem = useCallback((barcode?: string) => {
    if (barcode) setBarcodeForNew(barcode);
    else setBarcodeForNew('');
    setEditItemId(null);
    setShowNewItemForm(true);
  }, []);

  const handleEditItem = useCallback((id: string) => {
    setEditItemId(id);
    setBarcodeForNew('');
    setShowNewItemForm(true);
  }, []);

  const handleCloseNewItem = useCallback(() => {
    setShowNewItemForm(false);
    setEditItemId(null);
    setBarcodeForNew('');
  }, []);

  const handleSaved = useCallback(() => {
    mutate();
  }, [mutate]);

  const handleConfirmDelete = useCallback(async () => {
    if (!itemToDelete) return;
    setItemToDelete(null);
    try {
      const res = await fetch(`/api/items/${itemToDelete.id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        const restoreFn = async () => {
          const restoreRes = await fetch(`/api/items/${itemToDelete.id}/restore`, { method: 'POST' });
          if ((await restoreRes.json())?.success) {
            mutate();
            showToast({ message: 'Item restored', type: 'success' });
          }
        };
        showToast({
          message: 'Item deleted. Undo available for 8 seconds.',
          type: 'undo', duration: 8000,
          action: { label: 'Undo', onClick: restoreFn },
        });
        mutate();
      }
    } catch {
      showToast({ message: 'Failed to delete item', type: 'error' });
    }
  }, [itemToDelete, mutate]);

  const displayItems = aiResults?.items || localItems || [];
  const noResultsForScanned = scanned && searchFromUrl && displayItems.length === 0;
  const viewMode = viewModeParam === 'list' ? 'list' : 'grid';
  const hasActiveFilters = !!(searchQuery || selectedTag || categoryFilter || locationFilter || tagFilter);

  // Keyboard navigation: arrow keys and / to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (displayItems.length === 0 || isInput) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => prev < displayItems.length - 1 ? prev + 1 : 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : displayItems.length - 1);
      } else if (e.key === 'Enter' && selectedIndex >= 0 && selectedIndex < displayItems.length) {
        e.preventDefault();
        handleItemClick(displayItems[selectedIndex]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [displayItems, selectedIndex, handleItemClick]);

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <SearchBar onSearch={handleSearch} onAiSearch={handleAiSearch} isAiSearching={isSearching} inputRef={searchInputRef} />

        {(selectedTag || categoryFilter || locationFilter) && (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            {categoryFilter && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                Cat: {categoryFilter}
                <button onClick={() => { const p = new URLSearchParams(searchParams.toString()); p.delete('category'); router.push(`${pathname}?${p.toString()}`); }} className="ml-0.5 hover:text-primary-hover cursor-pointer">&times;</button>
              </span>
            )}
            {locationFilter && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                Loc: {locationFilter}
                <button onClick={() => { const p = new URLSearchParams(searchParams.toString()); p.delete('location'); router.push(`${pathname}?${p.toString()}`); }} className="ml-0.5 hover:text-primary-hover cursor-pointer">&times;</button>
              </span>
            )}
            {selectedTag && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                {selectedTag}
                <button onClick={() => handleTagClick(selectedTag)} className="ml-0.5 hover:text-primary-hover cursor-pointer">&times;</button>
              </span>
            )}
            <button onClick={() => { setSelectedTag(null); router.push(pathname); }}
              className="text-xs text-text-secondary hover:text-text-primary ml-1 cursor-pointer">Clear all</button>
          </div>
        )}

        {noResultsForScanned && (
          <div className="mt-3 px-4 py-3 rounded-lg bg-warning/10 border border-warning/20 text-sm text-warning flex items-center justify-between">
            <span>No item with barcode: <strong>{searchFromUrl}</strong>. Add it?</span>
            <button onClick={() => handleOpenNewItem(searchFromUrl)}
              className="ml-4 px-3 py-1.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors shrink-0">Add New Item</button>
          </div>
        )}

        {aiResults?.explanation && (
          <div className={`mt-3 px-4 py-3 rounded-lg text-sm ${aiResults.fallbackUsed ? 'bg-warning/10 border border-warning/20 text-warning' : 'bg-primary/10 border border-primary/20 text-primary'}`}>
            <p>{aiResults.explanation}</p>
          </div>
        )}
      </div>

      {displayItems.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 flex items-center justify-between">
          <span className="text-xs text-text-tertiary">{displayItems.length} records</span>
          <select value={`${sortBy}_${sortDir}`}
            onChange={e => { const [b, d] = e.target.value.split('_'); setSortBy(b); setSortDir(d); }}
            className="text-xs border border-border-default rounded-md px-2 py-1 bg-surface text-text-primary focus:border-primary focus:ring-1 focus:ring-primary outline-none">
            <option value="updated_at_DESC">Newest first</option>
            <option value="updated_at_ASC">Oldest first</option>
            <option value="name_ASC">Name A-Z</option>
            <option value="name_DESC">Name Z-A</option>
          </select>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : displayItems.length === 0 && !noResultsForScanned ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-text-primary mb-1">No items found</h3>
            <p className="text-sm text-text-secondary max-w-xs mb-6">
              {hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'Your inventory is empty. Add your first item to get started.'}
            </p>
            {!hasActiveFilters && (
              <button onClick={() => handleOpenNewItem()}
                className="px-5 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors shadow-sm">
                Add your first item
              </button>
            )}
            {!hasActiveFilters && (
              <p className="text-xs text-text-tertiary mt-3">Use categories, locations, and tags to organise your inventory.</p>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayItems.map((item, i) => <ItemCard key={item.id} item={item} onClick={handleItemClick} isSelected={selectedIndex === i} onEdit={handleEditItem} onDelete={setItemToDelete} />)}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {displayItems.map((item, i) => <ItemListItem key={item.id} item={item} onClick={handleItemClick} onTagClick={handleTagClick} isSelected={selectedIndex === i} onEdit={handleEditItem} onDelete={setItemToDelete} />)}
          </div>
        )}
      </main>

      <button onClick={() => handleOpenNewItem()}
        className="fixed bottom-6 right-6 w-12 h-12 bg-primary hover:bg-primary-hover text-white rounded-full shadow-lg flex items-center justify-center text-xl transition-colors z-40">
        +
      </button>

      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          isOpen={!!selectedItem}
          onClose={handleCloseDetail}
          onItemUpdated={handleSaved}
          onEdit={handleEditItem}
        />
      )}

      <DeleteConfirmModal
        isOpen={!!itemToDelete}
        itemName={itemToDelete?.name || ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />

      {showNewItemForm && (
        <ItemFormModal
          editItemId={editItemId}
          barcode={barcodeForNew || undefined}
          onClose={handleCloseNewItem}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
