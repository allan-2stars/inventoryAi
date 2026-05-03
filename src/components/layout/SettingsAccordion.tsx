'use client';

import { useState, useEffect } from 'react';
import { showToast } from '@/components/Toast';

export default function SettingsAccordion() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('settingsAccordionOpen');
    if (saved !== null) setSettingsOpen(JSON.parse(saved));
  }, []);

  const toggleSettings = () => {
    const next = !settingsOpen;
    setSettingsOpen(next);
    localStorage.setItem('settingsAccordionOpen', JSON.stringify(next));
  };

  return (
    <div className="border-b border-border-default">
      <button
        onClick={toggleSettings}
        className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-text-primary hover:bg-bg-subtle transition-colors cursor-pointer"
      >
        <span>⚙ Settings</span>
        <span className="text-text-secondary text-xs">{settingsOpen ? '▼' : '▶'}</span>
      </button>

      {settingsOpen && (
        <div className="px-4 pb-4 space-y-1">
          <SectionBtn label="Account" sectionKey="account" activeSection={activeSection} onToggle={setActiveSection}>
            <ChangePasswordForm />
          </SectionBtn>
          <SectionBtn label="Export" sectionKey="export" activeSection={activeSection} onToggle={setActiveSection}>
            <ExportForm />
          </SectionBtn>
          <SectionBtn label="Backup" sectionKey="backup" activeSection={activeSection} onToggle={setActiveSection}>
            <BackupSection />
          </SectionBtn>
          <SectionBtn label="Danger Zone" sectionKey="danger" activeSection={activeSection} onToggle={setActiveSection}>
            <DangerZoneSection />
          </SectionBtn>
        </div>
      )}
    </div>
  );
}

function SectionBtn({ label, sectionKey, activeSection, onToggle, children }: {
  label: string; sectionKey: string; activeSection: string | null;
  onToggle: (k: string | null) => void; children: React.ReactNode;
}) {
  const isActive = activeSection === sectionKey;
  return (
    <>
      <button
        onClick={() => onToggle(isActive ? null : sectionKey)}
        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors cursor-pointer ${
          isActive ? 'bg-primary/10 text-primary' : 'text-text-secondary hover:bg-bg-subtle'
        }`}
      >
        {label}
      </button>
      {isActive && children}
    </>
  );
}

function ChangePasswordForm() {
  const [current, setCurrent] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPwd.length < 4) { setError('Min 4 characters'); return; }
    if (newPwd !== confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: current, newPassword: newPwd }),
      });
      const data = await res.json();
      if (data.success) {
        showToast({ message: 'Password changed', type: 'success' });
        setDone(true);
        setCurrent(''); setNewPwd(''); setConfirm('');
      } else {
        setError(data.error || 'Failed');
      }
    } catch {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  if (done) return <p className="ml-3 p-2 text-xs text-secondary">Password updated successfully.</p>;

  return (
    <form onSubmit={handleSubmit} className="ml-3 p-3 bg-bg-subtle rounded-md space-y-2">
      <input type="password" placeholder="Current password" value={current}
        onChange={e => setCurrent(e.target.value)}
        className="w-full px-2 py-1.5 text-xs border border-border-default rounded focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
      <input type="password" placeholder="New password" value={newPwd}
        onChange={e => setNewPwd(e.target.value)}
        className="w-full px-2 py-1.5 text-xs border border-border-default rounded focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
      <input type="password" placeholder="Confirm new password" value={confirm}
        onChange={e => setConfirm(e.target.value)}
        className="w-full px-2 py-1.5 text-xs border border-border-default rounded focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-surface" />
      {error && <p className="text-xs text-danger">{error}</p>}
      <button type="submit" disabled={loading}
        className="w-full py-1.5 text-xs font-medium text-white bg-primary rounded hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer">
        {loading ? 'Saving...' : 'Change Password'}
      </button>
    </form>
  );
}

function ExportForm() {
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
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
      showToast({ message: 'Export downloaded', type: 'success' });
    } catch {
      showToast({ message: 'Export failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-3 p-3 bg-bg-subtle rounded-md space-y-2">
      <div className="flex gap-2">
        <label className="flex items-center gap-1 cursor-pointer">
          <input type="radio" name="efmt" value="csv" checked={format === 'csv'}
            onChange={() => setFormat('csv')} className="text-primary" />
          <span className="text-xs text-text-primary">CSV</span>
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input type="radio" name="efmt" value="json" checked={format === 'json'}
            onChange={() => setFormat('json')} className="text-primary" />
          <span className="text-xs text-text-primary">JSON</span>
        </label>
      </div>
      <label className="flex items-center gap-1 cursor-pointer">
        <input type="checkbox" checked={includeDeleted}
          onChange={e => setIncludeDeleted(e.target.checked)} className="text-primary rounded" />
        <span className="text-xs text-text-primary">Include deleted</span>
      </label>
      <div className="flex gap-2">
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          className="w-full px-2 py-1 text-xs border border-border-default rounded focus:border-primary outline-none text-text-primary bg-surface" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
          className="w-full px-2 py-1 text-xs border border-border-default rounded focus:border-primary outline-none text-text-primary bg-surface" />
      </div>
      <button onClick={handleExport} disabled={loading}
        className="w-full py-1.5 text-xs font-medium text-white bg-primary rounded hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer">
        {loading ? 'Exporting...' : 'Download Export'}
      </button>
    </div>
  );
}

function BackupSection() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBackup = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/backup');
      if (!res.ok) throw new Error('Backup failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory-backup-${Date.now()}.sql`;
      a.click();
      URL.revokeObjectURL(url);
      showToast({ message: 'Database backup downloaded', type: 'success' });
    } catch {
      setError('Backup failed. Is pg_dump available?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-3 p-3 bg-bg-subtle rounded-md space-y-2">
      <p className="text-xs text-text-secondary">Download a full database backup as SQL.</p>
      {error && <p className="text-xs text-danger">{error}</p>}
      <button onClick={handleBackup} disabled={loading}
        className="w-full py-1.5 text-xs font-medium text-white bg-primary rounded hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer">
        {loading ? 'Generating...' : 'Download Backup'}
      </button>
    </div>
  );
}

function DangerZoneSection() {
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDeleteAll = async () => {
    if (confirm !== 'DELETE ALL DATA') return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/items/delete-all', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast({ message: 'All items deleted', type: 'success' });
        setConfirm('');
        window.dispatchEvent(new CustomEvent('item-restored'));
      } else {
        setError(data.error || 'Failed');
      }
    } catch {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-3 p-3 bg-danger/10 border border-danger/20 rounded-md space-y-2">
      <p className="text-xs font-medium text-danger">Irreversible action.</p>
      <p className="text-xs text-text-secondary">Type <strong>DELETE ALL DATA</strong> and click to delete every item permanently.</p>
      <input type="text" placeholder='Type "DELETE ALL DATA"' value={confirm}
        onChange={e => setConfirm(e.target.value)}
        className="w-full px-2 py-1.5 text-xs border border-danger/30 rounded focus:border-danger focus:ring-1 focus:ring-danger outline-none text-text-primary bg-surface" />
      {error && <p className="text-xs text-danger">{error}</p>}
      <button onClick={handleDeleteAll} disabled={confirm !== 'DELETE ALL DATA' || loading}
        className="w-full py-1.5 text-xs font-medium text-white bg-danger rounded hover:bg-danger disabled:opacity-50 transition-colors cursor-pointer">
        {loading ? 'Deleting...' : 'Delete All Items'}
      </button>
    </div>
  );
}
