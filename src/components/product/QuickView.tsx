'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Heart, ShoppingBag } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ProductImage } from './BottleArt';
import { StarRating } from './StarRating';
import { useStore } from '@/components/providers/StoreProvider';
import { CONCENTRATION_LABEL, GENDER_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits } from '@/lib/persian';
import { discountPercent } from '@/lib/utils';

type QuickVariant = {
  id: string;
  grams: number;
  price: number;
  compareAtPrice: number | null;
};

type QuickData = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  brandNameFa: string;
  gender: keyof typeof GENDER_LABEL;
  concentration: keyof typeof CONCENTRATION_LABEL;
  image: string | null;
  shortDesc: string;
  ratingAvg: number;
  ratingCount: number;
  pricePerGram: number;
  stockGrams: number;
  variants: QuickVariant[];
};

export function QuickView({
  slug,
  open,
  onClose,
}: {
  slug: string;
  open: boolean;
  onClose: () => void;
}) {
  const { addToCart, toggleFavorite, isFavorite } = useStore();
  const [data, setData] = useState<QuickData | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || data) return;
    setLoading(true);
    fetch(`/api/products/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setData(d);
          const list: QuickVariant[] = d.variants ?? [];
          const pick = list.find((v) => v.grams <= (d.stockGrams ?? 0)) ?? list[0] ?? null;
          setVariantId(pick?.id ?? null);
        }
      })
      .finally(() => setLoading(false));
  }, [open, slug, data]);

  const variant = data?.variants.find((v) => v.id === variantId) ?? data?.variants[0];
  const off = variant ? discountPercent(variant) : 0;

  return (
    <Modal open={open} onClose={onClose} title="نمایش سریع محصول">
      {loading && !data ? (
        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <div className="skeleton aspect-square rounded-2xl" />
          <div className="space-y-3">
            <div className="skeleton h-4 w-1/3 rounded" />
            <div className="skeleton h-6 w-2/3 rounded" />
            <div className="skeleton h-20 w-full rounded" />
          </div>
        </div>
      ) : !data ? (
        <p className="p-10 text-center text-sm text-brand-muted">اطلاعات محصول در دسترس نیست.</p>
      ) : (
        <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#FBF7F0]">
            <ProductImage src={data.image} seed={data.slug} alt={data.nameFa} />
            {off > 0 && (
              <span className="absolute start-3 top-3 rounded-full bg-brand-red px-2 py-1 text-[11px] font-bold text-white num">
                {toFaDigits(off)}٪ تخفیف
              </span>
            )}
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              {data.brandNameFa}
            </p>
            <h2 className="mt-1 text-lg font-bold leading-7">{data.nameFa}</h2>
            <p className="mt-0.5 text-[11px] text-brand-muted" dir="ltr">
              {data.nameEn}
            </p>
            <div className="mt-2">
              <StarRating value={data.ratingAvg} count={data.ratingCount} />
            </div>
            <p className="mt-3 line-clamp-3 text-[13px] leading-6 text-[#555]">{data.shortDesc}</p>

            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-brand-muted">
              <span className="chip">{GENDER_LABEL[data.gender]}</span>
              <span className="chip">{CONCENTRATION_LABEL[data.concentration]}</span>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-[#5c5c5c]">وزن:</p>
              <div className="flex flex-wrap gap-2">
                {data.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={`chip ${v.id === variant?.id ? 'chip-active' : ''} ${
                      v.grams > data.stockGrams ? 'opacity-50' : ''
                    }`}
                  >
                    {toFaDigits(v.grams)} گرم
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-end gap-3">
              {variant?.compareAtPrice && variant.compareAtPrice > variant.price && (
                <span className="text-xs text-brand-muted line-through num">
                  {formatToman(variant.compareAtPrice)}
                </span>
              )}
              <span className="text-xl font-bold num">
                {formatToman(variant?.price ?? 0)}{' '}
                <span className="text-xs font-normal text-brand-muted">تومان</span>
              </span>
            </div>
            <p className="mt-1 text-[11px] text-brand-muted">
              <span className="num">{formatToman(data.pricePerGram)}</span> تومان هر گرم
            </p>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled={!variant || variant.grams > data.stockGrams}
                onClick={() => variant && addToCart(variant.id, 1)}
                className="btn btn-primary flex-1"
              >
                <ShoppingBag className="size-4" />
                {variant && variant.grams <= data.stockGrams ? 'افزودن به سبد' : 'ناموجود'}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(data.id)}
                aria-label="علاقه‌مندی"
                className="grid size-11 place-items-center rounded-full border border-brand-line text-brand-ink transition hover:border-brand-orange"
              >
                <Heart
                  className={`size-4 ${isFavorite(data.id) ? 'fill-brand-red text-brand-red' : ''}`}
                />
              </button>
            </div>

            <Link
              href={`/product/${data.slug}`}
              onClick={onClose}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-deep hover:underline"
            >
              مشاهده صفحه کامل محصول
              <ArrowLeft className="size-3.5" />
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
