'use client';

import Link from 'next/link';
import type { Item } from '@/types';
import ItemPhotoPreview from './ItemPhotoPreview';

interface ItemGridViewProps {
  items: Item[];
  onEdit?: (id: string) => void;
}

export default function ItemGridView({ items, onEdit }: ItemGridViewProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
        <p className="text-sm">No items found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
      {items.map(item => (
        <div key={item.id} className="bg-surface border border-border-default rounded-lg shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200 overflow-hidden group">
          <Link href={`/items/${item.id}`}>
            {item.images?.[0] ? (
              <ItemPhotoPreview itemId={item.id} filename={item.images[0].filename} size="preview" />
            ) : (
              <div className="w-full aspect-[320/240] bg-bg-subtle flex items-center justify-center">
                <svg className="w-10 h-10 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </Link>
          <div className="p-4">
            <Link href={`/items/${item.id}`}>
              <h3 className="text-sm font-semibold text-text-primary truncate hover:text-primary transition-colors">{item.name}</h3>
            </Link>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs font-medium text-text-secondary">Qty: {item.quantity}</span>
              {item.category && (
                <span className="text-xs text-text-tertiary bg-bg-subtle px-2 py-0.5 rounded-full">{item.category}</span>
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <Link
                href={`/items/${item.id}`}
                className="flex-1 text-center px-3 py-1.5 text-xs font-medium text-white bg-primary rounded-md hover:bg-primary-hover transition-colors"
              >
                View
              </Link>
              {onEdit ? (
                <button
                  onClick={() => onEdit(item.id)}
                  className="flex-1 text-center px-3 py-1.5 text-xs font-medium text-text-secondary bg-bg-subtle border border-border-default rounded-md hover:bg-bg-subtle transition-colors"
                >
                  Edit
                </button>
              ) : (
                <Link
                  href={`/items/edit/${item.id}`}
                  className="flex-1 text-center px-3 py-1.5 text-xs font-medium text-text-secondary bg-bg-subtle border border-border-default rounded-md hover:bg-bg-subtle transition-colors"
                >
                  Edit
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
