'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Heart,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { StarRating } from '@/components/product/StarRating';
import { useStore } from '@/components/providers/StoreProvider';
import { CONCENTRATION_LABEL, CONCENTRATION_LONG, GENDER_LABEL } from '@/lib/labels';
import { faNumber, formatToman, toFaDigits } from '@/lib/persian';
import { cn, discountPercent } from '@/lib/utils';
import type { PurchaseProduct } from './types';

function pickDefaultVariant(product: PurchaseProduct) {
  const active = product.variants.filter((v) => v.isActive);
  const pool = active.length ? active : product.variants;
  const inStock = pool.filter((v) => v.grams <= product.stockGrams);
  const source = inStock.length ? inStock : pool;
  return [...source].sort((a, b) => a.grams - b.grams)[0] ?? null;
}

/**
 * Buy-box: variant-aware pricing, quantity, cart / quick-buy, wishlist, share.
 * Mirrors itself into a sticky mobile bar with price + add-to-cart.
 */
export function PurchasePanel({ product }: { product: PurchaseProduct }) {
  const router = useRouter();
  const { addToCart, toggleFavorite, isFavorite, notify } = useStore();

  const [variantId, setVariantId] = useState<string>(() => pickDefaultVariant(product)?.id ?? '');
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState<'cart' | 'buy' | null>(null);

  const selected =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0] ?? null;
  const liked = isFavorite(product.id);

  useEffect(() => {
    setQty(1);
  }, [variantId]);

  const stockGrams = product.stockGrams;
  const soldOut = !selected || selected.grams > stockGrams;
  // Quantity counts how many times the selected weight is bought; the shared
  // gram balance decides how many of them the shelf can fulfil.
  const maxQty =
    selected && selected.grams > 0
      ? Math.max(1, Math.min(Math.floor(stockGrams / selected.grams), 10))
      : 1;
  const discount = selected ? discountPercent(selected) : 0;

  const stockState = soldOut
    ? { tone: 'text-brand-red', dot: 'bg-brand-red', text: 'ناموجود' }
    : stockGrams <= 200
      ? {
          tone: 'text-brand-deep',
          dot: 'bg-brand-orange',
          text: `تنها ${faNumber(stockGrams)} گرم باقی مانده`,
        }
      : { tone: 'text-brand-green', dot: 'bg-brand-green', text: 'موجود' };

  const onAdd = async (buyNow: boolean) => {
    if (!selected || selected.grams > stockGrams) {
      notify('این وزن فعلاً ناموجود است.', 'error');
      return;
    }
    setBusy(buyNow ? 'buy' : 'cart');
    const ok = await addToCart(selected.id, qty);
    setBusy(null);
    if (ok && buyNow) router.push('/checkout');
  };

  const onShare = async () => {
    const url = `${window.location.origin}/product/${product.slug}`;
    const canShare = typeof window !== 'undefined' && 'share' in navigator;
    try {
      if (canShare) {
        await navigator.share({ title: product.nameFa, text: product.shortDesc, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify('لینک محصول کپی شد.');
    } catch {
      if (canShare) return; // user dismissed the share sheet
      notify('کپی لینک ممکن نشد.', 'error');
    }
  };

  return (
    <div className="flex flex-col">
      {/* brand + names */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/shop?brand=${product.brandSlug}`}
          className="text-[12px] font-bold uppercase tracking-wider text-brand-deep transition hover:text-brand-orange"
        >
          {product.brandNameFa}
        </Link>
        {product.isNew && (
          <span className="rounded-full bg-brand-green px-2 py-0.5 text-[10px] font-bold text-white">جدید</span>
        )}
        {product.isBestSeller && (
          <span className="rounded-full bg-brand-orange px-2 py-0.5 text-[10px] font-bold text-white">پرفروش</span>
        )}
        {product.isExclusive && (
          <span className="rounded-full bg-brand-ink px-2 py-0.5 text-[10px] font-bold text-brand-gold">خاص</span>
        )}
      </div>

      <h1 className="mt-2 text-xl font-extrabold leading-relaxed text-brand-ink md:text-[26px]">
        {product.nameFa}
      </h1>
      <p dir="ltr" className="mt-0.5 text-left text-sm font-medium text-brand-muted">
        {product.nameEn}
      </p>

      <p className="mt-3 text-[13px] leading-7 text-[#555]">{product.shortDesc}</p>

      {/* rating + gender/concentration */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href="#reviews" className="transition hover:opacity-80" aria-label="رفتن به دیدگاه‌ها">
          <StarRating value={product.ratingAvg} count={product.ratingCount} size={15} />
        </a>
        <Link href={`/shop?gender=${product.gender}`} className="chip">
          {GENDER_LABEL[product.gender]}
        </Link>
        <span className="chip" title={CONCENTRATION_LONG[product.concentration]}>
          {CONCENTRATION_LABEL[product.concentration]}
        </span>
      </div>

      {/* SKU + stock */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-brand-line py-3 text-[12px] text-brand-muted">
        {selected && (
          <span>
            کد کالا: <span dir="ltr" className="font-medium text-brand-ink">{selected.sku}</span>
          </span>
        )}
        <span className={cn('flex items-center gap-1.5 font-medium', stockState.tone)}>
          <span className={cn('size-2 rounded-full', stockState.dot)} />
          {stockState.text}
        </span>
      </div>

      {/* variant selector */}
      <div className="mt-5">
        <p className="label">انتخاب وزن</p>
        <div className="hide-scrollbar flex flex-wrap gap-2">
          {product.variants.map((v) => {
            const disabled = !v.isActive || v.grams > stockGrams;
            return (
              <button
                key={v.id}
                type="button"
                disabled={disabled}
                onClick={() => setVariantId(v.id)}
                aria-pressed={v.id === selected?.id}
                className={cn(
                  'rounded-full border px-4 py-2 text-[13px] font-semibold transition',
                  v.id === selected?.id
                    ? 'border-brand-orange bg-[#FFF5E6] text-[#A9640B]'
                    : 'border-brand-line bg-white text-brand-ink hover:border-brand-gold',
                  disabled && 'cursor-not-allowed opacity-40 line-through',
                )}
              >
                <span className="num">{faNumber(v.grams)}</span> گرم
              </button>
            );
          })}
        </div>
      </div>

      {/* price */}
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          {selected && selected.compareAtPrice && selected.compareAtPrice > selected.price && (
            <p className="text-sm text-brand-muted">
              <span className="num line-through">{formatToman(selected.compareAtPrice)}</span> تومان
            </p>
          )}
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[26px] font-extrabold leading-none text-brand-ink num md:text-[30px]">
              {formatToman(selected?.price ?? 0)}
            </span>
            <span className="text-[13px] text-brand-muted">تومان</span>
          </p>
          <p className="mt-1.5 text-[11px] text-brand-muted">
            <span className="num">{formatToman(product.pricePerGram)}</span> تومان هر گرم
            {selected ? ` · ${faNumber(selected.grams)} گرم` : ''}
          </p>
        </div>
        {discount > 0 && (
          <span className="num rounded-full bg-brand-red px-3 py-1.5 text-[12px] font-bold text-white">
            {toFaDigits(discount)}٪ تخفیف
          </span>
        )}
      </div>

      {/* quantity + wishlist/share */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-full border border-brand-line bg-white p-1">
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={soldOut || qty >= maxQty}
            aria-label="افزایش تعداد"
            className="grid size-8 place-items-center rounded-full text-brand-ink transition hover:bg-[#F3F1EC] disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
          <span className="w-9 text-center text-sm font-bold num" aria-live="polite">
            {faNumber(qty)}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={soldOut || qty <= 1}
            aria-label="کاهش تعداد"
            className="grid size-8 place-items-center rounded-full text-brand-ink transition hover:bg-[#F3F1EC] disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={liked}
          aria-label={liked ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
          className={cn(
            'btn btn-outline size-11 !p-0',
            liked && 'border-brand-red text-brand-red',
          )}
        >
          <Heart className={cn('size-5', liked && 'fill-brand-red')} />
        </button>

        <button
          type="button"
          onClick={onShare}
          aria-label="اشتراک‌گذاری محصول"
          className="btn btn-outline size-11 !p-0"
        >
          <Share2 className="size-5" />
        </button>
      </div>

      {/* CTA */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() => onAdd(false)}
          disabled={soldOut || busy !== null}
          className="btn btn-primary w-full sm:flex-1"
        >
          <ShoppingBag className="size-[18px]" />
          {soldOut ? 'ناموجود' : busy === 'cart' ? 'در حال افزودن…' : 'افزودن به سبد خرید'}
        </button>
        <button
          type="button"
          onClick={() => onAdd(true)}
          disabled={soldOut || busy !== null}
          className="btn btn-dark w-full sm:w-auto"
        >
          <Zap className="size-[18px]" />
          {busy === 'buy' ? 'در حال پردازش…' : 'خرید سریع'}
        </button>
      </div>

      {/* trust chips */}
      <div className="mt-5 flex flex-wrap gap-2 text-[12px] text-[#5c5c5c]">
        <span className="flex items-center gap-1.5 rounded-full bg-brand-canvas px-3 py-1.5">
          <ShieldCheck className="size-4 text-brand-green" />
          اصالت تضمینی کالا
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-brand-canvas px-3 py-1.5">
          <Truck className="size-4 text-brand-gold" />
          ارسال به سراسر کشور
        </span>
      </div>

      {/* sticky mobile bar */}
      <div className="fixed inset-x-0 bottom-0 z-[90] border-t border-brand-line bg-white/95 shadow-lift backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5">
          <div className="min-w-0">
            {selected && selected.compareAtPrice && selected.compareAtPrice > selected.price && (
              <p className="text-[10px] text-brand-muted num line-through">
                {formatToman(selected.compareAtPrice)}
              </p>
            )}
            <p className="truncate text-sm font-extrabold text-brand-ink num">
              {formatToman(selected?.price ?? 0)}{' '}
              <span className="text-[10px] font-normal text-brand-muted">تومان</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAdd(false)}
            disabled={soldOut || busy !== null}
            className="btn btn-primary shrink-0 px-6 py-2.5 text-[13px]"
          >
            <ShoppingBag className="size-4" />
            {soldOut ? 'ناموجود' : 'افزودن به سبد'}
          </button>
        </div>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-brand-muted sm:hidden">
        <BadgeCheck className="size-3.5 text-brand-green" />
        پرداخت امن و اصالت کالا تضمین می‌شود.
      </p>
    </div>
  );
}