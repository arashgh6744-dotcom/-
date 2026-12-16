'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'ایمیل را وارد کنید.').email('ایمیل وارد شده معتبر نیست.'),
  password: z.string().min(1, 'رمز عبور را وارد کنید.'),
});

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { refreshCart } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.');
      return;
    }
    setFieldError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setApiError(data.error ?? 'ورود ممکن نشد. لطفاً دوباره تلاش کنید.');
        setLoading(false);
        return;
      }
      await refreshCart();
      router.push(next ?? '/account');
      router.refresh();
    } catch {
      setApiError('خطای شبکه. لطفاً اتصال خود را بررسی کنید.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-brand-ink">ورود به حساب کاربری</h1>
        <p className="mt-2 text-sm leading-7 text-brand-muted">
          خوش آمدید! برای پیگیری سفارش‌ها و ذخیره علاقه‌مندی‌ها وارد شوید.
        </p>
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="size-4 shrink-0" />
          {apiError}
        </div>
      )}
      {fieldError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="size-4 shrink-0" />
          {fieldError}
        </div>
      )}

      <div>
        <label className="label" htmlFor="login-email">
          ایمیل
        </label>
        <input
          id="login-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          className="field text-left"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      <div>
        <label className="label" htmlFor="login-password">
          رمز عبور
        </label>
        <input
          id="login-password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          className="field text-left"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />}
        {loading ? 'در حال ورود…' : 'ورود'}
      </button>

      <p className="text-center text-sm leading-7 text-brand-muted">
        حساب کاربری ندارید؟{' '}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}
          className="font-semibold text-brand-deep transition hover:text-brand-orange"
        >
          ثبت‌نام کنید
        </Link>
      </p>

      <div className="rounded-2xl border border-brand-line bg-brand-canvas px-4 py-3 text-xs leading-6 text-brand-muted">
        <p className="flex items-center gap-1.5 font-semibold text-brand-ink">
          <CheckCircle2 className="size-3.5 text-brand-green" />
          حساب نمونه برای تست
        </p>
        <p className="mt-1" dir="ltr">
          demo@aromist.ir / Demo@1404
        </p>
      </div>
    </form>
  );
}