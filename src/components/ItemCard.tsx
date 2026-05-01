'use client';

import type { Item } from '@/types';

interface ItemCardProps {
  item: Item;
  onItemClick?: (id: string) => void;
}

export default function ItemCard({ item, onItemClick }: ItemCardProps) {
  return (
    <div
      onClick={() => onItemClick?.(item.id)}
      className="bg-surface border border-border-default rounded-lg shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200 cursor-pointer"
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
    </div>
  );
}
