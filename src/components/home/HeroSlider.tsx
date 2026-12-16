'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { BottleArt } from '@/components/product/BottleArt';
import { cn } from '@/lib/utils';

export type HeroSlide = {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string | null;
  imageMobile: string | null;
  tone: string;
  seeds: [string, string];
};

const TONES: Record<string, string> = {
  orange: 'from-[#FFF6EA] via-[#FDE7C9] to-[#F9DCE6]',
  pink: 'from-[#FDEDF3] via-[#F8DDE7] to-[#FBEEDC]',
  gold: 'from-[#FBF3E2] via-[#F5E5C6] to-[#F9E9D6]',
};

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [paused, count]);

  if (count === 0) return null;

  return (
    <section className="shell pt-4 md:pt-6">
      <div
        className="relative overflow-hidden rounded-[26px] border border-white/60 shadow-[0_30px_80px_-60px_rgba(37,37,37,0.55)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
          setPaused(true);
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const delta = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(delta) > 48) go(delta > 0 ? index - 1 : index + 1);
          touchX.current = null;
          setPaused(false);
        }}
        aria-roledescription="carousel"
        aria-label="پیشنهادهای ویژه آرومیست"
      >
        <div className="relative h-[440px] w-full sm:h-[460px] md:h-[520px]">
          {slides.map((s, i) => {
            const active = i === index;
            return (
              <article
                key={s.id}
                aria-hidden={!active}
                className={cn(
                  'absolute inset-0 bg-gradient-to-br transition-opacity duration-700',
                  TONES[s.tone] ?? TONES.orange,
                  active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
                )}
              >
                <div className="absolute -end-16 -top-24 size-72 rounded-full bg-white/45 blur-2xl" />
                <div className="absolute -bottom-24 start-1/3 size-80 rounded-full bg-white/30 blur-3xl" />

                <div className="relative grid h-full grid-cols-1 items-center gap-4 px-6 py-8 sm:px-10 md:grid-cols-2 md:px-14">
                  <div className={cn('max-w-lg', active && 'animate-fade-up')}>
                    {s.badge && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#8a4b12] backdrop-blur">
                        <Sparkles className="size-3" />
                        {s.badge}
                      </span>
                    )}
                    <h1 className="mt-3 text-[26px] font-bold leading-[1.5] text-[#231a10] sm:text-[32px] md:text-[40px] md:leading-[1.4]">
                      {s.title}
                    </h1>
                    {s.subtitle && (
                      <p className="mt-3 max-w-md text-[13px] leading-7 text-[#5a4a38] md:text-sm">
                        {s.subtitle}
                      </p>
                    )}
                    <Link href={s.ctaUrl} className="btn btn-primary mt-6 gap-2 px-6 py-3">
                      {s.ctaLabel}
                      <ArrowLeft className="size-4" />
                    </Link>
                  </div>

                  <div className="relative hidden h-full items-center justify-center md:flex">
                    {s.imageUrl ? (
                      <img
                        src={s.imageUrl}
                        alt={s.title}
                        className="h-full w-full object-contain object-center drop-shadow-2xl"
                      />
                    ) : (
                      <div className="relative h-[86%] w-full">
                        <div className="absolute end-6 top-4 h-[78%] w-[52%] rotate-[8deg] animate-float">
                          <BottleArt seed={s.seeds[0]} bare className="h-full w-full drop-shadow-2xl" />
                        </div>
                        <div className="absolute start-10 bottom-2 h-[62%] w-[42%] -rotate-[10deg] opacity-95">
                          <BottleArt seed={s.seeds[1]} bare className="h-full w-full drop-shadow-xl" />
                        </div>
                        <div className="absolute inset-x-10 bottom-6 h-8 rounded-full bg-[#8a6a4a]/15 blur-xl" />
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <div className="absolute bottom-5 start-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`اسلاید ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === index ? 'w-7 bg-[#252525]' : 'w-1.5 bg-[#252525]/30 hover:bg-[#252525]/60',
                  )}
                />
              ))}
            </div>

            <div className="absolute bottom-4 end-4 z-20 hidden gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="اسلاید بعدی"
                className="grid size-9 place-items-center rounded-full bg-white/80 text-brand-ink backdrop-blur transition hover:bg-white"
              >
                <ChevronRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="اسلاید قبلی"
                className="grid size-9 place-items-center rounded-full bg-white/80 text-brand-ink backdrop-blur transition hover:bg-white"
              >
                <ChevronLeft className="size-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
