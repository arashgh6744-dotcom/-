export const NAV_LINKS = [
  { label: 'صفحه اصلی', href: '/' },
  { label: 'فروشگاه', href: '/shop', mega: true },
  { label: 'عطر زنانه', href: '/shop?gender=WOMEN' },
  { label: 'عطر مردانه', href: '/shop?gender=MEN' },
  { label: 'عطر مشترک', href: '/shop?gender=UNISEX' },
  { label: 'برندها', href: '/brands' },
  { label: 'خانواده‌های بویایی', href: '/families' },
  { label: 'عطرهای خاص', href: '/shop?avail=exclusive' },
  { label: 'تخفیف‌ها', href: '/offers' },
  { label: 'مجله عطر', href: '/magazine' },
  { label: 'راهنمای انتخاب عطر', href: '/discovery' },
] as const;

export const MEGA_GENDERS = [
  { label: 'عطر زنانه', href: '/shop?gender=WOMEN' },
  { label: 'عطر مردانه', href: '/shop?gender=MEN' },
  { label: 'عطر مشترک', href: '/shop?gender=UNISEX' },
  { label: 'عطر کودکان', href: '/shop?gender=CHILDREN' },
];

export const MEGA_CONCENTRATIONS = [
  { label: 'پارفوم', href: '/shop?conc=PARFUM' },
  { label: 'اکستریت دو پارفوم', href: '/shop?conc=EXTRAIT' },
  { label: 'ادو پرفیوم', href: '/shop?conc=EDP' },
  { label: 'ادو تویلت', href: '/shop?conc=EDT' },
  { label: 'ادو کلن', href: '/shop?conc=EDC' },
];

export const MEGA_FAMILIES = [
  { label: 'گلی', href: '/shop?family=floral' },
  { label: 'چوبی', href: '/shop?family=woody' },
  { label: 'شرقی', href: '/shop?family=oriental' },
  { label: 'مرکباتی', href: '/shop?family=citrus' },
  { label: 'تازه', href: '/shop?family=fresh' },
  { label: 'شیرین', href: '/shop?family=sweet' },
  { label: 'ادویه‌ای', href: '/shop?family=spicy' },
  { label: 'معطر', href: '/shop?family=aromatic' },
  { label: 'آبی', href: '/shop?family=aquatic' },
  { label: 'چرمی', href: '/shop?family=leather' },
  { label: 'وانیلی', href: '/shop?family=vanilla' },
  { label: 'پودری', href: '/shop?family=powdery' },
  { label: 'گورماند', href: '/shop?family=gourmand' },
  { label: 'عنبری', href: '/shop?family=amber' },
];

export const MEGA_OCCASIONS = [
  { label: 'استفاده روزانه', href: '/shop?occasion=daily' },
  { label: 'محیط کار', href: '/shop?occasion=office' },
  { label: 'مجالس رسمی', href: '/shop?occasion=formal' },
  { label: 'مهمانی', href: '/shop?occasion=party' },
  { label: 'قرار عاشقانه', href: '/shop?occasion=romantic' },
  { label: 'ورزش', href: '/shop?occasion=sports' },
  { label: 'سفر', href: '/shop?occasion=travel' },
];

export const MEGA_SEASONS = [
  { label: 'بهار', href: '/shop?season=spring' },
  { label: 'تابستان', href: '/shop?season=summer' },
  { label: 'پاییز', href: '/shop?season=autumn' },
  { label: 'زمستان', href: '/shop?season=winter' },
  { label: 'همه فصول', href: '/shop?season=all' },
];

export const MEGA_PRICES = [
  { label: 'اقتصادی', href: '/shop?price=affordable' },
  { label: 'میان‌رده', href: '/shop?price=mid' },
  { label: 'پریمیوم', href: '/shop?price=premium' },
  { label: 'لوکس', href: '/shop?price=luxury' },
  { label: 'کالکشن اختصاصی', href: '/shop?price=exclusive' },
];

/** Price buckets are in toman PER GRAM, matching Product.pricePerGram. */
export const PRICE_BUCKETS: Record<string, { min: number; max: number; label: string }> = {
  affordable: { min: 0, max: 70000, label: 'اقتصادی' },
  mid: { min: 70000, max: 120000, label: 'میان‌رده' },
  premium: { min: 120000, max: 180000, label: 'پریمیوم' },
  luxury: { min: 180000, max: 240000, label: 'لوکس' },
  exclusive: { min: 240000, max: 1000000, label: 'کالکشن اختصاصی' },
};

export const SORT_OPTIONS = [
  { value: 'popular', label: 'محبوب‌ترین' },
  { value: 'best-selling', label: 'پرفروش‌ترین' },
  { value: 'newest', label: 'جدیدترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
  { value: 'discount', label: 'بیشترین تخفیف' },
  { value: 'rating', label: 'بالاترین امتیاز' },
] as const;

/** Kept for the shop filter: the four fixed purchase weights, in grams. */
export { WEIGHT_OPTIONS as VOLUME_OPTIONS } from './weights';
