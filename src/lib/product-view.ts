import type { Concentration, Gender } from '@prisma/client';
import { discountPercent, primaryVariant } from './utils';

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
  price: number;
  compareAtPrice: number | null;
  discount: number;
  stock: number;
  volumeMl: number;
  variantId: string | null;
  ratingAvg: number;
  ratingCount: number;
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
};

type VariantInput = {
  id: string;
  volumeMl: number;
  price: number;
  compareAtPrice: number | null;
  stock: number;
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
  ratingAvg: number;
  ratingCount: number;
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
  brand: { nameFa: string; nameEn: string };
  variants: VariantInput[];
};

export function toCardProduct(p: ProductInput): CardProduct {
  const v = primaryVariant(p.variants);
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
    price: v?.price ?? 0,
    compareAtPrice: v?.compareAtPrice ?? null,
    discount: v ? discountPercent(v) : 0,
    stock: p.variants.reduce((s, x) => s + Math.max(0, x.stock), 0),
    volumeMl: v?.volumeMl ?? 100,
    variantId: v?.id ?? null,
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
  ratingAvg: true,
  ratingCount: true,
  isNew: true,
  isBestSeller: true,
  isExclusive: true,
  brand: { select: { nameFa: true, nameEn: true } },
  variants: {
    select: {
      id: true,
      volumeMl: true,
      price: true,
      compareAtPrice: true,
      stock: true,
      isActive: true,
    },
  },
} as const;
