'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Eye, Heart } from 'lucide-react';
import { ProductImage } from './BottleArt';
import { StarRating } from './StarRating';
import { QuickView } from './QuickView';
import { useStore } from '@/components/providers/StoreProvider';
import { formatToman, toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';
import type { CardProduct } from '@/lib/product-view';

/**
 * Compact editorial product card.
 * Only what helps a customer choose: brand, name, rating, price per gram and
 * one clear action. Weight selection and totals live on the product page.
 */
export function ProductCard({ product, className }: { product: CardProduct; className?: string }) {
  const { toggleFavorite, isFavorite } = useStore();
  const [quickOpen, setQuickOpen] = useState(false);
  const liked = isFavorite(product.id);
  const soldOut = product.stockGrams <= 0;

  return (
    <>
      <article
        className={cn(
          'group relative flex h-full flex-col overflow-hidden rounded-[16px] border border-brand-line bg-brand-surface transition duration-300 hover:-translate-y-0.5 hover:border-brand-goldsoft hover:shadow-soft',
          className,
        )}
      >
        {/* image — square on desktop keeps the card compact */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-cream md:aspect-square">
          <Link
            href={`/product/${product.slug}`}
            aria-label={product.nameFa}
            className="block h-full w-full"
          >
            <ProductImage
              src={product.image}
              seed={product.slug}
              alt={product.nameFa}
              imageClassName="transition duration-500 group-hover:scale-[1.03]"
              className="transition duration-500 group-hover:scale-[1.03]"
            />
          </Link>

          {product.discount > 0 && (
            <span className="pointer-events-none absolute start-2.5 top-2.5 rounded-full bg-brand-surface/95 px-2 py-1 text-[10.5px] font-bold leading-none text-brand-red shadow-soft num">
              {toFaDigits(product.discount)}٪
            </span>
          )}
          {soldOut && (
            <span className="pointer-events-none absolute start-2.5 bottom-2.5 rounded-full bg-brand-ink/80 px-2.5 py-1 text-[10.5px] font-semibold leading-none text-white backdrop-blur-sm">
              ناموجود
            </span>
          )}

          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={liked ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            aria-pressed={liked}
            className="absolute end-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-brand-surface/85 text-brand-soft shadow-soft backdrop-blur transition hover:bg-brand-surface hover:text-brand-ink"
          >
            <Heart className={cn('size-4 transition', liked && 'fill-brand-red text-brand-red')} />
          </button>
        </div>

        {/* info */}
        <div className="flex flex-1 flex-col p-3 md:p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brand-muted">
              {product.brandNameFa}
            </p>
            {product.ratingCount > 0 && (
              <span className="shrink-0 opacity-85">
                <StarRating value={product.ratingAvg} count={0} size={11} />
              </span>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-2 min-h-[2.9em] text-[12.5px] font-semibold leading-[1.5] text-brand-ink md:text-[13.5px]">
            <Link href={`/product/${product.slug}`} className="transition hover:text-brand-deep">
              {product.nameFa}
            </Link>
          </h3>

          <div className="mt-auto pt-3">
            {product.compareAtPricePerGram &&
            product.compareAtPricePerGram > product.pricePerGram ? (
              <p className="text-[10.5px] text-brand-muted line-through num">
                {formatToman(product.compareAtPricePerGram)}
              </p>
            ) : null}
            <p className="flex flex-wrap items-baseline gap-1">
              <span className="text-[14.5px] font-extrabold text-brand-ink num md:text-[15.5px]">
                {formatToman(product.pricePerGram)}
              </span>
              <span className="text-[10.5px] font-medium text-brand-muted">تومان / هر گرم</span>
            </p>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <Link
              href={`/product/${product.slug}`}
              className="flex h-9 flex-1 items-center justify-between rounded-full border border-brand-line px-3 text-[11px] font-semibold text-brand-ink transition group-hover:border-brand-gold group-hover:bg-brand-cream md:text-[11.5px]"
            >
              <span className="md:hidden">مشاهده محصول</span>
              <span className="hidden md:inline">مشاهده و انتخاب وزن</span>
              <ArrowLeft className="size-3.5 text-brand-muted" />
            </Link>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label="نمایش سریع"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-brand-line text-brand-muted transition hover:border-brand-gold hover:text-brand-ink"
            >
              <Eye className="size-4" />
            </button>
          </div>
        </div>
      </article>

      <QuickView slug={product.slug} open={quickOpen} onClose={() => setQuickOpen(false)} />
    </>
  );
}
