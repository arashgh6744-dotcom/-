'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, UserPlus, AlertCircle } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { z } from 'zod';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
    email: z.string().trim().min(1, 'ایمیل را وارد کنید.').email('ایمیل وارد شده معتبر نیست.'),
    phone: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || /^09\d{9}$/.test(v), 'شماره موبایل معتبر نیست. (مثال: ۰۹۱۲۳۴۵۶۷۸۹)'),
    password: z.string().min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد.'),
    confirmPassword: z.string().min(1, 'تکرار رمز عبور را وارد کنید.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'تکرار رمز عبور با رمز عبور یکسان نیست.',
    path: ['confirmPassword'],
  });

export function RegisterForm({ next }: { next?: string }) {
  const router = useRouter();
  const { refreshCart } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.');
      return;
    }
    setFieldError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone ?? '',
          password: parsed.data.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setApiError(data.error ?? 'ثبت‌نام ممکن نشد. لطفاً دوباره تلاش کنید.');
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
        <h1 className="text-2xl font-bold text-brand-ink">ساخت حساب کاربری</h1>
        <p className="mt-2 text-sm leading-7 text-brand-muted">
          در چند ثانیه عضو آرومیست شوید و از اولین خرید لذت ببرید.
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
        <label className="label" htmlFor="reg-name">
          نام و نام خانوادگی
        </label>
        <input
          id="reg-name"
          type="text"
          autoComplete="name"
          className="field"
          placeholder="مثلاً سارا محمدی"
          value={form.name}
          onChange={set('name')}
          disabled={loading}
        />
      </div>

      <div>
        <label className="label" htmlFor="reg-email">
          ایمیل
        </label>
        <input
          id="reg-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          className="field text-left"
          placeholder="you@example.com"
          value={form.email}
          onChange={set('email')}
          disabled={loading}
        />
      </div>

      <div>
        <label className="label" htmlFor="reg-phone">
          شماره موبایل <span className="font-normal text-brand-muted">(اختیاری)</span>
        </label>
        <input
          id="reg-phone"
          type="tel"
          dir="ltr"
          inputMode="numeric"
          autoComplete="tel"
          className="field text-left"
          placeholder="09123456789"
          value={form.phone}
          onChange={set('phone')}
          disabled={loading}
        />
      </div>

      <div>
        <label className="label" htmlFor="reg-password">
          رمز عبور
        </label>
        <input
          id="reg-password"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          className="field text-left"
          placeholder="حداقل ۸ کاراکتر"
          value={form.password}
          onChange={set('password')}
          disabled={loading}
        />
      </div>

      <div>
        <label className="label" htmlFor="reg-confirm">
          تکرار رمز عبور
        </label>
        <input
          id="reg-confirm"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          className="field text-left"
          placeholder="••••••••"
          value={form.confirmPassword}
          onChange={set('confirmPassword')}
          disabled={loading}
        />
      </div>

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
        {loading ? 'در حال ثبت‌نام…' : 'ثبت‌نام'}
      </button>

      <p className="text-center text-sm leading-7 text-brand-muted">
        قبلاً ثبت‌نام کرده‌اید؟{' '}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}
          className="font-semibold text-brand-deep transition hover:text-brand-orange"
        >
          وارد شوید
        </Link>
      </p>
    </form>
  );
}