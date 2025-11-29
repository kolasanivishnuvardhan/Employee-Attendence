import { ResponsiveContainer, BarChart, Bar, Tooltip, XAxis, YAxis } from 'recharts';
import { useTheme } from '../../theme/ThemeProvider';

interface Props {
  data: { _id: string; present: number }[];
}

export const TrendChart = ({ data }: Props) => {
  const { theme } = useTheme();
  const axisColor = theme === 'dark' ? '#cbd5f5' : '#94a3b8';
  const tooltipStyles = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
    borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
    color: theme === 'dark' ? '#e2e8f0' : '#0f172a',
    borderRadius: 12,
    padding: '10px 14px',
  };

  return (
    <div className="glass-panel">
      <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-200">Weekly Attendance Trend</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="_id" stroke={axisColor} fontSize={12} dy={10} tickLine={false} axisLine={{ stroke: axisColor }} />
            <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} tickLine={false} axisLine={{ stroke: axisColor }} />
            <Tooltip cursor={{ fill: theme === 'dark' ? 'rgba(148,163,184,0.15)' : 'rgba(148,163,184,0.2)' }} contentStyle={tooltipStyles} />
            <Bar dataKey="present" fill={theme === 'dark' ? '#60a5fa' : '#2563eb'} radius={[12, 12, 4, 4]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
