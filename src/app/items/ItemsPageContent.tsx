'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useItems, useAiSearch } from '@/hooks/useItems';
import SearchBar from '@/components/SearchBar';
import ItemCard from '@/components/ItemCard';
import ItemListItem from '@/components/ItemListItem';
import ThemeDropdown from '@/components/ThemeDropdown';
import ItemDetailModal from '@/components/ItemDetailModal';
import { showToast } from '@/components/Toast';
import type { Item } from '@/types';

export default function ItemsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchFromUrl = searchParams.get('search') || '';
  const scanned = searchParams.get('scanned') === 'true';

  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [tagFilters, setTagFilters] = useState<string[]>([]);
  const [aiResults, setAiResults] = useState<{
    items: Item[];
    explanation: string;
    fallbackUsed: boolean;
  } | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const params: Record<string, string> = {};
  if (searchQuery) params.search = searchQuery;
  if (tagFilters.length > 0) params.tags = tagFilters.join(',');

  const { items: localItems, isLoading, mutate } = useItems(
    Object.keys(params).length > 0 ? params : undefined
  );

  const { aiSearch, isSearching } = useAiSearch();

  useEffect(() => {
    setSearchQuery(searchFromUrl);
  }, [searchFromUrl]);

  useEffect(() => {
    const handleRestore = () => mutate();
    window.addEventListener('item-restored', handleRestore);
    return () => window.removeEventListener('item-restored', handleRestore);
  }, [mutate]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setAiResults(null);
  }, []);

  const handleAiSearch = useCallback(async (query: string) => {
    try {
      const result = await aiSearch({ query });
      if (result.success) {
        setAiResults(result.data);
      }
    } catch {
      showToast({ message: 'AI search failed', type: 'error' });
    }
  }, [aiSearch]);

  const handleTagClick = useCallback((tag: string) => {
    setTagFilters(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
    setAiResults(null);
    setSearchQuery('');
  }, []);

  const handleItemClick = useCallback((item: Item) => {
    setSelectedItem(item);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleItemUpdated = useCallback(() => {
    mutate();
  }, [mutate]);

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch {}
  }, [router]);

  const displayItems = aiResults?.items || localItems || [];
  const noResultsForScanned = scanned && searchFromUrl && displayItems.length === 0;

  return (
    <>
      <header className="bg-surface border-b border-border-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Inventory AI</h1>
            <div className="flex items-center gap-3">
              <ThemeDropdown />
              <button
                onClick={() => router.push('/items/new')}
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
              >
                + Add Item
              </button>
              <button
                onClick={() => router.push('/settings')}
                className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors"
              >
                Settings
              </button>
              <button
                onClick={handleLogout}
                className="px-3 py-2 text-sm font-medium text-danger bg-surface border border-danger/20 rounded-lg hover:bg-danger/10 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
          <SearchBar onSearch={handleSearch} onAiSearch={handleAiSearch} isAiSearching={isSearching} />
          <div className="flex items-center gap-1 mt-3">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary bg-surface border border-border-default hover:bg-bg-subtle'
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-primary text-white'
                  : 'text-text-secondary bg-surface border border-border-default hover:bg-bg-subtle'
              }`}
            >
              List
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {tagFilters.length > 0 && (
          <div className="mb-4 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-text-secondary">Filtering by tags:</span>
            {tagFilters.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                {tag}
                <button
                  onClick={() => handleTagClick(tag)}
                  className="ml-0.5 hover:text-primary-hover"
                >
                  ×
                </button>
              </span>
            ))}
            <button
              onClick={() => setTagFilters([])}
              className="text-xs text-text-secondary hover:text-text-primary ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {noResultsForScanned && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-warning/10 border border-warning/20 text-sm text-warning flex items-center justify-between">
            <span>No item found with barcode: <strong>{searchFromUrl}</strong>. Would you like to add it?</span>
            <button
              onClick={() => router.push(`/items/new?barcode=${searchFromUrl}`)}
              className="ml-4 px-3 py-1.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors shrink-0"
            >
              Add New Item
            </button>
          </div>
        )}

        {aiResults?.explanation && (
          <div className={`mb-4 px-4 py-3 rounded-lg text-sm ${aiResults.fallbackUsed ? 'bg-warning/10 border border-warning/20 text-warning' : 'bg-primary/10 border border-primary/20 text-primary'}`}>
            <p>{aiResults.explanation}</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : displayItems.length === 0 && !noResultsForScanned ? (
          <div className="text-center py-12">
            <p className="text-sm text-text-secondary">No items found</p>
            <button
              onClick={() => router.push('/items/new')}
              className="mt-4 px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
            >
              Add your first item
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayItems.map(item => (
              <ItemCard key={item.id} item={item} onClick={handleItemClick} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {displayItems.map(item => (
              <ItemListItem key={item.id} item={item} onClick={handleItemClick} onTagClick={handleTagClick} />
            ))}
          </div>
        )}
      </main>

      {selectedItem && (
        <ItemDetailModal
          item={selectedItem}
          isOpen={!!selectedItem}
          onClose={handleCloseModal}
          onItemUpdated={handleItemUpdated}
        />
      )}
    </>
  );
}
