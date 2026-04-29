'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState<'password' | 'confirm'>('password');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [recoveryWords, setRecoveryWords] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/session')
      .then(r => r.json())
      .then(data => {
        if (data.data?.authenticated) {
          router.push('/items');
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [router]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        setRecoveryWords(data.data.recoveryKey);
        setStep('confirm');
      } else {
        setError(data.error || 'Setup failed');
      }
    } catch {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    if (confirmation === 'I HAVE SAVED IT') {
      router.push('/items');
    } else {
      setError('Type "I HAVE SAVED IT" to confirm');
    }
  };

  if (isLoading && step === 'password') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (step === 'password') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">Setup Your Account</h1>
            <p className="text-sm text-text-secondary mt-1">Create a password to secure your inventory</p>
          </div>
          <form onSubmit={handlePasswordSubmit} className="bg-surface border border-border-default rounded-lg shadow-sm p-6 space-y-4">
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
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-text-primary mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirm-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
              />
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="submit"
              disabled={isLoading || !password || !confirmPassword}
              className="w-full py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Setting up...' : 'Continue'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base px-4 py-8">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">Your Recovery Key</h1>
            <p className="text-sm text-text-secondary mt-1">
              This is your recovery key. Store it safely. You cannot recover your account without it.
            </p>
          </div>

          <div className="bg-warning/10 border border-warning/20 rounded-lg p-6 mb-6">
            <p className="text-xs font-semibold text-warning mb-3 uppercase tracking-wide">Recovery Key (show once)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {recoveryWords.map((word, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="text-xs text-warning/60 w-5 text-right">{i + 1}.</span>
                  <span className="text-sm font-mono font-medium text-text-primary">{word}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6 space-y-4">
            <p className="text-sm text-text-secondary">
              To continue, type <strong>I HAVE SAVED IT</strong> below to confirm you have saved your recovery key.
            </p>
            <div>
              <input
                type="text"
                value={confirmation}
                onChange={e => setConfirmation(e.target.value)}
                placeholder='Type "I HAVE SAVED IT"'
                className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
                autoFocus
              />
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              onClick={handleConfirm}
              disabled={confirmation !== 'I HAVE SAVED IT'}
              className="w-full py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              I've Saved It — Go to Inventory
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
