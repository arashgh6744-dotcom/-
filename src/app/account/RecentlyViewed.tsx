'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { formatToman, toFaDigits } from '@/lib/persian';

type RecentProduct = {
  id: string;
  slug: string;
  nameFa: string;
  brandNameFa: string;
  image: string | null;
  price: number;
};

const KEY = 'aromist_recently_viewed';
const MAX_SHOWN = 4;

/** Reads recently-viewed slugs from localStorage and renders small product teasers. */
export function RecentlyViewed() {
  const [products, setProducts] = useState<RecentProduct[] | null>(null);

  useEffect(() => {
    let slugs: string[] = [];
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          slugs = parsed.filter((s): s is string => typeof s === 'string' && s.length > 0);
        }
      }
    } catch {
      slugs = [];
    }

    if (!slugs.length) {
      setProducts([]);
      return;
    }

    let cancelled = false;
    (async () => {
      const results: RecentProduct[] = [];
      await Promise.all(
        slugs.slice(0, MAX_SHOWN).map(async (slug) => {
          try {
            const res = await fetch(`/api/products/${slug}`, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            const cheapest = (data.variants as { price: number }[] | undefined)?.[0];
            if (!cancelled && data?.id && data?.nameFa) {
              results.push({
                id: data.id,
                slug: data.slug ?? slug,
                nameFa: data.nameFa,
                brandNameFa: data.brandNameFa ?? '',
                image: data.image ?? null,
                price: cheapest?.price ?? 0,
              });
            }
          } catch {
            /* skip broken entries */
          }
        }),
      );
      if (!cancelled) setProducts(results);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Still loading — skeleton grid so the layout doesn't jump.
  if (products === null) {
    return (
      <section className="card p-5 md:p-6">
        <div className="flex items-center gap-2">
          <History className="size-4 text-brand-deep" />
          <h2 className="text-base font-bold text-brand-ink">آخرین محصولات دیده‌شده</h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-40 rounded-[16px]" />
          ))}
        </div>
      </section>
    );
  }

  if (!products.length) return null;

  return (
    <section className="card p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="size-4 text-brand-deep" />
          <h2 className="text-base font-bold text-brand-ink">آخرین محصولات دیده‌شده</h2>
        </div>
        <Link href="/" className="text-xs font-semibold text-brand-deep transition hover:text-brand-orange">
          مشاهده فروشگاه
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            className="group rounded-[16px] border border-brand-line bg-white p-3 transition hover:border-[#F1E3CB] hover:shadow-soft"
          >
            <div className="aspect-square overflow-hidden rounded-[12px] bg-[#FBF7F0]">
              <ProductImage src={p.image} seed={p.slug} alt={p.nameFa} imageClassName="transition duration-500 group-hover:scale-105" />
            </div>
            <p className="mt-2 truncate text-[11px] font-semibold text-brand-muted">{p.brandNameFa}</p>
            <p className="truncate text-[13px] font-semibold text-brand-ink">{p.nameFa}</p>
            {p.price > 0 && (
              <p className="mt-1 text-[12px] font-bold text-brand-ink num">
                {formatToman(p.price)} <span className="text-[10px] font-normal text-brand-muted">تومان</span>
              </p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}