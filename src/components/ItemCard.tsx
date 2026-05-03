'use client';

import type { Item } from '@/types';

interface ItemCardProps {
  item: Item;
  onClick?: (item: Item) => void;
  isSelected?: boolean;
}

export default function ItemCard({ item, onClick, isSelected }: ItemCardProps) {
  return (
    <button
      onClick={() => onClick?.(item)}
      className={`w-full text-left block bg-surface border rounded-lg shadow-sm transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-primary ring-2 ring-primary/20 shadow-md'
          : 'border-border-default hover:border-primary/40 hover:shadow-md hover:bg-primary/10'
      }`}
    >
      <div className="p-5">
        <h3 className="text-base font-semibold text-text-primary truncate">{item.name}</h3>
        <p className="text-sm font-medium text-text-secondary mt-3">Qty: {item.quantity}</p>
        {item.category && (
          <p className="text-sm text-text-secondary mt-1">Category: {item.category}</p>
        )}
        {item.sku && (
          <p className="text-sm text-text-secondary mt-1">SKU: {item.sku}</p>
        )}
      </div>
    </button>
  );
}
