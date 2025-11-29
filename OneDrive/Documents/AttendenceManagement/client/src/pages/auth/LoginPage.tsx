import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../../services/attendanceService';
import { useAuthActions } from '../../features/auth/hooks';
import { Eye, EyeOff } from 'lucide-react';
import { ThemeToggle } from '../../components/common/ThemeToggle';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthActions();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => authApi.login(values.email, values.password),
    onSuccess: (response) => {
      login(response.data.token, response.data.user);
      navigate(response.data.user.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard');
    },
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4 py-12 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100 sm:px-8">
      <div className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-40" aria-hidden>
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-500/20" />
        <div className="absolute right-10 top-32 h-80 w-80 rounded-full bg-indigo-200/50 blur-3xl dark:bg-indigo-600/30" />
      </div>
      <div className="absolute right-6 top-6 z-20">
        <ThemeToggle variant="pill" />
      </div>
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-2">
        <div className="glass-panel flex min-h-[520px] flex-col justify-between space-y-6 bg-gradient-to-br from-white/40 via-white/60 to-white/30 p-8 dark:from-slate-900/70 dark:via-slate-950/60 dark:to-slate-900/40 sm:p-10">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">Tap Academy</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight">PresenceIQ keeps your hybrid workforce in sync.</h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
              Log in to mark attendance, review insights, and orchestrate teams across every office or remote hub.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-brand" />Realtime dashboard updates</li>
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-teal-400" />Offline-friendly check-in queue</li>
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-400" />Manager-grade reporting suite</li>
          </ul>
        </div>
        <div className="glass-panel p-8 sm:p-10">
          <div>
            <h2 className="text-2xl font-semibold">Sign in to PresenceIQ</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Track attendance and stay in sync with your team.</p>
          </div>
          <form className="mt-8 space-y-5" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Email</label>
              <input
                type="email"
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/80 px-4 py-2.5 text-sm text-slate-800 shadow-inner focus:border-brand focus:outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100"
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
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

            {mutation.isError && <p className="text-sm text-rose-400">Unable to login. Please check your credentials.</p>}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="pill-button w-full bg-gradient-to-r from-brand to-brand-dark text-white shadow-lg shadow-brand/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Need an account?{' '}
            <Link className="font-semibold text-brand dark:text-brand-light" to="/auth/register">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
