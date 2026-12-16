'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { formatToman, normalizeFa } from '@/lib/persian';

type Suggestion = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  image: string | null;
  brandFa: string;
  price: number;
};

const POPULAR = ['باکارات رژ', 'عود', 'وانیل', 'زنانه', 'تام فورد', 'ادو پرفیوم'];

const RECENT_KEY = 'aromist_recent_searches';

export function SearchBox({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Suggestion[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      if (raw) setRecent(JSON.parse(raw).slice(0, 5));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    const term = value.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : { products: [] }))
        .then((d) => setResults(d.products ?? []))
        .catch(() => {});
    }, 220);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [value]);

  const remember = (term: string) => {
    const next = [term, ...recent.filter((r) => normalizeFa(r) !== normalizeFa(term))].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const submit = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    remember(clean);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        role="search"
      >
        <div className="flex items-center gap-2 rounded-full border border-brand-line bg-[#F7F5F0] px-4 py-2.5 transition focus-within:border-brand-orange focus-within:bg-white">
          <Search className="size-4 shrink-0 text-brand-muted" />
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={compact ? 'جستجوی عطر…' : 'جستجوی عطر، برند یا نُت بویایی…'}
            aria-label="جستجوی محصول"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#B3AEA6]"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue('');
                setResults([]);
              }}
              aria-label="پاک کردن"
              className="text-brand-muted hover:text-brand-ink"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </form>

      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-brand-line bg-white p-3 shadow-lift animate-fade-up">
          {results.length > 0 && (
            <div className="mb-2">
              <p className="px-2 pb-1 text-[11px] font-semibold text-brand-muted">محصولات</p>
              <ul>
                {results.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`/product/${r.slug}`}
                      onClick={() => {
                        remember(value);
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#FAF7F1]"
                    >
                      <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-[#FBF7F0]">
                        <ProductImage src={r.image} seed={r.slug} alt={r.nameFa} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold">{r.nameFa}</span>
                        <span className="block truncate text-[11px] text-brand-muted">
                          {r.brandFa} · <span dir="ltr">{r.nameEn}</span>
                        </span>
                      </span>
                      <span className="shrink-0 text-[12px] font-bold num">
                        {formatToman(r.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => submit(value)}
                className="mt-1 w-full rounded-xl bg-[#FAF7F1] py-2 text-xs font-semibold text-brand-deep hover:bg-[#F6EFE3]"
              >
                دیدن همه نتایج برای «{value}»
              </button>
            </div>
          )}

          {value.trim().length < 2 && (
            <>
              {recent.length > 0 && (
                <div className="mb-2">
                  <p className="flex items-center gap-1 px-2 pb-1 text-[11px] font-semibold text-brand-muted">
                    <Clock className="size-3" /> جستجوهای اخیر
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {recent.map((r) => (
                      <button key={r} type="button" onClick={() => submit(r)} className="chip">
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="flex items-center gap-1 px-2 pb-1 text-[11px] font-semibold text-brand-muted">
                  <TrendingUp className="size-3" /> جستجوهای پرطرفدار
                </p>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {POPULAR.map((p) => (
                    <button key={p} type="button" onClick={() => submit(p)} className="chip">
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {value.trim().length >= 2 && results.length === 0 && (
            <p className="px-2 py-4 text-center text-xs text-brand-muted">
              نتیجه‌ای پیدا نشد. املای دیگری را امتحان کنید.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
