import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { managerAttendanceApi } from '../../services/attendanceService';
import { AttendanceCalendar } from '../../components/AttendanceCalendar';
import { AttendanceTable } from '../../components/AttendanceTable';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setSelectedEmployeeId } from '../../features/manager/managerSlice';

const now = new Date();
const defaultMonth = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;

export const CalendarPage = () => {
  const dispatch = useAppDispatch();
  const { selectedEmployeeId } = useAppSelector((state) => state.manager);
  const [employeeInput, setEmployeeInput] = useState(selectedEmployeeId ?? '');
  const [monthValue, setMonthValue] = useState(defaultMonth);

  const historyQuery = useQuery({
    queryKey: ['manager-calendar', selectedEmployeeId, monthValue],
    queryFn: async () => {
      if (!selectedEmployeeId) return [];
      const [yearStr, monthStr] = monthValue.split('-');
      const params = Number.isNaN(Number(monthStr))
        ? undefined
        : { month: Number(monthStr), year: Number(yearStr) };
      return (await managerAttendanceApi.employee(selectedEmployeeId, params)).data;
    },
    enabled: Boolean(selectedEmployeeId),
  });

  const submitSelection = (event: React.FormEvent) => {
    event.preventDefault();
    dispatch(setSelectedEmployeeId(employeeInput));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Team calendar view</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Search an employee ID to visualize their month.</p>
        </div>
        <form className="flex flex-wrap items-center gap-3" onSubmit={submitSelection}>
          <input
            className="rounded-2xl border border-white/40 bg-white/70 px-4 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            placeholder="EMP001"
            value={employeeInput}
            onChange={(event) => setEmployeeInput(event.target.value)}
          />
          <input
            type="month"
            className="rounded-2xl border border-white/40 bg-white/70 px-4 py-2 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
            value={monthValue}
            onChange={(event) => setMonthValue(event.target.value)}
          />
          <button
            type="submit"
            className="rounded-2xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm"
          >
            Load calendar
          </button>
        </form>
      </div>

      {!selectedEmployeeId && <p className="text-sm text-slate-500 dark:text-slate-400">Enter an employee ID to visualize attendance.</p>}

      {selectedEmployeeId && (
        <>
          {historyQuery.isLoading && <p className="text-sm text-slate-500 dark:text-slate-400">Loading calendar…</p>}
          {historyQuery.isError && <p className="text-sm text-rose-500">Unable to fetch calendar data.</p>}
          {!historyQuery.isLoading && !historyQuery.isError && (
            <div className="space-y-4">
              <AttendanceCalendar records={historyQuery.data ?? []} />
              <AttendanceTable records={historyQuery.data ?? []} />
            </div>
          )}
        </>
      )}
    </div>
  );
};
