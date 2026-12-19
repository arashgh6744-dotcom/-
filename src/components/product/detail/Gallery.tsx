'use client';

import { useState } from 'react';
import { Expand, ZoomIn } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { faNumber } from '@/lib/persian';
import { cn } from '@/lib/utils';
import { GalleryLightbox, type GalleryView } from './GalleryLightbox';

/**
 * PDP gallery — real photos first, then two generated bottle-art views.
 * The frame is square and bounded by the gallery column so it never dominates
 * the page; a light hover-zoom previews detail and a click opens the
 * full-screen viewer with real zoom and navigation.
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
  const views: GalleryView[] = [
    ...(images.length
      ? images.map((src, i): GalleryView => ({ key: `img-${i}`, src, seed: slug }))
      : [{ key: 'art-main', src: null, seed: slug }]),
    { key: 'art-alt1', src: null, seed: `${slug}-alt1` },
    { key: 'art-alt2', src: null, seed: `${slug}-alt2` },
  ];

  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');
  const [hovered, setHovered] = useState(false);
  const [fullOpen, setFullOpen] = useState(false);

  const current = views[Math.min(active, views.length - 1)];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="group relative aspect-square w-full overflow-hidden rounded-[18px] border border-brand-line bg-brand-cream"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setOrigin(
            `${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`,
          );
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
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
            className="h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: hovered ? 'scale(1.12)' : 'scale(1)', transformOrigin: origin }}
          >
            <ProductImage
              src={current.src}
              seed={current.seed}
              alt={nameFa}
              className="h-full w-full object-contain"
            />
          </div>
        </button>

        <span className="pointer-events-none absolute bottom-3 end-3 flex items-center gap-1.5 rounded-full bg-brand-surface/90 px-3 py-1.5 text-[11px] font-medium text-brand-ink shadow-soft backdrop-blur">
          <Expand className="size-3.5 text-brand-muted" />
          نمایش کامل
        </span>

        <span className="pointer-events-none absolute bottom-3 start-3 flex items-center gap-1.5 rounded-full bg-brand-ink/70 px-2.5 py-1.5 text-[10.5px] font-medium text-white backdrop-blur">
          <ZoomIn className="size-3.5" />
          بزرگ‌نمایی
        </span>
      </div>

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
              'relative size-[62px] shrink-0 overflow-hidden rounded-xl border bg-brand-cream transition',
              i === active
                ? 'border-brand-gold ring-2 ring-brand-gold/25'
                : 'border-brand-line opacity-75 hover:opacity-100',
            )}
          >
            <ProductImage src={view.src} seed={view.seed} alt="" className="h-full w-full" />
          </button>
        ))}
      </div>

      <GalleryLightbox
        open={fullOpen}
        onClose={() => setFullOpen(false)}
        views={views}
        index={active}
        onIndexChange={setActive}
        nameFa={nameFa}
      />
    </div>
  );
}
