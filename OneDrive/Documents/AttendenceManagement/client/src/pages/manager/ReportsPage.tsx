import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { managerAttendanceApi } from '../../services/attendanceService';
import { StatCard } from '../../components/cards/StatCard';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { resetReportFilter, setReportFilter, setLastReportExport } from '../../features/manager/managerSlice';
import type { ReportFilter } from '../../types';

export const ReportsPage = () => {
  const dispatch = useAppDispatch();
  const { reportFilter, lastReportExport } = useAppSelector((state) => state.manager);
  const [toast, setToast] = useState<string | null>(null);

  const summaryQuery = useQuery({
    queryKey: ['manager-summary'],
    queryFn: async () => (await managerAttendanceApi.summary()).data,
  });

  const exportMutation = useMutation({
    mutationFn: async () => (await managerAttendanceApi.exportCsv(reportFilter)).data,
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'attendance-report.csv';
      anchor.click();
      URL.revokeObjectURL(url);
      setToast('Report exported successfully.');
      dispatch(setLastReportExport(new Date().toISOString()));
    },
    onError: () => setToast('Unable to export CSV. Please retry.'),
  });

  const handleChange = (field: keyof ReportFilter, value: string) => {
    const trimmed = value.trim();
    dispatch(setReportFilter({ ...reportFilter, [field]: trimmed || undefined }));
  };

  const summary = summaryQuery.data;

  return (
    <div className="space-y-6">
      {toast && <div className="glass-muted text-sm text-slate-600 dark:text-slate-200">{toast}</div>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Reports & exports</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Generate CSVs tailored to payroll or audit needs.</p>
        </div>
        <button
          type="button"
          className="pill-button border border-white/40 bg-white/70 text-slate-700 shadow hover:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
          onClick={() => dispatch(resetReportFilter())}
        >
          Reset filters
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total employees" value={summary?.totalEmployees ?? '—'} helper="Synced from HRIS" />
        <StatCard label="Monthly present" value={summary?.monthSummary.present ?? '—'} helper="Current month" />
        <StatCard label="Monthly late" value={summary?.monthSummary.late ?? '—'} helper="Auto-detected" tone={summary && summary.monthSummary.late ? 'negative' : 'default'} />
        <StatCard label="Monthly hours" value={summary ? `${summary.monthSummary.totalHours.toFixed(1)} h` : '—'} helper="All employees" />
      </div>

      <div className="glass-panel grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Employee ID
          <input
            className="mt-2 w-full rounded-2xl border border-white/40 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            placeholder="EMP002"
            value={reportFilter.employeeId ?? ''}
            onChange={(event) => handleChange('employeeId', event.target.value)}
          />
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Department
          <input
            className="mt-2 w-full rounded-2xl border border-white/40 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            placeholder="Engineering"
            value={reportFilter.department ?? ''}
            onChange={(event) => handleChange('department', event.target.value)}
          />
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Status
          <select
            className="mt-2 w-full rounded-2xl border border-white/40 bg-white/70 px-3 py-2 text-sm capitalize text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            value={reportFilter.status ?? ''}
            onChange={(event) => handleChange('status', event.target.value)}
          >
            <option value="">Any</option>
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="half-day">Half day</option>
            <option value="absent">Absent</option>
          </select>
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Start date
          <input
            type="date"
            className="mt-2 w-full rounded-2xl border border-white/40 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            value={reportFilter.startDate ?? ''}
            onChange={(event) => handleChange('startDate', event.target.value)}
          />
        </label>
        <label className="text-sm text-slate-600 dark:text-slate-300">
          End date
          <input
            type="date"
            className="mt-2 w-full rounded-2xl border border-white/40 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            value={reportFilter.endDate ?? ''}
            onChange={(event) => handleChange('endDate', event.target.value)}
          />
        </label>
      </div>

      <div className="glass-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">CSV export</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Applies the filters above.</p>
            {lastReportExport && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Last export: {new Date(lastReportExport).toLocaleString()}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => exportMutation.mutate()}
            className="pill-button bg-gradient-to-r from-brand to-brand-dark text-white shadow-lg shadow-brand/30 disabled:opacity-60"
            disabled={exportMutation.isPending}
          >
            {exportMutation.isPending ? 'Generating…' : 'Download CSV'}
          </button>
        </div>
        {summaryQuery.isLoading && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading summary…</p>}
      </div>
    </div>
  );
};
