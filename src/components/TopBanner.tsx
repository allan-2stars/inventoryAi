'use client';

import { useRouter, usePathname } from 'next/navigation';
import ThemeDropdown from './ThemeDropdown';

export default function TopBanner() {
  const router = useRouter();
  const pathname = usePathname();

  const publicPaths = ['/', '/setup', '/recovery'];
  if (publicPaths.includes(pathname)) return null;

  return (
    <header className="bg-surface border-b border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/items')}
            className="text-xl font-bold text-text-primary tracking-tight hover:text-primary transition-colors cursor-pointer"
          >
            Inventory AI
          </button>
          <div className="flex items-center gap-3">
            <ThemeDropdown />
            <button
              onClick={() => router.push('/items/new')}
              className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors cursor-pointer"
            >
              + Add Item
            </button>
            <button
              onClick={() => router.push('/settings')}
              className="px-3 py-2 text-sm font-medium text-text-secondary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors cursor-pointer"
            >
              Settings
            </button>
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                router.push('/');
              }}
              className="px-3 py-2 text-sm font-medium text-danger bg-surface border border-danger/20 rounded-lg hover:bg-danger/10 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
