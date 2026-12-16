import 'server-only';
import { prisma } from './prisma';

export const DEFAULT_SETTINGS = {
  id: 'singleton',
  storeName: 'AROMIST',
  tagline: 'The Art of Fragrance',
  taglineFa: 'هنر انتخاب رایحه‌ای ماندگار',
  logoText: 'AROMIST',
  phone: '۰۲۱-۹۱۰۰۲۲۳۳',
  email: 'hello@aromist.ir',
  address: 'تهران، خیابان ولیعصر، برج نگین، طبقه ۷',
  workingHours: 'شنبه تا پنجشنبه، ۹ تا ۱۸',
  instagram: 'https://instagram.com/aromist',
  telegram: 'https://t.me/aromist',
  whatsapp: 'https://wa.me/989120000000',
  aboutText:
    'آرومیست مقصدی برای کشف عطرهای اورجینال و انتخاب رایحه‌ای است که با شخصیت شما هم‌خوانی دارد. هر محصول با ضمانت اصالت، بسته‌بندی حرفه‌ای و مشاوره تخصصی به دست شما می‌رسد.',
  shippingNote: 'ارسال رایگان برای سفارش‌های بالای ۲٬۰۰۰٬۰۰۰ تومان',
  returnPolicyFa:
    'تا ۷ روز پس از دریافت، در صورت باز نشدن پلمب محصول، امکان بازگشت کالا وجود دارد.',
  freeShippingThreshold: 2000000,
};

export async function getSettings() {
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 'singleton' } });
    return settings ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
