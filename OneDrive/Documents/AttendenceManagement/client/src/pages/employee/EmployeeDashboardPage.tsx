import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { StatCard } from '../../components/cards/StatCard';
import { AttendanceCalendar } from '../../components/AttendanceCalendar';
import { AttendanceTable } from '../../components/AttendanceTable';
import { dashboardApi, employeeAttendanceApi } from '../../services/attendanceService';
import type { AttendanceRecord } from '../../types';

const now = new Date();
const month = now.getMonth() + 1;
const year = now.getFullYear();

const statusCopy: Record<string, { title: string; helper: string }> = {
  present: { title: 'Present', helper: 'You have checked in for today' },
  late: { title: 'Late', helper: 'Marked late due to threshold breach' },
  'half-day': { title: 'Half Day', helper: 'Worked less than 4 hours' },
  absent: { title: 'Absent', helper: 'No check-in detected' },
  'not-marked': { title: 'Not Marked', helper: 'Remember to check in' },
};

export const EmployeeDashboardPage = () => {
  const dashboardQuery = useQuery({
    queryKey: ['employee-dashboard'],
    queryFn: async () => (await dashboardApi.employee()).data,
  });

  const historyQuery = useQuery({
    queryKey: ['employee-history-dashboard', month, year],
    queryFn: async () => (await employeeAttendanceApi.history({ month, year })).data,
  });

  const todayStatus = dashboardQuery.data?.todayStatus ?? null;
  const statusKey = todayStatus?.status ?? 'not-marked';
  const statusMeta = statusCopy[statusKey] ?? statusCopy['not-marked'];

  const recentRows = useMemo<AttendanceRecord[]>(() => dashboardQuery.data?.recent ?? [], [dashboardQuery.data]);

  if (dashboardQuery.isLoading) {
    return <p className="text-sm text-slate-500">Loading dashboard insights…</p>;
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return <p className="text-sm text-rose-600">Unable to load dashboard right now.</p>;
  }

  const summary = dashboardQuery.data.summary;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's Status" value={statusMeta.title} helper={statusMeta.helper} />
        <StatCard label="Monthly Present" value={summary.present} helper="Workdays marked present" />
        <StatCard label="Hours Logged" value={`${dashboardQuery.data.totalHours.toFixed(1)} h`} helper="Last 7 days" />
        <StatCard label="Late Arrivals" value={summary.late} helper="This month" tone={summary.late > 0 ? 'negative' : 'positive'} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <AttendanceCalendar records={historyQuery.data ?? []} month={month} year={year} />
          <div className="glass-panel space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-700 dark:text-slate-100">Recent Activity</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Last seven check-ins</p>
            </div>
            {recentRows.length ? (
              <AttendanceTable records={recentRows} />
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">No recent attendance yet.</p>
            )}
          </div>
        </div>
        <div className="space-y-4">
          <div className="glass-panel">
            <h3 className="text-base font-semibold text-slate-700 dark:text-slate-100">Monthly Breakdown</h3>
            <dl className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <dt>Half Days</dt>
                <dd className="font-semibold">{summary.halfDay}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>Absences (auto-calculated)</dt>
                <dd className="font-semibold">{summary.absent}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>Total Hours</dt>
                <dd className="font-semibold">{summary.totalHours.toFixed(1)} h</dd>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <dt>Range</dt>
                <dd>
                  {summary.range.start} → {summary.range.end}
                </dd>
              </div>
            </dl>
          </div>
          <div className="glass-panel">
            <h3 className="text-base font-semibold text-slate-700 dark:text-slate-100">Today&apos;s Timeline</h3>
            {todayStatus && 'date' in todayStatus ? (
              <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>Check-in: {todayStatus.checkInTime ? new Date(todayStatus.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</li>
                <li>Check-out: {todayStatus.checkOutTime ? new Date(todayStatus.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</li>
                <li>Total Hours: {todayStatus.totalHours ? `${todayStatus.totalHours.toFixed(2)} h` : '—'}</li>
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">You have not marked attendance today.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
