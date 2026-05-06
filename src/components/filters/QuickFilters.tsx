'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import FilterSection from './FilterSection';

interface CountItem {
  label: string;
  count: number;
}

interface QuickFiltersProps {
  onFilterClick?: () => void;
}

export default function QuickFilters({ onFilterClick }: QuickFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get('category');
  const activeLocation = searchParams.get('location');
  const activeTag = searchParams.get('tag');

  const [categories, setCategories] = useState<CountItem[]>([]);
  const [locations, setLocations] = useState<CountItem[]>([]);
  const [tags, setTags] = useState<CountItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [catRes, locRes, tagRes] = await Promise.all([
        fetch('/api/stats/categories'),
        fetch('/api/stats/locations'),
        fetch('/api/stats/tags'),
      ]);

      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.data || []);
      }
      if (locRes.ok) {
        const locData = await locRes.json();
        setLocations(locData.data || []);
      }
      if (tagRes.ok) {
        const tagData = await tagRes.json();
        setTags(tagData.data || []);
      }
    } catch {
      // Silently fail
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleFilterClick = (type: 'category' | 'location' | 'tag', value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const existing = params.get(type);
    
    if (existing === value) {
      params.delete(type);
    } else {
      params.set(type, value);
    }
    
    // Preserve search if exists
    const search = params.get('search');
    if (search) {
      params.set('search', search);
    }
    
    router.push(`${pathname}?${params.toString()}`);
    onFilterClick?.();
  };

  const hasActiveFilters = activeCategory || activeLocation || activeTag;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">Quick Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={() => { router.push(pathname); onFilterClick?.(); }}
            className="text-xs text-primary hover:text-primary-hover"
          >
            Clear all
          </button>
        )}
      </div>

      <FilterSection
        title="Categories"
        items={categories}
        activeFilter={activeCategory}
        onFilterClick={v => handleFilterClick('category', v)}
        isLoading={isLoading}
      />

      <div className="border-t border-border-default my-1" />

      <FilterSection
        title="Locations"
        items={locations}
        activeFilter={activeLocation}
        onFilterClick={v => handleFilterClick('location', v)}
        isLoading={isLoading}
      />

      <div className="border-t border-border-default my-1" />

      <FilterSection
        title="Tags"
        items={tags}
        activeFilter={activeTag}
        onFilterClick={v => handleFilterClick('tag', v)}
        isLoading={isLoading}
      />
    </div>
  );
}
