'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { CardProduct } from '@/lib/product-view';

export function ProductRail({ products }: { products: CardProduct[] }) {
  const ref = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 900), behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <div className="relative">
      <div
        ref={ref}
        className="hide-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 md:gap-4"
      >
        {products.map((p) => (
          <div
            key={p.id}
            className="w-[47%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%] xl:w-[19.2%]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="بعدی"
        className="absolute -end-2 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-brand-line bg-white text-brand-ink shadow-soft transition hover:border-brand-orange lg:grid"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="قبلی"
        className="absolute -start-2 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-brand-line bg-white text-brand-ink shadow-soft transition hover:border-brand-orange lg:grid"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
