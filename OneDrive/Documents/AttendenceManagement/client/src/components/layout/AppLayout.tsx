import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Clock, LayoutDashboard, LogOut, Users, Calendar, FileSpreadsheet, History, Menu, X } from 'lucide-react';
import { useAuth, useAuthActions } from '../../features/auth/hooks';
import { ThemeToggle } from '../common/ThemeToggle';

interface AppLayoutProps {
  children: ReactNode;
}

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
}

const employeeNav: NavItem[] = [
  { label: 'Dashboard', to: '/employee/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Mark Attendance', to: '/employee/mark', icon: <Clock size={18} /> },
  { label: 'History', to: '/employee/history', icon: <History size={18} /> },
  { label: 'Profile', to: '/employee/profile', icon: <Users size={18} /> },
];

const managerNav: NavItem[] = [
  { label: 'Dashboard', to: '/manager/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'All Attendance', to: '/manager/attendance', icon: <Users size={18} /> },
  { label: 'Team Calendar', to: '/manager/calendar', icon: <Calendar size={18} /> },
  { label: 'Reports', to: '/manager/reports', icon: <FileSpreadsheet size={18} /> },
];

export const AppLayout = ({ children }: AppLayoutProps) => {
  const { user } = useAuth();
  const { logout: logoutAction } = useAuthActions();
  const navigate = useNavigate();
  const navigation = user?.role === 'manager' ? managerNav : employeeNav;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-brand to-brand-dark text-white shadow-card'
        : 'text-slate-600 hover:bg-white/30 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
    }`;

  const handleLogout = () => {
    logoutAction();
    navigate('/auth/login');
    setMobileNavOpen(false);
  };

  return (
    <>
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-40" aria-hidden>
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/20" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-600/20" />
      </div>
      <div className="relative z-10 flex min-h-screen">
        <aside className="glass-panel hidden min-h-screen w-72 flex-col px-0 lg:flex">
          <div className="border-b border-white/30 px-6 py-8 dark:border-slate-800/60">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Tap Academy</p>
            <h1 className="mt-2 text-2xl font-semibold">PresenceIQ</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.department ?? 'Smart Workforce Intelligence'}</p>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={navLinkClasses}
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="px-4 pb-6">
            <ThemeToggle variant="pill" className="w-full justify-center" label="Toggle dark mode" />
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/40 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:bg-slate-900"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </aside>

        <main className="flex-1">
          <header className="sticky top-0 z-20 border-b border-white/30 bg-white/60 px-4 py-4 backdrop-blur-lg dark:border-slate-800/60 dark:bg-slate-950/50 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Welcome back</p>
                <h2 className="text-xl font-semibold">{user?.name ?? 'Guest'}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/50 bg-white/70 text-slate-600 shadow-sm transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 lg:hidden"
                >
                  <Menu size={18} />
                  <span className="sr-only">Open navigation</span>
                </button>
                <ThemeToggle className="flex" />
                <div className="text-left sm:text-right">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user?.employeeId}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user?.role?.toUpperCase()}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/10 font-semibold text-brand dark:bg-brand/20 dark:text-white">
                  {user?.name?.[0] ?? '?'}
                </div>
              </div>
            </div>
          </header>
          <div className="px-4 py-6 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-6xl space-y-6">{children}</div>
          </div>
        </main>
      </div>
    </div>
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col rounded-r-3xl border border-white/20 bg-gradient-to-b from-white/90 via-white/80 to-white/60 p-6 shadow-2xl dark:border-slate-800/70 dark:from-slate-950/95 dark:via-slate-900/90 dark:to-slate-900/70">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Tap Academy</p>
                <p className="text-lg font-semibold">PresenceIQ</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/40 bg-white/70 text-slate-600 shadow-sm transition hover:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200"
              >
                <X size={18} />
                <span className="sr-only">Close navigation</span>
              </button>
            </div>
            <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
              {navigation.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClasses} onClick={() => setMobileNavOpen(false)}>
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="space-y-3 pt-4">
              <ThemeToggle variant="pill" className="w-full justify-center" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/40 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-100"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
