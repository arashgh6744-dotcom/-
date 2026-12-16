import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DiscountManager } from '@/components/admin/DiscountManager';

export const dynamic = 'force-dynamic';

export default async function AdminDiscountsPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const discounts = await prisma.discount.findMany({ orderBy: { code: 'asc' } });

  return (
    <DiscountManager
      discounts={discounts.map((d) => ({
        id: d.id,
        code: d.code,
        type: d.type,
        value: d.value,
        minOrderAmount: d.minOrderAmount,
        maxDiscount: d.maxDiscount,
        usageLimit: d.usageLimit,
        usedCount: d.usedCount,
        startsAt: d.startsAt ? d.startsAt.toISOString() : null,
        expiresAt: d.expiresAt ? d.expiresAt.toISOString() : null,
        isActive: d.isActive,
        description: d.description,
      }))}
    />
  );
}