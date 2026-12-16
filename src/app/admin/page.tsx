import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Banknote,
  CheckCheck,
  Coins,
  Package,
  PackageSearch,
  PackageX,
  ShoppingCart,
  Timer,
  TrendingUp,
  UserCog,
} from 'lucide-react';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, formatPriceToman, formatToman, toFaDigits } from '@/lib/persian';
import { BottleArt } from '@/components/product/BottleArt';
import { PanelCard, StatCard, TableWrap, Td, Th, EmptyState } from '@/components/admin/ui';
import { RevenueAreaChart, StatusBarChart } from '@/components/admin/Charts';

export const dynamic = 'force-dynamic';

const PAID_WHERE = { paymentStatus: 'PAID' as const };

const STATUS_COLORS: Record<string, string> = {
  PENDING_PAYMENT: '#F59E0B',
  PAID: '#10B981',
  PROCESSING: '#0EA5E9',
  READY_TO_SHIP: '#6366F1',
  SHIPPED: '#3B82F6',
  DELIVERED: '#059669',
  CANCELLED: '#F43F5E',
  RETURNED: '#9CA3AF',
};

const DAY_LABELS = ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱', '۱۲', '۱۳', '۱۴'];

export default async function AdminDashboardPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const fourteenDaysAgo = new Date(startOfToday.getTime() - 13 * 24 * 60 * 60 * 1000);

  const [
    revenueTodayAgg,
    revenueMonthAgg,
    revenueTotalAgg,
    orderCount,
    pendingCount,
    deliveredCount,
    customerCount,
    productCount,
    lowStockCount,
    outOfStockCount,
    recentPaidOrders,
    statusGroups,
    bestSellers,
  ] = await Promise.all([
    prisma.order.aggregate({ where: { ...PAID_WHERE, createdAt: { gte: startOfToday } }, _sum: { total: true } }),
    prisma.order.aggregate({ where: { ...PAID_WHERE, createdAt: { gte: startOfMonth } }, _sum: { total: true } }),
    prisma.order.aggregate({ where: PAID_WHERE, _sum: { total: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING_PAYMENT' } }),
    prisma.order.count({ where: { status: 'DELIVERED' } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.productVariant.count({ where: { stock: { gte: 1, lte: 3 } } }),
    prisma.productVariant.count({ where: { stock: { lte: 0 } } }),
    prisma.order.findMany({
      where: { ...PAID_WHERE, createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, total: true },
    }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.product.findMany({
      orderBy: { soldCount: 'desc' },
      take: 6,
      select: {
        id: true,
        slug: true,
        nameFa: true,
        images: true,
        soldCount: true,
        ratingAvg: true,
        brand: { select: { nameFa: true } },
        variants: { where: { isActive: true }, orderBy: { price: 'asc' }, take: 1 },
      },
    }),
  ]);

  // 14-day revenue series
  const dayList: Array<{ key: string; label: string }> = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(fourteenDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
    dayList.push({
      key: d.toISOString().slice(0, 10),
      label: `${DAY_LABELS[13 - i]} ${formatFaDate(d).split(' ')[1]}`,
    });
  }
  const buckets = new Map(dayList.map((d) => [d.key, 0]));
  for (const order of recentPaidOrders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + order.total);
  }
  const revenueSeries = dayList.map(({ key, label }) => ({ label, value: buckets.get(key) ?? 0 }));

  const statusData = Object.keys(ORDER_STATUS_LABEL).map((status) => ({
    label: ORDER_STATUS_LABEL[status as keyof typeof ORDER_STATUS_LABEL],
    value: statusGroups.find((g) => g.status === status)?._count._all ?? 0,
    color: STATUS_COLORS[status],
  }));

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <StatCard title="درآمد امروز" value={formatPriceToman(revenueTodayAgg._sum.total ?? 0)} icon={Banknote} tone="orange" />
        <StatCard title="درآمد این ماه" value={formatPriceToman(revenueMonthAgg._sum.total ?? 0)} icon={TrendingUp} tone="orange" />
        <StatCard title="درآمد کل (پرداخت‌شده)" value={formatPriceToman(revenueTotalAgg._sum.total ?? 0)} icon={Coins} />
        <StatCard title="تعداد سفارش" value={toFaDigits(orderCount)} icon={ShoppingCart} />
        <StatCard title="سفارش‌های در انتظار پرداخت" value={toFaDigits(pendingCount)} icon={Timer} tone="red" />
        <StatCard title="سفارش‌های تحویل‌شده" value={toFaDigits(deliveredCount)} icon={CheckCheck} tone="green" />
        <StatCard title="تعداد مشتری" value={toFaDigits(customerCount)} icon={UserCog} />
        <StatCard title="تعداد محصول" value={toFaDigits(productCount)} icon={Package} />
        <StatCard title="تنوع‌های کم‌موجود" value={toFaDigits(lowStockCount)} icon={PackageSearch} tone="red" hint="موجودی ۱ تا ۳ عدد" />
        <StatCard title="تنوع‌های ناموجود" value={toFaDigits(outOfStockCount)} icon={PackageX} tone="red" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <PanelCard
          title="درآمد ۱۴ روز اخیر"
          className="lg:col-span-3"
          bodyClassName="!p-2 md:!p-4"
        >
          <RevenueAreaChart data={revenueSeries} />
        </PanelCard>
        <PanelCard title="سفارش‌ها بر اساس وضعیت" className="lg:col-span-2" bodyClassName="!p-2 md:!p-4">
          <StatusBarChart data={statusData} />
        </PanelCard>
      </div>

      <PanelCard
        title="پرفروش‌ترین محصولات"
        className="mt-6"
        bodyClassName="!p-0"
        actions={
          <Link href="/admin/products" className="text-xs font-semibold text-brand-deep hover:underline">
            همه محصولات
          </Link>
        }
      >
        {bestSellers.length === 0 ? (
          <EmptyState title="هنوز محصولی ثبت نشده است" description="از صفحه محصولات اولین عطر را اضافه کنید." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>محصول</Th>
                <Th>برند</Th>
                <Th>قیمت</Th>
                <Th>فروش</Th>
                <Th>امتیاز</Th>
              </tr>
            </thead>
            <tbody>
              {bestSellers.map((p) => {
                const image = p.images[0];
                return (
                  <tr key={p.id}>
                    <Td>
                      <span className="flex items-center gap-3">
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt={p.nameFa}
                            className="size-10 shrink-0 rounded-lg border border-brand-line object-cover"
                          />
                        ) : (
                          <BottleArt seed={p.slug} compact bare className="size-10 shrink-0 rounded-lg" />
                        )}
                        <span className="line-clamp-1 text-[13px] font-semibold">{p.nameFa}</span>
                      </span>
                    </Td>
                    <Td className="text-brand-muted">{p.brand.nameFa}</Td>
                    <Td>{p.variants[0] ? formatToman(p.variants[0].price) : '—'}</Td>
                    <Td>{toFaDigits(p.soldCount)}</Td>
                    <Td>
                      {p.ratingAvg > 0 ? (
                        <span className="text-xs">
                          {toFaDigits(p.ratingAvg.toFixed(1))} ★
                        </span>
                      ) : (
                        <span className="text-xs text-brand-muted">بدون امتیاز</span>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </PanelCard>
    </div>
  );
}