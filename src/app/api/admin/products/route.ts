import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../_guard';
import { productSchema } from '../_schemas';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guardAdmin();
  if (denied) return denied;
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { brand: { select: { nameFa: true } }, variants: true },
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const denied = await guardAdmin();
  if (denied) return denied;

  const { data, error } = parseBody(productSchema, await readJson(request));
  if (error) return error;

  const slug = slugify(data.slug || data.nameEn || data.nameFa);
  if (!slug) {
    return NextResponse.json(
      { error: 'ساخت نامک ممکن نشد؛ نام انگلیسی را بررسی کنید.' },
      { status: 400 },
    );
  }

  try {
    const product = await prisma.product.create({
      data: {
        slug,
        nameFa: data.nameFa,
        nameEn: data.nameEn,
        brandId: data.brandId,
        categoryId: data.categoryId || null,
        familyId: data.familyId || null,
        gender: data.gender,
        concentration: data.concentration,
        shortDesc: data.shortDesc,
        descriptionFa: data.descriptionFa,
        storyFa: data.storyFa || null,
        perfumer: data.perfumer || null,
        releaseYear: data.releaseYear ?? null,
        country: data.country || null,
        longevity: data.longevity,
        sillage: data.sillage,
        sweetness: data.sweetness,
        freshness: data.freshness,
        warmth: data.warmth,
        spiciness: data.spiciness,
        versatility: data.versatility,
        formality: data.formality,
        seasons: data.seasons,
        occasions: data.occasions,
        images: data.images,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        isBestSeller: data.isBestSeller ?? false,
        isNew: data.isNew ?? false,
        isExclusive: data.isExclusive ?? false,
        isGiftSet: data.isGiftSet ?? false,
        seoTitle: data.seoTitle || null,
        seoDescription: data.seoDescription || null,
        variants: {
          create: data.variants.map((v) => ({
            volumeMl: v.volumeMl,
            sku: v.sku,
            price: v.price,
            compareAtPrice: v.compareAtPrice ?? null,
            stock: v.stock,
            isActive: v.isActive ?? true,
          })),
        },
        notes: {
          createMany: {
            data: (data.notes ?? []).map((n) => ({ noteId: n.noteId, type: n.type })),
            skipDuplicates: true,
          },
        },
      },
    });
    return NextResponse.json({ ok: true, id: product.id, slug: product.slug }, { status: 201 });
  } catch (err) {
    return prismaError(err);
  }
}