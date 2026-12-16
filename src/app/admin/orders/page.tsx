import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, formatToman, toFaDigits } from '@/lib/persian';
import {
  EmptyState,
  Pagination,
  TableWrap,
  Td,
  Th,
} from '@/components/admin/ui';
import { OrderFilters } from '@/components/admin/OrderListClient';

export const dynamic = 'force-dynamic';

const PER_PAGE = 15;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const sp = await searchParams;
  const read = (key: string) => (typeof sp[key] === 'string' ? (sp[key] as string) : '');
  const q = read('q').trim();
  const status = read('status');
  const page = Math.max(1, Number(read('page')) || 1);

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status: status as Prisma.EnumOrderStatusFilter['equals'] } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: 'insensitive' as const } },
            { receiverName: { contains: q } },
            { receiverPhone: { contains: q } },
            { trackingCode: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { _count: { select: { items: true } }, user: { select: { email: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const makeHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    if (p > 1) params.set('page', String(p));
    return `/admin/orders${params.size ? `?${params.toString()}` : ''}`;
  };

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">سفارش‌ها</h1>
        <p className="text-xs text-brand-muted">{toFaDigits(total)} سفارش</p>
      </div>

      <OrderFilters current={{ q, status }} />

      <div className="card overflow-hidden">
        {orders.length === 0 ? (
          <EmptyState title="سفارشی یافت نشد" description="فیلترها را تغییر دهید یا بعداً دوباره بررسی کنید." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>شماره سفارش</Th>
                <Th>گیرنده</Th>
                <Th>اقلام</Th>
                <Th>مبلغ کل</Th>
                <Th>وضعیت</Th>
                <Th>پرداخت</Th>
                <Th>تاریخ</Th>
                <Th className="text-left" />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-brand-canvas/60">
                  <Td>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      dir="ltr"
                      className="text-[13px] font-bold text-brand-ink hover:text-brand-deep"
                    >
                      {o.orderNumber}
                    </Link>
                  </Td>
                  <Td>
                    <span className="text-[13px]">{o.receiverName}</span>
                    <span dir="ltr" className="block text-[10px] text-brand-muted">
                      {o.receiverPhone}
                    </span>
                  </Td>
                  <Td className="text-xs">{toFaDigits(o._count.items)} قلم</Td>
                  <Td className="whitespace-nowrap text-xs font-bold">{formatToman(o.total)}</Td>
                  <Td>
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${ORDER_STATUS_TONE[o.status]}`}>
                      {ORDER_STATUS_LABEL[o.status]}
                    </span>
                  </Td>
                  <Td>
                    <span className="text-[11px]">{PAYMENT_STATUS_LABEL[o.paymentStatus]}</span>
                  </Td>
                  <Td className="whitespace-nowrap text-[11px] text-brand-muted">
                    {formatFaDate(o.createdAt)}
                  </Td>
                  <Td className="text-left">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="btn btn-ghost !p-2"
                      title="مشاهده جزئیات"
                    >
                      <ChevronLeft size={16} />
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} makeHref={makeHref} />
    </div>
  );
}