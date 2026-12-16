import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { BrandManager } from '@/components/admin/BrandManager';

export const dynamic = 'force-dynamic';

export default async function AdminBrandsPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const brands = await prisma.brand.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { products: true } } },
  });

  return (
    <BrandManager
      brands={brands.map((b) => ({
        id: b.id,
        slug: b.slug,
        nameFa: b.nameFa,
        nameEn: b.nameEn,
        country: b.country,
        description: b.description,
        isActive: b.isActive,
        sortOrder: b.sortOrder,
        productCount: b._count.products,
      }))}
    />
  );
}