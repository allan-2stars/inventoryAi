'use client';

import type { Item } from '@/types';

interface ItemListItemProps {
  item: Item;
  onTagClick?: (tag: string) => void;
  onItemClick?: (id: string) => void;
}

export default function ItemListItem({ item, onTagClick, onItemClick }: ItemListItemProps) {
  return (
    <div className="bg-surface border border-border-default rounded-lg shadow-sm px-5 py-4">
      <div className="flex items-baseline justify-between gap-4">
        <button
          onClick={() => onItemClick?.(item.id)}
          className="text-left hover:text-primary transition-colors cursor-pointer"
        >
          <h3 className="text-base font-semibold text-text-primary truncate">{item.name}</h3>
        </button>
        <span className="text-sm font-medium text-text-secondary whitespace-nowrap shrink-0">
          Qty: {item.quantity}
        </span>
      </div>

      {item.tags && item.tags.length > 0 && (
        <div className="flex items-center gap-1.5 mt-2 overflow-hidden">
          {item.tags.map(tag => (
            <button
              key={tag}
              onClick={() => onTagClick?.(tag)}
              className="text-xs text-text-secondary bg-bg-subtle px-2 py-0.5 rounded-full hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              {tag}
            </button>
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
  );
}
