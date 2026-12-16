import type { Concentration, Gender, Longevity, Sillage } from '@prisma/client';

export type DetailVariant = {
  id: string;
  volumeMl: number;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
};

export type DetailNote = {
  type: 'TOP' | 'HEART' | 'BASE';
  slug: string;
  nameFa: string;
  nameEn: string;
  description: string | null;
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
  volumesMl: number[];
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
  variants: DetailVariant[];
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
};
