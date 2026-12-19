'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { faNumber } from '@/lib/persian';
import { cn } from '@/lib/utils';

export type GalleryView = { key: string; src: string | null; seed: string };

/**
 * Full-screen product viewer.
 * Sits above every fixed element (header, mobile tab bar, sticky buy bar),
 * supports genuine zoom (click / + / −, then drag to pan), keyboard arrows,
 * touch swipe and a thumbnail strip.
 */
export function GalleryLightbox({
  open,
  onClose,
  views,
  index,
  onIndexChange,
  nameFa,
}: {
  open: boolean;
  onClose: () => void;
  views: GalleryView[];
  index: number;
  onIndexChange: (next: number) => void;
  nameFa: string;
}) {
  const [mounted, setMounted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [origin, setOrigin] = useState('50% 50%');
  const pan = useRef<{ x: number; y: number; ox: number; oy: number; active: boolean }>({
    x: 0,
    y: 0,
    ox: 50,
    oy: 50,
    active: false,
  });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = views.length;

  const go = useCallback(
    (dir: 1 | -1) => {
      if (count === 0) return;
      onIndexChange((index + dir + count) % count);
      setZoom(1);
      setOrigin('50% 50%');
    },
    [count, index, onIndexChange],
  );

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') go(1);
      if (e.key === 'ArrowRight') go(-1);
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, z + 0.5));
      if (e.key === '-') setZoom((z) => Math.max(1, z - 0.5));
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, go]);

  useEffect(() => {
    setZoom(1);
    setOrigin('50% 50%');
  }, [index]);

  if (!open || !mounted) return null;

  const current = views[Math.min(index, count - 1)];
  if (!current) return null;

  const setOriginFromEvent = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin(
      `${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`,
    );
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [ox, oy] = origin.split(' ').map((v) => parseFloat(v));
    pan.current = { x: e.clientX, y: e.clientY, ox, oy, active: true };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pan.current.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - pan.current.x) / rect.width) * 100;
    const dy = ((e.clientY - pan.current.y) / rect.height) * 100;
    setOrigin(
      `${Math.min(100, Math.max(0, pan.current.ox - dx))}% ${Math.min(100, Math.max(0, pan.current.oy - dy))}%`,
    );
  };

  const endPan = () => {
    pan.current.active = false;
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`تصویر ${nameFa}`}
      className="fixed inset-0 z-[200] flex flex-col bg-[#17120c]/96 backdrop-blur-sm"
    >
      {/* top bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-[#F3E7D5]">
        <span className="text-[12px] num">
          تصویر {faNumber(index + 1)} از {faNumber(count)}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            disabled={zoom <= 1}
            aria-label="کوچک‌نمایی"
            className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
            disabled={zoom >= 3}
            aria-label="بزرگ‌نمایی"
            className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="بستن نمایش تصویر"
            className="ms-1 grid size-10 place-items-center rounded-full bg-white text-[#241E17] transition hover:bg-[#FBF3E4]"
          >
            <X className="size-5" />
          </button>
        </div>
      </div>

      {/* stage */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 pb-2"
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touch.current || zoom > 1) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx > 0 ? -1 : 1);
          touch.current = null;
        }}
      >
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPan}
          onPointerLeave={endPan}
          onClick={(e) => {
            if (zoom > 1) return;
            setOriginFromEvent(e);
            setZoom(2);
          }}
          className={cn(
            'relative h-full w-full max-w-[min(92vw,760px)] touch-none overflow-hidden',
            zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in',
          )}
        >
          <div
            className="h-full w-full transition-transform duration-200 ease-out"
            style={{ transform: `scale(${zoom})`, transformOrigin: origin }}
          >
            <ProductImage
              src={current.src}
              seed={current.seed}
              alt={nameFa}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="تصویر قبلی"
              className="absolute end-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/12 text-white backdrop-blur transition hover:bg-white/25 md:end-5"
            >
              <ChevronRight className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="تصویر بعدی"
              className="absolute start-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/12 text-white backdrop-blur transition hover:bg-white/25 md:start-5"
            >
              <ChevronLeft className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* thumbnails */}
      {count > 1 && (
        <div className="hide-scrollbar flex shrink-0 justify-center gap-2 overflow-x-auto px-4 pb-[calc(0.9rem+env(safe-area-inset-bottom))] pt-2">
          {views.map((view, i) => (
            <button
              key={view.key}
              type="button"
              onClick={() => onIndexChange(i)}
              aria-label={`تصویر ${faNumber(i + 1)}`}
              aria-current={i === index}
              className={cn(
                'size-14 shrink-0 overflow-hidden rounded-lg border bg-[#FBF3E4] transition',
                i === index ? 'border-brand-gold ring-2 ring-brand-gold/40' : 'border-white/20 opacity-65 hover:opacity-100',
              )}
            >
              <ProductImage src={view.src} seed={view.seed} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      <p className="pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-center text-[10.5px] text-white/45">
        برای بزرگ‌نمایی روی تصویر بزنید · با کلیدهای جهت‌دار جابه‌جا شوید
      </p>
    </div>,
    document.body,
  );
}
