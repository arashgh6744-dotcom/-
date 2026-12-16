import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Package, ChevronLeft, ShoppingBag } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits, formatFaDate } from '@/lib/persian';
import { StatusChip } from '../StatusChip';

export const metadata: Metadata = { title: 'سفارش‌های من' };
export const dynamic = 'force-dynamic';

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/orders');

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      orderNumber: true,
      status: true,
      paymentStatus: true,
      total: true,
      createdAt: true,
      _count: { select: { items: true } },
    },
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="eyebrow">
          <Package className="size-4" />
          حساب کاربری
        </p>
        <h1 className="mt-2 text-2xl font-bold text-brand-ink">سفارش‌های من</h1>
      </div>

      {orders.length === 0 ? (
        <section className="card flex flex-col items-center gap-4 px-4 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-canvas text-brand-muted">
            <ShoppingBag className="size-6" />
          </span>
          <p className="text-sm leading-7 text-brand-muted">
            هنوز سفارشی ثبت نکرده‌اید.
            <br />
            از فروشگاه دیدن کنید و رایحه مورد علاقه خود را پیدا کنید.
          </p>
          <Link href="/" className="btn btn-primary px-6 py-3 text-[13px]">
            رفتن به فروشگاه
          </Link>
        </section>
      ) : (
        <section className="card overflow-hidden">
          <ul className="divide-y divide-brand-line">
            {orders.map((order) => (
              <li key={order.orderNumber}>
                <Link
                  href={`/account/orders/${order.orderNumber}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-4 transition hover:bg-brand-canvas"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-brand-ink num" dir="ltr">
                      {toFaDigits(order.orderNumber)}
                    </p>
                    <p className="mt-1 text-xs text-brand-muted">
                      {formatFaDate(order.createdAt)} · {toFaDigits(order._count.items)} کالا
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:ms-6">
                    <StatusChip
                      label={ORDER_STATUS_LABEL[order.status]}
                      tone={ORDER_STATUS_TONE[order.status]}
                    />
                    <StatusChip
                      label={PAYMENT_STATUS_LABEL[order.paymentStatus]}
                      tone="border-neutral-200 bg-neutral-50 text-neutral-600"
                    />
                  </div>

                  <div className="ms-auto flex items-center gap-3">
                    <span className="text-sm font-bold text-brand-ink num">
                      {formatToman(order.total)} تومان
                    </span>
                    <ChevronLeft className="size-4 text-brand-muted" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
