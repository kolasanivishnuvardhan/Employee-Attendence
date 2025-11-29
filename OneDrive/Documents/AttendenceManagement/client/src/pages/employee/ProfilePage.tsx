import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '../../services/attendanceService';
import { useAuth, useAuthActions } from '../../features/auth/hooks';

interface Preferences {
  timezone: string;
  notifications: boolean;
}

const PREF_KEY = 'attendance/preferences';

const loadPreferences = (): Preferences => {
  if (typeof window === 'undefined') return { timezone: 'Asia/Kolkata', notifications: true };
  const stored = localStorage.getItem(PREF_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as Preferences;
    } catch (error) {
      console.error('Failed to parse preferences', error);
    }
  }
  return { timezone: 'Asia/Kolkata', notifications: true };
};

export const ProfilePage = () => {
  const { user } = useAuth();
  const { logout } = useAuthActions();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['auth-profile'],
    queryFn: async () => (await authApi.profile()).data,
    staleTime: 60_000,
  });
  const profile = data ?? user;
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(PREF_KEY, JSON.stringify(preferences));
  }, [preferences]);

  if (!profile) {
    return <p className="text-sm text-rose-600">Profile not available.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">Tap Academy Employee</p>
            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{profile.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
          </div>
          <button
            type="button"
            className="pill-button border border-white/40 bg-white/70 text-slate-700 shadow-md hover:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            onClick={logout}
          >
            Sign out
          </button>
        </div>
        <dl className="mt-6 grid gap-4 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">Employee ID</dt>
            <dd className="text-lg font-semibold text-slate-800 dark:text-white">{profile.employeeId}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">Role</dt>
            <dd className="text-lg font-semibold text-slate-800 capitalize dark:text-white">{profile.role}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">Department</dt>
            <dd className="text-lg font-semibold text-slate-800 dark:text-white">{profile.department ?? '—'}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">Joined</dt>
            <dd className="text-lg font-semibold text-slate-800 dark:text-white">{profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}</dd>
          </div>
        </dl>
        {isLoading && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Refreshing profile…</p>}
        <button type="button" onClick={() => refetch()} className="mt-4 text-sm font-semibold text-brand dark:text-brand-light">
          Refresh data
        </button>
      </div>

      <div className="glass-panel">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Personal preferences</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">These settings live locally in your browser.</p>
        <form className="mt-4 space-y-4">
          <label className="block text-sm text-slate-600 dark:text-slate-300">
            Timezone
            <select
              className="mt-2 w-full rounded-2xl border border-white/40 bg-white/80 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
              value={preferences.timezone}
              onChange={(event) => setPreferences((prev) => ({ ...prev, timezone: event.target.value }))}
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="Asia/Dubai">Asia/Dubai</option>
              <option value="Europe/London">Europe/London</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={preferences.notifications}
              onChange={(event) => setPreferences((prev) => ({ ...prev, notifications: event.target.checked }))}
              className="h-4 w-4 rounded border-white/50 text-brand focus:ring-brand dark:border-slate-600"
            />
            Allow reminder emails
          </label>
        </form>
      </div>
    </div>
  );
};
