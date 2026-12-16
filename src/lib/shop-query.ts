import type { Prisma, PrismaClient } from '@prisma/client';
import { CARD_PRODUCT_SELECT, toCardProduct, type CardProduct } from './product-view';
import { discountPercent, primaryVariant } from './utils';
import { normalizeFa } from './persian';
import { PRICE_BUCKETS } from './nav';

export type RawParams = Record<string, string | string[] | undefined>;

export const PAGE_SIZE = 12;
export const PRICE_MIN = 0;
export const PRICE_MAX = 30000000;

export function list(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : value.split(',');
  return arr.map((v) => v.trim()).filter(Boolean);
}

export function single(value: string | string[] | undefined): string | undefined {
  if (!value) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

export type ShopQuery = {
  where: Prisma.ProductWhereInput;
  sort: string;
  page: number;
  minPrice: number;
  maxPrice: number;
};

export function buildShopQuery(params: RawParams, extraWhere?: Prisma.ProductWhereInput): ShopQuery {
  const genders = list(params.gender);
  const brands = list(params.brand);
  const concs = list(params.conc);
  const families = list(params.family);
  const notes = list(params.notes);
  const seasons = list(params.season);
  const occasions = list(params.occasion);
  const volumes = list(params.volume).map((v) => Number(v)).filter((n) => !Number.isNaN(n));
  const longevity = list(params.longevity);
  const sillage = list(params.sillage);
  const avail = single(params.avail);
  const priceBucket = single(params.price);
  const q = single(params.q);

  let minPrice = Number(single(params.min) ?? 0);
  let maxPrice = Number(single(params.max) ?? PRICE_MAX);
  if (priceBucket && PRICE_BUCKETS[priceBucket]) {
    minPrice = PRICE_BUCKETS[priceBucket].min;
    maxPrice = PRICE_BUCKETS[priceBucket].max;
  }
  if (Number.isNaN(minPrice)) minPrice = 0;
  if (Number.isNaN(maxPrice) || maxPrice <= 0) maxPrice = PRICE_MAX;

  const variantConditions: Prisma.ProductVariantWhereInput = { isActive: true };

  if (volumes.length > 0) variantConditions.volumeMl = { in: volumes };
  if (minPrice > 0 || maxPrice < PRICE_MAX) {
    variantConditions.price = { gte: minPrice, lte: maxPrice };
  }
  if (avail === 'on-sale') variantConditions.compareAtPrice = { not: null };
  if (avail === 'in-stock') variantConditions.stock = { gt: 0 };
  if (avail === 'out-of-stock') variantConditions.stock = { lte: 0 };

  const and: Prisma.ProductWhereInput[] = [{ isActive: true }];

  if (extraWhere) and.push(extraWhere);
  if (genders.length) and.push({ gender: { in: genders as never[] } });
  if (brands.length) and.push({ brand: { slug: { in: brands } } });
  if (concs.length) and.push({ concentration: { in: concs as never[] } });
  if (families.length) and.push({ family: { slug: { in: families } } });
  if (seasons.length) and.push({ seasons: { hasSome: seasons } });
  if (occasions.length) and.push({ occasions: { hasSome: occasions } });
  if (longevity.length) and.push({ longevity: { in: longevity as never[] } });
  if (sillage.length) and.push({ sillage: { in: sillage as never[] } });
  if (notes.length) and.push({ notes: { some: { note: { slug: { in: notes } } } } });
  if (avail === 'new') and.push({ isNew: true });
  if (avail === 'best') and.push({ isBestSeller: true });
  if (avail === 'exclusive') and.push({ isExclusive: true });
  if (single(params.gift) === '1') and.push({ isGiftSet: true });

  if (Object.keys(variantConditions).length > 1) {
    and.push({ variants: { some: variantConditions } });
  }

  if (q && q.trim().length > 0) {
    const needle = normalizeFa(q);
    and.push({
      OR: [
        { nameFa: { contains: needle } },
        { nameEn: { contains: needle, mode: 'insensitive' } },
        { shortDesc: { contains: needle } },
        { brand: { nameFa: { contains: needle } } },
        { brand: { nameEn: { contains: needle, mode: 'insensitive' } } },
        { family: { nameFa: { contains: needle } } },
        { notes: { some: { note: { nameFa: { contains: needle } } } } },
        { variants: { some: { sku: { contains: needle, mode: 'insensitive' } } } },
      ],
    });
  }

  const sort = single(params.sort) ?? 'popular';
  const page = Math.max(1, Number(single(params.page) ?? 1) || 1);

  return { where: { AND: and }, sort, page, minPrice, maxPrice };
}

const SHOP_SELECT = {
  ...CARD_PRODUCT_SELECT,
  soldCount: true,
  isFeatured: true,
  createdAt: true,
} as const;

export type ShopResult = {
  cards: CardProduct[];
  total: number;
  page: number;
  pageCount: number;
};

/**
 * Fetch + sort + slice. Sorting by price/discount needs the variant relation,
 * which Prisma cannot order by, so rows are sorted in memory (catalogue-sized).
 */
export async function runShopQuery(
  prismaClient: PrismaClient,
  query: ShopQuery,
): Promise<ShopResult> {
  const rows = (await prismaClient.product.findMany({
    where: query.where,
    select: SHOP_SELECT,
  })) as Array<Parameters<typeof toCardProduct>[0] & { soldCount: number; isFeatured: boolean; createdAt: Date }>;

  const sorted = [...rows].sort((a, b) => {
    switch (query.sort) {
      case 'best-selling':
        return b.soldCount - a.soldCount;
      case 'newest':
        return b.createdAt.getTime() - a.createdAt.getTime();
      case 'price-asc': {
        const av = primaryVariant(a.variants)?.price ?? 0;
        const bv = primaryVariant(b.variants)?.price ?? 0;
        return av - bv;
      }
      case 'price-desc': {
        const av = primaryVariant(a.variants)?.price ?? 0;
        const bv = primaryVariant(b.variants)?.price ?? 0;
        return bv - av;
      }
      case 'discount': {
        const av = primaryVariant(a.variants);
        const bv = primaryVariant(b.variants);
        return (bv ? discountPercent(bv) : 0) - (av ? discountPercent(av) : 0);
      }
      case 'rating':
        return b.ratingAvg - a.ratingAvg;
      default:
        return (
          Number(b.isFeatured) - Number(a.isFeatured) ||
          b.soldCount - a.soldCount ||
          b.ratingAvg - a.ratingAvg
        );
    }
  });

  const total = sorted.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, pageCount);
  const slice = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return { cards: slice.map(toCardProduct), total, page, pageCount };
}

export function buildQueryString(params: RawParams, overrides: Record<string, string | undefined> = {}) {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => sp.append(key, v));
    else sp.set(key, value);
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === '') sp.delete(key);
    else sp.set(key, value);
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}
