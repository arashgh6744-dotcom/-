'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { Modal } from '@/components/ui/Modal';
import { faNumber } from '@/lib/persian';
import { cn } from '@/lib/utils';

type View = { key: string; src: string | null; seed: string };

/**
 * PDP gallery — real photos first, then two generated bottle-art views.
 * The main frame has a fixed 4:5 ratio, a pointer-tracking zoom, and a
 * fullscreen viewer (Modal) with keyboard navigation.
 */
export function Gallery({
  slug,
  nameFa,
  images,
}: {
  slug: string;
  nameFa: string;
  images: string[];
}) {
  const views: View[] = [
    ...(images.length
      ? images.map((src, i): View => ({ key: `img-${i}`, src, seed: slug }))
      : [{ key: 'art-main', src: null, seed: slug }]),
    { key: 'art-alt1', src: null, seed: `${slug}-alt1` },
    { key: 'art-alt2', src: null, seed: `${slug}-alt2` },
  ];

  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');
  const [zoomed, setZoomed] = useState(false);
  const [fullOpen, setFullOpen] = useState(false);

  const count = views.length;
  const go = useCallback(
    (dir: 1 | -1) => setActive((i) => (i + dir + count) % count),
    [count],
  );

  useEffect(() => {
    if (!fullOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(1);
      if (e.key === 'ArrowRight') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullOpen, go]);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const current = views[Math.min(active, count - 1)];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-3">
      {/* main frame */}
      <div
        className="group relative aspect-[4/5] w-full overflow-hidden rounded-[20px] border border-brand-line bg-[#FBF7F0]"
        onMouseMove={onMouseMove}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => {
          setZoomed(false);
          setOrigin('50% 50%');
        }}
      >
        <button
          type="button"
          onClick={() => setFullOpen(true)}
          aria-label={`نمایش تصویر ${nameFa} در اندازه کامل`}
          className="absolute inset-0 h-full w-full cursor-zoom-in"
        >
          <div
            className="h-full w-full transition-transform duration-300 ease-out"
            style={{ transform: zoomed ? 'scale(1.7)' : 'scale(1)', transformOrigin: origin }}
          >
            <ProductImage
              src={current.src}
              seed={current.seed}
              alt={nameFa}
              className="h-full w-full"
            />
          </div>
        </button>

        <span className="pointer-events-none absolute bottom-3 end-3 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-medium text-brand-ink shadow-soft backdrop-blur">
          <Expand className="me-1 inline size-3.5 align-[-2px] text-brand-muted" />
          نمایش کامل
        </span>
      </div>

      {/* thumbnails */}
      <div
        role="tablist"
        aria-label="تصاویر محصول"
        className="hide-scrollbar flex gap-2.5 overflow-x-auto pb-1"
      >
        {views.map((view, i) => (
          <button
            key={view.key}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`نمایش تصویر ${faNumber(i + 1)}`}
            onClick={() => setActive(i)}
            className={cn(
              'relative size-[68px] shrink-0 overflow-hidden rounded-xl border bg-[#FBF7F0] transition',
              i === active
                ? 'border-brand-orange shadow-soft'
                : 'border-brand-line opacity-75 hover:opacity-100',
            )}
          >
            <ProductImage src={view.src} seed={view.seed} alt="" className="h-full w-full" />
          </button>
        ))}
      </div>

      {/* fullscreen viewer */}
      <Modal open={fullOpen} onClose={() => setFullOpen(false)} title="نمایش تصویر محصول" className="sm:max-w-xl">
        <div className="p-5 md:p-7">
          <p className="mb-3 text-center text-[12px] text-brand-muted">
            تصویر {faNumber(active + 1)} از {faNumber(count)}
          </p>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-[20px] border border-brand-line bg-[#FBF7F0]">
            <ProductImage src={current.src} seed={current.seed} alt={nameFa} className="h-full w-full" />
          </div>

          {count > 1 && (
            <div className="absolute inset-x-5 top-1/2 flex -translate-y-1/2 items-center justify-between">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="تصویر قبلی"
                className="grid size-10 place-items-center rounded-full bg-white/95 text-brand-ink shadow-soft transition hover:bg-white"
              >
                <ChevronRight className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="تصویر بعدی"
                className="grid size-10 place-items-center rounded-full bg-white/95 text-brand-ink shadow-soft transition hover:bg-white"
              >
                <ChevronLeft className="size-5" />
              </button>
            </div>
          )}

          {count > 1 && (
            <div className="mt-4 flex justify-center gap-1.5">
              {views.map((view, i) => (
                <button
                  key={view.key}
                  type="button"
                  aria-label={`رفتن به تصویر ${faNumber(i + 1)}`}
                  onClick={() => setActive(i)}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === active ? 'w-6 bg-brand-orange' : 'w-1.5 bg-brand-line',
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}