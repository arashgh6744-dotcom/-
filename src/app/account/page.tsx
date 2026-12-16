import Link from 'next/link';
import { Package, Wallet, Heart, ChevronLeft, ShoppingBag } from 'lucide-react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { formatToman, toFaDigits, formatFaDate } from '@/lib/persian';
import { StatusChip } from './StatusChip';
import { RecentlyViewed } from './RecentlyViewed';

export const dynamic = 'force-dynamic';

export default async function AccountOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account');

  const [orderCount, purchaseAggregate, favoritesCount, lastOrders, reviewCount] = await Promise.all([
    prisma.order.count({ where: { userId: user.id } }),
    prisma.order.aggregate({
      where: { userId: user.id, status: { notIn: ['CANCELLED', 'RETURNED'] } },
      _sum: { total: true },
    }),
    prisma.favorite.count({ where: { userId: user.id } }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        orderNumber: true,
        status: true,
        paymentStatus: true,
        total: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    }),
    prisma.review.count({ where: { userId: user.id } }),
  ]);

  const totalPurchases = purchaseAggregate._sum.total ?? 0;

  const stats = [
    { label: 'سفارش‌ها', value: toFaDigits(orderCount), icon: Package, href: '/account/orders' },
    {
      label: 'مجموع خرید',
      value: `${formatToman(totalPurchases)} تومان`,
      icon: Wallet,
      href: '/account/orders',
    },
    { label: 'علاقه‌مندی‌ها', value: toFaDigits(favoritesCount), icon: Heart, href: '/' },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting */}
      <section className="card overflow-hidden">
        <div className="bg-[linear-gradient(120deg,#FDF4E3_0%,#FAF6EF_55%,#F8E5EC_100%)] px-5 py-7 md:px-8 md:py-9">
          <p className="eyebrow">حساب کاربری</p>
          <h1 className="mt-2 text-2xl font-bold text-brand-ink md:text-3xl">
            سلام {user.name}، خوش آمدید 👋
          </h1>
          <p className="mt-2 text-sm leading-7 text-brand-muted">
            از اینجا می‌توانید سفارش‌ها، آدرس‌ها و نظرهای خود را پیگیری کنید.
          </p>
        </div>
      </section>

      {/* Quick stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-orange/10 text-brand-deep">
              <stat.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-brand-muted">{stat.label}</p>
              <p className="mt-0.5 truncate text-lg font-bold text-brand-ink num">{stat.value}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Last orders */}
      <section className="card p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Package className="size-4 text-brand-deep" />
            <h2 className="text-base font-bold text-brand-ink">آخرین سفارش‌ها</h2>
          </div>
          <Link
            href="/account/orders"
            className="flex items-center gap-1 text-xs font-semibold text-brand-deep transition hover:text-brand-orange"
          >
            همه سفارش‌ها
            <ChevronLeft className="size-3.5" />
          </Link>
        </div>

        {lastOrders.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-4 rounded-[16px] border border-dashed border-brand-line px-4 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-brand-canvas text-brand-muted">
              <ShoppingBag className="size-5" />
            </span>
            <p className="text-sm leading-7 text-brand-muted">
              هنوز سفارشی ثبت نکرده‌اید.
              <br />
              اولین رایحه خود را انتخاب کنید.
            </p>
            <Link href="/" className="btn btn-primary px-5 py-2.5 text-[13px]">
              رفتن به فروشگاه
            </Link>
          </div>
        ) : (
          <ul className="mt-4 flex flex-col divide-y divide-brand-line">
            {lastOrders.map((order) => (
              <li key={order.orderNumber}>
                <Link
                  href={`/account/orders/${order.orderNumber}`}
                  className="flex flex-wrap items-center gap-3 py-3.5 transition hover:text-brand-deep"
                >
                  <span className="font-semibold text-brand-ink num" dir="ltr">
                    {toFaDigits(order.orderNumber)}
                  </span>
                  <StatusChip
                    label={ORDER_STATUS_LABEL[order.status]}
                    tone={ORDER_STATUS_TONE[order.status]}
                  />
                  <StatusChip
                    label={PAYMENT_STATUS_LABEL[order.paymentStatus]}
                    tone="border-neutral-200 bg-neutral-50 text-neutral-600"
                  />
                  <span className="ms-auto text-xs text-brand-muted">
                    {formatFaDate(order.createdAt)}
                  </span>
                  <span className="text-sm font-bold text-brand-ink num">
                    {formatToman(order.total)} تومان
                  </span>
                  <ChevronLeft className="size-4 text-brand-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recently viewed (client, localStorage-based) */}
      <RecentlyViewed />

      {/* Reviews hint */}
      {reviewCount === 0 && (
        <section className="card flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="text-sm leading-7 text-brand-muted">
            تجربه خرید خود را با دیگران به اشتراک بگذارید؛ نظر شما به انتخاب دیگران کمک می‌کند.
          </p>
          <Link href="/" className="btn btn-outline px-5 py-2.5 text-[13px]">
            نوشتن نظر
          </Link>
        </section>
      )}
    </div>
  );
}
