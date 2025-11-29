import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AttendanceCalendar } from '../../components/AttendanceCalendar';
import { AttendanceTable } from '../../components/AttendanceTable';
import { StatCard } from '../../components/cards/StatCard';
import { employeeAttendanceApi } from '../../services/attendanceService';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setHistoryFilter } from '../../features/attendance/attendanceSlice';

export const AttendanceHistoryPage = () => {
  const dispatch = useAppDispatch();
  const { historyFilter } = useAppSelector((state) => state.attendance);
  const monthControlValue = `${historyFilter.year}-${historyFilter.month.toString().padStart(2, '0')}`;

  const historyQuery = useQuery({
    queryKey: ['employee-history', historyFilter.month, historyFilter.year],
    queryFn: async () => (await employeeAttendanceApi.history({ month: historyFilter.month, year: historyFilter.year })).data,
  });

  const summaryQuery = useQuery({
    queryKey: ['employee-summary', historyFilter.month, historyFilter.year],
    queryFn: async () => (await employeeAttendanceApi.summary({ month: historyFilter.month, year: historyFilter.year })).data,
  });

  const records = historyQuery.data ?? [];
  const summary = summaryQuery.data;

  const workingDays = useMemo(() => {
    if (!summary) return 0;
    return summary.present + summary.late + summary.halfDay + summary.absent;
  }, [summary]);

  const handleMonthChange = (value: string) => {
    if (!value) return;
    const [yearStr, monthStr] = value.split('-');
    const nextMonth = Number(monthStr);
    const nextYear = Number(yearStr);
    if (Number.isFinite(nextMonth) && Number.isFinite(nextYear)) {
      dispatch(setHistoryFilter({ month: nextMonth, year: nextYear }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Attendance history</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Dive into your detailed timeline, calendar, and summaries.</p>
        </div>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Month
          <input
            type="month"
            value={monthControlValue}
            onChange={(event) => handleMonthChange(event.target.value)}
            className="ml-2 rounded-2xl border border-white/40 bg-white/60 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Present" value={summary?.present ?? '—'} helper="Days in selected month" />
        <StatCard label="Late" value={summary?.late ?? '—'} helper="Auto-detected" tone={summary && summary.late > 0 ? 'negative' : 'default'} />
        <StatCard label="Half Days" value={summary?.halfDay ?? '—'} helper="<4 hour shifts" />
        <StatCard label="Absences" value={summary?.absent ?? '—'} helper="Weekdays without check-in" tone={summary && summary.absent > 0 ? 'negative' : 'default'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceCalendar records={records} month={historyFilter.month} year={historyFilter.year} />
        <div className="glass-panel">
          <h3 className="text-base font-semibold text-slate-700 dark:text-slate-100">Working days snapshot</h3>
          <dl className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between">
              <dt>Total working days</dt>
              <dd className="font-semibold">{workingDays || '—'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Total hours logged</dt>
              <dd className="font-semibold">{summary ? `${summary.totalHours.toFixed(1)} h` : '—'}</dd>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <dt>Range</dt>
              <dd>
                {summary ? `${summary.range.start} → ${summary.range.end}` : '—'}
              </dd>
            </div>
          </dl>
          {(historyQuery.isLoading || summaryQuery.isLoading) && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading records…</p>}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-100">Timeline</h3>
        {historyQuery.isError ? (
          <p className="text-sm text-rose-500">Unable to fetch history. Please retry.</p>
        ) : records.length ? (
          <AttendanceTable records={records} />
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">No records available for this range.</p>
        )}
      </div>
    </div>
  );
};
