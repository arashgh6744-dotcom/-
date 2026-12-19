import type { Concentration, Gender, Longevity, Sillage } from '@prisma/client';

export type DetailVariant = {
  id: string;
  /** Purchase weight of this row. Price and stock are never stored per weight. */
  grams: number;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  isActive: boolean;
};

export type DetailNote = {
  type: 'TOP' | 'HEART' | 'BASE';
  slug: string;
  nameFa: string;
  nameEn: string;
  description: string | null;
  /** Optional ingredient image; the tile falls back to a glyph when empty. */
  imageUrl: string | null;
};

export type DetailReview = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  pros: string | null;
  cons: string | null;
  isVerifiedPurchase: boolean;
  adminReply: string | null;
  createdAt: string;
  author: string;
};

export type SpecInput = {
  brandNameFa: string;
  perfumer: string | null;
  releaseYear: number | null;
  country: string | null;
  gender: Gender;
  familyNameFa: string | null;
  concentration: Concentration;
  weightsGrams: number[];
  seasons: string[];
  occasions: string[];
  longevity: Longevity;
  sillage: Sillage;
};

export type PurchaseProduct = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  shortDesc: string;
  brandSlug: string;
  brandNameFa: string;
  brandNameEn: string;
  ratingAvg: number;
  ratingCount: number;
  gender: Gender;
  concentration: Concentration;
  /** The store sells by weight: one price per gram, one shared balance in grams. */
  pricePerGram: number;
  stockGrams: number;
  variants: DetailVariant[];
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
};
