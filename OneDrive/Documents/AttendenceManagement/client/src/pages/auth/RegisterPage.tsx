import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../services/attendanceService';
import { useAuthActions } from '../../features/auth/hooks';
import { Eye, EyeOff } from 'lucide-react';
import { ThemeToggle } from '../../components/common/ThemeToggle';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please provide a valid email address'),
  employeeId: z.string().min(3, 'Employee ID must be at least 3 characters'),
  department: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormValues = z.infer<typeof schema>;

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthActions();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', employeeId: '', department: '', password: '' } });

  const mutation = useMutation({
    mutationFn: (payload: FormValues) => authApi.register(payload),
    onSuccess: (response) => {
      login(response.data.token, response.data.user);
      navigate(response.data.user.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard');
    },
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4 py-12 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100 sm:px-8">
      <div className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-40" aria-hidden>
        <div className="absolute left-10 top-20 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl dark:bg-rose-500/20" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-sky-200/50 blur-3xl dark:bg-sky-600/30" />
      </div>
      <div className="absolute right-6 top-6 z-20">
        <ThemeToggle variant="pill" />
      </div>
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel space-y-6 bg-gradient-to-br from-white/50 via-white/70 to-white/40 p-8 dark:from-slate-900/70 dark:via-slate-950/60 dark:to-slate-900/40 sm:p-10">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">Tap Academy</p>
          <h1 className="text-4xl font-semibold leading-tight">Create your workforce identity</h1>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Register as an employee to start marking attendance or onboard as a manager for team-wide visibility. PresenceIQ keeps a single source of truth.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/40 bg-white/60 p-4 text-sm text-slate-600 shadow-inner dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-white">Employee perks</p>
              <ul className="mt-2 space-y-1">
                <li>• Quick check-in/out workflow</li>
                <li>• Offline queue for actions</li>
                <li>• Personal analytics</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-white/40 bg-white/60 p-4 text-sm text-slate-600 shadow-inner dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-white">Manager suite</p>
              <ul className="mt-2 space-y-1">
                <li>• Live dashboards & alerts</li>
                <li>• CSV exports for payroll</li>
                <li>• Calendar-based drilldowns</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="glass-panel p-8 sm:p-10">
          <div>
            <h2 className="text-2xl font-semibold">Create an account</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">We will take you to your respective dashboard after onboarding.</p>
          </div>
          <form className="mt-8 space-y-5" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Full Name</label>
              <input
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/80 px-4 py-2.5 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                {...register('name')}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Email</label>
              <input
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/80 px-4 py-2.5 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Employee ID</label>
                <input
                  className="mt-2 w-full rounded-2xl border border-white/40 bg-white/80 px-4 py-2.5 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                  {...register('employeeId')}
                />
                {errors.employeeId && <p className="mt-1 text-xs text-rose-400">{errors.employeeId.message}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Department</label>
                <input
                  className="mt-2 w-full rounded-2xl border border-white/40 bg-white/80 px-4 py-2.5 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                  {...register('department')}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Password</label>
              <div className="relative mt-2">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-2xl border border-white/40 bg-white/80 px-4 py-2.5 pr-12 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-200"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
            </div>
            {mutation.isError && <p className="text-sm text-rose-400">Unable to register. Please verify your details.</p>}
            <button type="submit" className="pill-button w-full bg-gradient-to-r from-brand to-brand-dark text-white shadow-lg shadow-brand/30 disabled:opacity-60" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating account…' : 'Create account'}
            </button>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Already onboarded?{' '}
              <Link className="font-semibold text-brand dark:text-brand-light" to="/auth/login">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
