'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col md:flex-row h-full">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-black/30" onClick={() => setSidebarOpen(false)} />
      )}
      {/* Admin sidebar */}
      <aside className={`
        ${sidebarOpen ? 'block' : 'hidden'}
        md:block
        w-full md:w-56
        fixed md:relative
        inset-0 z-40 md:z-auto
        h-full md:h-auto
        flex-shrink-0
        border-r border-border-default
        bg-bg-subtle
        flex flex-col
      `}>
        <div className="flex items-center justify-between p-4 border-b border-border-default">
          <Link href="/admin" className="text-base font-semibold text-text-primary hover:text-primary transition-colors">
            ⚡ Admin
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden w-7 h-7 flex items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-subtle"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-text-tertiary px-4 pb-2 -mt-1">Commerce Management</p>
        <nav className="flex-1 p-3 space-y-1">
          <Link
            href="/admin"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            <span>📊</span> Dashboard
          </Link>
          <Link
            href="/admin/products"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            <span>📦</span> Products
          </Link>
          <Link
            href="/admin/orders"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            <span>🛒</span> Orders
          </Link>
          <Link
            href="/admin/settings"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
          >
            <span>⚙️</span> Settings
          </Link>
        </nav>
        <div className="p-3 border-t border-border-default space-y-1">
          <Link
            href="/store"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-text-secondary hover:text-primary transition-colors"
          >
            <span>🛍️</span> View Store
          </Link>
          <Link
            href="/items"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-text-tertiary hover:text-text-secondary transition-colors"
          >
            ← Back to Inventory
          </Link>
        </div>
      </aside>
      {/* Main content */}
      <div className="flex-1 overflow-auto bg-bg-base relative">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden fixed top-2 left-2 z-50 w-8 h-8 bg-surface border border-border-default rounded-md flex items-center justify-center text-text-secondary hover:text-text-primary shadow-sm"
          aria-label="Toggle admin sidebar"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
        {children}
      </div>
    </div>
  );
}
