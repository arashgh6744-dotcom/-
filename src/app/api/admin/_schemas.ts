import { z } from 'zod';

/** Shared zod schemas for admin route handlers (kept out of route files because
 * Next.js only allows HTTP-handler exports from route.ts). */

export const variantSchema = z.object({
  id: z.string().optional(),
  volumeMl: z.coerce.number().int().positive('حجم باید عددی مثبت باشد.'),
  sku: z.string().min(1, 'کد تنوع (SKU) الزامی است.'),
  price: z.coerce.number().int().min(0, 'قیمت معتبر نیست.'),
  compareAtPrice: z.coerce.number().int().positive().nullable().optional(),
  stock: z.coerce.number().int('موجودی معتبر نیست.'),
  isActive: z.boolean().optional(),
});

export const noteRefSchema = z.object({
  noteId: z.string().min(1),
  type: z.enum(['TOP', 'HEART', 'BASE']),
});

export const productSchema = z.object({
  nameFa: z.string().min(1, 'نام فارسی محصول الزامی است.'),
  nameEn: z.string().min(1, 'نام انگلیسی محصول الزامی است.'),
  slug: z.string().optional().default(''),
  brandId: z.string().min(1, 'انتخاب برند الزامی است.'),
  categoryId: z.string().nullable().optional(),
  familyId: z.string().nullable().optional(),
  gender: z.enum(['WOMEN', 'MEN', 'UNISEX', 'CHILDREN']),
  concentration: z.enum(['PARFUM', 'EXTRAIT', 'EDP', 'EDT', 'EDC']),
  shortDesc: z.string().min(1, 'توضیح کوتاه الزامی است.'),
  descriptionFa: z.string().min(1, 'توضیحات محصول الزامی است.'),
  storyFa: z.string().nullable().optional(),
  perfumer: z.string().nullable().optional(),
  releaseYear: z.coerce.number().int().min(1900).max(2100).nullable().optional(),
  country: z.string().nullable().optional(),
  longevity: z.enum(['LIGHT', 'MODERATE', 'GOOD', 'VERY_LONG']),
  sillage: z.enum(['SOFT', 'MODERATE', 'STRONG', 'VERY_STRONG']),
  sweetness: z.coerce.number().int().min(1).max(5),
  freshness: z.coerce.number().int().min(1).max(5),
  warmth: z.coerce.number().int().min(1).max(5),
  spiciness: z.coerce.number().int().min(1).max(5),
  versatility: z.coerce.number().int().min(1).max(5),
  formality: z.coerce.number().int().min(1).max(5),
  seasons: z.array(z.string()),
  occasions: z.array(z.string()),
  images: z.array(z.string()),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isNew: z.boolean().optional(),
  isExclusive: z.boolean().optional(),
  isGiftSet: z.boolean().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  variants: z.array(variantSchema).min(1, 'حداقل یک تنوع (حجم/قیمت) باید تعریف شود.'),
  notes: z.array(noteRefSchema).optional().default([]),
});

export const productPatchSchema = productSchema.partial().extend({
  variants: z.array(variantSchema).optional(),
  notes: z.array(noteRefSchema).optional(),
});

export const brandSchema = z.object({
  nameFa: z.string().min(1, 'نام فارسی برند الزامی است.'),
  nameEn: z.string().min(1, 'نام انگلیسی برند الزامی است.'),
  slug: z.string().optional().default(''),
  logoUrl: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export const categorySchema = z.object({
  nameFa: z.string().min(1, 'نام فارسی دسته‌بندی الزامی است.'),
  nameEn: z.string().nullable().optional(),
  slug: z.string().optional().default(''),
  parentId: z.string().nullable().optional(),
  sortOrder: z.coerce.number().int().optional(),
  isVisible: z.boolean().optional(),
});

export const discountSchema = z.object({
  code: z.string().min(1, 'کد تخفیف الزامی است.').transform((v) => v.trim().toUpperCase()),
  type: z.enum(['PERCENT', 'FIXED']),
  value: z.coerce.number().int().min(1, 'مقدار تخفیف باید بزرگ‌تر از صفر باشد.'),
  minOrderAmount: z.coerce.number().int().min(0).optional(),
  maxDiscount: z.coerce.number().int().min(0).nullable().optional(),
  usageLimit: z.coerce.number().int().min(0).nullable().optional(),
  startsAt: z.string().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  description: z.string().nullable().optional(),
});

export const bannerSchema = z.object({
  title: z.string().min(1, 'عنوان بنر الزامی است.'),
  subtitle: z.string().nullable().optional(),
  badge: z.string().nullable().optional(),
  ctaLabel: z.string().min(1, 'متن دکمه الزامی است.'),
  ctaUrl: z.string().min(1, 'لینک دکمه الزامی است.'),
  imageUrl: z.string().nullable().optional(),
  imageMobile: z.string().nullable().optional(),
  tone: z.string().optional(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
});

export const sectionSchema = z.object({
  key: z.string().min(1, 'کلید بخش الزامی است.'),
  title: z.string().min(1, 'عنوان بخش الزامی است.'),
  subtitle: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export const articleSchema = z.object({
  titleFa: z.string().min(1, 'عنوان فارسی الزامی است.'),
  titleEn: z.string().nullable().optional(),
  slug: z.string().optional().default(''),
  excerpt: z.string().min(1, 'چکیده مقاله الزامی است.'),
  body: z.string().min(1, 'متن مقاله الزامی است.'),
  author: z.string().min(1, 'نام نویسنده الزامی است.'),
  readingTime: z.coerce.number().int().min(1).max(120).optional(),
  categoryId: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
});

export const shippingMethodSchema = z.object({
  name: z.string().min(1, 'نام روش ارسال الزامی است.'),
  cost: z.coerce.number().int().min(0, 'هزینه ارسال معتبر نیست.'),
  estimatedDays: z.string().min(1, 'زمان تحویل الزامی است.'),
  description: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export const settingsSchema = z.object({
  storeName: z.string().min(1, 'نام فروشگاه الزامی است.'),
  tagline: z.string().nullable().optional(),
  taglineFa: z.string().nullable().optional(),
  logoText: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  workingHours: z.string().nullable().optional(),
  instagram: z.string().nullable().optional(),
  telegram: z.string().nullable().optional(),
  whatsapp: z.string().nullable().optional(),
  aboutText: z.string().nullable().optional(),
  shippingNote: z.string().nullable().optional(),
  returnPolicyFa: z.string().nullable().optional(),
  freeShippingThreshold: z.coerce.number().int().min(0).optional(),
});

/** Parses a `YYYY-MM-DD` date input into a Date (midday to dodge TZ edges) or null. */
export function parseDateInput(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(`${value}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
