'use client';

import { Suspense } from 'react';
import ItemsPageContent from './ItemsPageContent';

export default function ItemsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-bg-base">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ItemsPageContent />
    </Suspense>
  );
}
