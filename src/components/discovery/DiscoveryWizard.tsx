'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { CardProduct } from '@/lib/product-view';
import { toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';
import { DISCOVERY_STEPS, STEP_COUNT, type DiscoveryStep, type StepKey } from './options';

type Answers = {
  gender: string;
  styles: string[];
  season: string;
  occasion: string;
  longevity: string;
  sillage: string;
  budget: string;
  presence: string;
};

const EMPTY_ANSWERS: Answers = {
  gender: '',
  styles: [],
  season: '',
  occasion: '',
  longevity: '',
  sillage: '',
  budget: '',
  presence: '',
};

type Recommendation = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  brandNameFa: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  ratingAvg: number;
  ratingCount: number;
  reasons: string[];
  card: CardProduct;
};

type DiscoveryProfile = {
  genderLabel: string;
  styleLabels: string[];
  seasonLabel: string;
  occasionLabel: string;
  longevityLabel: string;
  sillageLabel: string;
  budgetLabel: string;
  presenceLabel: string;
};

type DiscoveryResponse = {
  ok: boolean;
  relaxed?: boolean;
  note?: string;
  message?: string;
  profile?: DiscoveryProfile;
  results?: Recommendation[];
};

const DOTS = [
  'bg-[#E0A96D]',
  'bg-[#8FBFAA]',
  'bg-[#B08A5A]',
  'bg-[#D98FA8]',
  'bg-[#DFC05A]',
  'bg-[#C97A5B]',
  'bg-[#9A7BA8]',
  'bg-[#7FA6C9]',
  'bg-[#D9B58F]',
  'bg-[#8C6A46]',
];

function isStepAnswered(step: DiscoveryStep, answers: Answers): boolean {
  if (step.multi) return answers[step.key].length > 0;
  return Boolean(answers[step.key]);
}

export function DiscoveryWizard() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [response, setResponse] = useState<DiscoveryResponse | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const step = DISCOVERY_STEPS[stepIndex];
  const progress = Math.round(((stepIndex + 1) / STEP_COUNT) * 100);
  const answered = isStepAnswered(step, answers);
  const isLastStep = stepIndex === STEP_COUNT - 1;

  const scrollToTop = () => {
    if (typeof window === 'undefined') return;
    const top = containerRef.current?.getBoundingClientRect().top ?? 0;
    const target = window.scrollY + top - 90;
    window.scrollTo({ top: Math.max(target, 0), behavior: 'smooth' });
  };

  const setAnswer = (key: StepKey, value: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }) as Answers);
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const toggleOption = (value: string) => {
    if (!step.multi) {
      setAnswer(step.key, value);
      return;
    }
    const current = answers[step.key] as string[];
    if (current.includes(value)) {
      setAnswer(
        step.key,
        current.filter((item) => item !== value),
      );
      return;
    }
    if (step.maxSelect && current.length >= step.maxSelect) return;
    setAnswer(step.key, [...current, value]);
  };

  const submit = async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const response = await fetch('/api/discovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });
      const data = (await response.json().catch(() => null)) as DiscoveryResponse | null;

      if (!response.ok || !data?.ok) {
        setStatus('error');
        setErrorMessage(data?.message ?? 'پردازش پاسخ‌ها انجام نشد. لطفاً دوباره تلاش کنید.');
        return;
      }

      setResponse(data);
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMessage('ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.');
    } finally {
      scrollToTop();
    }
  };

  const goNext = () => {
    if (!answered) return;
    if (isLastStep) {
      void submit();
      return;
    }
    setStepIndex((index) => Math.min(index + 1, STEP_COUNT - 1));
    scrollToTop();
  };

  const goBack = () => {
    if (stepIndex === 0) return;
    setStepIndex((index) => Math.max(index - 1, 0));
    scrollToTop();
  };

  const restart = () => {
    setAnswers(EMPTY_ANSWERS);
    setStepIndex(0);
    setStatus('idle');
    setResponse(null);
    setErrorMessage('');
    scrollToTop();
  };

  const editAnswers = () => {
    setStepIndex(0);
    setStatus('idle');
    scrollToTop();
  };

  /* ------------------------------- results ------------------------------- */
  if (status === 'success' && response?.results) {
    const profile = response.profile;
    const chips = profile
      ? [
          profile.genderLabel,
          ...profile.styleLabels,
          profile.seasonLabel,
          profile.occasionLabel,
          `ماندگاری ${profile.longevityLabel}`,
          `پخش ${profile.sillageLabel}`,
          profile.budgetLabel,
          profile.presenceLabel,
        ]
      : [];

    return (
      <div ref={containerRef} className="scroll-mt-24">
        <div className="relative overflow-hidden rounded-[24px] border border-[#F1E3CB] bg-gradient-to-l from-[#FFF6EA] via-[#FDF3E6] to-[#FDEEF4] p-5 md:p-7">
          <div className="pointer-events-none absolute -start-12 -top-16 size-52 rounded-full bg-white/60 blur-2xl" />
          <div className="relative">
            <p className="eyebrow">
              <Sparkles className="size-3.5" />
              نتیجهٔ آزمون
            </p>
            <h2 className="mt-2 text-[19px] font-bold leading-8 text-brand-ink md:text-[24px]">
              پیشنهاد آرومیست برای شما
            </h2>
            <p className="mt-2 max-w-2xl text-[12px] leading-7 text-[#5a5a5a] md:text-[12.5px]">
              {response.note ??
                'بر اساس پاسخ‌های شما، این عطرها بیشترین هم‌خوانی را با سلیقه، فصل و بودجه‌تان دارند.'}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/80 bg-white/85 px-2.5 py-1 text-[10.5px] font-semibold text-[#6b5c45]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>

        {response.results.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {response.results.map((result) => (
              <div key={result.id} className="flex flex-col">
                <ProductCard product={result.card} />
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {result.reasons.map((reason) => (
                    <li
                      key={reason}
                      className="inline-flex items-start gap-1 rounded-full bg-[#FBF3E6] px-2 py-1 text-[10px] leading-5 text-[#7a5a2a]"
                    >
                      <Check className="mt-0.5 size-2.5 shrink-0 text-brand-deep" />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-[20px] border border-dashed border-brand-line bg-white p-8 text-center">
            <Sparkles className="mx-auto size-8 text-brand-gold" />
            <p className="mt-3 text-[13.5px] font-bold text-brand-ink">
              با این پاسخ‌ها عطری پیدا نکردیم
            </p>
            <p className="mx-auto mt-2 max-w-md text-[12px] leading-6 text-brand-muted">
              ممکن است ترکیب بودجه و سلیقهٔ انتخابی با موجودی فعلی فروشگاه هم‌خوان نباشد. آزمون را با انتخاب
              سبک‌های دیگر یا بودجهٔ بازتر تکرار کنید.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={restart} className="btn btn-dark">
            <RotateCcw className="size-4" />
            شروع دوباره
          </button>
          <Link href="/shop" className="btn btn-primary">
            <ShoppingBag className="size-4" />
            مشاهده فروشگاه
          </Link>
          <button type="button" onClick={editAnswers} className="btn btn-outline">
            ویرایش پاسخ‌ها
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------- loading ------------------------------- */
  if (status === 'loading') {
    return (
      <div ref={containerRef} className="scroll-mt-24">
        <div className="card flex flex-col items-center justify-center gap-3 p-10 text-center">
          <Loader2 className="size-7 animate-spin text-brand-orange" />
          <p className="text-[13px] font-bold text-brand-ink">در حال بررسی کاتالوگ آرومیست…</p>
          <p className="max-w-sm text-[11.5px] leading-6 text-brand-muted">
            پاسخ‌های شما با موجودی واقعی فروشگاه مقایسه می‌شود؛ چند لحظه صبر کنید.
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="skeleton h-64 rounded-[20px]" />
          ))}
        </div>
      </div>
    );
  }

  /* -------------------------------- error -------------------------------- */
  if (status === 'error') {
    return (
      <div ref={containerRef} className="scroll-mt-24">
        <div className="card p-6 text-center md:p-10">
          <TriangleAlert className="mx-auto size-8 text-brand-red" />
          <p className="mt-3 text-[13.5px] font-bold text-brand-ink">پیشنهادها آماده نشد</p>
          <p className="mx-auto mt-2 max-w-md text-[12px] leading-6 text-brand-muted">{errorMessage}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" onClick={() => void submit()} className="btn btn-primary">
              تلاش دوباره
            </button>
            <button type="button" onClick={editAnswers} className="btn btn-outline">
              ویرایش پاسخ‌ها
            </button>
            <button type="button" onClick={restart} className="btn btn-ghost">
              <RotateCcw className="size-4" />
              شروع دوباره
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* --------------------------------- quiz -------------------------------- */
  const currentValues = answers[step.key];

  return (
    <div ref={containerRef} className="scroll-mt-24">
      <div className="card overflow-hidden">
        <div className="border-b border-brand-line bg-[#FCFBF7] px-5 py-4 md:px-7">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">
              <Sparkles className="size-3.5" />
              {step.eyebrow}
            </p>
            <span className="text-[11px] text-brand-muted num">
              گام {toFaDigits(stepIndex + 1)} از {toFaDigits(STEP_COUNT)}
            </span>
          </div>
          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-brand-line"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="پیشرفت آزمون"
          >
            <div
              className="h-full rounded-full bg-brand-orange transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="p-5 md:p-7">
          <h2 className="text-[17px] font-bold leading-8 text-brand-ink md:text-[21px]">{step.question}</h2>
          <p className="mt-1.5 max-w-2xl text-[11.5px] leading-6 text-brand-muted">{step.hint}</p>

          <div
            className={cn(
              'mt-4 grid gap-2.5',
              step.key === 'styles' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
            )}
          >
            {step.options.map((option, index) => {
              const selected = step.multi
                ? (currentValues as string[]).includes(option.value)
                : currentValues === option.value;
              const disabledByLimit =
                step.multi &&
                step.maxSelect !== undefined &&
                !selected &&
                (currentValues as string[]).length >= step.maxSelect;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => toggleOption(option.value)}
                  aria-pressed={selected}
                  disabled={disabledByLimit}
                  className={cn(
                    'flex items-start gap-2.5 rounded-2xl border p-3.5 text-start transition duration-200',
                    selected
                      ? 'border-brand-orange bg-[#FFF7EA] shadow-soft'
                      : 'border-brand-line bg-white hover:border-[#E8D6B6] hover:bg-[#FCFBF7]',
                    disabledByLimit && 'cursor-not-allowed opacity-45 hover:border-brand-line hover:bg-white',
                  )}
                >
                  {option.icon ? (
                    <span
                      className={cn(
                        'grid size-8 shrink-0 place-items-center rounded-full transition',
                        selected ? 'bg-brand-orange text-white' : 'bg-[#FBF3E6] text-brand-deep',
                      )}
                    >
                      <option.icon className="size-4" />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        'mt-1 size-2.5 shrink-0 rounded-full',
                        DOTS[index % DOTS.length],
                        selected && 'ring-2 ring-brand-orange/40',
                      )}
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-brand-ink">
                      {option.label}
                      {selected && <Check className="size-3.5 shrink-0 text-brand-deep" />}
                    </span>
                    {option.hint && (
                      <span className="mt-0.5 block text-[10.5px] leading-5 text-brand-muted">
                        {option.hint}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {step.multi && step.maxSelect && (
            <p className="mt-3 text-[10.5px] text-brand-muted num">
              {(currentValues as string[]).length} از {toFaDigits(step.maxSelect)} انتخاب شده
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={goBack}
              disabled={stepIndex === 0}
              className="btn btn-outline text-[12.5px]"
            >
              <ArrowRight className="size-4" />
              مرحلهٔ قبل
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={!answered}
              className="btn btn-primary text-[12.5px]"
            >
              {isLastStep ? 'دیدن پیشنهادها' : 'مرحلهٔ بعد'}
              {isLastStep ? <Sparkles className="size-4" /> : <ArrowLeft className="size-4" />}
            </button>
          </div>

          {!answered && (
            <p className="mt-3 text-[10.5px] text-brand-muted">
              {step.multi
                ? 'برای ادامه، دست‌کم یک سبک بویایی را انتخاب کنید.'
                : 'برای ادامه، یکی از گزینه‌ها را انتخاب کنید.'}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[10.5px] leading-5 text-brand-muted">
          پاسخ‌های شما ذخیره نمی‌شود؛ فقط برای همین پیشنهاد پردازش می‌شوند.
        </p>
        <button
          type="button"
          onClick={restart}
          className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-muted transition hover:text-brand-deep"
        >
          <RotateCcw className="size-3" />
          شروع دوباره
        </button>
      </div>
    </div>
  );
}
