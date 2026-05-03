'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/ThemeContext';

const themeOptions: { value: 'light' | 'dark' | 'system'; label: string; icon: string }[] = [
  { value: 'light', label: 'Light', icon: '☀️' },
  { value: 'dark', label: 'Dark', icon: '🌙' },
  { value: 'system', label: 'System', icon: '💻' },
];

export default function TopBanner() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [themeOpen, setThemeOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
    } catch {}
  };

  const currentTheme = themeOptions.find(o => o.value === theme) || themeOptions[2];

  return (
    <header className="flex justify-between items-center h-14 px-6 border-b border-border-default bg-surface">
      <button
        onClick={() => router.push('/items')}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
      >
        <span className="text-xl">📦</span>
        <h1 className="font-semibold text-text-primary">Inventory AI</h1>
      </button>
      <div className="flex items-center gap-3">
        <div ref={ref} className="relative">
          <button
            onClick={() => setThemeOpen(!themeOpen)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-text-secondary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors cursor-pointer"
          >
            <span>{currentTheme.icon}</span>
            <span className="hidden sm:inline">{currentTheme.label}</span>
          </button>
          {themeOpen && (
            <div className="absolute right-0 mt-1 w-40 bg-surface border border-border-default rounded-lg shadow-lg z-50 py-1">
              {themeOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => { setTheme(opt.value); setThemeOpen(false); }}
                  className={`flex items-center gap-2 w-full px-3 py-2 text-sm text-left transition-colors cursor-pointer ${
                    theme === opt.value
                      ? 'text-primary bg-primary/10'
                      : 'text-text-primary hover:bg-bg-subtle'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-danger bg-surface border border-danger/20 rounded-lg hover:bg-danger/10 transition-colors cursor-pointer"
          title="Logout"
        >
          <span>🚪</span>
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
