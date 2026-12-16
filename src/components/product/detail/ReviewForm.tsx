'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, Lock, Star } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { faNumber } from '@/lib/persian';
import { cn } from '@/lib/utils';

const MAX_BODY = 2000;

/**
 * «ثبت نظر» form — logged-in users only. Submissions go to /api/reviews
 * and land in the PENDING queue; the UI says so explicitly.
 */
export function ReviewForm({ slug, userName }: { slug: string; userName: string | null }) {
  const { notify } = useStore();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!userName) {
    return (
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-brand-canvas text-brand-muted">
          <Lock className="size-5" />
        </span>
        <p className="text-sm font-semibold text-brand-ink">برای ثبت نظر، ابتدا وارد حساب کاربری شوید.</p>
        <p className="text-[12px] text-brand-muted">
          تجربه شما می‌تواند انتخاب رایحه را برای دیگران ساده‌تر کند.
        </p>
        <Link href={`/login?next=/product/${slug}`} className="btn btn-primary mt-1 px-6">
          ورود به آرومیست
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        <span className="grid size-11 place-items-center rounded-full bg-[#EAF5EE] text-brand-green">
          <CheckCircle2 className="size-6" />
        </span>
        <p className="text-sm font-bold text-brand-ink">نظر شما با موفقیت ثبت شد.</p>
        <p className="text-[12.5px] leading-6 text-brand-muted">
          نظر شما پس از بررسی کارشناسان ما منتشر خواهد شد. از اینکه تجربه خود را به اشتراک گذاشتید سپاسگزاریم.
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setRating(0);
            setTitle('');
            setBody('');
            setPros('');
            setCons('');
          }}
          className="btn btn-ghost mt-1 text-[12px]"
        >
          ثبت نظر دیگر
        </button>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating < 1) {
      setError('لطفاً امتیاز خود را با ستاره‌ها مشخص کنید.');
      return;
    }
    if (body.trim().length < 10) {
      setError('متن نظر باید حداقل ۱۰ نویسه باشد.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          rating,
          title: title.trim(),
          body: body.trim(),
          pros: pros.trim(),
          cons: cons.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'ثبت نظر ممکن نشد. لطفاً دوباره تلاش کنید.');
        return;
      }
      setDone(true);
      notify('نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود.');
    } catch {
      setError('خطای شبکه. لطفاً دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-5 md:p-6">
      <p className="text-sm font-bold text-brand-ink">
        ثبت نظر برای این محصول
      </p>
      <p className="mt-1 text-[12px] text-brand-muted">تجربه‌تان از این رایحه چطور بود؟</p>

      {/* interactive stars */}
      <div className="mt-4">
        <span className="label">امتیاز شما</span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="انتخاب امتیاز">
          {[1, 2, 3, 4, 5].map((value) => {
            const filled = value <= (hoverRating || rating);
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${faNumber(value)} ستاره`}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                className="grid size-9 place-items-center rounded-full transition hover:bg-[#FFF5E6]"
              >
                <Star
                  className={cn(
                    'size-6 transition',
                    filled ? 'fill-brand-orange text-brand-orange' : 'text-[#E7E1D6]',
                  )}
                  strokeWidth={1.6}
                />
              </button>
            );
          })}
          {rating > 0 && (
            <span className="ms-2 text-[12px] font-semibold text-brand-deep num">
              {faNumber(rating)} از ۵
            </span>
          )}
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="review-title" className="label">
          عنوان نظر (اختیاری)
        </label>
        <input
          id="review-title"
          className="field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="مثلاً: رایحه‌ای برای شب‌های خاص"
        />
      </div>

      <div className="mt-3">
        <label htmlFor="review-body" className="label">
          متن نظر
        </label>
        <textarea
          id="review-body"
          className="field min-h-28 resize-y"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={MAX_BODY}
          placeholder="ماندگاری، پخش بو و حس این عطر را برای ما بنویسید…"
          required
        />
        <p className="num mt-1 text-end text-[11px] text-brand-muted">
          {faNumber(body.length)} / {faNumber(MAX_BODY)}
        </p>
      </div>

      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="review-pros" className="label">
            نقاط قوت (اختیاری)
          </label>
          <textarea
            id="review-pros"
            className="field min-h-16 resize-y"
            value={pros}
            onChange={(e) => setPros(e.target.value)}
            maxLength={1000}
            placeholder="مثلاً: ماندگاری بالا، شیشه زیبا"
          />
        </div>
        <div>
          <label htmlFor="review-cons" className="label">
            نقاط ضعف (اختیاری)
          </label>
          <textarea
            id="review-cons"
            className="field min-h-16 resize-y"
            value={cons}
            onChange={(e) => setCons(e.target.value)}
            maxLength={1000}
            placeholder="مثلاً: قیمت بالا"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-[#FDF1F1] p-3 text-[12.5px] text-brand-red">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] leading-5 text-brand-muted">
          نظر شما پس از بررسی کارشناسان ما نمایش داده می‌شود.
        </p>
        <button type="submit" disabled={busy} className="btn btn-primary px-8">
          {busy ? 'در حال ثبت…' : 'ثبت نظر'}
        </button>
      </div>
    </form>
  );
}