'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { formatToman } from '@/lib/persian';

const STORAGE_KEY = 'aromist_recently_viewed';
const MAX_ITEMS = 8;

type RecentProduct = {
  slug: string;
  nameFa: string;
  brandNameFa: string;
  image: string | null;
  price: number | null;
};

/**
 * «اخیراً دیده‌اید» — persisted in localStorage as an array of slugs.
 * On mount the current product is pushed to the front (capped at 8) and
 * the remaining slugs are hydrated into small cards via the public API.
 */
export function RecentlyViewed({ slug }: { slug: string }) {
  const [items, setItems] = useState<RecentProduct[]>([]);

  useEffect(() => {
    let cancelled = false;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      const stored = Array.isArray(parsed)
        ? parsed.filter((s): s is string => typeof s === 'string' && s.length > 0)
        : [];
      const others = Array.from(new Set(stored.filter((s) => s !== slug))).slice(0, MAX_ITEMS - 1);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([slug, ...others].slice(0, MAX_ITEMS)));

      if (!others.length) return;

      void Promise.allSettled(
        others.map(async (s) => {
          const res = await fetch(`/api/products/${s}`, { cache: 'no-store' });
          if (!res.ok) return null;
          return res.json();
        }),
      ).then((results) => {
        if (cancelled) return;
        const list: RecentProduct[] = results
          .map((r) => (r.status === 'fulfilled' ? r.value : null))
          .filter(
            (d): d is {
              slug: string;
              nameFa: string;
              brandNameFa: string;
              image: string | null;
              variants: Array<{ price: number }>;
            } => Boolean(d && typeof d.slug === 'string' && typeof d.nameFa === 'string'),
          )
          .map((d) => ({
            slug: d.slug,
            nameFa: d.nameFa,
            brandNameFa: d.brandNameFa ?? '',
            image: d.image ?? null,
            price: d.variants?.length ? Math.min(...d.variants.map((v) => v.price)) : null,
          }));
        setItems(list);
      });
    } catch {
      /* localStorage unavailable — silently skip */
    }

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (!items.length) return null;

  return (
    <section aria-label="اخیراً دیده‌اید">
      <div className="mb-5 flex items-center gap-2">
        <History className="size-4 text-brand-deep" />
        <h2 className="section-title">اخیراً دیده‌اید</h2>
      </div>
      <div className="rule-gold mb-6" />
      <div className="hide-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`/product/${item.slug}`}
            className="group flex w-[142px] shrink-0 flex-col overflow-hidden rounded-[16px] border border-brand-line bg-white transition hover:-translate-y-0.5 hover:border-[#F1E3CB] hover:shadow-soft"
          >
            <div className="aspect-square w-full overflow-hidden bg-[#FBF7F0]">
              <ProductImage
                src={item.image}
                seed={item.slug}
                alt={item.nameFa}
                imageClassName="transition duration-500 group-hover:scale-[1.05]"
                className="transition duration-500 group-hover:scale-[1.05]"
              />
            </div>
            <div className="flex flex-col gap-1 p-2.5">
              <p className="truncate text-[10.5px] font-semibold text-brand-muted">
                {item.brandNameFa}
              </p>
              <p className="line-clamp-1 text-[12px] font-bold text-brand-ink">{item.nameFa}</p>
              {item.price !== null && (
                <p className="num text-[12px] font-bold text-brand-deep">
                  {formatToman(item.price)}{' '}
                  <span className="text-[10px] font-normal text-brand-muted">تومان</span>
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}