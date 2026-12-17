import type { Concentration, Gender } from '@prisma/client';

export type CardWeight = { grams: number; price: number; available: boolean };

export type CardProduct = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  brandNameFa: string;
  brandNameEn: string;
  gender: Gender;
  concentration: Concentration;
  image: string | null;
  /** The store sells by weight — grids show this, never a total for an unknown weight. */
  pricePerGram: number;
  compareAtPricePerGram: number | null;
  discount: number;
  stockGrams: number;
  weights: CardWeight[];
  defaultVariantId: string | null;
  ratingAvg: number;
  ratingCount: number;
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
};

type VariantInput = {
  id: string;
  grams: number;
  price: number;
  compareAtPrice: number | null;
  isActive?: boolean;
};

type ProductInput = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  gender: Gender;
  concentration: Concentration;
  images: string[];
  pricePerGram: number;
  stockGrams: number;
  ratingAvg: number;
  ratingCount: number;
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
  brand: { nameFa: string; nameEn: string };
  variants: VariantInput[];
};

export function toCardProduct(p: ProductInput): CardProduct {
  const active = p.variants.filter((v) => v.isActive !== false);
  const sorted = [...active].sort((a, b) => a.grams - b.grams);
  const smallest = sorted[0];
  const comparePerGram =
    smallest?.compareAtPrice && smallest.grams > 0
      ? Math.round(smallest.compareAtPrice / smallest.grams)
      : null;

  return {
    id: p.id,
    slug: p.slug,
    nameFa: p.nameFa,
    nameEn: p.nameEn,
    brandNameFa: p.brand.nameFa,
    brandNameEn: p.brand.nameEn,
    gender: p.gender,
    concentration: p.concentration,
    image: p.images?.[0] ?? null,
    pricePerGram: p.pricePerGram,
    compareAtPricePerGram: comparePerGram,
    discount:
      comparePerGram && comparePerGram > p.pricePerGram
        ? Math.round(((comparePerGram - p.pricePerGram) / comparePerGram) * 100)
        : 0,
    stockGrams: p.stockGrams,
    weights: sorted.map((v) => ({
      grams: v.grams,
      price: v.price,
      available: v.grams <= p.stockGrams,
    })),
    defaultVariantId: (sorted.find((v) => v.grams <= p.stockGrams) ?? null)?.id ?? null,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    isNew: p.isNew,
    isBestSeller: p.isBestSeller,
    isExclusive: p.isExclusive,
  };
}

export const CARD_PRODUCT_SELECT = {
  id: true,
  slug: true,
  nameFa: true,
  nameEn: true,
  gender: true,
  concentration: true,
  images: true,
  pricePerGram: true,
  stockGrams: true,
  ratingAvg: true,
  ratingCount: true,
  isNew: true,
  isBestSeller: true,
  isExclusive: true,
  brand: { select: { nameFa: true, nameEn: true } },
  variants: {
    select: {
      id: true,
      grams: true,
      price: true,
      compareAtPrice: true,
      isActive: true,
    },
  },
} as const;
