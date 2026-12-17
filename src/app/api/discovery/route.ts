import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { Longevity, Sillage } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CARD_PRODUCT_SELECT, toCardProduct } from '@/lib/product-view';
import { GENDER_LABEL, LONGEVITY_LABEL, OCCASION_LABEL, SEASON_LABEL, SILLAGE_LABEL } from '@/lib/labels';
import { primaryVariant } from '@/lib/utils';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

const STYLE_SLUGS = [
  'sweet',
  'fresh',
  'woody',
  'floral',
  'citrus',
  'spicy',
  'oriental',
  'aquatic',
  'vanilla',
  'leather',
] as const;

const SEASON_CODES = ['spring', 'summer', 'autumn', 'winter', 'all'] as const;
const OCCASION_CODES = [
  'daily',
  'office',
  'evening',
  'formal',
  'party',
  'romantic',
  'sports',
  'travel',
] as const;
const BUDGET_CODES = ['under5', '5to9', '9to15', 'over15'] as const;

type StyleSlug = (typeof STYLE_SLUGS)[number];
type BudgetCode = (typeof BUDGET_CODES)[number];

const STYLE_LABEL: Record<StyleSlug, string> = {
  sweet: 'شیرین',
  fresh: 'تازه',
  woody: 'چوبی',
  floral: 'گلی',
  citrus: 'مرکباتی',
  spicy: 'ادویه‌ای',
  oriental: 'شرقی',
  aquatic: 'آبی',
  vanilla: 'وانیلی',
  leather: 'چرمی',
};

/**
 * A selected style also accepts neighbouring fragrance families that read the
 * same way to a shopper (e.g. «شیرین» covers gourmand/vanilla in our catalog).
 */
const STYLE_FAMILIES: Record<StyleSlug, string[]> = {
  sweet: ['sweet', 'gourmand', 'vanilla', 'fruity'],
  fresh: ['fresh', 'aquatic', 'citrus', 'aromatic'],
  woody: ['woody'],
  floral: ['floral'],
  citrus: ['citrus', 'fresh'],
  spicy: ['spicy', 'oriental', 'amber'],
  oriental: ['oriental', 'amber'],
  aquatic: ['aquatic'],
  vanilla: ['vanilla', 'gourmand'],
  leather: ['leather', 'woody'],
};

const BUDGET_RANGE: Record<BudgetCode, { min: number; max: number; label: string }> = {
  under5: { min: 0, max: 5_000_000, label: 'زیر ۵ میلیون تومان' },
  '5to9': { min: 5_000_000, max: 9_000_000, label: '۵ تا ۹ میلیون تومان' },
  '9to15': { min: 9_000_000, max: 15_000_000, label: '۹ تا ۱۵ میلیون تومان' },
  over15: { min: 15_000_000, max: Number.MAX_SAFE_INTEGER, label: 'بالای ۱۵ میلیون تومان' },
};

const LONGEVITY_ORDER: Longevity[] = ['LIGHT', 'MODERATE', 'GOOD', 'VERY_LONG'];
const SILLAGE_ORDER: Sillage[] = ['SOFT', 'MODERATE', 'STRONG', 'VERY_STRONG'];

const GENDER_POOL: Record<'WOMEN' | 'MEN' | 'UNISEX', ('WOMEN' | 'MEN' | 'UNISEX')[]> = {
  WOMEN: ['WOMEN', 'UNISEX'],
  MEN: ['MEN', 'UNISEX'],
  UNISEX: ['UNISEX', 'WOMEN', 'MEN'],
};

const schema = z.object({
  gender: z.enum(['WOMEN', 'MEN', 'UNISEX'], { errorMap: () => ({ message: 'جنسیت را انتخاب کنید.' }) }),
  styles: z
    .array(z.enum(STYLE_SLUGS))
    .min(1, 'دست‌کم یک سبک بویایی انتخاب کنید.')
    .max(3, 'حداکثر سه سبک بویایی قابل انتخاب است.')
    .transform((styles) => Array.from(new Set(styles))),
  season: z.enum(SEASON_CODES),
  occasion: z.enum(OCCASION_CODES),
  longevity: z.enum(['LIGHT', 'MODERATE', 'GOOD', 'VERY_LONG']),
  sillage: z.enum(['SOFT', 'MODERATE', 'STRONG', 'VERY_STRONG']),
  budget: z.enum(BUDGET_CODES),
  presence: z.enum(['soft', 'noticeable']),
});

type DiscoveryAnswers = z.infer<typeof schema>;

const productSelect = {
  ...CARD_PRODUCT_SELECT,
  family: { select: { slug: true, nameFa: true } },
  longevity: true,
  sillage: true,
  sweetness: true,
  freshness: true,
  seasons: true,
  occasions: true,
  soldCount: true,
} as const;

type ProductRow = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  gender: 'WOMEN' | 'MEN' | 'UNISEX' | 'CHILDREN';
  concentration: 'PARFUM' | 'EXTRAIT' | 'EDP' | 'EDT' | 'EDC';
  images: string[];
  ratingAvg: number;
  ratingCount: number;
  isNew: boolean;
  isBestSeller: boolean;
  isExclusive: boolean;
  brand: { nameFa: string; nameEn: string };
  pricePerGram: number;
  stockGrams: number;
  variants: {
    id: string;
    grams: number;
    price: number;
    compareAtPrice: number | null;
    isActive: boolean;
  }[];
  family: { slug: string; nameFa: string } | null;
  longevity: Longevity;
  sillage: Sillage;
  sweetness: number;
  freshness: number;
  seasons: string[];
  occasions: string[];
  soldCount: number;
};

function scoreProduct(product: ProductRow, answers: DiscoveryAnswers) {
  const reasons: string[] = [];
  let score = 0;
  const familySlug = product.family?.slug ?? null;

  const matchedStyles = answers.styles.filter(
    (style) => familySlug !== null && STYLE_FAMILIES[style].includes(familySlug),
  );
  score += matchedStyles.length * 3;

  const exactStyle = matchedStyles.find((style) => style === familySlug);
  if (exactStyle && product.family) {
    reasons.push(`خانواده بویایی ${product.family.nameFa} مطابق سلیقه شما`);
  } else if (matchedStyles.length) {
    reasons.push(`نزدیک به سبک ${STYLE_LABEL[matchedStyles[0]]} که انتخاب کردید`);
  } else if (product.family) {
    reasons.push(`خانواده بویایی ${product.family.nameFa}`);
  }

  const seasonMatches =
    answers.season === 'all' ||
    product.seasons.includes(answers.season) ||
    product.seasons.includes('all');

  if (seasonMatches) {
    score += 2;
    if (answers.season === 'all') {
      reasons.push('مناسب استفاده در همهٔ فصول');
    } else if (product.seasons.includes('all')) {
      reasons.push(`مناسب همهٔ فصول، از جمله ${SEASON_LABEL[answers.season]}`);
    } else {
      reasons.push(`مناسب استفاده در ${SEASON_LABEL[answers.season]}`);
    }
  }

  if (product.occasions.includes(answers.occasion)) {
    score += 2;
    reasons.push(`مناسب برای ${OCCASION_LABEL[answers.occasion]}`);
  }

  const longevityDiff = Math.abs(
    LONGEVITY_ORDER.indexOf(product.longevity) - LONGEVITY_ORDER.indexOf(answers.longevity),
  );
  if (longevityDiff === 0) {
    score += 2;
    reasons.push(`ماندگاری ${LONGEVITY_LABEL[product.longevity]}، همان‌قدر که خواستید`);
  } else if (longevityDiff === 1) {
    score += 1;
  }

  const sillageDiff = Math.abs(
    SILLAGE_ORDER.indexOf(product.sillage) - SILLAGE_ORDER.indexOf(answers.sillage),
  );
  if (sillageDiff === 0) {
    score += 2;
    reasons.push(`پخش بوی ${SILLAGE_LABEL[product.sillage]}`);
  } else if (sillageDiff === 1) {
    score += 1;
  }

  if (answers.styles.includes('sweet') && product.sweetness >= 4) {
    score += 1;
    reasons.push('شیرینی بالا مطابق سلیقه شما');
  }

  if (answers.styles.includes('fresh') && product.freshness >= 4) {
    score += 1;
    reasons.push('طراوت بالا مطابق سلیقه شما');
  }

  const strongSillage = product.sillage === 'STRONG' || product.sillage === 'VERY_STRONG';
  if (answers.presence === 'soft' && !strongSillage) {
    score += 1;
    reasons.push('حضوری ملایم و بی‌آزار');
  } else if (answers.presence === 'noticeable' && strongSillage) {
    score += 1;
    reasons.push('حضور پررنگ و به‌یادماندنی');
  }

  if (product.ratingAvg >= 4.5) {
    score += 1;
    reasons.push(`امتیاز ${toFaDigits(product.ratingAvg.toFixed(1))} از ۵ در نظر خریداران`);
  }

  return { score, reasons };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { ok: false, message: 'پاسخ‌های شما دریافت نشد. لطفاً آزمون را دوباره تکمیل کنید.' },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: 'پاسخ‌ها کامل نیست. لطفاً همهٔ گام‌ها را تکمیل کنید.' },
      { status: 400 },
    );
  }

  const answers = parsed.data;
  const budget = BUDGET_RANGE[answers.budget];

  const products = (await prisma.product.findMany({
    where: {
      isActive: true,
      gender: { in: GENDER_POOL[answers.gender] },
      variants: { some: { isActive: true } },
    },
    select: productSelect,
  })) as ProductRow[];

  const withPrice = products
    .map((product) => {
      const variant = primaryVariant(product.variants);
      return variant ? { product, variant, price: variant.price } : null;
    })
    .filter((entry): entry is { product: ProductRow; variant: ProductRow['variants'][number]; price: number } =>
      Boolean(entry),
    );

  const inBudget = withPrice.filter((entry) => entry.price >= budget.min && entry.price < budget.max);

  const relaxed = inBudget.length === 0;
  const pool = relaxed ? withPrice : inBudget;

  const ranked = pool
    .map((entry) => {
      const { score, reasons } = scoreProduct(entry.product, answers);

      const budgetReason =
        entry.price >= budget.min && entry.price < budget.max
          ? 'در محدودهٔ بودجه شما'
          : entry.price < budget.min
            ? 'اقتصادی‌تر از بودجه‌ای که تعیین کردید'
            : 'کمی بالاتر از بودجهٔ انتخابی شما';

      const uniqueReasons = Array.from(new Set([budgetReason, ...reasons])).slice(0, 4);
      const card = toCardProduct(entry.product);

      return {
        entry,
        score,
        reasons: uniqueReasons,
        card,
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.card.stockGrams > 0) - Number(a.card.stockGrams > 0) ||
        b.entry.product.ratingAvg - a.entry.product.ratingAvg ||
        b.entry.product.soldCount - a.entry.product.soldCount,
    )
    .slice(0, 6);

  const results = ranked.map(({ entry, reasons, card }) => ({
    id: entry.product.id,
    slug: entry.product.slug,
    nameFa: entry.product.nameFa,
    nameEn: entry.product.nameEn,
    brandNameFa: entry.product.brand.nameFa,
    price: entry.price,
    grams: entry.variant.grams,
    pricePerGram: entry.product.pricePerGram,
    compareAtPrice: entry.variant.compareAtPrice,
    image: entry.product.images[0] ?? null,
    ratingAvg: entry.product.ratingAvg,
    ratingCount: entry.product.ratingCount,
    reasons,
    card,
  }));

  const note = relaxed
    ? results.length > 0
      ? `هیچ عطری دقیقاً در محدودهٔ بودجهٔ «${budget.label}» با سلیقهٔ شما پیدا نشد؛ نزدیک‌ترین گزینه‌ها را بدون در نظر گرفتن بودجه نشان می‌دهیم.`
      : 'در حال حاضر عطری با این مشخصات در فروشگاه موجود نیست. لطفاً آزمون را دوباره با انتخاب‌های متفاوت تکمیل کنید.'
    : undefined;

  return NextResponse.json({
    ok: true,
    relaxed,
    note,
    profile: {
      gender: answers.gender,
      genderLabel: GENDER_LABEL[answers.gender],
      styles: answers.styles,
      styleLabels: answers.styles.map((style) => STYLE_LABEL[style]),
      season: answers.season,
      seasonLabel: SEASON_LABEL[answers.season] ?? answers.season,
      occasion: answers.occasion,
      occasionLabel: OCCASION_LABEL[answers.occasion] ?? answers.occasion,
      longevity: answers.longevity,
      longevityLabel: LONGEVITY_LABEL[answers.longevity],
      sillage: answers.sillage,
      sillageLabel: SILLAGE_LABEL[answers.sillage],
      budget: answers.budget,
      budgetLabel: budget.label,
      presence: answers.presence,
      presenceLabel: answers.presence === 'soft' ? 'ملایم و بی‌آزار' : 'پرحضور و به‌یادماندنی',
    },
    results,
  });
}
