'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useItems, useAiSearch } from '@/hooks/useItems';
import SearchBar from '@/components/SearchBar';
import ItemCard from '@/components/ItemCard';
import ItemListItem from '@/components/ItemListItem';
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
  const [tagFilters, setTagFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortDir, setSortDir] = useState('DESC');
  const [aiResults, setAiResults] = useState<{ items: Item[]; explanation: string; fallbackUsed: boolean } | null>(null);

  useEffect(() => { setSearchQuery(searchFromUrl); }, [searchFromUrl]);

  const params: Record<string, string> = {};
  if (searchQuery) params.search = searchQuery;
  if (tagFilters.length > 0) params.tags = tagFilters.join(',');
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

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setAiResults(null);
    const p = new URLSearchParams(searchParams.toString());
    if (query) p.set('search', query); else p.delete('search');
    router.push(`${pathname}?${p.toString()}`);
  }, [router, pathname, searchParams]);

  const handleAiSearch = useCallback(async (query: string) => {
    try {
      const result = await aiSearch({ query });
      if (result.success) setAiResults(result.data);
    } catch { showToast({ message: 'AI search failed', type: 'error' }); }
  }, [aiSearch]);

  const handleTagClick = useCallback((tag: string) => {
    setTagFilters(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
    setAiResults(null);
  }, []);

  const displayItems = aiResults?.items || localItems || [];
  const noResultsForScanned = scanned && searchFromUrl && displayItems.length === 0;
  const viewMode = viewModeParam === 'list' ? 'list' : 'grid';

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <SearchBar onSearch={handleSearch} onAiSearch={handleAiSearch} isAiSearching={isSearching} />

        {(tagFilters.length > 0 || categoryFilter || locationFilter) && (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            {categoryFilter && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                Cat: {categoryFilter}
                <button onClick={() => { const p = new URLSearchParams(searchParams.toString()); p.delete('category'); router.push(`${pathname}?${p.toString()}`); }} className="ml-0.5 hover:text-primary-hover">&times;</button>
              </span>
            )}
            {locationFilter && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                Loc: {locationFilter}
                <button onClick={() => { const p = new URLSearchParams(searchParams.toString()); p.delete('location'); router.push(`${pathname}?${p.toString()}`); }} className="ml-0.5 hover:text-primary-hover">&times;</button>
              </span>
            )}
            {tagFilters.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 rounded-full">
                {tag}
                <button onClick={() => handleTagClick(tag)} className="ml-0.5 hover:text-primary-hover">&times;</button>
              </span>
            ))}
            <button onClick={() => { setTagFilters([]); router.push(pathname); }}
              className="text-xs text-text-secondary hover:text-text-primary ml-1">Clear all</button>
          </div>
        )}

        {noResultsForScanned && (
          <div className="mt-3 px-4 py-3 rounded-lg bg-warning/10 border border-warning/20 text-sm text-warning flex items-center justify-between">
            <span>No item with barcode: <strong>{searchFromUrl}</strong>. Add it?</span>
            <button onClick={() => router.push(`/items/new?barcode=${searchFromUrl}`)}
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
          <div className="text-center py-12">
            <p className="text-sm text-text-secondary">No items found</p>
            <button onClick={() => router.push('/items/new')}
              className="mt-4 px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors">Add your first item</button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayItems.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {displayItems.map(item => <ItemListItem key={item.id} item={item} onTagClick={handleTagClick} />)}
          </div>
        )}
      </main>

      <button onClick={() => router.push('/items/new')}
        className="fixed bottom-6 right-6 w-12 h-12 bg-primary hover:bg-primary-hover text-white rounded-full shadow-lg flex items-center justify-center text-xl transition-colors z-40">
        +
      </button>
    </div>
  );
}
