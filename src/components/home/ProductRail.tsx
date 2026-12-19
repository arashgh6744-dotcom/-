'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { CardProduct } from '@/lib/product-view';
import { cn } from '@/lib/utils';

/**
 * Horizontal product rail.
 * Touch swipe is native scroll; on desktop the rail can be dragged with the
 * mouse (pointer events) and paged with the arrow buttons. A drag never turns
 * into a click on the product link underneath.
 */
export function ProductRail({ products }: { products: CardProduct[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: 0 });
  const [dragging, setDragging] = useState(false);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 900), behavior: 'smooth' });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return; // touch keeps native swipe scrolling
    const el = ref.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: 0 };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !drag.current.active) return;
    const delta = e.clientX - drag.current.startX;
    drag.current.moved = Math.max(drag.current.moved, Math.abs(delta));
    if (Math.abs(delta) > 4) el.scrollLeft = drag.current.startScroll + delta;
  };

  const endDrag = () => {
    drag.current.active = false;
    setDragging(false);
  };

  if (products.length === 0) return null;

  return (
    <div className="relative">
      <div
        ref={ref}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => {
          // a real drag must not open the product page
          if (drag.current.moved > 6) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = 0;
          }
        }}
        className={cn(
          'hide-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 md:gap-4',
          dragging && 'cursor-grabbing select-none',
        )}
      >
        {products.map((p) => (
          <div
            key={p.id}
            className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%] xl:w-[19.2%]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="محصولات بعدی"
        className="absolute -end-3 top-[38%] hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-brand-line bg-brand-surface text-brand-ink shadow-soft transition hover:border-brand-gold hover:text-brand-deep lg:grid"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="محصولات قبلی"
        className="absolute -start-3 top-[38%] hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-brand-line bg-brand-surface text-brand-ink shadow-soft transition hover:border-brand-gold hover:text-brand-deep lg:grid"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
