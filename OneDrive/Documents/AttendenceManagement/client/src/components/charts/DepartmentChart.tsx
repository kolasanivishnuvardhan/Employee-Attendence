import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { useTheme } from '../../theme/ThemeProvider';

const COLORS = ['#0ea5e9', '#7c3aed', '#2563eb', '#f97316', '#22d3ee', '#facc15'];

interface Props {
  data: { _id: string; count: number }[];
}

export const DepartmentChart = ({ data }: Props) => {
  const { theme } = useTheme();
  const chartData = data.filter((item) => Boolean(item?._id) && item.count > 0);
  const total = chartData.reduce((acc, item) => acc + item.count, 0);

  return (
    <div className="glass-panel">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-200">Department-wise Attendance</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Rolling 7-day engagement</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Total entries</p>
          <p className="text-2xl font-semibold text-slate-800 dark:text-white">{total}</p>
        </div>
      </div>

      <div className="mt-4 h-64">
        {chartData.length ? (
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="_id"
                innerRadius={50}
                outerRadius={95}
                paddingAngle={chartData.length > 1 ? 2 : 0}
                label={({ name, percent = 0 }) => `${name} ${Math.round(percent * 100)}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={entry._id} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [`${value} entries`, 'Attendance']}
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                  borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
                  color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                  borderRadius: 12,
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                wrapperStyle={{ color: theme === 'dark' ? '#cbd5f5' : '#475569' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
            No attendance data in the selected window.
          </div>
        )}
      </div>
    </div>
  );
};
