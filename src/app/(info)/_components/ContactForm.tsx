'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const SUBJECTS = [
  { value: 'consult', label: 'مشاورهٔ انتخاب عطر' },
  { value: 'order', label: 'پیگیری سفارش' },
  { value: 'authenticity', label: 'اصالت و سلامت کالا' },
  { value: 'return', label: 'بازگشت یا تعویض' },
  { value: 'cooperation', label: 'همکاری و عمده‌فروشی' },
  { value: 'other', label: 'سایر موارد' },
] as const;

type FieldName = 'name' | 'email' | 'phone' | 'subject' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** Persian/Arabic digits typed on a Persian keyboard are normalised before validation. */
function normalizePhone(input: string): string {
  return input
    .trim()
    .replace(/[۰-۹]/g, (digit) => String(FA_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[\s-]/g, '');
}

export function ContactForm() {
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'consult',
    message: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const update = (field: FieldName, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status === 'error') setStatus('idle');
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (values.name.trim().length < 3) next.name = 'نام و نام خانوادگی را کامل وارد کنید.';
    if (!EMAIL_RE.test(values.email.trim())) next.email = 'ایمیل وارد شده معتبر نیست.';
    const phone = normalizePhone(values.phone);
    if (phone && !/^0\d{10}$/.test(phone)) {
      next.phone = 'شمارهٔ موبایل باید با ۰ شروع شود و ۱۱ رقم باشد.';
    }
    if (!values.subject) next.subject = 'موضوع پیام را انتخاب کنید.';
    if (values.message.trim().length < 10) next.message = 'متن پیام باید دست‌کم ۱۰ نویسه باشد.';
    return next;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      setFeedback('لطفاً خطاهای مشخص‌شده را برطرف کنید.');
      return;
    }

    setStatus('loading');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: normalizePhone(values.phone),
          subject: values.subject,
          message: values.message.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string; errors?: Record<string, string> }
        | null;

      if (!response.ok || !data?.ok) {
        if (data?.errors) {
          setErrors(data.errors as FieldErrors);
        }
        setStatus('error');
        setFeedback(data?.message ?? 'ارسال پیام انجام نشد. لطفاً دوباره تلاش کنید.');
        return;
      }

      setStatus('success');
      setFeedback(data.message ?? 'پیام شما ثبت شد. به‌زودی پاسخ می‌دهیم.');
      setValues({ name: '', email: '', phone: '', subject: 'consult', message: '' });
    } catch {
      setStatus('error');
      setFeedback('ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.');
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="card p-5 md:p-7">
      <h2 className="text-[16px] font-bold text-brand-ink md:text-[18px]">فرم تماس</h2>
      <p className="mt-1 text-[11.5px] leading-6 text-brand-muted">
        پیام شما پس از ثبت، در صف پاسخ‌گویی کارشناسان قرار می‌گیرد. پاسخ حداکثر تا یک روز کاری ارسال می‌شود.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="contact-name">
            نام و نام خانوادگی
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            className={cn('field', errors.name && 'border-brand-red')}
            placeholder="مثلاً سارا محمدی"
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <p className="mt-1 text-[11px] text-brand-red">{errors.name}</p>}
        </div>

        <div>
          <label className="label" htmlFor="contact-email">
            ایمیل
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className={cn('field text-start', errors.email && 'border-brand-red')}
            placeholder="name@example.com"
            value={values.email}
            onChange={(event) => update('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="mt-1 text-[11px] text-brand-red">{errors.email}</p>}
        </div>

        <div>
          <label className="label" htmlFor="contact-phone">
            شمارهٔ موبایل <span className="font-normal text-brand-muted">(اختیاری)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            dir="ltr"
            autoComplete="tel"
            className={cn('field text-start num', errors.phone && 'border-brand-red')}
            placeholder="09120000000"
            value={values.phone}
            onChange={(event) => update('phone', event.target.value)}
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <p className="mt-1 text-[11px] text-brand-red">{errors.phone}</p>}
        </div>

        <div>
          <label className="label" htmlFor="contact-subject">
            موضوع پیام
          </label>
          <select
            id="contact-subject"
            name="subject"
            className="field"
            value={values.subject}
            onChange={(event) => update('subject', event.target.value)}
          >
            {SUBJECTS.map((subject) => (
              <option key={subject.value} value={subject.value}>
                {subject.label}
              </option>
            ))}
          </select>
          {errors.subject && <p className="mt-1 text-[11px] text-brand-red">{errors.subject}</p>}
        </div>
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="contact-message">
          متن پیام
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          className={cn('field resize-y leading-7', errors.message && 'border-brand-red')}
          placeholder="پرسش یا درخواست خود را بنویسید…"
          value={values.message}
          onChange={(event) => update('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
        />
        <div className="mt-1 flex items-center justify-between gap-2">
          {errors.message ? (
            <p className="text-[11px] text-brand-red">{errors.message}</p>
          ) : (
            <span className="text-[10.5px] text-brand-muted">حداقل ۱۰ نویسه</span>
          )}
          <span className="text-[10.5px] text-brand-muted num">{values.message.trim().length}</span>
        </div>
      </div>

      {status === 'success' && feedback && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-[11.5px] leading-6 text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {feedback}
        </div>
      )}

      {status === 'error' && feedback && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-[11.5px] leading-6 text-rose-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {feedback}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
          {status === 'loading' ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {status === 'loading' ? 'در حال ارسال…' : 'ارسال پیام'}
        </button>
        <p className="text-[10.5px] leading-5 text-brand-muted">
          اطلاعات شما فقط برای پاسخ‌گویی استفاده می‌شود و در اختیار شخص ثالث قرار نمی‌گیرد.
        </p>
      </div>
    </form>
  );
}
