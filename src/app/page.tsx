'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        console.log('[LoginPage] Checking session...');
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();
        console.log('[LoginPage] Session:', sessionData);
        if (cancelled) return;

        if (sessionData.data?.authenticated) {
          router.push('/items');
          return;
        }

        console.log('[LoginPage] Checking setup...');
        const setupRes = await fetch('/api/auth/setup');
        const setupData = await setupRes.json();
        console.log('[LoginPage] Setup:', setupData);
        if (cancelled) return;

        if (setupData.data?.isFirstRun) {
          router.push('/setup');
          return;
        }
      } catch (e) {
        console.error('[LoginPage] Error:', e);
      }
      if (!cancelled) {
        console.log('[LoginPage] Setting isLoading=false');
        setIsLoading(false);
      }
    };
    init();

    // Safety timeout: force show login form after 5 seconds max
    const safetyTimeout = setTimeout(() => {
      if (!cancelled) {
        console.log('[LoginPage] Safety timeout fired');
        setIsLoading(false);
      }
    }, 5000);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimeout);
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        router.push('/items');
      } else {
        setError(data.error || 'Invalid password');
      }
    } catch {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg-base px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Inventory AI</h1>
          <p className="text-sm text-text-secondary mt-1">Sign in to your inventory</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-surface border border-border-default rounded-lg shadow-sm p-6 space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-text-primary mb-1">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
          </div>
          {error && (
            <p className="text-sm text-danger">{error}</p>
          )}
          <button
            type="submit"
            disabled={!password}
            className="w-full py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Sign In
          </button>
          <div className="text-center">
            <a href="/recovery" className="text-xs text-primary hover:text-primary-hover">
              Lost password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
