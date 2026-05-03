'use client';

import Link from 'next/link';
import type { Item } from '@/types';
import ItemPhotoPreview from './ItemPhotoPreview';

interface ItemListViewProps {
  items: Item[];
  onEdit?: (id: string) => void;
}

export default function ItemListView({ items, onEdit }: ItemListViewProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
        <p className="text-sm">No items found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border-default">
            <th className="w-20 px-4 py-3" />
            <th className="text-left px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">Name</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">Location</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">Category</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">Tags</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">Qty</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">Updated</th>
            <th className="w-16 px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={item.id} className={`border-b border-border-default hover:bg-bg-subtle/50 transition-colors ${idx % 2 === 0 ? 'bg-surface' : 'bg-bg-base/30'}`}>
              <td className="px-4 py-2">
                {item.images?.[0] ? (
                  <ItemPhotoPreview itemId={item.id} filename={item.images[0].filename} size="thumb" />
                ) : (
                  <div className="w-20 h-20 bg-bg-subtle rounded-md flex items-center justify-center">
                    <svg className="w-6 h-6 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </td>
              <td className="px-4 py-2">
                <Link href={`/items/${item.id}`} className="text-sm font-medium text-text-primary hover:text-primary transition-colors">
                  {item.name}
                </Link>
              </td>
              <td className="px-4 py-2 text-sm text-text-secondary">{item.location || '—'}</td>
              <td className="px-4 py-2">
                {item.category && (
                  <span className="text-xs text-text-secondary bg-bg-subtle px-2 py-0.5 rounded-full">{item.category}</span>
                )}
              </td>
              <td className="px-4 py-2">
                <div className="flex flex-wrap gap-1">
                  {item.tags?.slice(0, 2).map(t => (
                    <span key={t} className="text-xs text-text-tertiary bg-bg-subtle px-1.5 py-0.5 rounded">{t}</span>
                  ))}
                  {(item.tags?.length || 0) > 2 && (
                    <span className="text-xs text-text-tertiary">+{item.tags!.length - 2}</span>
                  )}
                </div>
              </td>
              <td className="px-4 py-2 text-sm text-text-primary text-right font-medium">{item.quantity}</td>
              <td className="px-4 py-2 text-xs text-text-secondary text-right whitespace-nowrap">
                {new Date(item.updated_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-2">
                {onEdit ? (
                  <button
                    onClick={() => onEdit(item.id)}
                    className="text-xs font-medium text-primary hover:text-primary-hover transition-colors"
                  >
                    Edit
                  </button>
                ) : (
                  <Link
                    href={`/items/edit/${item.id}`}
                    className="text-xs font-medium text-primary hover:text-primary-hover transition-colors"
                  >
                    Edit
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
