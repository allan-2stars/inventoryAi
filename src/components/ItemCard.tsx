'use client';

import type { Item } from '@/types';

interface ItemCardProps {
  item: Item;
  onClick?: (item: Item) => void;
  isSelected?: boolean;
  onEdit?: (itemId: string) => void;
  onDelete?: (item: Item) => void;
}

export default function ItemCard({ item, onClick, isSelected, onEdit, onDelete }: ItemCardProps) {
  return (
    <div
      className={`relative group w-full text-left bg-surface border rounded-lg shadow-sm transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-primary ring-2 ring-primary/20 shadow-md'
          : 'border-border-default hover:border-primary/40 hover:shadow-md'
      }`}
    >
      <button
        onClick={() => onClick?.(item)}
        className="w-full text-left p-4 block pr-12"
      >
        <h3 className="text-sm font-semibold text-text-primary truncate">{item.name}</h3>

        <div className="flex items-center justify-between mt-2">
          <span className="text-xs font-medium text-text-secondary">Qty: {item.quantity}</span>
          {item.price_cents > 0 && (
            <span className="text-xs font-semibold text-text-primary">
              ${(item.price_cents / 100).toFixed(2)}
            </span>
          )}
          {item.category && (
            <span className="text-xs text-text-tertiary bg-bg-subtle px-2 py-0.5 rounded-full truncate max-w-[40%]">
              {item.category}
            </span>
          )}
        </div>

        {item.location && (
          <p className="text-xs text-text-secondary mt-1.5 truncate">📍 {item.location}</p>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {item.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[10px] text-text-tertiary bg-bg-subtle px-1.5 py-0.5 rounded">
                {tag}
              </span>
            ))}
            {item.tags.length > 3 && (
              <span className="text-[10px] text-text-tertiary">+{item.tags.length - 3}</span>
            )}
          </div>
        )}
      </button>

      {/* Hover actions */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {onEdit && (
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(item.id); }}
            className="w-7 h-7 flex items-center justify-center bg-surface border border-border-default rounded-md text-text-secondary hover:text-primary hover:border-primary transition-colors shadow-sm"
            title="Edit"
            type="button"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item); }}
            className="w-7 h-7 flex items-center justify-center bg-surface border border-border-default rounded-md text-text-secondary hover:text-danger hover:border-danger transition-colors shadow-sm"
            title="Delete"
            type="button"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
