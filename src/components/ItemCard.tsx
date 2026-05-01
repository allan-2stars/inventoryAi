'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Item } from '@/types';

interface ItemCardProps {
  item: Item;
}

function PhotoPlaceholder() {
  return (
    <div className="w-full aspect-[4/3] bg-bg-subtle flex items-center justify-center">
      <svg className="w-8 h-8 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
  );
}

export default function ItemCard({ item }: ItemCardProps) {
  const [imgError, setImgError] = useState(false);
  const hasImage = item._firstImage && !imgError;

  return (
    <Link
      href={`/items/${item.id}`}
      className="block bg-surface border border-border-default rounded-lg shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200 overflow-hidden group"
    >
      {/* Photo area */}
      {hasImage ? (
        <div className="w-full aspect-[4/3] bg-bg-subtle overflow-hidden">
          <img
            src={`/api/images/${item.id}/${item._firstImage}`}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <PhotoPlaceholder />
      )}

      <div className="p-3">
        <h3 className="text-sm font-semibold text-text-primary truncate">{item.name}</h3>
        {item.tags && item.tags.length > 0 && (
          <div className="flex items-center gap-1 mt-1.5 overflow-hidden">
            {item.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[10px] text-text-secondary bg-bg-subtle px-1.5 py-0.5 rounded-full whitespace-nowrap">
                {tag}
              </span>
            ))}
            {item.tags.length > 3 && (
              <span className="text-[10px] text-text-tertiary">+{item.tags.length - 3}</span>
            )}
          </div>
        )}
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-text-secondary truncate">
            {item.location || <span className="italic">No location</span>}
          </span>
          <span className="text-xs font-medium text-text-primary">Qty: {item.quantity}</span>
        </div>
      </div>
    </Link>
  );
}
