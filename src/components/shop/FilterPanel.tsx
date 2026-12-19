'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { list, PRICE_MAX, PRICE_MIN } from '@/lib/shop-query';
import { CONCENTRATION_LABEL, LONGEVITY_LABEL, OCCASIONS, SEASONS, SILLAGE_LABEL } from '@/lib/labels';
import { toFaDigits, formatToman } from '@/lib/persian';
import { VOLUME_OPTIONS } from '@/lib/nav';
import { cn } from '@/lib/utils';

export type FilterOptions = {
  brands: { slug: string; nameFa: string; count: number }[];
  families: { slug: string; nameFa: string }[];
  notes: { slug: string; nameFa: string }[];
};

const GENDERS = [
  { value: 'WOMEN', label: 'زنانه' },
  { value: 'MEN', label: 'مردانه' },
  { value: 'UNISEX', label: 'مشترک' },
  { value: 'CHILDREN', label: 'کودکان' },
];

const AVAILABILITY = [
  { value: 'in-stock', label: 'موجود' },
  { value: 'out-of-stock', label: 'ناموجود' },
  { value: 'on-sale', label: 'دارای تخفیف' },
  { value: 'new', label: 'جدید' },
  { value: 'best', label: 'پرفروش' },
];

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-brand-line py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-[13px] font-semibold text-brand-ink"
      >
        {title}
        <ChevronDown className={cn('size-4 text-brand-muted transition', open && 'rotate-180')} />
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
  count,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  count?: number;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[#4a4a4a]">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 cursor-pointer rounded border-brand-line accent-[#F49A16]"
      />
      <span className="flex-1">{label}</span>
      {typeof count === 'number' && (
        <span className="text-[10.5px] text-brand-muted num">{toFaDigits(count)}</span>
      )}
    </label>
  );
}

export function FilterPanel({ options }: { options: FilterOptions }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [brandQuery, setBrandQuery] = useState('');
  const [noteQuery, setNoteQuery] = useState('');

  const active = (key: string) => list(searchParams.get(key) ?? undefined);

  const push = (mutate: (sp: URLSearchParams) => void) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.delete('page');
    mutate(sp);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggleMulti = (key: string, value: string) => {
    push((sp) => {
      const current = list(sp.get(key) ?? undefined);
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      if (next.length) sp.set(key, next.join(','));
      else sp.delete(key);
    });
  };

  const setSingle = (key: string, value?: string) => {
    push((sp) => {
      if (!value) sp.delete(key);
      else sp.set(key, value);
    });
  };

  const minPrice = Number(searchParams.get('min') ?? PRICE_MIN);
  const maxPrice = Number(searchParams.get('max') ?? PRICE_MAX);

  const filteredBrands = options.brands.filter((b) =>
    b.nameFa.toLowerCase().includes(brandQuery.toLowerCase()),
  );
  const filteredNotes = options.notes.filter((n) =>
    n.nameFa.toLowerCase().includes(noteQuery.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between pb-1">
        <p className="flex items-center gap-1.5 text-[13px] font-bold">
          <SlidersHorizontal className="size-4 text-brand-orange" />
          فیلترها
        </p>
        <button
          type="button"
          onClick={() => router.push(pathname, { scroll: false })}
          className="text-[11px] font-semibold text-brand-deep hover:underline"
        >
          پاک کردن همه
        </button>
      </div>

      <Section title="جنسیت" defaultOpen>
        {GENDERS.map((g) => (
          <CheckRow
            key={g.value}
            label={g.label}
            checked={active('gender').includes(g.value)}
            onChange={() => toggleMulti('gender', g.value)}
          />
        ))}
      </Section>

      <Section title="برند" defaultOpen>
        <div className="relative">
          <Search className="pointer-events-none absolute end-2.5 top-1/2 size-3.5 -translate-y-1/2 text-brand-muted" />
          <input
            value={brandQuery}
            onChange={(e) => setBrandQuery(e.target.value)}
            placeholder="جستجوی برند…"
            className="field !py-1.5 !ps-2 !pe-8 text-[12px]"
          />
        </div>
        <div className="max-h-44 space-y-2 overflow-y-auto pe-1">
          {filteredBrands.map((b) => (
            <CheckRow
              key={b.slug}
              label={b.nameFa}
              count={b.count}
              checked={active('brand').includes(b.slug)}
              onChange={() => toggleMulti('brand', b.slug)}
            />
          ))}
          {filteredBrands.length === 0 && (
            <p className="text-[11px] text-brand-muted">برندی یافت نشد.</p>
          )}
        </div>
      </Section>

      <Section title="محدوده قیمت هر گرم">
        <div className="space-y-3">
          <p className="text-[10.5px] leading-5 text-brand-muted">
            بازه بر اساس قیمت <span className="font-semibold text-brand-ink">یک گرم</span> عطر است،
            نه قیمت بسته ۲۰ تا ۱۰۰ گرمی.
          </p>
          <div className="flex items-center justify-between rounded-lg bg-brand-cream px-2.5 py-1.5 text-[11px] font-semibold text-brand-ink num">
            <span>{formatToman(minPrice)}</span>
            <span className="text-[9.5px] font-normal text-brand-muted">تومان / هر گرم</span>
            <span>{formatToman(maxPrice)}</span>
          </div>
          <div>
            <label className="mb-1 block text-[10.5px] text-brand-muted">از</label>
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={5000}
              value={minPrice}
              onChange={(e) => {
                const v = Math.min(Number(e.target.value), maxPrice - 5000);
                setSingle('min', v > 0 ? String(v) : undefined);
              }}
              className="w-full accent-[#B4883F]"
              aria-label="حداقل قیمت هر گرم"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10.5px] text-brand-muted">تا</label>
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={5000}
              value={maxPrice}
              onChange={(e) => {
                const v = Math.max(Number(e.target.value), minPrice + 5000);
                setSingle('max', v < PRICE_MAX ? String(v) : undefined);
              }}
              className="w-full accent-[#B4883F]"
              aria-label="حداکثر قیمت هر گرم"
            />
          </div>
        </div>
      </Section>

      <Section title="غلظت رایحه">
        {(Object.keys(CONCENTRATION_LABEL) as Array<keyof typeof CONCENTRATION_LABEL>).map((c) => (
          <CheckRow
            key={c}
            label={CONCENTRATION_LABEL[c]}
            checked={active('conc').includes(c)}
            onChange={() => toggleMulti('conc', c)}
          />
        ))}
      </Section>

      <Section title="خانواده بویایی">
        {options.families.map((f) => (
          <CheckRow
            key={f.slug}
            label={f.nameFa}
            checked={active('family').includes(f.slug)}
            onChange={() => toggleMulti('family', f.slug)}
          />
        ))}
      </Section>

      <Section title="نُت‌های بویایی">
        <div className="relative">
          <Search className="pointer-events-none absolute end-2.5 top-1/2 size-3.5 -translate-y-1/2 text-brand-muted" />
          <input
            value={noteQuery}
            onChange={(e) => setNoteQuery(e.target.value)}
            placeholder="جستجوی نُت…"
            className="field !py-1.5 !ps-2 !pe-8 text-[12px]"
          />
        </div>
        <div className="max-h-44 space-y-2 overflow-y-auto pe-1">
          {filteredNotes.map((n) => (
            <CheckRow
              key={n.slug}
              label={n.nameFa}
              checked={active('notes').includes(n.slug)}
              onChange={() => toggleMulti('notes', n.slug)}
            />
          ))}
          {filteredNotes.length === 0 && (
            <p className="text-[11px] text-brand-muted">نُتی یافت نشد.</p>
          )}
        </div>
      </Section>

      <Section title="فصل">
        {SEASONS.map((s) => (
          <CheckRow
            key={s.code}
            label={s.label}
            checked={active('season').includes(s.code)}
            onChange={() => toggleMulti('season', s.code)}
          />
        ))}
      </Section>

      <Section title="مناسبت">
        {OCCASIONS.map((o) => (
          <CheckRow
            key={o.code}
            label={o.label}
            checked={active('occasion').includes(o.code)}
            onChange={() => toggleMulti('occasion', o.code)}
          />
        ))}
      </Section>

      <Section title="ماندگاری">
        {(Object.keys(LONGEVITY_LABEL) as Array<keyof typeof LONGEVITY_LABEL>).map((l) => (
          <CheckRow
            key={l}
            label={LONGEVITY_LABEL[l]}
            checked={active('longevity').includes(l)}
            onChange={() => toggleMulti('longevity', l)}
          />
        ))}
      </Section>

      <Section title="پخش بو">
        {(Object.keys(SILLAGE_LABEL) as Array<keyof typeof SILLAGE_LABEL>).map((s) => (
          <CheckRow
            key={s}
            label={SILLAGE_LABEL[s]}
            checked={active('sillage').includes(s)}
            onChange={() => toggleMulti('sillage', s)}
          />
        ))}
      </Section>

      <Section title="وزن">
        {VOLUME_OPTIONS.map((v) => (
          <CheckRow
            key={v}
            label={`${toFaDigits(v)} گرم`}
            checked={active('volume').includes(String(v))}
            onChange={() => toggleMulti('volume', String(v))}
          />
        ))}
      </Section>

      <Section title="وضعیت">
        {AVAILABILITY.map((a) => (
          <CheckRow
            key={a.value}
            label={a.label}
            checked={searchParams.get('avail') === a.value}
            onChange={() =>
              setSingle('avail', searchParams.get('avail') === a.value ? undefined : a.value)
            }
          />
        ))}
      </Section>
    </div>
  );
}

export function MobileFilterButton({
  activeCount,
  children,
}: {
  activeCount: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-outline gap-1.5 px-3 py-2 text-xs lg:hidden"
      >
        <SlidersHorizontal className="size-3.5" />
        فیلترها
        {activeCount > 0 && (
          <span className="grid size-4 place-items-center rounded-full bg-brand-orange text-[9px] font-bold text-[#1f1a12] num">
            {toFaDigits(activeCount)}
          </span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-[105] lg:hidden">
          <div
            className="absolute inset-0 bg-[#252525]/45 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[24px] bg-white shadow-lift animate-fade-up">
            <div className="flex items-center justify-between border-b border-brand-line px-4 py-3">
              <p className="text-sm font-bold">فیلتر محصولات</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن"
                className="grid size-8 place-items-center rounded-full hover:bg-[#F3F1EC]"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-2">{children}</div>
            <div className="border-t border-brand-line p-3">
              <button type="button" onClick={() => setOpen(false)} className="btn btn-primary w-full">
                نمایش نتایج
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
