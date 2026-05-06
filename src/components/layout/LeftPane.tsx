'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import QuickFilters from '@/components/filters/QuickFilters';

interface LeftPaneProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function LeftPane({ isOpen = false, onClose }: LeftPaneProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(
    (searchParams.get('view') as 'grid' | 'list') || 'grid'
  );

  const handleViewModeChange = useCallback((mode: 'grid' | 'list') => {
    setViewMode(mode);
    const params = new URLSearchParams(searchParams.toString());
    params.set('view', mode);
    router.push(`${pathname}?${params.toString()}`);
    // Close sidebar on mobile after selecting view
    onClose?.();
  }, [router, pathname, searchParams, onClose]);

  const handleLogout = useCallback(async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); } catch {}
  }, [router]);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-black/30" onClick={onClose} />
      )}
      <aside className={`
        ${isOpen ? 'block' : 'hidden'}
        md:block
        w-full md:w-64
        fixed md:relative
        inset-0 z-40 md:z-auto
        h-full md:h-auto
        flex-shrink-0
        border-r border-border-default
        bg-bg-subtle
        overflow-y-auto
        flex flex-col
      `}>
        <div className="flex items-center justify-between p-4 md:hidden border-b border-border-default">
          <h2 className="text-sm font-semibold text-text-primary">Filters</h2>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-subtle">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      <div className="p-4 flex-1 space-y-1">
        <QuickFilters onFilterClick={onClose} />
        <div className="border-t border-border-default my-3" />

        {/* View Mode */}
        <div>
          <h3 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">View Mode</h3>
          <div className="flex gap-1">
            <button onClick={() => handleViewModeChange('grid')}
              className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-primary text-white' : 'text-text-secondary bg-surface border border-border-default hover:bg-bg-subtle'
              }`}>Grid</button>
            <button onClick={() => handleViewModeChange('list')}
              className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary bg-surface border border-border-default hover:bg-bg-subtle'
              }`}>List</button>
          </div>
        </div>

        <div className="border-t border-border-default my-3" />

        {/* Settings Toggle */}
        <div>
          <button onClick={() => setSettingsOpen(!settingsOpen)}
            className="w-full flex items-center justify-between py-2 text-sm font-medium text-text-primary hover:text-text-primary/80 transition-colors cursor-pointer">
            <span className="flex items-center gap-2"><span>⚙️</span><span>Settings</span></span>
            <span className="text-xs text-text-tertiary">{settingsOpen ? '▼' : '▶'}</span>
          </button>
          {settingsOpen && (
            <div className="mt-2 border-l-2 border-primary pl-3 ml-1 space-y-4">
              <AccountSection />
              <ExportSection />
              <DangerSection />
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-border-default">
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-text-secondary hover:text-danger hover:bg-danger/5 rounded-lg transition-colors cursor-pointer">
          <span>🔒</span>
          <span>Lock Vault</span>
        </button>
      </div>
    </aside>
    </>
  );
}

function AccountSection() {
  const [cp, setCp] = useState('');
  const [np, setNp] = useState('');
  const [cf, setCf] = useState('');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setOk(false);
    if (np.length < 4) { setErr('Min 4 characters'); return; }
    if (np !== cf) { setErr('Passwords do not match'); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/auth/change-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: cp, newPassword: np }),
      });
      const d = await r.json();
      if (d.success) { setOk(true); setCp(''); setNp(''); setCf(''); }
      else setErr(d.error || 'Failed');
    } catch { setErr('Connection error'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h4 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Account</h4>
      <form onSubmit={submit} className="space-y-2">
        <input type="password" placeholder="Current" value={cp} onChange={e => setCp(e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
        <input type="password" placeholder="New password" value={np} onChange={e => setNp(e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
        <input type="password" placeholder="Confirm" value={cf} onChange={e => setCf(e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
        {err && <p className="text-xs text-danger">{err}</p>}
        {ok && <p className="text-xs text-secondary">Password changed</p>}
        <button type="submit" disabled={busy}
          className="w-full py-1.5 text-xs font-medium text-white bg-primary rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          {busy ? 'Changing...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}

function ExportSection() {
  const [fmt, setFmt] = useState<'csv' | 'json'>('csv');
  const [del, setDel] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);

  const doExport = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/export', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: fmt, includeDeleted: del, dateFrom: from || undefined, dateTo: to || undefined }),
      });
      if (!r.ok) throw new Error('Export failed');
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory-export-${Date.now()}.${fmt}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h4 className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-2">Export</h4>
      <div className="space-y-2">
        <div className="flex gap-2">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="radio" name="efmt" value="csv" checked={fmt === 'csv'} onChange={() => setFmt('csv')} className="text-primary" />
            <span className="text-xs text-text-primary">CSV</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="radio" name="efmt" value="json" checked={fmt === 'json'} onChange={() => setFmt('json')} className="text-primary" />
            <span className="text-xs text-text-primary">JSON</span>
          </label>
        </div>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={del} onChange={e => setDel(e.target.checked)} className="text-primary rounded" />
          <span className="text-xs text-text-primary">Include deleted</span>
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <input type="date" value={from} onChange={e => setFrom(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
          <input type="date" value={to} onChange={e => setTo(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
        </div>
        <button onClick={doExport} disabled={busy}
          className="w-full py-1.5 text-xs font-medium text-white bg-primary rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
          {busy ? 'Exporting...' : 'Download Export'}
        </button>
      </div>
    </div>
  );
}

function DangerSection() {
  return (
    <div>
      <h4 className="text-xs font-semibold text-danger uppercase tracking-wider mb-2">Danger Zone</h4>
      <p className="text-xs text-text-tertiary">Destructive actions are available here.</p>
    </div>
  );
}
