import { notFound, redirect } from 'next/navigation';
import { getAdminUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PageHeader } from '@/components/admin/ui';
import { ProductForm, type ProductFormData } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login');
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { variants: { orderBy: { volumeMl: 'asc' } }, notes: true },
  });
  if (!product) notFound();

  const [brands, categories, families, notes] = await Promise.all([
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameFa: true } }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameFa: true } }),
    prisma.fragranceFamily.findMany({ orderBy: { nameFa: 'asc' }, select: { id: true, nameFa: true } }),
    prisma.fragranceNote.findMany({ orderBy: { nameFa: 'asc' }, select: { id: true, nameFa: true } }),
  ]);

  const initial: ProductFormData = {
    id: product.id,
    nameFa: product.nameFa,
    nameEn: product.nameEn,
    slug: product.slug,
    brandId: product.brandId,
    categoryId: product.categoryId ?? '',
    familyId: product.familyId ?? '',
    gender: product.gender,
    concentration: product.concentration,
    shortDesc: product.shortDesc,
    descriptionFa: product.descriptionFa,
    storyFa: product.storyFa ?? '',
    perfumer: product.perfumer ?? '',
    releaseYear: product.releaseYear ? String(product.releaseYear) : '',
    country: product.country ?? '',
    longevity: product.longevity,
    sillage: product.sillage,
    sweetness: product.sweetness,
    freshness: product.freshness,
    warmth: product.warmth,
    spiciness: product.spiciness,
    versatility: product.versatility,
    formality: product.formality,
    seasons: product.seasons,
    occasions: product.occasions,
    images: product.images.join('\n'),
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isBestSeller: product.isBestSeller,
    isNew: product.isNew,
    isExclusive: product.isExclusive,
    isGiftSet: product.isGiftSet,
    seoTitle: product.seoTitle ?? '',
    seoDescription: product.seoDescription ?? '',
    variants: product.variants.map((v) => ({
      id: v.id,
      volumeMl: String(v.volumeMl),
      sku: v.sku,
      price: String(v.price),
      compareAtPrice: v.compareAtPrice ? String(v.compareAtPrice) : '',
      stock: String(v.stock),
      isActive: v.isActive,
    })),
    notes: {
      TOP: product.notes.filter((n) => n.type === 'TOP').map((n) => n.noteId),
      HEART: product.notes.filter((n) => n.type === 'HEART').map((n) => n.noteId),
      BASE: product.notes.filter((n) => n.type === 'BASE').map((n) => n.noteId),
    },
  };

  return (
    <div>
      <PageHeader title={`ویرایش «${product.nameFa}»`} description="تغییرات را ذخیره کنید." />
      <ProductForm
        initial={initial}
        brands={brands.map((b) => ({ id: b.id, label: b.nameFa }))}
        categories={categories.map((c) => ({ id: c.id, label: c.nameFa }))}
        families={families.map((f) => ({ id: f.id, label: f.nameFa }))}
        notes={notes}
      />
    </div>
  );
}