'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, KeyRound, AlertCircle, CheckCircle2, LogOut } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { z } from 'zod';

const passwordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'رمز عبور فعلی را وارد کنید.'),
    newPassword: z.string().min(8, 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.'),
    confirmPassword: z.string().min(1, 'تکرار رمز عبور جدید را وارد کنید.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'تکرار رمز عبور با رمز عبور جدید یکسان نیست.',
    path: ['confirmPassword'],
  });

export function PasswordForm() {
  const router = useRouter();
  const { notify } = useStore();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = passwordFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/account/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: parsed.data.currentPassword,
          newPassword: parsed.data.newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'تغییر رمز عبور ممکن نشد.');
        return;
      }
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess('رمز عبور شما با موفقیت تغییر کرد.');
      notify('رمز عبور با موفقیت تغییر کرد.');
    } catch {
      setError('خطای شبکه. لطفاً اتصال خود را بررسی کنید.');
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={onSubmit} noValidate className="card flex flex-col gap-5 p-5 md:p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
          <KeyRound className="size-4 text-brand-deep" />
          تغییر رمز عبور
        </h2>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2 className="size-4 shrink-0" />
            {success}
          </div>
        )}

        <div className="grid gap-4">
          <div>
            <label className="label" htmlFor="current-password">
              رمز عبور فعلی
            </label>
            <input
              id="current-password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              className="field text-left"
              placeholder="••••••••"
              value={form.currentPassword}
              onChange={set('currentPassword')}
              disabled={loading}
            />
          </div>
          <div>
            <label className="label" htmlFor="new-password">
              رمز عبور جدید
            </label>
            <input
              id="new-password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              className="field text-left"
              placeholder="حداقل ۸ کاراکتر"
              value={form.newPassword}
              onChange={set('newPassword')}
              disabled={loading}
            />
          </div>
          <div>
            <label className="label" htmlFor="confirm-password">
              تکرار رمز عبور جدید
            </label>
            <input
              id="confirm-password"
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
        </div>

        <button type="submit" className="btn btn-primary self-start px-6" disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
          {loading ? 'در حال تغییر…' : 'تغییر رمز عبور'}
        </button>
      </form>

      <section className="card flex flex-wrap items-center justify-between gap-4 border-rose-100 p-5">
        <div>
          <h2 className="text-base font-bold text-brand-ink">خروج از حساب کاربری</h2>
          <p className="mt-1 text-sm leading-7 text-brand-muted">
            از این دستگاه خارج می‌شوید؛ هر زمان دوباره می‌توانید وارد شوید.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="btn bg-brand-red px-6 text-white hover:opacity-90"
        >
          {loggingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
          {loggingOut ? 'در حال خروج…' : 'خروج'}
        </button>
      </section>
    </div>
  );
}