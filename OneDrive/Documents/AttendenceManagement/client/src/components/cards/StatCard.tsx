import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: ReactNode;
  tone?: 'default' | 'positive' | 'negative';
}

const tones: Record<NonNullable<StatCardProps['tone']>, string> = {
  default:
    'border-white/40 bg-white/70 text-slate-900 shadow-card dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100',
  positive:
    'border-emerald-200/60 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 text-emerald-900 shadow-card dark:border-emerald-500/40 dark:text-emerald-100',
  negative:
    'border-rose-200/60 bg-gradient-to-br from-rose-500/20 to-rose-500/10 text-rose-900 shadow-card dark:border-rose-500/40 dark:text-rose-100',
};

export const StatCard = ({ label, value, helper, icon, tone = 'default' }: StatCardProps) => (
  <div className={`rounded-3xl p-5 backdrop-blur ${tones[tone]}`}>
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      {icon && <div className="text-slate-400 dark:text-slate-500">{icon}</div>}
    </div>
    <p className="mt-3 text-3xl font-semibold">{value}</p>
    {helper && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helper}</p>}
  </div>
);
