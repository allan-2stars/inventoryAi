'use client';

interface SortRowProps {
  total: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSortChange: (by: string, order: 'asc' | 'desc') => void;
}

const sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'location', label: 'Location' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'updated_at', label: 'Updated' },
];

export default function SortRow({ total, sortBy, sortOrder, onSortChange }: SortRowProps) {
  return (
    <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-border-default">
      <p className="text-xs text-text-secondary">{total} item{total !== 1 ? 's' : ''}</p>
      <div className="flex items-center gap-2">
        <select
          value={sortBy}
          onChange={e => onSortChange(e.target.value, sortOrder)}
          className="px-2 py-1 text-xs border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface"
        >
          {sortOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <button
          onClick={() => onSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
          className="p-1.5 text-text-secondary hover:text-text-primary hover:bg-bg-subtle rounded-md transition-colors"
          title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
        >
          {sortOrder === 'asc' ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
