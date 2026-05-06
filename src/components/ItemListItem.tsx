'use client';

import type { Item } from '@/types';

interface ItemListItemProps {
  item: Item;
  onClick?: (item: Item) => void;
  onTagClick?: (tag: string) => void;
  isSelected?: boolean;
  onEdit?: (itemId: string) => void;
  onDelete?: (item: Item) => void;
}

export default function ItemListItem({ item, onClick, onTagClick, isSelected, onEdit, onDelete }: ItemListItemProps) {
  const photos = (item.images || []).slice(0, 3);

  return (
    <div
      className={`relative group w-full text-left bg-surface border rounded-lg shadow-sm transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-primary ring-2 ring-primary/20 shadow-md'
          : 'border-border-default hover:border-primary/40 hover:shadow-md'
      }`}
    >
      <div
        onClick={() => onClick?.(item)}
        className="flex items-stretch gap-0"
      >
        {/* Photo column - max 3 photos, responsive */}
        {photos.length > 0 && (
          <div className="flex-shrink-0 flex items-stretch gap-px overflow-hidden rounded-l-lg">
            {photos.map((img, idx) => (
              <div
                key={img.id}
                className={`bg-bg-subtle ${photos.length === 3 ? 'w-[60px]' : photos.length === 2 ? 'w-[70px]' : 'w-[80px]'} ${idx === 0 ? 'rounded-l-lg' : ''} overflow-hidden`}
              >
                <img
                  src={`/api/images/${item.id}/${img.filename}`}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 px-5 py-4 min-w-0 pr-12">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-base font-semibold text-text-primary truncate">{item.name}</h3>
            <span className="text-sm font-medium text-text-secondary whitespace-nowrap shrink-0">
              Qty: {item.quantity}
            </span>
            {item.price_cents > 0 && (
              <span className="text-sm font-semibold text-text-primary whitespace-nowrap shrink-0">
                ${(item.price_cents / 100).toFixed(2)}
              </span>
            )}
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
