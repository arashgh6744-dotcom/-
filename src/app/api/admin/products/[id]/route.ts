import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import { guardAdmin, parseBody, prismaError, readJson } from '../../_guard';
import { productPatchSchema } from '../../_schemas';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  const { data, error } = parseBody(productPatchSchema, await readJson(request));
  if (error) return error;

  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: 'محصول یافت نشد.' }, { status: 404 });
  }

  const { variants, notes, slug, ...rest } = data;

  const u: Prisma.ProductUncheckedUpdateInput = {};
  if (rest.nameFa !== undefined) u.nameFa = rest.nameFa;
  if (rest.nameEn !== undefined) u.nameEn = rest.nameEn;
  if (rest.brandId !== undefined) u.brandId = rest.brandId;
  if (rest.categoryId !== undefined) u.categoryId = rest.categoryId || null;
  if (rest.familyId !== undefined) u.familyId = rest.familyId || null;
  if (rest.gender !== undefined) u.gender = rest.gender;
  if (rest.concentration !== undefined) u.concentration = rest.concentration;
  if (rest.shortDesc !== undefined) u.shortDesc = rest.shortDesc;
  if (rest.descriptionFa !== undefined) u.descriptionFa = rest.descriptionFa;
  if (rest.storyFa !== undefined) u.storyFa = rest.storyFa || null;
  if (rest.perfumer !== undefined) u.perfumer = rest.perfumer || null;
  if (rest.releaseYear !== undefined) u.releaseYear = rest.releaseYear ?? null;
  if (rest.country !== undefined) u.country = rest.country || null;
  if (rest.longevity !== undefined) u.longevity = rest.longevity;
  if (rest.sillage !== undefined) u.sillage = rest.sillage;
  if (rest.sweetness !== undefined) u.sweetness = rest.sweetness;
  if (rest.freshness !== undefined) u.freshness = rest.freshness;
  if (rest.warmth !== undefined) u.warmth = rest.warmth;
  if (rest.spiciness !== undefined) u.spiciness = rest.spiciness;
  if (rest.versatility !== undefined) u.versatility = rest.versatility;
  if (rest.formality !== undefined) u.formality = rest.formality;
  if (rest.seasons !== undefined) u.seasons = rest.seasons;
  if (rest.occasions !== undefined) u.occasions = rest.occasions;
  if (rest.images !== undefined) u.images = rest.images;
  if (rest.isActive !== undefined) u.isActive = rest.isActive;
  if (rest.isFeatured !== undefined) u.isFeatured = rest.isFeatured;
  if (rest.isBestSeller !== undefined) u.isBestSeller = rest.isBestSeller;
  if (rest.isNew !== undefined) u.isNew = rest.isNew;
  if (rest.isExclusive !== undefined) u.isExclusive = rest.isExclusive;
  if (rest.isGiftSet !== undefined) u.isGiftSet = rest.isGiftSet;
  if (rest.seoTitle !== undefined) u.seoTitle = rest.seoTitle || null;
  if (rest.seoDescription !== undefined) u.seoDescription = rest.seoDescription || null;
  if (slug !== undefined && slug !== '') u.slug = slugify(slug);

  try {
    if (Object.keys(u).length) {
      await prisma.product.update({ where: { id }, data: u });
    }

    if (variants) {
      const keepIds = variants.filter((v) => v.id).map((v) => v.id as string);
      await prisma.productVariant.deleteMany({
        where: keepIds.length ? { productId: id, id: { notIn: keepIds } } : { productId: id },
      });
      for (const v of variants) {
        const vData: Prisma.ProductVariantUncheckedUpdateInput = {
          volumeMl: v.volumeMl,
          sku: v.sku,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? null,
          stock: v.stock,
          isActive: v.isActive ?? true,
        };
        if (v.id) {
          await prisma.productVariant.update({ where: { id: v.id }, data: vData });
        } else {
          await prisma.productVariant.create({
            data: { ...vData, productId: id } as Prisma.ProductVariantUncheckedCreateInput,
          });
        }
      }
    }

    if (notes) {
      await prisma.productNote.deleteMany({ where: { productId: id } });
      if (notes.length) {
        await prisma.productNote.createMany({
          data: notes.map((n) => ({ productId: id, noteId: n.noteId, type: n.type })),
          skipDuplicates: true,
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin();
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return prismaError(err);
  }
}