'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Item } from '@/types';

interface ItemListItemProps {
  item: Item;
  onTagClick?: (tag: string) => void;
}

export default function ItemListItem({ item, onTagClick }: ItemListItemProps) {
  const [imgError, setImgError] = useState(false);
  const hasImage = item._firstImage && !imgError;

  return (
    <Link
      href={`/items/${item.id}`}
      className="block bg-surface border border-border-default rounded-lg shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200"
    >
      <div className="flex items-start gap-4 px-5 py-4">
        {/* Thumbnail */}
        <div className="w-[80px] h-[80px] shrink-0 bg-bg-subtle rounded-md overflow-hidden">
          {hasImage ? (
            <img
              src={`/api/images/${item.id}/${item._firstImage}`}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-6 h-6 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-base font-semibold text-text-primary truncate">{item.name}</h3>
            <span className="text-sm font-medium text-text-secondary whitespace-nowrap shrink-0">
              Qty: {item.quantity}
            </span>
          </div>

          {item.tags && item.tags.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2 overflow-hidden">
              {item.tags.map(tag => (
                <button
                  key={tag}
                  onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    onTagClick?.(tag);
                  }}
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
      </div>
    </Link>
  );
}
