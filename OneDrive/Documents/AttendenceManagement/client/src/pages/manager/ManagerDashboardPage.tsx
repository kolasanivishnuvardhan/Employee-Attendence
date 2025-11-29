import { useQuery } from '@tanstack/react-query';
import { StatCard } from '../../components/cards/StatCard';
import { TrendChart } from '../../components/charts/TrendChart';
import { DepartmentChart } from '../../components/charts/DepartmentChart';
import { dashboardApi, managerAttendanceApi } from '../../services/attendanceService';

export const ManagerDashboardPage = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['manager-dashboard'],
    queryFn: async () => (await dashboardApi.manager()).data,
  });

  const absentQuery = useQuery({
    queryKey: ['manager-absent-today'],
    queryFn: async () => (await managerAttendanceApi.absentToday()).data,
    staleTime: 60_000,
  });

  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading manager dashboard…</p>;
  }

  if (isError || !data) {
    return <p className="text-sm text-rose-600">Unable to load dashboard insights.</p>;
  }

  const { todaySummary, totalEmployees, weeklyTrend, departmentSplit } = data;
  const weeklyTrendTotal = weeklyTrend.reduce((acc, point) => acc + point.present, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Employees" value={totalEmployees} helper="Across Tap Academy" />
        <StatCard label="Present today" value={todaySummary.present} helper="Marked present" />
        <StatCard label="Late today" value={todaySummary.late} helper="Arrivals after 09:30" tone={todaySummary.late ? 'negative' : 'default'} />
        <StatCard label="Half day" value={todaySummary.halfDay} helper="<4h logged" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TrendChart data={weeklyTrend} />
        <DepartmentChart data={departmentSplit} />
      </div>

      <div className="glass-panel">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Live attendance pulse</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Use this snapshot before standups or payroll exports.</p>
        <dl className="mt-4 grid gap-4 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Absent today</dt>
            <dd className="text-2xl font-semibold text-slate-800 dark:text-white">{todaySummary.absent}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Check-ins last 7 days</dt>
            <dd className="text-2xl font-semibold text-slate-800 dark:text-white">{weeklyTrendTotal}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Departments tracked</dt>
            <dd className="text-2xl font-semibold text-slate-800 dark:text-white">{departmentSplit.length}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Data freshness</dt>
            <dd className="text-2xl font-semibold text-slate-800 dark:text-white">Realtime</dd>
          </div>
        </dl>
        <div className="mt-6 rounded-2xl border border-white/40 bg-white/50 p-4 shadow-inner backdrop-blur dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-100">Absent employees</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Auto-detected from today&apos;s attendance</p>
            </div>
            <span className="rounded-full border border-white/50 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
              {absentQuery.data?.length ?? 0}
            </span>
          </div>
          {absentQuery.isLoading && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Identifying absentees…</p>}
          {absentQuery.isError && <p className="mt-4 text-sm text-rose-500">Unable to fetch absent employees.</p>}
          {!absentQuery.isLoading && !absentQuery.isError && (
            absentQuery.data && absentQuery.data.length > 0 ? (
              <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {absentQuery.data.map((employee) => (
                  <li key={employee.employeeId} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/40 bg-white/70 px-3 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white">{employee.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{employee.employeeId}</p>
                    </div>
                    <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                      <p>{employee.department ?? '—'}</p>
                      <p className="uppercase tracking-wide text-rose-500">{employee.status}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-emerald-600 dark:text-emerald-400">Great news — no one is absent right now.</p>
            )
          )}
        </div>
      </div>
    </div>
  );
};
