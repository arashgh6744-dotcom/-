import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { readCart, summariseCart } from '@/lib/cart';
import { getSettings } from '@/lib/settings';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { CartLines } from '@/components/cart/CartLines';
import { formatToman, toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'سبد خرید',
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const [cart, settings] = await Promise.all([readCart(), getSettings()]);
  const summary = summariseCart(cart);

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={[{ label: 'سبد خرید' }]} />
      <h1 className="mb-5 text-xl font-bold md:text-2xl">سبد خرید</h1>

      {summary.lines.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-brand-line bg-white py-16 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-[#FBF3E6]">
            <ShoppingBag className="size-7 text-brand-orange" />
          </div>
          <p className="mt-3 text-sm font-bold">سبد خرید شما خالی است</p>
          <p className="mt-1 max-w-sm text-[12px] leading-6 text-brand-muted">
            رایحه‌های منتخب آرومیست را ببینید و اولین عطر خود را انتخاب کنید.
          </p>
          <Link href="/shop" className="btn btn-primary mt-4">
            مشاهده فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div>
            <CartLines lines={summary.lines} />
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[18px] border border-brand-line bg-white px-4 py-3 text-[11.5px] text-brand-muted">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-brand-green" /> ضمانت اصالت کالا
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="size-3.5 text-brand-deep" /> ارسال سریع به سراسر ایران
              </span>
            </div>
          </div>

          <aside className="h-fit rounded-[22px] border border-brand-line bg-white p-4 lg:sticky lg:top-32">
            <h2 className="text-sm font-bold">خلاصه سفارش</h2>
            <dl className="mt-3 space-y-2 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-brand-muted">
                  جمع کالاها ({toFaDigits(summary.count)} قلم)
                </dt>
                <dd className="font-semibold num">{formatToman(summary.subtotal)}</dd>
              </div>
              {summary.savings > 0 && (
                <div className="flex items-center justify-between text-brand-green">
                  <dt>سود شما از تخفیف</dt>
                  <dd className="font-semibold num">{formatToman(summary.savings)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-brand-muted">هزینه ارسال</dt>
                <dd className="text-[11.5px] text-brand-muted">در مرحله بعد</dd>
              </div>
            </dl>

            <div className="mt-3 border-t border-brand-line pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold">مبلغ قابل پرداخت</span>
                <span className="text-[15px] font-bold num">
                  {formatToman(summary.subtotal)}{' '}
                  <span className="text-[10px] font-normal text-brand-muted">تومان</span>
                </span>
              </div>
              {summary.subtotal >= settings.freeShippingThreshold && (
                <p className="mt-1.5 rounded-lg bg-[#EAF7EF] px-2 py-1 text-[10.5px] text-[#2f7a52]">
                  سفارش شما مشمول ارسال رایگان است.
                </p>
              )}
            </div>

            <Link href="/checkout" className="btn btn-primary mt-4 w-full">
              ادامه فرآیند خرید
              <ArrowLeft className="size-4" />
            </Link>
            <Link href="/shop" className="btn btn-ghost mt-1 w-full text-xs">
              ادامه خرید
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
