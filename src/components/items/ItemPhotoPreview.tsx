'use client';

import { useState } from 'react';
import { getImageUrl } from '@/lib/utils/imageUrl';

interface ItemPhotoPreviewProps {
  itemId: string;
  filename: string;
  size?: 'thumb' | 'preview';
  className?: string;
}

export default function ItemPhotoPreview({ itemId, filename, size = 'thumb', className = '' }: ItemPhotoPreviewProps) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const sizeClasses = size === 'thumb'
    ? 'w-20 h-20'
    : 'w-full aspect-[320/240]';

  return (
    <div className={`${sizeClasses} bg-bg-subtle rounded-md overflow-hidden flex items-center justify-center ${className}`}>
      {error || !filename ? (
        <div className="flex flex-col items-center justify-center text-text-tertiary">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      ) : (
        <img
          src={getImageUrl(itemId, filename)}
          alt=""
          className={`w-full h-full object-cover ${loading ? 'opacity-0' : 'opacity-100'} transition-opacity`}
          onLoad={() => setLoading(false)}
          onError={() => { setError(true); setLoading(false); }}
          loading="lazy"
        />
      )}
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
