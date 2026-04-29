'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RecoveryPage() {
  const router = useRouter();
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!recoveryKey.trim()) {
      setError('Please enter your recovery key');
      return;
    }

    if (newPassword.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recoveryKey: recoveryKey.trim(), newPassword }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => router.push('/'), 2000);
      } else {
        setError(data.error || 'Invalid recovery key');
      }
    } catch {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-base px-4">
        <div className="text-center">
          <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Password Reset Successful</h2>
          <p className="text-sm text-text-secondary">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg-base px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Recover Account</h1>
          <p className="text-sm text-text-secondary mt-1">Enter your 12-word recovery key to reset your password</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-surface border border-border-default rounded-lg shadow-sm p-6 space-y-4">
          <div>
            <label htmlFor="recoveryKey" className="block text-sm font-medium text-text-primary mb-1">
              12-Word Recovery Key
            </label>
            <textarea
              id="recoveryKey"
              value={recoveryKey}
              onChange={e => setRecoveryKey(e.target.value)}
              rows={3}
              placeholder="Enter your recovery key words..."
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary resize-none"
            />
          </div>
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-text-primary mb-1">
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-text-primary mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
          <div className="text-center">
            <a href="/" className="text-xs text-primary hover:text-primary-hover">
              Back to login
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
