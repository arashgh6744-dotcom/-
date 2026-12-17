'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { ProductImage } from './BottleArt';
import { StarRating } from './StarRating';
import { QuickView } from './QuickView';
import { useStore } from '@/components/providers/StoreProvider';
import { CONCENTRATION_LABEL, GENDER_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';
import type { CardProduct } from '@/lib/product-view';

export function ProductCard({ product, className }: { product: CardProduct; className?: string }) {
  const { addToCart, toggleFavorite, isFavorite } = useStore();
  const [quickOpen, setQuickOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const liked = isFavorite(product.id);
  const soldOut = product.stockGrams <= 0;

  const onQuickAdd = async () => {
    if (!product.defaultVariantId) {
      setQuickOpen(true);
      return;
    }
    setBusy(true);
    await addToCart(product.defaultVariantId, 1);
    setBusy(false);
  };

  return (
    <>
      <article
        className={cn(
          'group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-brand-line bg-white transition duration-300 hover:-translate-y-1 hover:border-[#F1E3CB] hover:shadow-lift',
          className,
        )}
      >
        {/* image — fixed aspect so every card in the grid matches exactly */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FBF7F0]">
          <Link href={`/product/${product.slug}`} aria-label={product.nameFa} className="block h-full w-full">
            <ProductImage
              src={product.image}
              seed={product.slug}
              alt={product.nameFa}
              imageClassName="transition duration-500 group-hover:scale-[1.04]"
              className="transition duration-500 group-hover:scale-[1.04]"
            />
          </Link>

          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <div className="flex flex-col items-start gap-1.5">
              {product.discount > 0 && (
                <span className="rounded-full bg-brand-red px-2 py-1 text-[11px] font-bold leading-none text-white num">
                  {toFaDigits(product.discount)}٪
                </span>
              )}
              {product.isNew && product.discount === 0 && (
                <span className="rounded-full bg-brand-green px-2 py-1 text-[11px] font-bold leading-none text-white">
                  جدید
                </span>
              )}
              {product.isExclusive && (
                <span className="rounded-full bg-[#252525] px-2 py-1 text-[11px] font-bold leading-none text-brand-gold">
                  خاص
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={liked ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            aria-pressed={liked}
            className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 text-brand-ink shadow-soft backdrop-blur transition hover:bg-white"
          >
            <Heart className={cn('size-4 transition', liked && 'fill-brand-red text-brand-red')} />
          </button>

          <div className="absolute inset-x-3 bottom-3 flex translate-y-2 gap-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
            <button
              type="button"
              onClick={onQuickAdd}
              disabled={soldOut || busy}
              className="btn btn-primary flex-1 px-3 py-2.5 text-[13px]"
            >
              <ShoppingBag className="size-4" />
              {soldOut ? 'ناموجود' : 'افزودن به سبد'}
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label="نمایش سریع"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-white/95 text-brand-ink shadow-soft transition hover:bg-white"
            >
              <Eye className="size-4" />
            </button>
          </div>

          {soldOut && (
            <div className="absolute inset-x-0 bottom-0 bg-[#252525]/75 py-1.5 text-center text-[11px] font-semibold text-white backdrop-blur-sm">
              موجودی تمام شد
            </div>
          )}
        </div>

        {/* info — fixed rows keep prices and buttons aligned across the grid */}
        <div className="flex flex-1 flex-col p-3.5 md:p-4">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-muted">
            {product.brandNameFa}
          </p>
          <h3 className="mt-1 line-clamp-2 min-h-[2.9em] text-[13px] font-semibold leading-[1.45] text-brand-ink md:text-sm">
            <Link href={`/product/${product.slug}`} className="transition hover:text-brand-deep">
              {product.nameFa}
            </Link>
          </h3>
          <p className="mt-1.5 truncate text-[11px] text-brand-muted">
            {GENDER_LABEL[product.gender]} · {CONCENTRATION_LABEL[product.concentration]} ·{' '}
            <span className="num">
              {product.weights.map((w) => toFaDigits(w.grams)).join(' / ')}
            </span>{' '}
            گرم
          </p>

          <div className="mt-2 h-4">
            <StarRating value={product.ratingAvg} count={product.ratingCount} size={12} />
          </div>

          <div className="mt-auto pt-3">
            <div className="flex min-h-[2.6rem] flex-col justify-end">
              {product.compareAtPricePerGram &&
              product.compareAtPricePerGram > product.pricePerGram ? (
                <span className="text-[11px] text-brand-muted line-through num">
                  {formatToman(product.compareAtPricePerGram)}
                </span>
              ) : (
                <span className="text-[11px] text-transparent select-none">—</span>
              )}
              <span className="text-[15px] font-bold text-brand-ink num">
                {formatToman(product.pricePerGram)}{' '}
                <span className="text-[11px] font-normal text-brand-muted">تومان / هر گرم</span>
              </span>
            </div>
          </div>
        </div>
      </article>

      <QuickView slug={product.slug} open={quickOpen} onClose={() => setQuickOpen(false)} />
    </>
  );
}
