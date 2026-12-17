import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: { select: { nameFa: true, nameEn: true, slug: true } },
      variants: {
        where: { isActive: true },
        orderBy: { grams: 'asc' },
        select: { id: true, grams: true, price: true, compareAtPrice: true },
      },
    },
  });

  if (!product || !product.isActive) {
    return NextResponse.json({ error: 'محصول یافت نشد.' }, { status: 404 });
  }

  return NextResponse.json({
    id: product.id,
    slug: product.slug,
    nameFa: product.nameFa,
    nameEn: product.nameEn,
    brandNameFa: product.brand.nameFa,
    gender: product.gender,
    concentration: product.concentration,
    image: product.images?.[0] ?? null,
    shortDesc: product.shortDesc,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    pricePerGram: product.pricePerGram,
    stockGrams: product.stockGrams,
    variants: product.variants,
  });
}
