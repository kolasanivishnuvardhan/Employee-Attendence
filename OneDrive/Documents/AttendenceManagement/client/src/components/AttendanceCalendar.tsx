import { addDays, endOfMonth, format, startOfMonth } from 'date-fns';
import type { AttendanceRecord } from '../types';

interface Props {
  records: AttendanceRecord[];
  month?: number;
  year?: number;
}

const statusColors: Record<string, string> = {
  present: 'border-emerald-200/60 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200',
  late: 'border-amber-200/60 bg-amber-50/70 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200',
  absent: 'border-rose-200/60 bg-rose-50/70 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200',
  'half-day': 'border-orange-200/60 bg-orange-50/70 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/10 dark:text-orange-200',
};

export const AttendanceCalendar = ({ records, month, year }: Props) => {
  const today = new Date();
  const base = new Date(year ?? today.getFullYear(), (month ?? today.getMonth() + 1) - 1, 1);
  const start = startOfMonth(base);
  const end = endOfMonth(base);
  const days: Date[] = [];
  let cursor = start;
  while (cursor <= end) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }

  const recordMap = new Map(records.map((record) => [record.date, record]));

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-200">Monthly Calendar</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{format(base, 'MMMM yyyy')}</p>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-2">
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const record = recordMap.get(key);
          const statusClass = record
            ? statusColors[record.status] ?? 'border-white/30 bg-white/30 text-slate-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-200'
            : 'border-white/30 bg-white/30 text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400';
          return (
            <div key={key} className={`rounded-xl border px-2 py-3 text-center text-xs font-semibold backdrop-blur ${statusClass}`}>
              <p>{format(day, 'd')}</p>
              <p className="text-[10px] font-medium capitalize">{record?.status ?? '—'}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
