'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { z } from 'zod';

const profileFormSchema = z.object({
  name: z.string().trim().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  email: z.string().trim().min(1, 'ایمیل را وارد کنید.').email('ایمیل وارد شده معتبر نیست.'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^09\d{9}$/.test(v), 'شماره موبایل معتبر نیست.'),
});

export function ProfileForm({
  initial,
}: {
  initial: { name: string; email: string; phone: string | null };
}) {
  const router = useRouter();
  const { notify } = useStore();
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone ?? '');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = profileFormSchema.safeParse({ name, email, phone });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...parsed.data, phone: parsed.data.phone ?? '' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'ذخیره اطلاعات ممکن نشد.');
        return;
      }
      setSuccess('اطلاعات حساب شما با موفقیت به‌روزرسانی شد.');
      notify('اطلاعات حساب به‌روزرسانی شد.');
      router.refresh();
    } catch {
      setError('خطای شبکه. لطفاً اتصال خود را بررسی کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="card flex flex-col gap-5 p-5 md:p-6">
      <h2 className="text-base font-bold text-brand-ink">اطلاعات شخصی</h2>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="profile-name">
            نام و نام خانوادگی
          </label>
          <input
            id="profile-name"
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
        </div>

        <div>
          <label className="label" htmlFor="profile-email">
            ایمیل
          </label>
          <input
            id="profile-email"
            type="email"
            dir="ltr"
            className="field text-left"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        <div>
          <label className="label" htmlFor="profile-phone">
            شماره موبایل <span className="font-normal text-brand-muted">(اختیاری)</span>
          </label>
          <input
            id="profile-phone"
            type="tel"
            dir="ltr"
            inputMode="numeric"
            className="field text-left"
            placeholder="09123456789"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={loading}
          />
        </div>
      </div>

      <p className="text-xs leading-6 text-brand-muted">
        ایمیل شما برای ورود به حساب و دریافت فاکتورها استفاده می‌شود.
      </p>

      <button type="submit" className="btn btn-primary self-start px-6" disabled={loading}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        {loading ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
      </button>
    </form>
  );
}