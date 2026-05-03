'use client';

import { useState } from 'react';

interface FilterItem {
  label: string;
  count: number;
}

interface FilterSectionProps {
  title: string;
  items: FilterItem[];
  activeFilter?: string | null;
  onFilterClick: (label: string) => void;
  defaultOpen?: boolean;
  isLoading?: boolean;
}

export default function FilterSection({
  title,
  items,
  activeFilter,
  onFilterClick,
  defaultOpen = true,
  isLoading = false,
}: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-2 text-sm font-medium text-text-primary hover:text-text-primary/80 transition-colors cursor-pointer"
      >
        <span>
          {title} <span className="text-text-tertiary font-normal">({items.length})</span>
        </span>
        <span className="text-xs text-text-tertiary">{isOpen ? '▼' : '▶'}</span>
      </button>
      {isOpen && (
        <div className="space-y-0.5 ml-1">
          {isLoading ? (
            <div className="text-xs text-text-tertiary py-1 px-2">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-xs text-text-tertiary py-1 px-2">None found</div>
          ) : (
            items.map(item => (
              <button
                key={item.label}
                onClick={() => onFilterClick(item.label)}
                className={`w-full flex items-center justify-between px-2 py-1.5 text-sm rounded-md transition-colors cursor-pointer ${
                  activeFilter === item.label
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span className="text-xs text-text-tertiary ml-2 shrink-0">({item.count})</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
