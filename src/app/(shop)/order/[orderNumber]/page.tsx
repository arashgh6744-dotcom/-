import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { CheckCircle2, Clock, Info, Package, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { ProductImage } from '@/components/product/BottleArt';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, formatToman, toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'جزئیات سفارش',
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ payment?: string; reason?: string; phone?: string }>;
}) {
  const { orderNumber } = await params;
  const query = await searchParams;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payments: { orderBy: { createdAt: 'desc' } } },
  });
  if (!order) notFound();

  const [user, store] = await Promise.all([getCurrentUser(), cookies()]);
  const access = store.get('aromist_order_access')?.value;
  const allowed =
    (user && order.userId === user.id) || access === order.orderNumber || false;

  if (!allowed) {
    return (
      <div className="shell py-16">
        <div className="mx-auto max-w-md rounded-[22px] border border-brand-line bg-white p-6 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#FBF3E6]">
            <Info className="size-6 text-brand-orange" />
          </div>
          <h1 className="mt-3 text-base font-bold">برای مشاهده این سفارش باید وارد شوید</h1>
          <p className="mt-1.5 text-[12px] leading-6 text-brand-muted">
            شماره سفارش شما <span className="font-bold num">{order.orderNumber}</span> است. با ورود به
            حساب کاربری می‌توانید وضعیت آن را ببینید.
          </p>
          <Link href={`/login?next=/order/${order.orderNumber}`} className="btn btn-primary mt-4 w-full">
            ورود به حساب
          </Link>
        </div>
      </div>
    );
  }

  const paid = order.paymentStatus === 'PAID';

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={[{ label: 'سفارش‌ها', href: '/account/orders' }, { label: order.orderNumber }]} />

      <div
        className={`mb-5 flex flex-wrap items-center gap-3 rounded-[20px] border p-4 ${
          paid ? 'border-[#CBE9D6] bg-[#F2FBF5]' : 'border-[#F5E2BF] bg-[#FFF9EE]'
        }`}
      >
        {paid ? (
          <CheckCircle2 className="size-6 text-brand-green" />
        ) : (
          <Clock className="size-6 text-[#B97B15]" />
        )}
        <div className="flex-1">
          <p className="text-[13px] font-bold">
            {paid ? 'پرداخت شما با موفقیت ثبت شد' : 'سفارش شما ثبت شد و در انتظار پرداخت است'}
          </p>
          <p className="mt-0.5 text-[11.5px] text-brand-muted">
            شماره سفارش: <span className="font-bold num">{order.orderNumber}</span> —{' '}
            {formatFaDate(order.createdAt)}
          </p>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${ORDER_STATUS_TONE[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      {query.payment === 'failed' && query.reason && (
        <p className="mb-4 rounded-xl bg-[#FDECEC] px-3 py-2 text-[11.5px] text-brand-red">
          {query.reason}
        </p>
      )}

      {!paid && (
        <div className="mb-5 rounded-[18px] border border-brand-line bg-white p-4">
          <p className="flex items-center gap-1.5 text-[12.5px] font-bold">
            <Info className="size-4 text-brand-orange" />
            وضعیت درگاه پرداخت
          </p>
          <p className="mt-1.5 text-[11.5px] leading-6 text-brand-muted">
            پرداخت آنلاین آرومیست به درگاه بانکی ایرانی متصل می‌شود. تا زمانی که تنظیمات درگاه
            (شناسه پذیرنده) در محیط اجرا تنظیم نشود، سفارش‌ها با وضعیت «در انتظار پرداخت» ثبت می‌شوند و
            هیچ پرداختی به‌صورت ساختگی تأیید نمی‌شود. برای هماهنگی پرداخت با پشتیبانی تماس بگیرید.
          </p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="rounded-[20px] border border-brand-line bg-white p-4">
            <h2 className="mb-3 flex items-center gap-1.5 text-[13px] font-bold">
              <Package className="size-4 text-brand-orange" />
              اقلام سفارش
            </h2>
            <ul className="divide-y divide-brand-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="size-16 shrink-0 overflow-hidden rounded-xl bg-[#FBF7F0]"
                  >
                    <ProductImage src={item.imageUrl} seed={item.productSlug} alt={item.productNameFa} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-brand-muted">{item.brandNameFa}</p>
                    <Link href={`/product/${item.productSlug}`} className="line-clamp-1 text-[12.5px] font-semibold hover:text-brand-deep">
                      {item.productNameFa}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-brand-muted num">
                      {toFaDigits(item.grams)} گرم × {toFaDigits(item.quantity)}
                    </p>
                  </div>
                  <p className="shrink-0 text-[12.5px] font-bold num">{formatToman(item.lineTotal)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[20px] border border-brand-line bg-white p-4">
            <h2 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold">
              <Truck className="size-4 text-brand-orange" />
              اطلاعات ارسال
            </h2>
            <dl className="grid gap-1.5 text-[12px] leading-6 sm:grid-cols-2">
              <div>
                <dt className="text-brand-muted">تحویل‌گیرنده</dt>
                <dd className="font-semibold">{order.receiverName}</dd>
              </div>
              <div>
                <dt className="text-brand-muted">موبایل</dt>
                <dd className="font-semibold num" dir="ltr">
                  {order.receiverPhone}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-brand-muted">نشانی</dt>
                <dd className="font-semibold">
                  {order.province}، {order.city}، {order.addressLine}
                  {order.buildingNo ? `، پلاک ${order.buildingNo}` : ''}
                  {order.unit ? `، واحد ${order.unit}` : ''} — کد پستی {toFaDigits(order.postalCode)}
                </dd>
              </div>
              <div>
                <dt className="text-brand-muted">روش ارسال</dt>
                <dd className="font-semibold">{order.shippingMethodName}</dd>
              </div>
              {order.labelName && (
                <div>
                  <dt className="text-brand-muted">نام روی لیبل عطر</dt>
                  <dd className="font-semibold">
                    {order.labelName}
                    {order.isGift && <span className="text-[11px] font-normal text-brand-muted"> (هدیه)</span>}
                  </dd>
                </div>
              )}
              {order.trackingCode && (
                <div>
                  <dt className="text-brand-muted">کد رهگیری</dt>
                  <dd className="font-semibold num" dir="ltr">
                    {order.trackingCode}
                  </dd>
                </div>
              )}
              {order.deliveryNote && (
                <div className="sm:col-span-2">
                  <dt className="text-brand-muted">توضیحات تحویل</dt>
                  <dd>{order.deliveryNote}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <aside className="h-fit rounded-[20px] border border-brand-line bg-white p-4">
          <h2 className="text-[13px] font-bold">صورتحساب</h2>
          <dl className="mt-3 space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between">
              <dt className="text-brand-muted">جمع کالاها</dt>
              <dd className="num">{formatToman(order.subtotal)}</dd>
            </div>
            {order.discountTotal > 0 && (
              <div className="flex items-center justify-between text-brand-green">
                <dt>تخفیف {order.discountCode ? `(${order.discountCode})` : ''}</dt>
                <dd className="num">− {formatToman(order.discountTotal)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-brand-muted">هزینه ارسال</dt>
              <dd className="num">
                {order.shippingCost === 0 ? 'رایگان' : formatToman(order.shippingCost)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-brand-line pt-2 text-[13.5px] font-bold">
              <dt>مبلغ کل</dt>
              <dd className="num">{formatToman(order.total)}</dd>
            </div>
            <div className="flex items-center justify-between pt-1">
              <dt className="text-brand-muted">وضعیت پرداخت</dt>
              <dd className="font-semibold">{PAYMENT_STATUS_LABEL[order.paymentStatus]}</dd>
            </div>
            {order.payments[0]?.refId && (
              <div className="flex items-center justify-between">
                <dt className="text-brand-muted">شماره پیگیری بانکی</dt>
                <dd className="font-semibold num" dir="ltr">
                  {order.payments[0].refId}
                </dd>
              </div>
            )}
          </dl>

          <Link href="/shop" className="btn btn-outline mt-4 w-full text-xs">
            ادامه خرید
          </Link>
          {user && (
            <Link href="/account/orders" className="btn btn-ghost mt-1 w-full text-xs">
              سفارش‌های من
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
