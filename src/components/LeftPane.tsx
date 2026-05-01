'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTheme } from '@/lib/ThemeContext';
import { showToast } from '@/components/Toast';

interface FilterCount { value: string; count: number; }

interface FilterData {
  categories: FilterCount[];
  locations: FilterCount[];
  tags: FilterCount[];
  totalItems: number;
}

interface LeftPaneProps {
  viewMode: 'list' | 'grid';
  onViewModeChange: (mode: 'list' | 'grid') => void;
  onLogout: () => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  selectedLocation: string;
  onLocationChange: (loc: string) => void;
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
}

export default function LeftPane(props: LeftPaneProps) {
  const { viewMode, onViewModeChange, onLogout, selectedCategory, onCategoryChange, selectedLocation, onLocationChange, selectedTags, onTagToggle } = props;
  const { theme, setTheme } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [filterData, setFilterData] = useState<FilterData | null>(null);
  const [catOpen, setCatOpen] = useState(true);
  const [locOpen, setLocOpen] = useState(true);
  const [tagOpen, setTagOpen] = useState(true);

  const [changePassOpen, setChangePassOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [dangerOpen, setDangerOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [exportDeleted, setExportDeleted] = useState(false);
  const [exportDateFrom, setExportDateFrom] = useState('');
  const [exportDateTo, setExportDateTo] = useState('');
  const [exporting, setExporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState('');
  const [deletingAll, setDeletingAll] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('settingsOpen');
    if (saved !== null) setSettingsOpen(JSON.parse(saved));
  }, []);

  useEffect(() => {
    fetch('/api/filters')
      .then(r => r.json())
      .then(d => { if (d.success) setFilterData(d.data); })
      .catch(() => {});
  }, []);

  const toggleSettings = useCallback(() => {
    const newState = !settingsOpen;
    setSettingsOpen(newState);
    localStorage.setItem('settingsOpen', JSON.stringify(newState));
  }, [settingsOpen]);

  const handleChangePassword = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    setChangingPassword(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (json.success) {
        showToast({ message: 'Password changed successfully', type: 'success' });
        setCurrentPassword(''); setNewPassword(''); setChangePassOpen(false);
      } else {
        showToast({ message: json.error || 'Failed to change password', type: 'error' });
      }
    } catch {
      showToast({ message: 'Failed to change password', type: 'error' });
    } finally { setChangingPassword(false); }
  }, [currentPassword, newPassword]);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: exportFormat, includeDeleted: exportDeleted, dateFrom: exportDateFrom || undefined, dateTo: exportDateTo || undefined }),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory-export-${Date.now()}.${exportFormat}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast({ message: 'Export downloaded', type: 'success' });
    } catch { showToast({ message: 'Export failed', type: 'error' }); }
    finally { setExporting(false); }
  }, [exportFormat, exportDeleted, exportDateFrom, exportDateTo]);

  const handleBackup = useCallback(async () => {
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: 'json', includeDeleted: true }),
      });
      if (!res.ok) throw new Error('Backup failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast({ message: 'Backup downloaded', type: 'success' });
    } catch { showToast({ message: 'Backup failed', type: 'error' }); }
  }, []);

  const handleDeleteAllData = useCallback(async () => {
    if (confirmDelete !== 'DELETE ALL') return;
    setDeletingAll(true);
    try {
      const res = await fetch('/api/items', { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        showToast({ message: 'All data deleted', type: 'success' });
        setConfirmDelete(''); setDangerOpen(false);
        window.location.reload();
      } else { showToast({ message: json.error || 'Delete failed', type: 'error' }); }
    } catch { showToast({ message: 'Delete failed', type: 'error' }); }
    finally { setDeletingAll(false); }
  }, [confirmDelete]);

  return (
    <aside className="w-[280px] shrink-0 bg-surface border-r border-border-default flex flex-col h-screen overflow-hidden">
      <div className="px-5 py-4 border-b border-border-default">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-sm font-bold">I</div>
          <div>
            <h1 className="text-base font-bold text-text-primary tracking-tight leading-tight">Inventory AI</h1>
            <p className="text-[10px] text-text-tertiary leading-tight">Management System</p>
          </div>
        </div>
      </div>
      <LeftPaneInternal
        {...{ filtersOpen, setFiltersOpen, catOpen, setCatOpen, locOpen, setLocOpen, tagOpen, setTagOpen,
          filterData, selectedCategory, onCategoryChange, selectedLocation, onLocationChange,
          selectedTags, onTagToggle, settingsOpen, toggleSettings, changePassOpen, setChangePassOpen,
          currentPassword, setCurrentPassword, newPassword, setNewPassword, changingPassword,
          handleChangePassword, exportOpen, setExportOpen, exportFormat, setExportFormat,
          exportDeleted, setExportDeleted, exportDateFrom, setExportDateFrom, exportDateTo,
          setExportDateTo, exporting, handleExport, handleBackup, dangerOpen, setDangerOpen,
          confirmDelete, setConfirmDelete, deletingAll, handleDeleteAllData,
          viewMode, onViewModeChange, onLogout, theme, setTheme }}
      />
    </aside>
  );
}

function LeftPaneInternal(props: {
  filtersOpen: boolean; setFiltersOpen: (v: boolean) => void;
  catOpen: boolean; setCatOpen: (v: boolean) => void;
  locOpen: boolean; setLocOpen: (v: boolean) => void;
  tagOpen: boolean; setTagOpen: (v: boolean) => void;
  filterData: FilterData | null;
  selectedCategory: string; onCategoryChange: (v: string) => void;
  selectedLocation: string; onLocationChange: (v: string) => void;
  selectedTags: string[]; onTagToggle: (v: string) => void;
  settingsOpen: boolean; toggleSettings: () => void;
  changePassOpen: boolean; setChangePassOpen: (v: boolean) => void;
  currentPassword: string; setCurrentPassword: (v: string) => void;
  newPassword: string; setNewPassword: (v: string) => void;
  changingPassword: boolean; handleChangePassword: (e: React.FormEvent) => Promise<void>;
  exportOpen: boolean; setExportOpen: (v: boolean) => void;
  exportFormat: 'csv' | 'json'; setExportFormat: (v: 'csv' | 'json') => void;
  exportDeleted: boolean; setExportDeleted: (v: boolean) => void;
  exportDateFrom: string; setExportDateFrom: (v: string) => void;
  exportDateTo: string; setExportDateTo: (v: string) => void;
  exporting: boolean; handleExport: () => Promise<void>;
  handleBackup: () => Promise<void>;
  dangerOpen: boolean; setDangerOpen: (v: boolean) => void;
  confirmDelete: string; setConfirmDelete: (v: string) => void;
  deletingAll: boolean; handleDeleteAllData: () => Promise<void>;
  viewMode: 'list' | 'grid'; onViewModeChange: (v: 'list' | 'grid') => void;
  onLogout: () => void;
  theme: string; setTheme: (v: 'light' | 'dark' | 'system') => void;
}) {
  const {
    filtersOpen, setFiltersOpen, catOpen, setCatOpen, locOpen, setLocOpen, tagOpen, setTagOpen,
    filterData, selectedCategory, onCategoryChange, selectedLocation, onLocationChange,
    selectedTags, onTagToggle, settingsOpen, toggleSettings, changePassOpen, setChangePassOpen,
    currentPassword, setCurrentPassword, newPassword, setNewPassword, changingPassword, handleChangePassword,
    exportOpen, setExportOpen, exportFormat, setExportFormat, exportDeleted, setExportDeleted,
    exportDateFrom, setExportDateFrom, exportDateTo, setExportDateTo, exporting, handleExport,
    handleBackup, dangerOpen, setDangerOpen, confirmDelete, setConfirmDelete, deletingAll, handleDeleteAllData,
    viewMode, onViewModeChange, onLogout, theme, setTheme,
  } = props;

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* Quick Filters */}
        <div className="px-4 py-3">
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="flex items-center justify-between w-full text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
            <span>Quick Filters</span>
            <span className="text-text-tertiary">{filtersOpen ? '\u2212' : '+'}</span>
          </button>
          {filtersOpen && (
            <div className="space-y-2">
              <CollapseSection label="Categories" open={catOpen} onToggle={() => setCatOpen(!catOpen)}>
                <button onClick={() => onCategoryChange('')} className={`flex items-center justify-between w-full px-2 py-1 text-xs rounded-md transition-colors ${selectedCategory === '' ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-bg-subtle'}`}>
                  <span>All</span>
                  <span className="text-text-tertiary">{filterData?.totalItems ?? 0}</span>
                </button>
                {filterData?.categories.map(c => (
                  <button key={c.value} onClick={() => onCategoryChange(selectedCategory === c.value ? '' : c.value)} className={`flex items-center justify-between w-full px-2 py-1 text-xs rounded-md transition-colors ${selectedCategory === c.value ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-bg-subtle'}`}>
                    <span className="truncate">{c.value}</span>
                    <span className="text-text-tertiary ml-1 shrink-0">{c.count}</span>
                  </button>
                ))}
                {(!filterData?.categories || filterData.categories.length === 0) && <p className="px-2 py-1 text-[10px] text-text-tertiary italic">No categories</p>}
              </CollapseSection>
              <CollapseSection label="Locations" open={locOpen} onToggle={() => setLocOpen(!locOpen)}>
                <button onClick={() => onLocationChange('')} className={`flex items-center justify-between w-full px-2 py-1 text-xs rounded-md transition-colors ${selectedLocation === '' ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-bg-subtle'}`}>
                  <span>All</span>
                  <span className="text-text-tertiary">{filterData?.totalItems ?? 0}</span>
                </button>
                {filterData?.locations.map(l => (
                  <button key={l.value} onClick={() => onLocationChange(selectedLocation === l.value ? '' : l.value)} className={`flex items-center justify-between w-full px-2 py-1 text-xs rounded-md transition-colors ${selectedLocation === l.value ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-bg-subtle'}`}>
                    <span className="truncate">{l.value}</span>
                    <span className="text-text-tertiary ml-1 shrink-0">{l.count}</span>
                  </button>
                ))}
                {(!filterData?.locations || filterData.locations.length === 0) && <p className="px-2 py-1 text-[10px] text-text-tertiary italic">No locations</p>}
              </CollapseSection>
              <CollapseSection label="Tags" open={tagOpen} onToggle={() => setTagOpen(!tagOpen)}>
                {filterData?.tags.map(t => (
                  <button key={t.value} onClick={() => onTagToggle(t.value)} className={`flex items-center justify-between w-full px-2 py-1 text-xs rounded-md transition-colors ${selectedTags.includes(t.value) ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-bg-subtle'}`}>
                    <span className="truncate">{t.value}</span>
                    <span className="text-text-tertiary ml-1 shrink-0">{t.count}</span>
                  </button>
                ))}
                {(!filterData?.tags || filterData.tags.length === 0) && <p className="px-2 py-1 text-[10px] text-text-tertiary italic">No tags</p>}
              </CollapseSection>
            </div>
          )}
        </div>

        <div className="border-t border-border-default mx-4" />

        {/* Settings */}
        <div className="px-4 py-3">
          <button onClick={toggleSettings} className="flex items-center justify-between w-full text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
            <span><span className="mr-1.5">⚙️</span>Settings</span>
            <span className="text-text-tertiary">{settingsOpen ? '\u2212' : '+'}</span>
          </button>
          {settingsOpen && (
            <div className="space-y-3 pl-1">
              <CollapseSection label="🔑 Account" open={changePassOpen} onToggle={() => setChangePassOpen(!changePassOpen)}>
                <form onSubmit={handleChangePassword} className="mt-2 space-y-2">
                  <input type="password" placeholder="Current password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full px-2 py-1.5 text-[11px] border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base" />
                  <input type="password" placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-2 py-1.5 text-[11px] border border-border-default rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none text-text-primary bg-bg-base" />
                  <button type="submit" disabled={changingPassword || !currentPassword || !newPassword} className="w-full py-1.5 text-[11px] font-medium text-white bg-primary rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors">{changingPassword ? 'Changing...' : 'Change Password'}</button>
                </form>
              </CollapseSection>
              <CollapseSection label="📥 Export" open={exportOpen} onToggle={() => setExportOpen(!exportOpen)}>
                <div className="mt-2 space-y-2">
                  <div className="flex gap-2">
                    <button onClick={() => setExportFormat('csv')} className={`flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors ${exportFormat === 'csv' ? 'bg-primary text-white' : 'bg-bg-base text-text-secondary border border-border-default'}`}>CSV</button>
                    <button onClick={() => setExportFormat('json')} className={`flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors ${exportFormat === 'json' ? 'bg-primary text-white' : 'bg-bg-base text-text-secondary border border-border-default'}`}>JSON</button>
                  </div>
                  <label className="flex items-center gap-2 text-[11px] text-text-secondary">
                    <input type="checkbox" checked={exportDeleted} onChange={e => setExportDeleted(e.target.checked)} className="rounded border-border-default" />
                    Include deleted
                  </label>
                  <div className="flex gap-2">
                    <input type="date" value={exportDateFrom} onChange={e => setExportDateFrom(e.target.value)} className="w-full px-2 py-1 text-[11px] border border-border-default rounded-md focus:border-primary outline-none text-text-primary bg-bg-base" />
                    <input type="date" value={exportDateTo} onChange={e => setExportDateTo(e.target.value)} className="w-full px-2 py-1 text-[11px] border border-border-default rounded-md focus:border-primary outline-none text-text-primary bg-bg-base" />
                  </div>
                  <button onClick={handleExport} disabled={exporting} className="w-full py-1.5 text-[11px] font-medium text-white bg-primary rounded-md hover:bg-primary-hover disabled:opacity-50 transition-colors">{exporting ? 'Exporting...' : 'Download Export'}</button>
                </div>
              </CollapseSection>
              <button onClick={handleBackup} className="flex items-center gap-2 w-full text-xs font-medium text-text-secondary py-1"><span>💾 Backup Database</span></button>
              <CollapseSection label="⚠️ Danger Zone" open={dangerOpen} onToggle={() => setDangerOpen(!dangerOpen)} customClass="text-danger">
                <div className="mt-2 space-y-2">
                  <p className="text-[10px] text-danger leading-relaxed">This will permanently delete ALL items and images.</p>
                  <input type="text" placeholder='Type "DELETE ALL" to confirm' value={confirmDelete} onChange={e => setConfirmDelete(e.target.value)} className="w-full px-2 py-1.5 text-[11px] border border-danger/30 rounded-md focus:border-danger focus:ring-1 focus:ring-danger/30 outline-none text-text-primary bg-bg-base" />
                  <button onClick={handleDeleteAllData} disabled={confirmDelete !== 'DELETE ALL' || deletingAll} className="w-full py-1.5 text-[11px] font-medium text-white bg-danger rounded-md hover:bg-danger disabled:opacity-50 disabled:cursor-not-allowed transition-colors">{deletingAll ? 'Deleting...' : 'Delete All Data'}</button>
                </div>
              </CollapseSection>
            </div>
          )}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="border-t border-border-default px-4 py-3 space-y-2">
        <div className="flex items-center gap-1">
          {(['light', 'dark', 'system'] as const).map(t => (
            <button key={t} onClick={() => setTheme(t)} className={`flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors ${theme === t ? 'bg-primary text-white' : 'text-text-secondary hover:bg-bg-subtle'}`}>
              {t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '💻'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onViewModeChange('list')} className={`flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors ${viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-bg-subtle'}`}>📋 List</button>
          <button onClick={() => onViewModeChange('grid')} className={`flex-1 py-1.5 text-[11px] font-medium rounded-md transition-colors ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-text-secondary hover:bg-bg-subtle'}`}>🔲 Grid</button>
        </div>
        <button onClick={onLogout} className="flex items-center justify-center gap-2 w-full py-2 text-[11px] font-medium text-text-secondary bg-bg-subtle rounded-md hover:bg-danger/10 hover:text-danger transition-all">🔒 Lock Vault</button>
      </div>
    </div>
  );
}

function CollapseSection({ label, open, onToggle, children, customClass }: { label: string; open: boolean; onToggle: () => void; children: React.ReactNode; customClass?: string }) {
  return (
    <div>
      <button onClick={onToggle} className={`flex items-center justify-between w-full text-xs font-medium ${customClass || 'text-text-secondary'} mb-1`}>
        <span>{label}</span>
        <span className="text-text-tertiary">{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="space-y-0.5 ml-1">{children}</div>}
    </div>
  );
}
