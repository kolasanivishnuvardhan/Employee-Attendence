import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StatCard } from '../../components/cards/StatCard';
import { employeeAttendanceApi } from '../../services/attendanceService';
import type { AttendanceRecord } from '../../types';
import { useOfflineQueue } from '../../store/offlineQueue';
import type { AttendanceActionType, PendingAttendanceAction } from '../../store/offlineQueue';

const isAttendanceRecord = (payload: unknown): payload is AttendanceRecord => {
  return Boolean(payload && typeof payload === 'object' && 'date' in (payload as Record<string, unknown>));
};

export const MarkAttendancePage = () => {
  const queryClient = useQueryClient();
  const { actions, enqueue, dequeue } = useOfflineQueue();
  const [banner, setBanner] = useState<string | null>(null);
  const todayQuery = useQuery({
    queryKey: ['employee-today'],
    queryFn: async () => (await employeeAttendanceApi.today()).data,
  });

  const record = useMemo(() => (isAttendanceRecord(todayQuery.data) ? todayQuery.data : undefined), [todayQuery.data]);
  const hasCheckedIn = Boolean(record?.checkInTime);
  const hasCheckedOut = Boolean(record?.checkOutTime);
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;

  const invalidateData = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['employee-today'] });
    queryClient.invalidateQueries({ queryKey: ['employee-dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['employee-history-dashboard'] });
  }, [queryClient]);

  const queueOfflineAction = (type: AttendanceActionType) => {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${type}-${Date.now()}`;
    enqueue({ id, type, payload: {}, timestamp: Date.now() });
    setBanner('Network offline. Your action is queued and will sync automatically.');
  };

  const handleError = (type: AttendanceActionType, error: unknown) => {
    const offlineMode = typeof navigator === 'undefined' || !navigator.onLine;
    if (offlineMode || (axios.isAxiosError(error) && !error.response)) {
      queueOfflineAction(type);
    } else {
      setBanner('Unable to mark attendance. Please retry.');
    }
  };

  const checkInMutation = useMutation({
    mutationFn: () => employeeAttendanceApi.checkIn(),
    onSuccess: () => {
      setBanner('Checked in successfully. Have a productive day!');
      invalidateData();
    },
    onError: (error) => handleError('checkin', error),
  });

  const checkOutMutation = useMutation({
    mutationFn: () => employeeAttendanceApi.checkOut(),
    onSuccess: () => {
      setBanner('Checked out. Great work!');
      invalidateData();
    },
    onError: (error) => handleError('checkout', error),
  });

  const replayAction = useCallback(
    async (action: PendingAttendanceAction) => {
      try {
        if (action.type === 'checkin') {
          await employeeAttendanceApi.checkIn();
        } else {
          await employeeAttendanceApi.checkOut();
        }
        dequeue(action.id);
        invalidateData();
      } catch (err) {
        const online = typeof navigator === 'undefined' || navigator.onLine;
        if (!(axios.isAxiosError(err) && !err.response) && online) {
          setBanner('Queued action failed. Please mark attendance manually.');
          dequeue(action.id);
        }
      }
    },
    [dequeue, invalidateData]
  );

  const processQueue = useCallback(() => {
    if ((typeof navigator !== 'undefined' && !navigator.onLine) || !actions.length) return;
    actions.forEach((action) => {
      void replayAction(action);
    });
  }, [actions, replayAction]);

  useEffect(() => {
    processQueue();
  }, [processQueue]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handler = () => processQueue();
    window.addEventListener('online', handler);
    return () => window.removeEventListener('online', handler);
  }, [processQueue]);

  const statusLabel = record?.status ? record.status.replace('-', ' ') : 'Not Marked';

  return (
    <div className="space-y-6">
      {banner && <div className="glass-muted text-sm font-medium text-slate-600 dark:text-slate-200">{banner}</div>}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <StatCard label="Current Status" value={statusLabel} helper={record?.date ?? 'Awaiting action'} />
        <StatCard label="Check-In" value={record?.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'} helper="Auto-tracked" />
        <StatCard label="Check-Out" value={record?.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'} helper="Update before you leave" />
      </div>

      <div className="glass-panel">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Mark your attendance</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Tap the appropriate action. We prevent accidental double submissions.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <button
            type="button"
            className="pill-button bg-gradient-to-r from-brand to-brand-dark text-white shadow-lg shadow-brand/30 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={hasCheckedIn || checkInMutation.isPending}
            onClick={() => checkInMutation.mutate()}
          >
            {checkInMutation.isPending ? 'Marking…' : hasCheckedIn ? 'Already checked in' : 'Check In Now'}
          </button>
          <button
            type="button"
            className="pill-button border border-white/40 bg-white/60 text-slate-700 shadow-inner hover:bg-white/80 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-200 dark:hover:bg-slate-900/70 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!hasCheckedIn || hasCheckedOut || checkOutMutation.isPending}
            onClick={() => checkOutMutation.mutate()}
          >
            {checkOutMutation.isPending ? 'Closing…' : hasCheckedOut ? 'Already checked out' : 'Check Out'}
          </button>
        </div>
        {offline && <p className="mt-4 text-sm text-amber-500">You appear to be offline. Actions will sync when you reconnect.</p>}
        {todayQuery.isLoading && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Fetching your current status…</p>}
        {todayQuery.isError && <p className="mt-4 text-sm text-rose-500">Unable to load today&apos;s status. Please retry.</p>}
      </div>

      <div className="rounded-3xl border border-dashed border-white/50 bg-white/40 p-5 shadow-inner backdrop-blur dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-700 dark:text-slate-100">Offline queue</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">We store actions locally when the internet drops.</p>
          </div>
          <span className="rounded-full border border-white/40 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
            {actions.length} pending
          </span>
        </div>
        {actions.length ? (
          <ul className="mt-4 divide-y divide-white/40 text-sm text-slate-600 dark:divide-slate-800 dark:text-slate-300">
            {actions.map((action) => (
              <li key={action.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="capitalize">{action.type}</span>
                <span className="text-xs text-slate-400 dark:text-slate-500">{new Date(action.timestamp).toLocaleTimeString()}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">No pending offline actions.</p>
        )}
      </div>
    </div>
  );
};
