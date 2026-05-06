'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPageContent() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isFirstRun, setIsFirstRun] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/auth/session');
        const json = await res.json();
        if (json.data?.authenticated) {
          router.push('/items');
          return;
        }
        const setupRes = await fetch('/api/auth/setup/status');
        const setupJson = await setupRes.json();
        setIsFirstRun(setupJson.data?.isFirstRun ?? false);
      } catch {} finally {
        setLoading(false);
      }
    };
    check();
  }, [router]);

  const handleLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!password) { setError('Password is required'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (json.success) {
        router.push('/items');
      } else {
        setError(json.error || 'Login failed');
      }
    } catch {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  }, [password, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isFirstRun) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base px-4">
        <div className="w-full max-w-sm text-center space-y-4">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Welcome!</h1>
          <p className="text-sm text-text-secondary">No account configured yet.</p>
          <Link
            href="/setup"
            className="inline-block w-full py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
          >
            Create Password
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg-base px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Inventory AI</h1>
          <p className="text-sm text-text-secondary mt-1">Sign in to manage your inventory</p>
        </div>
        <form onSubmit={handleLogin} className="bg-surface border border-border-default rounded-lg shadow-sm p-6 space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-text-primary mb-1">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
              autoFocus
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <p className="text-xs text-center text-text-secondary">
            <Link href="/recovery" className="text-primary hover:underline">Forgot password?</Link>
          </p>
        </form>
        <div className="mt-6 border-t border-border-default pt-4">
          <p className="text-xs text-center text-text-secondary mb-2">Or browse the store</p>
          <Link
            href="/store"
            className="block w-full text-center py-2 text-sm font-medium text-text-primary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors"
          >
            Visit Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
