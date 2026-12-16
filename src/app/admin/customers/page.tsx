import { redirect } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatFaDate, formatToman, toFaDigits } from '@/lib/persian';
import { EmptyState, TableWrap, Td, Th } from '@/components/admin/ui';
import { CustomerToggle } from '@/components/admin/CustomerToggle';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const [users, orderAgg] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.order.groupBy({
      by: ['userId'],
      _count: { _all: true },
      _sum: { total: true },
    }),
  ]);

  const stats = new Map(orderAgg.map((a) => [a.userId, a]));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">مشتریان</h1>
        <p className="text-xs text-brand-muted">{toFaDigits(users.length)} کاربر</p>
      </div>

      <div className="card overflow-hidden">
        {users.length === 0 ? (
          <EmptyState title="هنوز کاربری ثبت‌نام نکرده است" />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>نام</Th>
                <Th>ایمیل</Th>
                <Th>شماره تماس</Th>
                <Th>سفارش‌ها</Th>
                <Th>مجموع خرید</Th>
                <Th>تاریخ عضویت</Th>
                <Th>وضعیت</Th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const agg = stats.get(u.id);
                return (
                  <tr key={u.id} className="hover:bg-brand-canvas/60">
                    <Td>
                      <span className="flex items-center gap-2 font-semibold">
                        {u.name}
                        {u.role === 'ADMIN' && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-brand-deep">
                            <ShieldCheck size={12} />
                            مدیر
                          </span>
                        )}
                      </span>
                    </Td>
                    <Td dir="ltr" className="text-xs text-brand-muted">{u.email}</Td>
                    <Td dir="ltr" className="text-xs text-brand-muted">{u.phone ?? '—'}</Td>
                    <Td className="text-xs">{toFaDigits(agg?._count._all ?? 0)}</Td>
                    <Td className="whitespace-nowrap text-xs font-bold">
                      {formatToman(agg?._sum.total ?? 0)}
                    </Td>
                    <Td className="whitespace-nowrap text-[11px] text-brand-muted">
                      {formatFaDate(u.createdAt)}
                    </Td>
                    <Td>
                      {u.role === 'ADMIN' ? (
                        <span className="text-[10px] text-brand-muted">—</span>
                      ) : (
                        <CustomerToggle id={u.id} isActive={u.isActive} />
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </div>
    </div>
  );
}