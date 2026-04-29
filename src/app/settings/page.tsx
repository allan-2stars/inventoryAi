'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'export' | 'password'>('export');

  return (
    <div className="min-h-screen bg-bg-base">
      <header className="bg-surface border-b border-border-default">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <Link href="/items" className="text-sm text-primary hover:text-primary-hover">
            &larr; Back
          </Link>
          <h1 className="text-xl font-bold text-text-primary tracking-tight">Settings</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-1 mb-6 bg-bg-subtle rounded-lg p-1">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'export' ? 'bg-surface text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Export
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'password' ? 'bg-surface text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Change Password
          </button>
        </div>

        {activeTab === 'export' ? <ExportForm /> : <ChangePasswordForm />}
      </main>
    </div>
  );
}

function ExportForm() {
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, includeDeleted, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }),
      });

      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory-export-${Date.now()}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6 space-y-4">
      <h2 className="text-sm font-semibold text-text-primary">Export Inventory</h2>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">Format</label>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="format"
              value="csv"
              checked={format === 'csv'}
              onChange={() => setFormat('csv')}
              className="text-primary"
            />
            <span className="text-sm text-text-primary">CSV</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="format"
              value="json"
              checked={format === 'json'}
              onChange={() => setFormat('json')}
              className="text-primary"
            />
            <span className="text-sm text-text-primary">JSON</span>
          </label>
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={includeDeleted}
          onChange={e => setIncludeDeleted(e.target.checked)}
          className="text-primary rounded"
        />
        <span className="text-sm text-text-primary">Include deleted items</span>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="dateFrom" className="block text-xs font-medium text-text-secondary mb-1">From</label>
          <input
            type="date"
            id="dateFrom"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
          />
        </div>
        <div>
          <label htmlFor="dateTo" className="block text-xs font-medium text-text-secondary mb-1">To</label>
          <input
            type="date"
            id="dateTo"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
          />
        </div>
      </div>

      <button
        onClick={handleExport}
        disabled={isExporting}
        className="px-6 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isExporting ? 'Exporting...' : 'Download Export'}
      </button>
    </div>
  );
}

function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setError(data.error || 'Failed to change password');
      }
    } catch {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface border border-border-default rounded-lg shadow-sm p-6">
      <h2 className="text-sm font-semibold text-text-primary mb-4">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="currentPassword" className="block text-sm font-medium text-text-primary mb-1">
            Current Password
          </label>
          <input
            type="password"
            id="currentPassword"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary"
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
        {success && <p className="text-sm text-secondary">Password changed successfully</p>}
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Changing...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
