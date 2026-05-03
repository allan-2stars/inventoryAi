'use client';

import type { Item } from '@/types';

interface ItemListItemProps {
  item: Item;
  onClick?: (item: Item) => void;
  onTagClick?: (tag: string) => void;
  isSelected?: boolean;
}

export default function ItemListItem({ item, onClick, onTagClick, isSelected }: ItemListItemProps) {
  return (
    <div
      onClick={() => onClick?.(item)}
      className={`w-full text-left block bg-surface border rounded-lg shadow-sm transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-primary ring-2 ring-primary/20 shadow-md'
          : 'border-border-default hover:border-primary/40 hover:shadow-md hover:bg-primary/10'
      }`}
    >
      <div className="px-5 py-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-base font-semibold text-text-primary truncate">{item.name}</h3>
          <span className="text-sm font-medium text-text-secondary whitespace-nowrap shrink-0">
            Qty: {item.quantity}
          </span>
        </div>

        {item.tags && item.tags.length > 0 && (
          <div className="flex items-center gap-1.5 mt-2 overflow-hidden">
            {item.tags.map(tag => (
              <span
                key={tag}
                role="button"
                tabIndex={0}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onTagClick?.(tag); } }}
                onClick={e => {
                  e.stopPropagation();
                  onTagClick?.(tag);
                }}
                className="text-xs text-text-secondary bg-bg-subtle px-2 py-0.5 rounded-full hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-6 mt-2 text-xs text-text-secondary">
          {item.location && (
            <span className="truncate">Location: {item.location}</span>
          )}
          {item.category && (
            <span className="truncate">Category: {item.category}</span>
          )}
        </div>
      </div>
    </div>
  );
}
