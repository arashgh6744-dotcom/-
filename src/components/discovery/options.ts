import type { LucideIcon } from 'lucide-react';
import {
  Briefcase,
  CalendarDays,
  Crown,
  Dumbbell,
  Flower2,
  Heart,
  Leaf,
  Moon,
  PartyPopper,
  Plane,
  Snowflake,
  Sun,
  User,
  UserRound,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';

export type StepKey =
  | 'gender'
  | 'styles'
  | 'season'
  | 'occasion'
  | 'longevity'
  | 'sillage'
  | 'budget'
  | 'presence';

export type DiscoveryOption = {
  value: string;
  label: string;
  hint?: string;
  icon?: LucideIcon;
};

export type DiscoveryStep = {
  key: StepKey;
  eyebrow: string;
  question: string;
  hint: string;
  multi?: boolean;
  maxSelect?: number;
  options: DiscoveryOption[];
};

export const DISCOVERY_STEPS: DiscoveryStep[] = [
  {
    key: 'gender',
    eyebrow: 'گام نخست',
    question: 'این عطر برای چه کسی است؟',
    hint: 'جنسیت، اولین فیلتر انتخاب رایحه است؛ عطرهای مشترک برای هر دو سلیقه مناسب‌اند.',
    options: [
      { value: 'WOMEN', label: 'زنانه', hint: 'رایحه‌های لطیف، گلی و شیرین', icon: UserRound },
      { value: 'MEN', label: 'مردانه', hint: 'رایحه‌های چوبی، ادویه‌ای و تلخ', icon: User },
      { value: 'UNISEX', label: 'مشترک', hint: 'مناسب هر دو سلیقه', icon: Users },
    ],
  },
  {
    key: 'styles',
    eyebrow: 'گام دوم',
    question: 'کدام سبک‌های بویایی را دوست دارید؟',
    hint: 'حداکثر ۳ سبک را انتخاب کنید؛ هر انتخاب بیشتر، پیشنهاد دقیق‌تری می‌دهد.',
    multi: true,
    maxSelect: 3,
    options: [
      { value: 'sweet', label: 'شیرین', hint: 'وانیل، کارامل، میوه‌های رسیده' },
      { value: 'fresh', label: 'تازه', hint: 'نسیم، برگ سبز، عطر حمام' },
      { value: 'woody', label: 'چوبی', hint: 'صندل، سدر، وتیور' },
      { value: 'floral', label: 'گلی', hint: 'رز، یاس، گل سفید' },
      { value: 'citrus', label: 'مرکباتی', hint: 'برگاموت، لیمو، نارنج' },
      { value: 'spicy', label: 'ادویه‌ای', hint: 'فلفل، دارچین، زعفران' },
      { value: 'oriental', label: 'شرقی', hint: 'عود، عنبر، رزین‌های گرم' },
      { value: 'aquatic', label: 'آبی', hint: 'نُت‌های دریایی و نمکی' },
      { value: 'vanilla', label: 'وانیلی', hint: 'وانیل گرم و گورماند' },
      { value: 'leather', label: 'چرمی', hint: 'چرم، تنباکو، دود' },
    ],
  },
  {
    key: 'season',
    eyebrow: 'گام سوم',
    question: 'بیشتر در کدام فصل استفاده می‌کنید؟',
    hint: 'هوای گرم رایحه‌های تازه و مرکباتی را بهتر منتشر می‌کند؛ سرما عمق رایحه‌های گرم را بیشتر می‌کند.',
    options: [
      { value: 'spring', label: 'بهار', hint: 'گلی و سبک', icon: Flower2 },
      { value: 'summer', label: 'تابستان', hint: 'تازه و مرکباتی', icon: Sun },
      { value: 'autumn', label: 'پاییز', hint: 'چوبی و ادویه‌ای', icon: Leaf },
      { value: 'winter', label: 'زمستان', hint: 'شرقی و وانیلی', icon: Snowflake },
      { value: 'all', label: 'همهٔ فصول', hint: 'همه‌کاره و بی‌دردسر', icon: CalendarDays },
    ],
  },
  {
    key: 'occasion',
    eyebrow: 'گام چهارم',
    question: 'عطر را بیشتر برای چه مناسبتی می‌زنید؟',
    hint: 'هر مناسبت، شدت و شخصیت رایحهٔ متفاوتی می‌طلبد.',
    options: [
      { value: 'daily', label: 'استفادهٔ روزانه', hint: 'سبک و بی‌آزار' },
      { value: 'office', label: 'محیط کار', hint: 'تمیز و کم‌پخش', icon: Briefcase },
      { value: 'evening', label: 'شب و بیرون', hint: 'گرم و جذاب', icon: Moon },
      { value: 'formal', label: 'مجالس رسمی', hint: 'باکلاس و متین', icon: Crown },
      { value: 'party', label: 'مهمانی', hint: 'پرحضور و به‌یادماندنی', icon: PartyPopper },
      { value: 'romantic', label: 'قرار عاشقانه', hint: 'گرم و اغواگر', icon: Heart },
      { value: 'sports', label: 'ورزش', hint: 'تازه و پرانرژی', icon: Dumbbell },
      { value: 'travel', label: 'سفر', hint: 'همه‌کاره و مقاوم', icon: Plane },
    ],
  },
  {
    key: 'longevity',
    eyebrow: 'گام پنجم',
    question: 'چه ماندگاری‌ای می‌خواهید؟',
    hint: 'ماندگاری به غلظت اسانس، نُت‌های پایه و پوست شما بستگی دارد.',
    options: [
      { value: 'LIGHT', label: 'کم', hint: '۲ تا ۳ ساعت؛ مناسب استفادهٔ کوتاه' },
      { value: 'MODERATE', label: 'متوسط', hint: '۳ تا ۵ ساعت' },
      { value: 'GOOD', label: 'خوب', hint: '۵ تا ۸ ساعت' },
      { value: 'VERY_LONG', label: 'بسیار ماندگار', hint: 'بیش از ۸ ساعت' },
    ],
  },
  {
    key: 'sillage',
    eyebrow: 'گام ششم',
    question: 'پخش بوی عطر چقدر باشد؟',
    hint: 'پخش بو یعنی عطر شما از چه فاصله‌ای حس می‌شود.',
    options: [
      { value: 'SOFT', label: 'ملایم', hint: 'فقط نزدیکان متوجه می‌شوند' },
      { value: 'MODERATE', label: 'متوسط', hint: 'در فاصلهٔ کوتاه حس می‌شود' },
      { value: 'STRONG', label: 'قوی', hint: 'فضای اطراف را پر می‌کند' },
      { value: 'VERY_STRONG', label: 'بسیار قوی', hint: 'اثری ماندگار در فضا' },
    ],
  },
  {
    key: 'budget',
    eyebrow: 'گام هفتم',
    question: 'بودجهٔ شما برای این خرید چقدر است؟',
    hint: 'قیمت بر اساس ارزان‌ترین حجم موجود از هر عطر سنجیده می‌شود.',
    options: [
      { value: 'under5', label: 'زیر ۵ میلیون تومان', hint: 'گزینه‌های اقتصادی و روزمره' },
      { value: '5to9', label: '۵ تا ۹ میلیون تومان', hint: 'میان‌رده و پرطرفدار' },
      { value: '9to15', label: '۹ تا ۱۵ میلیون تومان', hint: 'پریمیوم و خاص' },
      { value: 'over15', label: 'بالای ۱۵ میلیون تومان', hint: 'کالکشن نیش و لوکس' },
    ],
  },
  {
    key: 'presence',
    eyebrow: 'گام هشتم',
    question: 'ملایم یا پرحضور؟',
    hint: 'این انتخاب مشخص می‌کند رایحه چقدر در جمع دیده شود.',
    options: [
      { value: 'soft', label: 'ملایم و بی‌آزار', hint: 'مناسب فضای کاری و جمع‌های رسمی', icon: VolumeX },
      { value: 'noticeable', label: 'پرحضور و به‌یادماندنی', hint: 'برای شب‌ها و مناسبت‌های خاص', icon: Volume2 },
    ],
  },
];

export const STEP_COUNT = DISCOVERY_STEPS.length;
