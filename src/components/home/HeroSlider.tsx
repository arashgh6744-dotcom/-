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
  orange: 'from-[#FDF3E4] via-[#F8E6CB] to-[#F3DCC9]',
  pink: 'from-[#FBEDF1] via-[#F4DDE3] to-[#F7EBD9]',
  gold: 'from-[#F8F0DF] via-[#F1E2C6] to-[#F6E8D4]',
};

/**
 * Homepage hero. Height is deliberately capped so the first product row is
 * visible on a laptop. When a banner artwork is supplied (imageUrl /
 * imageMobile) it becomes the slide background with a warm scrim that keeps
 * the copy readable; without artwork the generated bottle art carries it.
 */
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
    <section className="shell pt-3 md:pt-5">
      <div
        className="relative overflow-hidden rounded-[22px] border border-brand-line shadow-[0_28px_70px_-58px_rgba(36,30,23,0.6)]"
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
        <div className="relative h-[330px] w-full sm:h-[360px] md:h-[400px] lg:h-[430px]">
          {slides.map((s, i) => {
            const active = i === index;
            const artwork = s.imageUrl;
            const mobileArtwork = s.imageMobile ?? s.imageUrl;
            return (
              <article
                key={s.id}
                aria-hidden={!active}
                className={cn(
                  'absolute inset-0 overflow-hidden bg-gradient-to-br transition-opacity duration-700',
                  !artwork && (TONES[s.tone] ?? TONES.orange),
                  artwork && 'bg-[#2a2118]',
                  active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0',
                )}
              >
                {artwork ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mobileArtwork ?? artwork}
                      alt={s.title}
                      className="absolute inset-0 h-full w-full object-cover md:hidden"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artwork}
                      alt={s.title}
                      className="absolute inset-0 hidden h-full w-full object-cover md:block"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-l from-[#1c150e]/80 via-[#1c150e]/45 to-transparent"
                    />
                  </>
                ) : (
                  <>
                    <div className="absolute -end-16 -top-24 size-72 rounded-full bg-white/45 blur-2xl" />
                    <div className="absolute -bottom-24 start-1/3 size-80 rounded-full bg-white/30 blur-3xl" />
                  </>
                )}

                <div className="relative grid h-full grid-cols-1 items-center gap-4 px-5 py-7 sm:px-9 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:px-12 md:py-8">
                  <div className={cn('max-w-lg', active && 'animate-fade-up')}>
                    {s.badge && (
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur',
                          artwork
                            ? 'bg-white/15 text-[#FBEFD9] ring-1 ring-white/25'
                            : 'bg-white/80 text-[#7a5416] ring-1 ring-white/60',
                        )}
                      >
                        <Sparkles className="size-3" />
                        {s.badge}
                      </span>
                    )}
                    <h1
                      className={cn(
                        'mt-3 text-[25px] font-bold leading-[1.5] sm:text-[30px] md:text-[38px] md:leading-[1.4]',
                        artwork ? 'text-[#FFF8EC]' : 'text-[#2a2118]',
                      )}
                    >
                      {s.title}
                    </h1>
                    {s.subtitle && (
                      <p
                        className={cn(
                          'mt-2.5 max-w-md text-[12.5px] leading-7 md:text-sm',
                          artwork ? 'text-[#F3E7D5]' : 'text-[#5c4b37]',
                        )}
                      >
                        {s.subtitle}
                      </p>
                    )}
                    <Link
                      href={s.ctaUrl}
                      className={cn('btn mt-5 gap-2 px-6 py-3', artwork ? 'bg-[#FBF3E4] text-[#241E17] hover:bg-white' : 'btn-primary')}
                    >
                      {s.ctaLabel}
                      <ArrowLeft className="size-4" />
                    </Link>
                  </div>

                  {!artwork && (
                    <div className="relative hidden h-full items-center justify-center md:flex">
                      <div className="relative h-[84%] w-full">
                        <div className="absolute end-6 top-2 h-[74%] w-[50%] rotate-[8deg] animate-float">
                          <BottleArt seed={s.seeds[0]} bare className="h-full w-full drop-shadow-2xl" />
                        </div>
                        <div className="absolute start-10 bottom-1 h-[58%] w-[40%] -rotate-[10deg] opacity-95">
                          <BottleArt seed={s.seeds[1]} bare className="h-full w-full drop-shadow-xl" />
                        </div>
                        <div className="absolute inset-x-10 bottom-4 h-8 rounded-full bg-[#8a6a4a]/15 blur-xl" />
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <div className="absolute bottom-4 start-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`اسلاید ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === index
                      ? 'w-7 bg-brand-ink'
                      : 'w-1.5 bg-brand-ink/25 hover:bg-brand-ink/50',
                  )}
                />
              ))}
            </div>

            <div className="absolute bottom-3.5 end-4 z-20 hidden gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="اسلاید بعدی"
                className="grid size-9 place-items-center rounded-full bg-brand-surface/85 text-brand-ink backdrop-blur transition hover:bg-brand-surface"
              >
                <ChevronRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="اسلاید قبلی"
                className="grid size-9 place-items-center rounded-full bg-brand-surface/85 text-brand-ink backdrop-blur transition hover:bg-brand-surface"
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
