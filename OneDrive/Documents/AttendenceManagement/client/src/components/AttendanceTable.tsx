import type { AttendanceRecord } from '../types';

interface Props {
  records: AttendanceRecord[];
}

export const AttendanceTable = ({ records }: Props) => (
  <div className="glass-panel overflow-x-auto p-0">
    <table className="min-w-full divide-y divide-white/40 text-sm dark:divide-slate-800">
      <thead className="bg-white/60 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
        <tr>
          <th className="px-4 py-3">Date</th>
          <th className="px-4 py-3">Status</th>
          <th className="px-4 py-3">Check In</th>
          <th className="px-4 py-3">Check Out</th>
          <th className="px-4 py-3">Total Hours</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-white/30 bg-transparent dark:divide-slate-800">
        {records.map((record) => (
          <tr key={record._id ?? record.date}>
            <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-100">{new Date(record.date).toLocaleDateString()}</td>
            <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">{record.status}</td>
            <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
            <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
            <td className="px-4 py-3 text-slate-600 dark:text-slate-200">{record.totalHours ? `${record.totalHours.toFixed(2)}h` : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
