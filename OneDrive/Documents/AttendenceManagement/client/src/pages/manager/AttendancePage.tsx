import { useQuery } from '@tanstack/react-query';
import { managerAttendanceApi } from '../../services/attendanceService';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { resetReportFilter, setReportFilter } from '../../features/manager/managerSlice';
import type { ReportFilter } from '../../types';

const statusOptions = [
  { label: 'Any status', value: '' },
  { label: 'Present', value: 'present' },
  { label: 'Late', value: 'late' },
  { label: 'Half day', value: 'half-day' },
  { label: 'Absent', value: 'absent' },
];

export const AttendancePage = () => {
  const dispatch = useAppDispatch();
  const { reportFilter } = useAppSelector((state) => state.manager);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['manager-attendance', reportFilter],
    queryFn: async () => (await managerAttendanceApi.all(reportFilter)).data,
  });

  const handleChange = (field: keyof ReportFilter, value: string) => {
    const nextValue = value.trim();
    dispatch(setReportFilter({ ...reportFilter, [field]: nextValue || undefined }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">All attendance records</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Filter by employee, department, status, or date range.</p>
        </div>
        <button
          type="button"
          className="pill-button border border-white/40 bg-white/70 text-slate-700 shadow hover:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
          onClick={() => dispatch(resetReportFilter())}
        >
          Reset filters
        </button>
      </div>

      <div className="glass-panel grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm text-slate-600 dark:text-slate-300">
          Employee ID
          <input
            className="mt-2 w-full rounded-2xl border border-white/40 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            placeholder="EMP001"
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
            {statusOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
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

      <div className="glass-panel overflow-x-auto p-0">
        {isError && <p className="p-4 text-sm text-rose-500">Unable to fetch records.</p>}
        {isLoading && <p className="p-4 text-sm text-slate-500 dark:text-slate-400">Loading attendance records…</p>}
        {!isLoading && !isError && (
          <table className="min-w-full divide-y divide-white/30 text-sm dark:divide-slate-800">
            <thead className="bg-white/60 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Employee</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Check In</th>
                <th className="px-4 py-3 text-left">Check Out</th>
                <th className="px-4 py-3 text-left">Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/20 bg-transparent dark:divide-slate-800">
              {(data ?? []).map((row) => (
                <tr key={`${row.employee?.employeeId}-${row.date}`}>
                  <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-100">{new Date(row.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-200">
                    <div className="font-semibold">{row.employee?.name ?? '—'}</div>
                    <div className="text-xs text-slate-400 dark:text-slate-500">{row.employee?.employeeId}</div>
                    <div className="text-xs text-slate-400 dark:text-slate-500">{row.employee?.department ?? '—'}</div>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-200">{row.status}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.checkInTime ? new Date(row.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.checkOutTime ? new Date(row.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-200">{row.totalHours ? `${row.totalHours.toFixed(2)} h` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
