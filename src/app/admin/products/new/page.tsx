import { redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PageHeader } from '@/components/admin/ui';
import { emptyProductForm, ProductForm } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');

  const [brands, categories, families, notes] = await Promise.all([
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameFa: true } }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameFa: true } }),
    prisma.fragranceFamily.findMany({ orderBy: { nameFa: 'asc' }, select: { id: true, nameFa: true } }),
    prisma.fragranceNote.findMany({ orderBy: { nameFa: 'asc' }, select: { id: true, nameFa: true } }),
  ]);

  return (
    <div>
      <PageHeader title="محصول جدید" description="اطلاعات کامل عطر را تکمیل و ذخیره کنید." />
      <ProductForm
        initial={emptyProductForm}
        brands={brands.map((b) => ({ id: b.id, label: b.nameFa }))}
        categories={categories.map((c) => ({ id: c.id, label: c.nameFa }))}
        families={families.map((f) => ({ id: f.id, label: f.nameFa }))}
        notes={notes}
      />
    </div>
  );
}