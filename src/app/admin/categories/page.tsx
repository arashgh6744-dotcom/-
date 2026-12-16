import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CategoryManager } from '@/components/admin/CategoryManager';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { parent: { select: { nameFa: true } }, _count: { select: { products: true } } },
  });

  return (
    <CategoryManager
      categories={categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        nameFa: c.nameFa,
        nameEn: c.nameEn,
        parentId: c.parentId,
        parentName: c.parent?.nameFa ?? null,
        sortOrder: c.sortOrder,
        isVisible: c.isVisible,
        productCount: c._count.products,
      }))}
    />
  );
}