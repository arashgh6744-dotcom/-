'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { useStore } from '@/components/providers/StoreProvider';
import { formatToman, toFaDigits } from '@/lib/persian';

type Line = {
  id: string;
  variantId: string;
  quantity: number;
  productNameFa: string;
  productSlug: string;
  brandNameFa: string;
  grams: number;
  unitPrice: number;
  compareAtPrice: number | null;
  image: string | null;
  stockGrams: number;
  lineTotal: number;
};

export function CartDrawer() {
  const { cartOpen, setCartOpen, refreshCart, notify } = useStore();
  const pathname = usePathname();
  const [lines, setLines] = useState<Line[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Never keep the drawer over a page the shopper just navigated to.
  useEffect(() => {
    setCartOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setLines(data.lines ?? []);
        setSubtotal(data.subtotal ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (cartOpen) void load();
  }, [cartOpen, load]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCartOpen(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [cartOpen, setCartOpen]);

  const changeQty = async (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    await fetch('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, quantity }),
    });
    await load();
    await refreshCart();
  };

  const remove = async (itemId: string) => {
    await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, { method: 'DELETE' });
    await load();
    await refreshCart();
    notify('محصول از سبد خرید حذف شد.');
  };

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[115]">
      <div
        className="absolute inset-0 bg-[#252525]/40 backdrop-blur-[3px] animate-fade-in"
        onClick={() => setCartOpen(false)}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-lift animate-fade-in"
      >
        <header className="flex items-center justify-between border-b border-brand-line px-5 py-4">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <ShoppingBag className="size-4 text-brand-orange" />
            سبد خرید
            <span className="text-xs font-normal text-brand-muted num">
              ({toFaDigits(lines.length)})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="بستن سبد"
            className="grid size-8 place-items-center rounded-full hover:bg-[#F3F1EC]"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading && lines.length === 0 && (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="skeleton h-24 rounded-2xl" />
              ))}
            </div>
          )}

          {!loading && lines.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="grid size-16 place-items-center rounded-full bg-[#FBF3E6]">
                <ShoppingBag className="size-6 text-brand-orange" />
              </div>
              <p className="text-sm font-semibold">سبد خرید شما خالی است</p>
              <p className="max-w-[16rem] text-xs leading-6 text-brand-muted">
                از میان رایحه‌های منتخب آرومیست انتخاب کنید و اولین عطر خود را اضافه کنید.
              </p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-primary mt-2">
                مشاهده فروشگاه
              </Link>
            </div>
          )}

          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-3 rounded-2xl border border-brand-line p-2.5">
                <Link
                  href={`/product/${l.productSlug}`}
                  onClick={() => setCartOpen(false)}
                  className="size-20 shrink-0 overflow-hidden rounded-xl bg-[#FBF7F0]"
                >
                  <ProductImage src={l.image} seed={l.productSlug} alt={l.productNameFa} />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-brand-muted">{l.brandNameFa}</p>
                      <Link
                        href={`/product/${l.productSlug}`}
                        onClick={() => setCartOpen(false)}
                        className="line-clamp-2 text-[13px] font-semibold leading-5 hover:text-brand-deep"
                      >
                        {l.productNameFa}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-brand-muted num">
                        {toFaDigits(l.grams)} گرم
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(l.id)}
                      aria-label="حذف"
                      className="text-brand-muted transition hover:text-brand-red"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center gap-1 rounded-full border border-brand-line px-1">
                      <button
                        type="button"
                        onClick={() => changeQty(l.id, l.quantity + 1)}
                        disabled={l.quantity >= Math.floor(l.stockGrams / Math.max(1, l.grams))}
                        aria-label="افزایش"
                        className="grid size-6 place-items-center rounded-full hover:bg-[#F3F1EC] disabled:opacity-40"
                      >
                        <Plus className="size-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold num">
                        {toFaDigits(l.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQty(l.id, l.quantity - 1)}
                        disabled={l.quantity <= 1}
                        aria-label="کاهش"
                        className="grid size-6 place-items-center rounded-full hover:bg-[#F3F1EC] disabled:opacity-40"
                      >
                        <Minus className="size-3" />
                      </button>
                    </div>
                    <span className="text-[13px] font-bold num">{formatToman(l.lineTotal)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {lines.length > 0 && (
          <footer className="border-t border-brand-line px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-muted">جمع سبد خرید</span>
              <span className="font-bold num">
                {formatToman(subtotal)} <span className="text-[11px] font-normal">تومان</span>
              </span>
            </div>
            <p className="mt-1 text-[11px] text-brand-muted">
              هزینه ارسال در مرحله بعد محاسبه می‌شود.
            </p>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="btn btn-primary mt-3 w-full"
            >
              ادامه فرآیند خرید
            </Link>
            <Link
              href="/cart"
              onClick={() => setCartOpen(false)}
              className="btn btn-ghost mt-1 w-full text-xs"
            >
              مشاهده سبد خرید
            </Link>
          </footer>
        )}
      </aside>
    </div>
  );
}
