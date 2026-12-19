'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { list } from '@/lib/shop-query';
import { SORT_OPTIONS } from '@/lib/nav';
import { CONCENTRATION_LABEL, LONGEVITY_LABEL, OCCASION_LABEL, SEASON_LABEL, SILLAGE_LABEL, GENDER_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits } from '@/lib/persian';

const KEY_LABEL: Record<string, string> = {
  gender: 'جنسیت',
  brand: 'برند',
  conc: 'غلظت',
  family: 'خانواده',
  notes: 'نُت',
  season: 'فصل',
  occasion: 'مناسبت',
  longevity: 'ماندگاری',
  sillage: 'پخش بو',
  volume: 'وزن',
  avail: 'وضعیت',
  min: 'از قیمت هر گرم',
  max: 'تا قیمت هر گرم',
  q: 'جستجو',
  price: 'محدوده قیمت هر گرم',
};

const VALUE_LABEL: Record<string, string> = {
  ...GENDER_LABEL,
  ...CONCENTRATION_LABEL,
  ...LONGEVITY_LABEL,
  ...SILLAGE_LABEL,
  ...SEASON_LABEL,
  ...OCCASION_LABEL,
  'in-stock': 'موجود',
  'out-of-stock': 'ناموجود',
  'on-sale': 'دارای تخفیف',
  new: 'جدید',
  best: 'پرفروش',
  exclusive: 'خاص',
  affordable: 'اقتصادی',
  mid: 'میان‌رده',
  premium: 'پریمیوم',
  luxury: 'لوکس',
};

export const FILTER_KEYS = [
  'gender',
  'brand',
  'conc',
  'family',
  'notes',
  'season',
  'occasion',
  'longevity',
  'sillage',
  'volume',
  'avail',
  'min',
  'max',
  'price',
  'q',
];

export function countActiveFilters(params: URLSearchParams): number {
  return FILTER_KEYS.reduce((sum, key) => sum + list(params.get(key) ?? undefined).length, 0);
}

export function ShopToolbar({
  total,
  labels,
}: {
  total: number;
  labels: { brands: Record<string, string>; families: Record<string, string>; notes: Record<string, string> };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = (key: string, value?: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete('page');
    if (!value) sp.delete(key);
    else sp.set(key, value);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const removeValue = (key: string, value: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete('page');
    if (key === 'avail' || key === 'min' || key === 'max' || key === 'price' || key === 'q') {
      sp.delete(key);
    } else {
      const next = list(sp.get(key) ?? undefined).filter((v) => v !== value);
      if (next.length) sp.set(key, next.join(','));
      else sp.delete(key);
    }
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const chips: { key: string; value: string; label: string }[] = [];
  for (const key of FILTER_KEYS) {
    const values = list(searchParams.get(key) ?? undefined);
    for (const value of values) {
      let label = VALUE_LABEL[value] ?? value;
      if (key === 'brand') label = labels.brands[value] ?? value;
      if (key === 'family') label = labels.families[value] ?? value;
      if (key === 'notes') label = labels.notes[value] ?? value;
      if (key === 'volume') label = `${toFaDigits(value)} گرم`;
      if (key === 'price') label = `${VALUE_LABEL[value] ?? value} · هر گرم`;
      if (key === 'min') label = `از ${formatToman(Number(value))} هر گرم`;
      if (key === 'max') label = `تا ${formatToman(Number(value))} هر گرم`;
      chips.push({ key, value, label });
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] text-brand-muted">
          <span className="font-bold text-brand-ink num">{toFaDigits(total)}</span> محصول یافت شد
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="whitespace-nowrap text-[11.5px] text-brand-muted">
            مرتب‌سازی
          </label>
          <select
            id="sort"
            value={searchParams.get('sort') ?? 'popular'}
            onChange={(e) => setParam('sort', e.target.value)}
            className="rounded-full border border-brand-line bg-brand-surface px-3 py-1.5 text-[12px] font-medium text-brand-ink outline-none transition focus:border-brand-gold"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-brand-line/70 pt-3">
          {chips.map((c) => (
            <button
              key={`${c.key}-${c.value}`}
              type="button"
              onClick={() => removeValue(c.key, c.value)}
              className="inline-flex items-center gap-1 rounded-full border border-brand-goldsoft bg-brand-cream px-2.5 py-1 text-[11px] font-medium text-[#7a5416] transition hover:border-brand-gold"
            >
              <span className="text-[10px] text-[#7a5416]/65">{KEY_LABEL[c.key]}:</span>
              {c.label}
              <X className="size-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => router.push(pathname, { scroll: false })}
            className="ms-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-brand-red transition hover:bg-[#FDECEC]"
          >
            <X className="size-3" />
            حذف همه فیلترها
          </button>
        </div>
      )}
    </div>
  );
}
