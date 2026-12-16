import type {
  Concentration,
  Gender,
  Longevity,
  OrderStatus,
  PaymentStatus,
  ReviewStatus,
  Sillage,
} from '@prisma/client';

export const GENDER_LABEL: Record<Gender, string> = {
  WOMEN: 'زنانه',
  MEN: 'مردانه',
  UNISEX: 'مشترک',
  CHILDREN: 'کودکان',
};

export const GENDER_SLUG: Record<Gender, string> = {
  WOMEN: 'women',
  MEN: 'men',
  UNISEX: 'unisex',
  CHILDREN: 'children',
};

export const CONCENTRATION_LABEL: Record<Concentration, string> = {
  PARFUM: 'پارفوم',
  EXTRAIT: 'اکستریت دو پارفوم',
  EDP: 'ادو پرفیوم',
  EDT: 'ادو تویلت',
  EDC: 'ادو کلن',
};

export const CONCENTRATION_LONG: Record<Concentration, string> = {
  PARFUM: 'Parfum',
  EXTRAIT: 'Extrait de Parfum',
  EDP: 'Eau de Parfum',
  EDT: 'Eau de Toilette',
  EDC: 'Eau de Cologne',
};

export const LONGEVITY_LABEL: Record<Longevity, string> = {
  LIGHT: 'کم',
  MODERATE: 'متوسط',
  GOOD: 'خوب',
  VERY_LONG: 'بسیار ماندگار',
};

export const SILLAGE_LABEL: Record<Sillage, string> = {
  SOFT: 'ملایم',
  MODERATE: 'متوسط',
  STRONG: 'قوی',
  VERY_STRONG: 'بسیار قوی',
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'در انتظار پرداخت',
  PAID: 'پرداخت شده',
  PROCESSING: 'در حال پردازش',
  READY_TO_SHIP: 'آماده ارسال',
  SHIPPED: 'ارسال شده',
  DELIVERED: 'تحویل شده',
  CANCELLED: 'لغو شده',
  RETURNED: 'مرجوع شده',
};

export const ORDER_STATUS_TONE: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'bg-amber-50 text-amber-700 border-amber-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PROCESSING: 'bg-sky-50 text-sky-700 border-sky-200',
  READY_TO_SHIP: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SHIPPED: 'bg-blue-50 text-blue-700 border-blue-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  RETURNED: 'bg-neutral-100 text-neutral-600 border-neutral-200',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: 'پرداخت نشده',
  PAID: 'پرداخت شده',
  REFUNDED: 'بازگشت وجه',
  FAILED: 'ناموفق',
};

export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = {
  PENDING: 'در انتظار تایید',
  APPROVED: 'تایید شده',
  REJECTED: 'رد شده',
};

export const SEASONS = [
  { code: 'spring', label: 'بهار' },
  { code: 'summer', label: 'تابستان' },
  { code: 'autumn', label: 'پاییز' },
  { code: 'winter', label: 'زمستان' },
  { code: 'all', label: 'همه فصول' },
] as const;

export const OCCASIONS = [
  { code: 'daily', label: 'استفاده روزانه' },
  { code: 'office', label: 'محیط کار' },
  { code: 'evening', label: 'شب' },
  { code: 'formal', label: 'مجالس رسمی' },
  { code: 'party', label: 'مهمانی' },
  { code: 'romantic', label: 'قرار عاشقانه' },
  { code: 'sports', label: 'ورزش' },
  { code: 'travel', label: 'سفر' },
] as const;

export const SEASON_LABEL: Record<string, string> = Object.fromEntries(
  SEASONS.map((s) => [s.code, s.label]),
);
export const OCCASION_LABEL: Record<string, string> = Object.fromEntries(
  OCCASIONS.map((s) => [s.code, s.label]),
);

export const NOTE_TYPE_LABEL = {
  TOP: 'نُت‌های آغازین',
  HEART: 'نُت‌های میانی',
  BASE: 'نُت‌های پایه',
} as const;

export const NOTE_TYPE_SUB = {
  TOP: 'نخستین برداشت از رایحه',
  HEART: 'قلب و شخصیت عطر',
  BASE: 'ماندگاری و اثر نهایی',
} as const;

export const RADAR_LABELS = [
  { key: 'longevityScore', label: 'ماندگاری' },
  { key: 'sillageScore', label: 'پخش بو' },
  { key: 'sweetness', label: 'شیرینی' },
  { key: 'freshness', label: 'طراوت' },
  { key: 'warmth', label: 'گرمی' },
  { key: 'spiciness', label: 'ادویه' },
  { key: 'versatility', label: 'همه‌کاره بودن' },
  { key: 'formality', label: 'رسمی بودن' },
] as const;

export const LONGEVITY_SCORE: Record<Longevity, number> = {
  LIGHT: 1,
  MODERATE: 2,
  GOOD: 4,
  VERY_LONG: 5,
};

export const SILLAGE_SCORE: Record<Sillage, number> = {
  SOFT: 1,
  MODERATE: 2,
  STRONG: 4,
  VERY_STRONG: 5,
};

export const PROVINCES = [
  'تهران',
  'البرز',
  'اصفهان',
  'فارس',
  'خراسان رضوی',
  'آذربایجان شرقی',
  'آذربایجان غربی',
  'خوزستان',
  'گیلان',
  'مازندران',
  'کرمان',
  'قم',
  'یزد',
  'کرمانشاه',
  'هرمزگان',
  'سیستان و بلوچستان',
  'همدان',
  'مرکزی',
  'گلستان',
  'اردبیل',
  'قزوین',
  'بوشهر',
  'زنجان',
  'لرستان',
  'کردستان',
  'چهارمحال و بختیاری',
  'سمنان',
  'خراسان شمالی',
  'خراسان جنوبی',
  'ایلام',
  'کهگیلویه و بویراحمد',
] as const;
