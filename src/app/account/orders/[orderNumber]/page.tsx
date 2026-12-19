import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ChevronLeft, Package, MapPin, Truck, Receipt } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits, formatFaDate } from '@/lib/persian';
import { ProductImage } from '@/components/product/BottleArt';
import { StatusChip } from '../../StatusChip';

export const dynamic = 'force-dynamic';

type PageProps = { params: Promise<{ orderNumber: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `سفارش ${toFaDigits(orderNumber)}` };
}

export default async function OrderDetailPage({ params }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/orders');

  const { orderNumber } = await params;

  // Ownership is enforced in the query itself — someone else's order simply doesn't exist.
  const order = await prisma.order.findFirst({
    where: { orderNumber, userId: user.id },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/account/orders"
            className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-muted transition hover:text-brand-deep"
          >
            بازگشت به سفارش‌ها
            <ChevronLeft className="size-3.5" />
          </Link>
          <h1 className="text-2xl font-bold text-brand-ink">
            سفارش <span className="num" dir="ltr">{toFaDigits(order.orderNumber)}</span>
          </h1>
          <p className="mt-1.5 text-sm text-brand-muted">{formatFaDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip label={ORDER_STATUS_LABEL[order.status]} tone={ORDER_STATUS_TONE[order.status]} />
          <StatusChip
            label={PAYMENT_STATUS_LABEL[order.paymentStatus]}
            tone="border-neutral-200 bg-neutral-50 text-neutral-600"
          />
        </div>
      </div>

      {order.trackingCode && (
        <section className="card flex flex-wrap items-center gap-3 border-brand-orange/40 bg-[#FFF9EE] px-5 py-4">
          <Truck className="size-4 text-brand-deep" />
          <p className="text-sm font-semibold text-brand-ink">کد رهگیری مرسوله:</p>
          <p className="text-sm font-bold text-brand-deep num" dir="ltr">
            {toFaDigits(order.trackingCode)}
          </p>
        </section>
      )}

      {/* Items */}
      <section className="card overflow-hidden">
        <h2 className="flex items-center gap-2 border-b border-brand-line px-5 py-4 text-base font-bold text-brand-ink">
          <Package className="size-4 text-brand-deep" />
          اقلام سفارش
        </h2>
        <ul className="divide-y divide-brand-line">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 px-5 py-4">
              <div className="size-16 shrink-0 overflow-hidden rounded-[14px] bg-[#FBF7F0]">
                <ProductImage src={item.imageUrl} seed={item.productSlug} alt={item.productNameFa} />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/product/${item.productSlug}`}
                  className="truncate text-sm font-semibold text-brand-ink transition hover:text-brand-deep"
                >
                  {item.productNameFa}
                </Link>
                <p className="mt-1 text-xs text-brand-muted">
                  {item.brandNameFa} · <span className="num">{toFaDigits(item.grams)}</span> گرم
                </p>
                <p className="mt-1 text-xs text-brand-muted num">
                  {formatToman(item.unitPrice)} × {toFaDigits(item.quantity)} عدد
                </p>
              </div>
              <p className="shrink-0 text-sm font-bold text-brand-ink num">
                {formatToman(item.lineTotal)} تومان
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Totals */}
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
            <Receipt className="size-4 text-brand-deep" />
            خلاصه پرداخت
          </h2>
          <dl className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-brand-muted">جمع اقلام</dt>
              <dd className="font-semibold text-brand-ink num">{formatToman(order.subtotal)} تومان</dd>
            </div>
            {order.discountTotal > 0 && (
              <div className="flex items-center justify-between">
                <dt className="text-brand-muted">تخفیف</dt>
                <dd className="font-semibold text-brand-green num">
                  {formatToman(order.discountTotal)}− تومان
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-brand-muted">هزینه ارسال</dt>
              <dd className="font-semibold text-brand-ink num">
                {order.shippingCost > 0 ? `${formatToman(order.shippingCost)} تومان` : 'رایگان'}
              </dd>
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-brand-line pt-4">
              <dt className="font-bold text-brand-ink">مبلغ کل</dt>
              <dd className="text-lg font-bold text-brand-deep num">
                {formatToman(order.total)} تومان
              </dd>
            </div>
          </dl>
        </section>

        {/* Address & shipping */}
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
            <MapPin className="size-4 text-brand-deep" />
            اطلاعات ارسال
          </h2>
          <dl className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-brand-muted">گیرنده</dt>
              <dd className="text-end font-semibold text-brand-ink">
                {order.receiverName}
                <span className="block text-xs font-normal text-brand-muted num" dir="ltr">
                  {toFaDigits(order.receiverPhone)}
                </span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-brand-muted">نشانی</dt>
              <dd className="text-end leading-7 text-brand-ink">
                {order.province}، {order.city}
                <span className="block text-xs font-normal leading-6 text-brand-muted">
                  {order.addressLine}
                  {order.buildingNo ? ` · پلاک ${toFaDigits(order.buildingNo)}` : ''}
                  {order.unit ? ` · واحد ${toFaDigits(order.unit)}` : ''}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-brand-muted">کد پستی</dt>
              <dd className="font-semibold text-brand-ink num" dir="ltr">
                {toFaDigits(order.postalCode)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-brand-line pt-3">
              <dt className="text-brand-muted">روش ارسال</dt>
              <dd className="font-semibold text-brand-ink">{order.shippingMethodName}</dd>
            </div>
            {order.labelName && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-brand-muted">نام روی لیبل عطر</dt>
                <dd className="font-semibold text-brand-ink">
                  {order.labelName}
                  {order.isGift && <span className="text-[11px] font-normal text-brand-muted"> (هدیه)</span>}
                </dd>
              </div>
            )}
          </dl>
        </section>
      </div>
    </div>
  );
}
