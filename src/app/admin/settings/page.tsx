'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface StoreSettings {
  store_name: string;
  currency: string;
  fixed_shipping_fee_cents: number;
}

export default function AdminSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<StoreSettings>({
    store_name: '',
    currency: 'AUD',
    fixed_shipping_fee_cents: 0,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/settings');
        const json = await res.json();
        if (json.success) {
          setForm(json.data);
        }
      } catch (err) {
        console.error('Load settings error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        alert(json.error || 'Failed to save settings');
      }
    } catch (err) {
      console.error('Save settings error:', err);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Store Settings</h1>
        <p className="text-sm text-text-secondary">Configure your online store</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-surface border border-border-default rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-text-primary">General</h2>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Store Name</label>
            <input
              type="text"
              value={form.store_name}
              onChange={(e) => setForm(prev => ({ ...prev, store_name: e.target.value }))}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary"
              placeholder="My Store"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm(prev => ({ ...prev, currency: e.target.value }))}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="AUD">AUD ($)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="NZD">NZD ($)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Fixed Shipping Fee (cents)</label>
            <input
              type="number"
              value={form.fixed_shipping_fee_cents}
              onChange={(e) => setForm(prev => ({ ...prev, fixed_shipping_fee_cents: parseInt(e.target.value) || 0 }))}
              className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
              min="0"
            />
            <p className="text-xs text-text-tertiary mt-1">
              Set to 0 for free shipping. Value in cents (e.g. 1500 = {(form.currency || 'AUD') === 'AUD' ? 'A$' : '$'}15.00)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {saved && (
            <span className="text-sm text-secondary font-medium">✓ Saved!</span>
          )}
        </div>
      </form>
    </div>
  );
}
