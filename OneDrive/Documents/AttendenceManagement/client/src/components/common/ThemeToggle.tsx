import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';
import clsx from 'clsx';

interface ThemeToggleProps {
  variant?: 'ghost' | 'pill';
  className?: string;
  label?: string;
}

export const ThemeToggle = ({ variant = 'ghost', className, label }: ThemeToggleProps) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={label ?? 'Toggle dark mode'}
      className={clsx(
        'flex items-center gap-2 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        variant === 'pill'
          ? 'border-white/40 bg-white/70 px-4 py-2 text-sm font-semibold shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100'
          : 'border-transparent bg-slate-200/60 px-3 py-2 text-slate-600 hover:bg-slate-300/60 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-700/60',
        className
      )}
    >
      {isDark ? <Moon size={16} /> : <Sun size={16} />}
      <span className="text-xs font-semibold uppercase tracking-wide">
        {isDark ? 'Dark' : 'Light'}
      </span>
    </button>
  );
};
