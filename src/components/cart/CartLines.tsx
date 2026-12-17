'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { ProductImage } from '@/components/product/BottleArt';
import { useStore } from '@/components/providers/StoreProvider';
import { formatToman, toFaDigits } from '@/lib/persian';
import type { CartLine } from '@/lib/cart';

export function CartLines({ lines }: { lines: CartLine[] }) {
  const router = useRouter();
  const { refreshCart, notify } = useStore();
  const [busy, setBusy] = useState<string | null>(null);

  const change = async (itemId: string, quantity: number) => {
    setBusy(itemId);
    await fetch('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, quantity }),
    });
    await refreshCart();
    router.refresh();
    setBusy(null);
  };

  const remove = async (itemId: string) => {
    setBusy(itemId);
    await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, { method: 'DELETE' });
    await refreshCart();
    router.refresh();
    notify('محصول از سبد خرید حذف شد.');
    setBusy(null);
  };

  return (
    <ul className="space-y-3">
      {lines.map((l) => (
        <li
          key={l.id}
          className={`flex gap-3 rounded-[20px] border border-brand-line bg-white p-3 transition ${
            busy === l.id ? 'opacity-60' : ''
          }`}
        >
          <Link
            href={`/product/${l.productSlug}`}
            className="size-24 shrink-0 overflow-hidden rounded-2xl bg-[#FBF7F0]"
          >
            <ProductImage src={l.image} seed={l.productSlug} alt={l.productNameFa} />
          </Link>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-brand-muted">{l.brandNameFa}</p>
                <Link
                  href={`/product/${l.productSlug}`}
                  className="line-clamp-2 text-[13.5px] font-semibold leading-6 hover:text-brand-deep"
                >
                  {l.productNameFa}
                </Link>
                <p className="mt-1 text-[11.5px] text-brand-muted num">
                  {toFaDigits(l.grams)} گرم
                </p>
                {l.stockGrams <= 200 && l.stockGrams > 0 && (
                  <p className="mt-1 text-[10.5px] font-semibold text-brand-red num">
                    تنها {toFaDigits(l.stockGrams)} گرم باقی مانده
                  </p>
                )}
                {l.grams > l.stockGrams && (
                  <p className="mt-1 text-[10.5px] font-semibold text-brand-red">ناموجود</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => remove(l.id)}
                aria-label="حذف از سبد"
                className="grid size-8 place-items-center rounded-full text-brand-muted transition hover:bg-[#FDECEC] hover:text-brand-red"
              >
                <Trash2 className="size-4" />
              </button>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
              <div className="flex items-center gap-1 rounded-full border border-brand-line px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => change(l.id, l.quantity + 1)}
                  disabled={
                    l.quantity >= Math.floor(l.stockGrams / Math.max(1, l.grams)) || busy === l.id
                  }
                  aria-label="افزایش تعداد"
                  className="grid size-7 place-items-center rounded-full hover:bg-[#F3F1EC] disabled:opacity-40"
                >
                  <Plus className="size-3.5" />
                </button>
                <span className="w-7 text-center text-[12.5px] font-bold num">
                  {toFaDigits(l.quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => change(l.id, l.quantity - 1)}
                  disabled={l.quantity <= 1 || busy === l.id}
                  aria-label="کاهش تعداد"
                  className="grid size-7 place-items-center rounded-full hover:bg-[#F3F1EC] disabled:opacity-40"
                >
                  <Minus className="size-3.5" />
                </button>
              </div>

              <div className="text-end">
                {l.compareAtPrice && l.compareAtPrice > l.unitPrice && (
                  <p className="text-[10.5px] text-brand-muted line-through num">
                    {formatToman(l.compareAtPrice * l.quantity)}
                  </p>
                )}
                <p className="text-[13.5px] font-bold num">
                  {formatToman(l.lineTotal)} <span className="text-[10px] font-normal">تومان</span>
                </p>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
