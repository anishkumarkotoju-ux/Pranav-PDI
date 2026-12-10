import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  LogOut,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import type { UserProfile } from '../types/autopdi.ts';

interface SettingsAdminViewProps {
  user: UserProfile;
  onUserUpdated: (updated: UserProfile) => void;
  onBackupRestored: () => Promise<void>;
  onSignOut: () => void;
}

interface AdminOverviewData {
  totals: {
    users: number;
    vehicles: number;
    inspections: number;
    maintenanceRecords: number;
  };
  recentUsers: Array<{
    id: number;
    email: string;
    displayName: string;
    role: string;
    defaultRegion: string;
  }>;
  recentInspections: Array<{
    id: number;
    inspectionType: string;
    inspectorName: string;
    inspectionDate: string;
    overallResult: string;
    passedItems: number;
    failedItems: number;
    criticalIssuesCount: number;
  }>;
}

export function SettingsAdminView({
  user,
  onUserUpdated,
  onBackupRestored,
  onSignOut,
}: SettingsAdminViewProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [notificationsEnabled, setNotificationsEnabled] = useState(user.notificationsEnabled);
  const [defaultRegion, setDefaultRegion] = useState(user.defaultRegion);
  const [distanceUnit, setDistanceUnit] = useState<'km' | 'mi'>(
    user.distanceUnit === 'mi' ? 'mi' : 'km'
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adminData, setAdminData] = useState<AdminOverviewData | null>(null);

  useEffect(() => {
    if (user.role === 'admin') {
      apiFetch<AdminOverviewData>('/api/admin/overview')
        .then(setAdminData)
        .catch(() => {});
    }
  }, [user.role]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          notificationsEnabled,
          defaultRegion,
          distanceUnit,
        }),
      });
      onUserUpdated(res.user);
      setFeedback('Preferences saved.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = async () => {
    setError(null);
    try {
      const backup = await apiFetch<Record<string, unknown>>('/api/backup/export');
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AutoPDI_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setFeedback('Backup archive downloaded.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export backup.');
    }
  };

  const handleRestoreBackup = async (file?: File) => {
    if (!file) return;
    setError(null);
    setFeedback(null);
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const res = await apiFetch<{ restoredVehicles: number; restoredMaintenance: number }>(
        '/api/backup/restore',
        {
          method: 'POST',
          body: JSON.stringify(parsed),
        }
      );
      await onBackupRestored();
      setFeedback(
        `Restored ${res.restoredVehicles} vehicle(s) and ${res.restoredMaintenance} maintenance record(s).`
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid backup file.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Settings & Administration</h2>
          <p className="text-sm text-slate-600 mt-1">
            Manage inspector profile, measurement units, backup recovery, and platform administration.
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:text-red-700 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer self-start"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile & Units */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-bold text-slate-900">Profile & Preferences</h3>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">
              Account Email
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">
              Inspector / Owner Name
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Distance Unit
              </label>
              <select
                value={distanceUnit}
                onChange={(e) => setDistanceUnit(e.target.value === 'mi' ? 'mi' : 'km')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="km">Kilometers (km)</option>
                <option value="mi">Miles (mi)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Region</label>
              <input
                type="text"
                value={defaultRegion}
                onChange={(e) => setDefaultRegion(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl uppercase"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#0B1F3A]"
            />
            <span>Enable maintenance & critical PDI alerts</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        {/* Backup & Recovery */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Backup & Data Recovery
            </h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Export your complete vehicle registry, PDI inspection reports, and maintenance history as a portable JSON backup, or restore records from an earlier archive.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON Backup</span>
            </button>

            <label className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Restore from Backup</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleRestoreBackup(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Admin Dashboard (Role-Guarded) */}
      {user.role === 'admin' && adminData && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#0B1F3A]" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">Admin Dashboard</h3>
              <p className="text-xs text-slate-500">
                Platform-wide inspection volume and registered fleet summary
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#F4F8FC] border border-[#E2ECF7] rounded-xl p-4">
              <span className="text-xs text-slate-500 block">Registered Users</span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                {adminData.totals.users}
              </span>
            </div>
            <div className="bg-[#F4F8FC] border border-[#E2ECF7] rounded-xl p-4">
              <span className="text-xs text-slate-500 block">Vehicles Managed</span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                {adminData.totals.vehicles}
              </span>
            </div>
            <div className="bg-[#F4F8FC] border border-[#E2ECF7] rounded-xl p-4">
              <span className="text-xs text-slate-500 block">PDI Reports</span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                {adminData.totals.inspections}
              </span>
            </div>
            <div className="bg-[#F4F8FC] border border-[#E2ECF7] rounded-xl p-4">
              <span className="text-xs text-slate-500 block">Maintenance Logs</span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                {adminData.totals.maintenanceRecords}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-2.5">
                <Users className="w-3.5 h-3.5" />
                <span>Recent Accounts</span>
              </h4>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                {adminData.recentUsers.map((u) => (
                  <div key={u.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="truncate">
                      <span className="font-semibold text-slate-900">{u.displayName}</span>
                      <span className="text-slate-500 ml-2">{u.email}</span>
                    </div>
                    <span className="font-semibold text-[#1E40AF] capitalize shrink-0">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-600 mb-2.5">
                Recent Platform Inspections
              </h4>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                {adminData.recentInspections.slice(0, 6).map((ins) => (
                  <div key={ins.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="truncate">
                      <span className="font-semibold text-slate-900">{ins.inspectionType}</span>
                      <span className="text-slate-500 ml-2 tabular-nums">
                        {ins.inspectionDate} · {ins.inspectorName}
                      </span>
                    </div>
                    <span
                      className={`font-bold shrink-0 ${
                        ins.overallResult === 'PASS'
                          ? 'text-emerald-700'
                          : ins.overallResult === 'FAIL'
                            ? 'text-red-600'
                            : 'text-amber-700'
                      }`}
                    >
                      {ins.overallResult}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
