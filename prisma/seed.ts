/* eslint-disable no-console */
import {
  PrismaClient,
  type Concentration,
  type Gender,
  type Longevity,
  type Sillage,
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { migrateLegacyToGrams } from './legacy-to-grams';

const prisma = new PrismaClient();

type NoteSeed = { fa: string; en: string; desc: string };

const NOTES: Record<string, NoteSeed> = {
  bergamot: { fa: 'برگاموت', en: 'Bergamot', desc: 'مرکباتی روشن با ته‌مایه‌ای تلخ و گشنیزی که آغاز عطر را شفاف می‌کند.' },
  lemon: { fa: 'لیمو', en: 'Lemon', desc: 'نُتی تیز و پرانرژی که به ترکیب طراوت و درخشش می‌دهد.' },
  orange: { fa: 'پرتقال', en: 'Orange', desc: 'مرکباتی شیرین و گرم که ورودی عطر را نرم می‌کند.' },
  mandarin: { fa: 'نارنگی', en: 'Mandarin', desc: 'مرکباتی آبدار و کمی شیرین با پایانی گل‌گون.' },
  grapefruit: { fa: 'گریپ‌فروت', en: 'Grapefruit', desc: 'مرکباتی تلخ و خنک که به ترکیب انرژی و لبه می‌بخشد.' },
  neroli: { fa: 'نرولی', en: 'Neroli', desc: 'شکوفه پرتقال با رایحه‌ای سبز، عسلی و آرام‌بخش.' },
  'orange-blossom': { fa: 'شکوفه پرتقال', en: 'Orange Blossom', desc: 'گلی سفید و شیرین با حس آفتاب و بهار.' },
  lavender: { fa: 'اسطوخودوس', en: 'Lavender', desc: 'گیاهی معطر و آرام با رگه‌ای گیاهی و کمی صابونی.' },
  mint: { fa: 'نعنا', en: 'Mint', desc: 'خنکی نافذ و بیدارکننده که ورودی عطر را تازه می‌کند.' },
  rosemary: { fa: 'رزماری', en: 'Rosemary', desc: 'گیاهی تلخ و معطر با حس مدیترانه‌ای.' },
  sage: { fa: 'مریم‌گلی', en: 'Sage', desc: 'گیاهی خاکی و کمی تلخ که به ترکیب عمق می‌دهد.' },
  jasmine: { fa: 'یاس', en: 'Jasmine', desc: 'گل سفید و مخملی با رایحه‌ای شیرین، حیوانی و اغواگر.' },
  rose: { fa: 'گل رز', en: 'Rose', desc: 'کلاسیک‌ترین گل عطرسازی؛ عاشقانه، پودری و بی‌زمان.' },
  peony: { fa: 'گل صدتومانی', en: 'Peony', desc: 'گلی لطیف و صورتی با رایحه‌ای سبک و دخترانه.' },
  magnolia: { fa: 'مگنولیا', en: 'Magnolia', desc: 'گل سفید و خامه‌ای با رایحه‌ای مرکباتی و تمیز.' },
  tuberose: { fa: 'گل مریم', en: 'Tuberose', desc: 'گلی سنگین، شیرین و شهوانی که قلب عطر را می‌سازد.' },
  'ylang-ylang': { fa: 'ایلنگ ایلنگ', en: 'Ylang-Ylang', desc: 'گلی گرمسیری با رایحه‌ای خامه‌ای و کمی موزی.' },
  iris: { fa: 'زنبق', en: 'Iris', desc: 'نُتی پودری، خشک و اشرافی با حس پارچه ابریشمی.' },
  violet: { fa: 'بنفشه', en: 'Violet', desc: 'گلی پودری و کمی شیرین با شخصیتی خجالتی.' },
  gardenia: { fa: 'گاردنیا', en: 'Gardenia', desc: 'گل سفید و کرِمی با رایحه‌ای شیرین و پرقدرت.' },
  'lily-of-the-valley': { fa: 'زنگ‌گل', en: 'Lily of the Valley', desc: 'گلی کوچک و شفاف با رایحه‌ای سبز و تمیز.' },
  freesia: { fa: 'فریزیا', en: 'Freesia', desc: 'گلی سبک و میوه‌ای که به ترکیب شادابی می‌دهد.' },
  mimosa: { fa: 'میموزا', en: 'Mimosa', desc: 'گلی پودری و عسلی با حسی آرام و مخملی.' },
  saffron: { fa: 'زعفران', en: 'Saffron', desc: 'ادویه‌ای گران‌بها، تلخ و چرم‌گونه که عطر را اشرافی می‌کند.' },
  cardamom: { fa: 'هل', en: 'Cardamom', desc: 'ادویه‌ای سبز و خنک با رگه‌ای صمغی.' },
  cinnamon: { fa: 'دارچین', en: 'Cinnamon', desc: 'ادویه‌ای گرم و شیرین با حس آشنا و دلچسب.' },
  nutmeg: { fa: 'جوز هندی', en: 'Nutmeg', desc: 'ادویه‌ای خشک و کمی شیرین که گرمای عطر را تنظیم می‌کند.' },
  pepper: { fa: 'فلفل', en: 'Pepper', desc: 'ادویه‌ای تیز و خشک که به ترکیب ساختار می‌دهد.' },
  'pink-pepper': { fa: 'فلفل صورتی', en: 'Pink Pepper', desc: 'ادویه‌ای صورتی و کمی میوه‌ای با تیزی ملایم.' },
  ginger: { fa: 'زنجبیل', en: 'Ginger', desc: 'ادویه‌ای تازه و گزنده با انرژی مرکباتی.' },
  coriander: { fa: 'گشنیز', en: 'Coriander', desc: 'دانه‌ای معطر با رایحه‌ای مرکباتی و کمی خاکی.' },
  vanilla: { fa: 'وانیل', en: 'Vanilla', desc: 'نُتی گرم، شیرین و آرام‌بخش که ماندگاری می‌سازد.' },
  tonka: { fa: 'دانه تونکا', en: 'Tonka Bean', desc: 'دانه‌ای بادامی و وانیلی با حس مخملی.' },
  benzoin: { fa: 'بنزوئین', en: 'Benzoin', desc: 'صمغی گرم و وانیلی با رایحه‌ای شبیه بلسان.' },
  amber: { fa: 'عنبر', en: 'Amber', desc: 'نُتی گرم، رزینی و طلایی که عطر را در پوست قفل می‌کند.' },
  ambergris: { fa: 'عنبر دریایی', en: 'Ambergris', desc: 'نُتی شور، معدنی و پوست‌مانند با اثر ماندگار.' },
  musk: { fa: 'مُشک', en: 'Musk', desc: 'نُتی نرم و پوستی که همه‌چیز را به هم می‌چسباند.' },
  sandalwood: { fa: 'صندل', en: 'Sandalwood', desc: 'چوبی خامه‌ای و شیرین با آرامشی مدیتیشنی.' },
  cedar: { fa: 'سرو', en: 'Cedar', desc: 'چوبی خشک و تمیز با حس مدادتراش.' },
  vetiver: { fa: 'وتیور', en: 'Vetiver', desc: 'ریشه‌ای خاکی و دودی با تلخی نجیب.' },
  patchouli: { fa: 'پچولی', en: 'Patchouli', desc: 'نُتی خاکی، مرطوب و کمی شیرین که به عطر عمق می‌دهد.' },
  oakmoss: { fa: 'خزه بلوط', en: 'Oakmoss', desc: 'نُتی جنگلی و تلخ با حس کهنه و کلاسیک.' },
  oud: { fa: 'عود', en: 'Oud', desc: 'چوبی گران‌بها، دودی و حیوانی؛ نماد لوکس‌بودن.' },
  incense: { fa: 'کندر', en: 'Incense', desc: 'رزینی دودی با فضایی معنوی و مرموز.' },
  leather: { fa: 'چرم', en: 'Leather', desc: 'نُتی خشک و حیوانی با شخصیتی جدی و بالغ.' },
  tobacco: { fa: 'توتون', en: 'Tobacco', desc: 'برگی، شیرین و دودی با حسی گرم و مردانه.' },
  coffee: { fa: 'قهوه', en: 'Coffee', desc: 'نُتی تلخ و بو داده که به عطر انرژی و اعتیادآوری می‌دهد.' },
  cacao: { fa: 'کاکائو', en: 'Cacao', desc: 'شیرین، تلخ و خوراکی با حسی دلچسب.' },
  honey: { fa: 'عسل', en: 'Honey', desc: 'شیرین، گلی و کمی حیوانی با گرمای طبیعی.' },
  caramel: { fa: 'کارامل', en: 'Caramel', desc: 'شکر سوخته با شیرینی عمیق و گورماند.' },
  pineapple: { fa: 'آناناس', en: 'Pineapple', desc: 'میوه‌ای آبدار و ترش‌وشیرین که ورودی عطر را می‌سازد.' },
  apple: { fa: 'سیب', en: 'Apple', desc: 'میوه‌ای تازه و سبز با تیزی دلپذیر.' },
  pear: { fa: 'گلابی', en: 'Pear', desc: 'میوه‌ای آبدار و کمی گلی با شیرینی ملایم.' },
  blackcurrant: { fa: 'انگورفرنگی سیاه', en: 'Blackcurrant', desc: 'میوه‌ای تیره و ترش با برگ‌مانندی سبز.' },
  pomegranate: { fa: 'انار', en: 'Pomegranate', desc: 'میوه‌ای قرمز، ترش و آبدار با حس شادابی.' },
  fig: { fa: 'انجیر', en: 'Fig', desc: 'میوه‌ای سبز و شیری با رایحه‌ای مدیترانه‌ای.' },
  marine: { fa: 'نُت‌های دریایی', en: 'Marine Notes', desc: 'حس نمک، باد و موج؛ تازگی بی‌پایان.' },
  'green-tea': { fa: 'چای سبز', en: 'Green Tea', desc: 'نُتی سبز، تلخ و آرام با حس مدیتیشن.' },
  orris: { fa: 'ریشه زنبق', en: 'Orris Root', desc: 'پودری، خشک و گران‌ترین ریشه عطرسازی.' },
  cashmeran: { fa: 'کشمران', en: 'Cashmeran', desc: 'نُتی مخملی و چوبی با حس پارچه کشمیر.' },
  labdanum: { fa: 'لبدانوم', en: 'Labdanum', desc: 'رزینی، عسلی و چرم‌گونه با گرمای شرقی.' },
  galbanum: { fa: 'گالبانوم', en: 'Galbanum', desc: 'رزینی سبز و تلخ با شخصیتی سرسخت.' },
};

type SeedProduct = {
  slug: string;
  nameFa: string;
  nameEn: string;
  brand: string;
  gender: Gender;
  conc: Concentration;
  family: string;
  p100: number;
  discount?: number;
  longevity: Longevity;
  sillage: Sillage;
  radar: [number, number, number, number, number, number];
  seasons: string[];
  occasions: string[];
  top: string[];
  heart: string[];
  base: string[];
  short: string;
  story: string;
  perfumer?: string;
  year: number;
  country: string;
  best?: boolean;
  fresh?: boolean;
  exclusive?: boolean;
  featured?: boolean;
  gift?: boolean;
  sold?: number;
  rating?: [number, number];
};

const PRODUCTS: SeedProduct[] = [
  {
    slug: 'bleu-de-chanel-edp',
    nameFa: 'بلو دو شنل',
    nameEn: 'Bleu de Chanel Eau de Parfum',
    brand: 'chanel',
    gender: 'MEN',
    conc: 'EDP',
    family: 'woody',
    p100: 9450000,
    discount: 1.28,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [2, 4, 4, 2, 5, 4],
    seasons: ['all'],
    occasions: ['daily', 'office', 'formal', 'evening'],
    top: ['grapefruit', 'lemon', 'mint', 'pink-pepper'],
    heart: ['ginger', 'nutmeg', 'jasmine'],
    base: ['incense', 'amber', 'cedar', 'sandalwood', 'patchouli'],
    short: 'چوبی–معطرِ مردانه با شخصیتی آرام و مطمئن؛ انتخاب بی‌خطرِ هر روز.',
    story:
      'بلو دو شنل برای مردی ساخته شده که نیازی به اثبات خود ندارد؛ عطری که در سکوت حرف می‌زند و در جلسه‌های صبح و شب‌های طولانی همان‌قدر درست است.',
    perfumer: 'Jacques Polge',
    year: 2014,
    country: 'فرانسه',
    best: true,
    featured: true,
    sold: 412,
    rating: [4.7, 138],
  },
  {
    slug: 'coco-mademoiselle-edp',
    nameFa: 'کوکو مادمازل',
    nameEn: 'Coco Mademoiselle Eau de Parfum',
    brand: 'chanel',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'oriental',
    p100: 10200000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [4, 3, 3, 2, 5, 4],
    seasons: ['spring', 'autumn', 'winter'],
    occasions: ['daily', 'office', 'evening', 'romantic'],
    top: ['orange', 'bergamot', 'mandarin'],
    heart: ['jasmine', 'mimosa', 'rose', 'ylang-ylang'],
    base: ['patchouli', 'vetiver', 'vanilla', 'musk'],
    short: 'شرقی–گلیِ مدرن با پچولیِ تمیز و قلبی از یاس و رز؛ شیک و بی‌زمان.',
    story:
      'مادمازل تصویر زنی است که بازیگوشی را با وقار ترکیب می‌کند؛ پرتقالِ آغازین خوش‌بینانه است و پچولیِ پایانی، امضایی که تا آخر شب می‌ماند.',
    perfumer: 'Jacques Polge',
    year: 2001,
    country: 'فرانسه',
    best: true,
    featured: true,
    sold: 528,
    rating: [4.8, 201],
  },
  {
    slug: 'chanel-no5-edp',
    nameFa: 'شنل شماره ۵',
    nameEn: 'Chanel N°5 Eau de Parfum',
    brand: 'chanel',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'floral',
    p100: 11800000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [4, 2, 4, 1, 4, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['formal', 'evening'],
    top: ['neroli', 'ylang-ylang', 'bergamot'],
    heart: ['iris', 'jasmine', 'rose'],
    base: ['sandalwood', 'vetiver', 'vanilla', 'musk'],
    short: 'افسانه‌ای‌ترین عطر جهان؛ گل‌های سفید، آلدهید و صندل در قالبی کلاسیک.',
    story:
      'شماره ۵ تعریفِ زنانه‌بودن را در قرن بیستم تغییر داد: نه گلِ ساده، بلکه ترکیبی انتزاعی از گل‌ها که مثل یک لباس مجلسی، همیشه معاصر می‌ماند.',
    perfumer: 'Ernest Beaux',
    year: 1921,
    country: 'فرانسه',
    exclusive: true,
    sold: 190,
    rating: [4.6, 96],
  },
  {
    slug: 'sauvage-edp',
    nameFa: 'سوواژ',
    nameEn: 'Dior Sauvage Eau de Parfum',
    brand: 'dior',
    gender: 'MEN',
    conc: 'EDP',
    family: 'fresh',
    p100: 8990000,
    discount: 1.22,
    longevity: 'VERY_LONG',
    sillage: 'VERY_STRONG',
    radar: [2, 4, 3, 3, 5, 3],
    seasons: ['all'],
    occasions: ['daily', 'evening', 'party', 'travel'],
    top: ['bergamot', 'pepper'],
    heart: ['lavender', 'nutmeg', 'cardamom'],
    base: ['ambergris', 'vanilla', 'patchouli'],
    short: 'تازه و پرانرژی با آمبروکسانِ اعتیادآور؛ پرفروش‌ترین عطر مردانه جهان.',
    story:
      'سوواژ بیابان را به شهر آورده است: برگاموتِ سرد، فلفلِ تیز و پایه‌ای گرم که در فاصله چند متری هم شناسایی می‌شود.',
    perfumer: 'François Demachy',
    year: 2015,
    country: 'فرانسه',
    best: true,
    featured: true,
    sold: 611,
    rating: [4.7, 245],
  },
  {
    slug: 'jadore-edp',
    nameFa: 'ژادر',
    nameEn: "Dior J'adore Eau de Parfum",
    brand: 'dior',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'floral',
    p100: 10450000,
    longevity: 'GOOD',
    sillage: 'MODERATE',
    radar: [4, 3, 3, 1, 4, 4],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office', 'formal'],
    top: ['pear', 'mandarin', 'magnolia'],
    heart: ['jasmine', 'tuberose', 'rose', 'lily-of-the-valley'],
    base: ['musk', 'vanilla', 'cedar'],
    short: 'دسته‌گلیِ درخشان و زنانه با یاس و گل مریم؛ درخشندگیِ خالص.',
    story:
      'ژادر مثل نورِ صبح روی گل‌هاست؛ ترکیبی از گل‌های سفید که به‌جای سنگینی، شفافیت و شادی می‌سازد.',
    perfumer: 'Calice Becker',
    year: 1999,
    country: 'فرانسه',
    best: true,
    sold: 366,
    rating: [4.6, 154],
  },
  {
    slug: 'dior-homme-intense',
    nameFa: 'دیور هوم اینتنس',
    nameEn: 'Dior Homme Intense',
    brand: 'dior',
    gender: 'MEN',
    conc: 'EDP',
    family: 'woody',
    p100: 9750000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [2, 2, 4, 1, 4, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['formal', 'evening', 'romantic'],
    top: ['lavender'],
    heart: ['iris', 'pear', 'musk'],
    base: ['vetiver', 'leather', 'cedar'],
    short: 'زنبقِ پودری و چرمِ نجیب؛ یکی از شیک‌ترین عطرهای مردانه تاریخ.',
    story:
      'اینتنس برای مردی است که کت‌وشلوار می‌پوشد و سکوت را دوست دارد؛ زنبق خشک و چرمِ پایانی، ترکیبی اشرافی و کمی مرموز می‌سازد.',
    perfumer: 'François Demachy',
    year: 2011,
    country: 'فرانسه',
    exclusive: true,
    sold: 148,
    rating: [4.8, 87],
  },
  {
    slug: 'gucci-bloom-edp',
    nameFa: 'گوچی بلوم',
    nameEn: 'Gucci Bloom Eau de Parfum',
    brand: 'gucci',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'floral',
    p100: 8250000,
    discount: 1.18,
    longevity: 'GOOD',
    sillage: 'MODERATE',
    radar: [4, 3, 3, 1, 4, 4],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office', 'romantic'],
    top: ['tuberose'],
    heart: ['jasmine', 'tuberose'],
    base: ['orris', 'sandalwood'],
    short: 'باغی از گل‌های سفید؛ گل مریم و یاس در ترکیبی نرم و زنانه.',
    story:
      'بلوم تصویر باغی است که تازه شکفته؛ گل مریم از اولین لحظه حاضر است و یاس، شیرینیِ مخملیِ آن را کامل می‌کند.',
    perfumer: 'Alberto Morillas',
    year: 2017,
    country: 'ایتالیا',
    sold: 233,
    rating: [4.4, 112],
  },
  {
    slug: 'gucci-guilty-homme',
    nameFa: 'گوچی گیلتی پور هوم',
    nameEn: 'Gucci Guilty Pour Homme',
    brand: 'gucci',
    gender: 'MEN',
    conc: 'EDT',
    family: 'aromatic',
    p100: 6450000,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [2, 4, 3, 2, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office', 'party'],
    top: ['lavender', 'lemon'],
    heart: ['orange-blossom', 'neroli'],
    base: ['patchouli', 'cedar'],
    short: 'معطرِ تمیز و جوان با اسطوخودوس و شکوفه پرتقال؛ سبک و خوش‌پوش.',
    story:
      'گیلتی عطری است برای شب‌های تابستانیِ شهری؛ سبک، تمیز و کمی گستاخ.',
    year: 2011,
    country: 'ایتالیا',
    sold: 176,
    rating: [4.2, 74],
  },
  {
    slug: 'tom-ford-black-orchid',
    nameFa: 'تام فورد بلک اورکید',
    nameEn: 'Tom Ford Black Orchid Eau de Parfum',
    brand: 'tom-ford',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'oriental',
    p100: 13900000,
    discount: 1.15,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [4, 1, 4, 3, 3, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'party', 'formal'],
    top: ['bergamot', 'blackcurrant', 'ylang-ylang'],
    heart: ['jasmine', 'gardenia', 'incense'],
    base: ['patchouli', 'vanilla', 'sandalwood', 'vetiver'],
    short: 'شرقیِ تاریک و مخملی با ارکیده سیاه، شکلات و ادویه؛ جسور و اغواگر.',
    story:
      'بلک اورکید بوی یک شبِ مخملی است: گل‌های تیره، تruffle و پچولی که فضایی لوکس و کمی خطرناک می‌سازند.',
    perfumer: 'David Apel',
    year: 2006,
    country: 'آمریکا',
    exclusive: true,
    featured: true,
    sold: 201,
    rating: [4.6, 118],
  },
  {
    slug: 'tom-ford-oud-wood',
    nameFa: 'تام فورد عود وود',
    nameEn: 'Tom Ford Oud Wood Eau de Parfum',
    brand: 'tom-ford',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'woody',
    p100: 16500000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [2, 2, 4, 3, 3, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['formal', 'evening'],
    top: ['oud', 'rose', 'cardamom'],
    heart: ['sandalwood', 'vetiver', 'tonka'],
    base: ['amber', 'vanilla', 'musk'],
    short: 'عودِ نرم و صندلِ خامه‌ای؛ لوکس، آرام و بی‌نهایت شیک.',
    story:
      'عود وود عود را از هیبتِ سنتی‌اش بیرون می‌آورد: نرم، گرد و مدرن؛ مناسب کسی که لوکس‌بودن را فریاد نمی‌زند.',
    perfumer: 'Richard Herpin',
    year: 2007,
    country: 'آمریکا',
    exclusive: true,
    sold: 132,
    rating: [4.7, 81],
  },
  {
    slug: 'tom-ford-tobacco-vanille',
    nameFa: 'تام فورد توباکو وانیل',
    nameEn: 'Tom Ford Tobacco Vanille',
    brand: 'tom-ford',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'gourmand',
    p100: 17800000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [5, 1, 4, 3, 3, 4],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'party', 'romantic'],
    top: ['tobacco', 'cinnamon'],
    heart: ['vanilla', 'cacao', 'tonka'],
    base: ['honey', 'amber', 'sandalwood'],
    short: 'توتونِ شیرین و وانیلِ گرم؛ گرم‌ترین و دلچسب‌ترین عطر زمستان.',
    story:
      'توباکو وانیل بوی یک کلوبِ خصوصی در شبِ سرد است: چرم، تنباکو و وانیل در فضایی گرم و صمیمی.',
    year: 2007,
    country: 'آمریکا',
    exclusive: true,
    sold: 96,
    rating: [4.8, 64],
  },
  {
    slug: 'versace-eros-edt',
    nameFa: 'ورساچه اروس',
    nameEn: 'Versace Eros Eau de Toilette',
    brand: 'versace',
    gender: 'MEN',
    conc: 'EDT',
    family: 'aromatic',
    p100: 5750000,
    discount: 1.3,
    longevity: 'GOOD',
    sillage: 'STRONG',
    radar: [3, 4, 4, 1, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'party', 'sports'],
    top: ['mint', 'apple', 'lemon'],
    heart: ['tonka', 'jasmine'],
    base: ['vanilla', 'vetiver', 'cedar', 'oakmoss'],
    short: 'نعنا و سیب و وانیل؛ پرانرژی، جوان و محبوبِ مهمانی‌ها.',
    story:
      'اروس خدای عشق است و عطرش هم همین را می‌گوید: نعنای سرد در آغاز، وانیلِ گرم در پایان، و میانِ آن انرژیِ محض.',
    year: 2012,
    country: 'ایتالیا',
    best: true,
    sold: 344,
    rating: [4.3, 167],
  },
  {
    slug: 'versace-bright-crystal',
    nameFa: 'ورساچه برایت کریستال',
    nameEn: 'Versace Bright Crystal',
    brand: 'versace',
    gender: 'WOMEN',
    conc: 'EDT',
    family: 'floral',
    p100: 5450000,
    discount: 1.25,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [4, 4, 2, 1, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office'],
    top: ['pomegranate', 'mandarin'],
    heart: ['peony', 'magnolia', 'jasmine'],
    base: ['musk', 'amber', 'cedar'],
    short: 'انار و گل صدتومانی؛ شفاف، خنک و مناسب روزهای گرم.',
    story:
      'برایت کریستال مثل یک لیوان آبِ خنک در بعدازظهر تابستان است: میوه‌ای، گل‌گون و بی‌تکلف.',
    year: 2006,
    country: 'ایتالیا',
    sold: 289,
    rating: [4.2, 141],
  },
  {
    slug: 'ysl-libre-edp',
    nameFa: 'ایو سن لوران لیبر',
    nameEn: 'Yves Saint Laurent Libre Eau de Parfum',
    brand: 'ysl',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'floral',
    p100: 9450000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [3, 3, 3, 2, 4, 4],
    seasons: ['all'],
    occasions: ['daily', 'office', 'evening'],
    top: ['lavender', 'mandarin', 'blackcurrant'],
    heart: ['orange-blossom', 'jasmine'],
    base: ['vanilla', 'musk', 'cedar'],
    short: 'اسطوخودوس و شکوفه پرتقال در قالبی آزاد و مدرن؛ تلخ‌شیرینِ جسور.',
    story:
      'لیبر عطرِ آزادی است: اسطوخودوسِ مردانه را برداشته و با شکوفه پرتقال و وانیل، زنانه و مدرن بازنویسی کرده.',
    perfumer: 'Anne Flipo',
    year: 2019,
    country: 'فرانسه',
    best: true,
    featured: true,
    sold: 402,
    rating: [4.7, 176],
  },
  {
    slug: 'ysl-la-nuit-de-lhomme',
    nameFa: 'ایو سن لوران لا نویت',
    nameEn: "Yves Saint Laurent La Nuit de L'Homme",
    brand: 'ysl',
    gender: 'MEN',
    conc: 'EDT',
    family: 'oriental',
    p100: 7950000,
    longevity: 'GOOD',
    sillage: 'MODERATE',
    radar: [3, 2, 4, 2, 4, 4],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'romantic', 'formal'],
    top: ['cardamom'],
    heart: ['lavender', 'cedar'],
    base: ['vetiver', 'tonka', 'amber'],
    short: 'هلِ گرم و اسطوخودوس؛ عطرِ شب‌های عاشقانه با کاریزمای آرام.',
    story:
      'لا نویت همان چیزی است که نامش می‌گوید: عطر شب. هل و اسطوخودوس در پس‌زمینه‌ای از چوب و تونکا، فضایی صمیمی می‌سازند.',
    year: 2009,
    country: 'فرانسه',
    best: true,
    sold: 312,
    rating: [4.5, 133],
  },
  {
    slug: 'acqua-di-gio-profumo',
    nameFa: 'آکوا دی جیو پروفومو',
    nameEn: 'Giorgio Armani Acqua di Giò Profumo',
    brand: 'armani',
    gender: 'MEN',
    conc: 'PARFUM',
    family: 'aquatic',
    p100: 8850000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [1, 5, 3, 1, 5, 4],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office', 'travel'],
    top: ['bergamot', 'marine'],
    heart: ['sage', 'rosemary', 'jasmine'],
    base: ['incense', 'patchouli', 'ambergris'],
    short: 'دریاییِ معدنی با کندر و مریم‌گلی؛ خنک، بالغ و بی‌نهایت تمیز.',
    story:
      'پروفومو نسخه‌ای عمیق‌تر از آکوا دی جیو است: همان نسیم دریا، اما با سنگی معدنی و کندری که آن را جدی می‌کند.',
    perfumer: 'Alberto Morillas',
    year: 2015,
    country: 'ایتالیا',
    sold: 267,
    rating: [4.7, 121],
  },
  {
    slug: 'armani-si-edp',
    nameFa: 'آرمانی سی',
    nameEn: 'Giorgio Armani Sì Eau de Parfum',
    brand: 'armani',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'oriental',
    p100: 8950000,
    longevity: 'GOOD',
    sillage: 'MODERATE',
    radar: [4, 3, 3, 1, 4, 4],
    seasons: ['autumn', 'winter'],
    occasions: ['office', 'formal', 'evening'],
    top: ['blackcurrant', 'pear'],
    heart: ['rose', 'freesia'],
    base: ['patchouli', 'vanilla', 'musk'],
    short: 'انگورفرنگی سیاه و رز؛ شیك، زنانه و مطمئن.',
    story:
      'سی برای زنی است که «بله» گفتن را بلد است؛ میوه‌ای تیره در آغاز و رزی مخملی که تا پایان روز همراهی می‌کند.',
    year: 2013,
    country: 'ایتالیا',
    sold: 198,
    rating: [4.4, 89],
  },
  {
    slug: 'creed-aventus',
    nameFa: 'کرید آونتوس',
    nameEn: 'Creed Aventus',
    brand: 'creed',
    gender: 'MEN',
    conc: 'EDP',
    family: 'fruity',
    p100: 24500000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [2, 3, 4, 2, 4, 5],
    seasons: ['all'],
    occasions: ['formal', 'office', 'evening'],
    top: ['pineapple', 'bergamot', 'apple', 'blackcurrant'],
    heart: ['cedar', 'patchouli', 'jasmine', 'rose'],
    base: ['musk', 'oakmoss', 'ambergris', 'vanilla'],
    short: 'آناناسِ دودی و چوب توس؛ نماد موفقیت و یکی از افسانه‌های عطر.',
    story:
      'آونتوس داستان یک پادشاه را روایت می‌کند: میوه‌ای درخشان در آغاز، دودِ چوب در میانه و پایه‌ای که ساعتها روی پوست می‌ماند.',
    perfumer: 'Olivier Creed',
    year: 2010,
    country: 'انگلستان',
    exclusive: true,
    featured: true,
    sold: 118,
    rating: [4.8, 92],
  },
  {
    slug: 'creed-silver-mountain-water',
    nameFa: 'کرید سیلور مانتین واتر',
    nameEn: 'Creed Silver Mountain Water',
    brand: 'creed',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'fresh',
    p100: 21800000,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [1, 5, 2, 1, 4, 4],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office', 'travel'],
    top: ['bergamot', 'mandarin'],
    heart: ['green-tea', 'blackcurrant'],
    base: ['musk', 'sandalwood'],
    short: 'چای سبز و آبِ کوهستان؛ خنک، معدنی و بی‌نهایت آرام.',
    story:
      'سیلور مانتین واتر مثل نفس کشیدن در ارتفاعات است: هوا رقیق، آب سرد و سکوت.',
    year: 1995,
    country: 'انگلستان',
    sold: 87,
    rating: [4.6, 51],
  },
  {
    slug: 'good-girl-edp',
    nameFa: 'گود گرل',
    nameEn: 'Carolina Herrera Good Girl Eau de Parfum',
    brand: 'carolina-herrera',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'gourmand',
    p100: 8650000,
    discount: 1.2,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [5, 1, 4, 2, 4, 4],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'party', 'romantic'],
    top: ['coffee', 'vanilla', 'bergamot'],
    heart: ['tuberose', 'jasmine', 'orange-blossom'],
    base: ['tonka', 'cacao', 'vanilla', 'patchouli'],
    short: 'قهوه و گل مریم و وانیل؛ شیرین، جسور و شبانه.',
    story:
      'گود گرل همان زوجِ آشنای «فرشته و شیطان» است: قهوهٔ تلخ در کنار گل مریمِ شیرین، در بطری‌ای که خودش یک اثر است.',
    year: 2016,
    country: 'اسپانیا',
    best: true,
    featured: true,
    sold: 431,
    rating: [4.6, 198],
  },
  {
    slug: 'ch-212-vip-men',
    nameFa: '۲۱۲ وی‌آی‌پی من',
    nameEn: 'Carolina Herrera 212 VIP Men',
    brand: 'carolina-herrera',
    gender: 'MEN',
    conc: 'EDT',
    family: 'aromatic',
    p100: 5650000,
    longevity: 'MODERATE',
    sillage: 'STRONG',
    radar: [3, 4, 3, 2, 4, 3],
    seasons: ['spring', 'summer', 'autumn'],
    occasions: ['party', 'evening', 'daily'],
    top: ['lemon', 'mint'],
    heart: ['pepper', 'ginger'],
    base: ['amber', 'musk', 'cedar'],
    short: 'لیموی سرد و فلفل؛ عطرِ شب‌های شهر و مهمانی.',
    story:
      '۲۱۲ وی‌آی‌پی برای کسی است که در جمع می‌درخشد: ورودی سرد و گازدار، و پایه‌ای گرم که فضا را پر می‌کند.',
    year: 2011,
    country: 'اسپانیا',
    sold: 154,
    rating: [4.1, 63],
  },
  {
    slug: 'ck-one',
    nameFa: 'سی‌کی وان',
    nameEn: 'Calvin Klein CK One',
    brand: 'calvin-klein',
    gender: 'UNISEX',
    conc: 'EDT',
    family: 'citrus',
    p100: 3850000,
    discount: 1.35,
    longevity: 'LIGHT',
    sillage: 'MODERATE',
    radar: [1, 5, 1, 1, 5, 1],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'sports', 'office'],
    top: ['pineapple', 'bergamot', 'cardamom', 'lemon'],
    heart: ['nutmeg', 'violet', 'rose', 'jasmine'],
    base: ['musk', 'amber', 'sandalwood', 'cedar'],
    short: 'کلاسیکِ مشترک و مینیمال؛ تمیز، سبک و بی‌طرف.',
    story:
      'سی‌کی وان در دهه نود مفهوم عطر مشترک را عمومی کرد: تمیز، ساده و برای همه.',
    year: 1994,
    country: 'آمریکا',
    sold: 512,
    rating: [4.0, 224],
  },
  {
    slug: 'ck-eternity-men',
    nameFa: 'کلون اترنیتی مردانه',
    nameEn: 'Calvin Klein Eternity For Men',
    brand: 'calvin-klein',
    gender: 'MEN',
    conc: 'EDT',
    family: 'aromatic',
    p100: 3650000,
    discount: 1.28,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [1, 4, 3, 1, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'office'],
    top: ['lavender', 'bergamot', 'lemon'],
    heart: ['coriander', 'jasmine', 'sage'],
    base: ['sandalwood', 'vetiver', 'musk'],
    short: 'اسطوخودوس و صندل؛ تمیز، کلاسیک و همیشه مناسب.',
    story:
      'اترنیتی برای مردی است که به سادگی وفادار است؛ عطری بی‌ادعا که هر روز درست به نظر می‌رسد.',
    year: 1990,
    country: 'آمریکا',
    sold: 221,
    rating: [4.1, 98],
  },
  {
    slug: 'montale-intense-cafe',
    nameFa: 'مونتاله اینتنس کافه',
    nameEn: 'Montale Intense Café',
    brand: 'montale',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'gourmand',
    p100: 9950000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [5, 1, 4, 1, 4, 3],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'romantic', 'daily'],
    top: ['coffee', 'rose'],
    heart: ['vanilla', 'jasmine'],
    base: ['musk', 'amber', 'vanilla'],
    short: 'قهوهٔ شیرین و رز؛ گرم، خوراکی و اعتیادآور.',
    story:
      'اینتنس کافه یک فنجان قهوه با شیر و گلاب است؛ ساده، دلچسب و به‌شدت ماندگار.',
    year: 2013,
    country: 'فرانسه',
    best: true,
    sold: 205,
    rating: [4.5, 77],
  },
  {
    slug: 'montale-black-aoud',
    nameFa: 'مونتاله بلک عود',
    nameEn: 'Montale Black Aoud',
    brand: 'montale',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'oriental',
    p100: 10450000,
    longevity: 'VERY_LONG',
    sillage: 'VERY_STRONG',
    radar: [2, 2, 5, 3, 3, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['formal', 'evening'],
    top: ['rose', 'oud'],
    heart: ['patchouli', 'sandalwood'],
    base: ['oud', 'musk', 'amber'],
    short: 'عود و رزِ سنگین؛ شرقیِ خالص برای مخاطب حرفه‌ای.',
    story:
      'بلک عود بی‌تعارف است: رز و عود در قدرتی تمام‌عیار، بدون هیچ تلاشی برای خوشایند بودن.',
    year: 2006,
    country: 'فرانسه',
    exclusive: true,
    sold: 74,
    rating: [4.4, 39],
  },
  {
    slug: 'mancera-cedrat-boise',
    nameFa: 'مانسرا سدرا بویسه',
    nameEn: 'Mancera Cedrat Boise',
    brand: 'mancera',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'woody',
    p100: 9150000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [2, 4, 4, 2, 4, 3],
    seasons: ['all'],
    occasions: ['daily', 'office', 'travel'],
    top: ['lemon', 'bergamot', 'blackcurrant'],
    heart: ['cedar', 'leather', 'jasmine'],
    base: ['sandalwood', 'vanilla', 'musk'],
    short: 'لیمو و چرم و سرو؛ تازه، چوبی و همه‌فصل.',
    story:
      'سدرا بویسه تعادلِ کمیابی دارد: مرکباتِ شاداب روی چرمِ گرم، بدون آنکه هیچ‌کدام بر دیگری غالب شود.',
    year: 2011,
    country: 'فرانسه',
    best: true,
    sold: 187,
    rating: [4.5, 71],
  },
  {
    slug: 'mancera-roses-vanille',
    nameFa: 'مانسرا رز وانیل',
    nameEn: 'Mancera Roses Vanille',
    brand: 'mancera',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'gourmand',
    p100: 9450000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [5, 1, 4, 1, 4, 3],
    seasons: ['autumn', 'winter'],
    occasions: ['romantic', 'evening', 'daily'],
    top: ['lemon', 'rose'],
    heart: ['vanilla', 'tonka'],
    base: ['cedar', 'musk'],
    short: 'رز و وانیل و شکر؛ شیرین، گرم و دخترانه.',
    story:
      'رز وانیل یک دسر است: رزِ شیرین در شربتی از وانیل و شکر، برای شب‌های سرد.',
    year: 2010,
    country: 'فرانسه',
    sold: 143,
    rating: [4.4, 62],
  },
  {
    slug: 'xerjoff-naxos',
    nameFa: 'زرجوف ناکسوس',
    nameEn: 'Xerjoff Naxos',
    brand: 'xerjoff',
    gender: 'MEN',
    conc: 'EDP',
    family: 'gourmand',
    p100: 22500000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [4, 3, 4, 3, 3, 5],
    seasons: ['spring', 'autumn', 'winter'],
    occasions: ['formal', 'evening', 'office'],
    top: ['bergamot', 'lemon'],
    heart: ['lavender', 'cinnamon', 'honey'],
    base: ['tobacco', 'tonka', 'vanilla'],
    short: 'عسل و تنباکو و اسطوخودوس؛ اشرافی، گرم و بی‌نظیر.',
    story:
      'ناکسوس ترکیبی است از یک کلوبِ ایتالیایی و یک مزرعه تنباکو: عسلِ شیرین، دارچینِ گرم و تنباکویی که همه را به هم می‌دوزد.',
    year: 2015,
    country: 'ایتالیا',
    exclusive: true,
    featured: true,
    sold: 58,
    rating: [4.9, 44],
  },
  {
    slug: 'xerjoff-erba-pura',
    nameFa: 'زرجوف اربا پورا',
    nameEn: 'Xerjoff Erba Pura',
    brand: 'xerjoff',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'fruity',
    p100: 21800000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [4, 4, 3, 1, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'party', 'travel'],
    top: ['bergamot', 'orange', 'lemon'],
    heart: ['blackcurrant', 'jasmine', 'apple'],
    base: ['amber', 'musk', 'vanilla'],
    short: 'میوه‌های آبدار و مشک سفید؛ شاد، شیرین و مسری.',
    story:
      'اربا پورا یک سبد میوهٔ تابستانی است که با مشک و عنبر، ماندگاری می‌گیرد.',
    year: 2019,
    country: 'ایتالیا',
    sold: 81,
    rating: [4.7, 47],
  },
  {
    slug: 'mfk-baccarat-rouge-540',
    nameFa: 'باکارات رژ ۵۴۰',
    nameEn: 'Maison Francis Kurkdjian Baccarat Rouge 540',
    brand: 'mfk',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'oriental',
    p100: 26800000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [5, 2, 4, 2, 5, 4],
    seasons: ['all'],
    occasions: ['evening', 'formal', 'party'],
    top: ['saffron', 'jasmine'],
    heart: ['amber', 'ambergris'],
    base: ['cedar', 'musk', 'vanilla'],
    short: 'زعفران و عنبر و کریستال؛ امضایی که همه می‌شناسند.',
    story:
      'باکارات رژ مثل کریستالِ بلورین است: شفاف اما پرحضور؛ زعفران و عنبرِ معدنی که فضا را اشغال می‌کند.',
    perfumer: 'Francis Kurkdjian',
    year: 2015,
    country: 'فرانسه',
    exclusive: true,
    featured: true,
    best: true,
    sold: 167,
    rating: [4.8, 129],
  },
  {
    slug: 'mfk-gentle-fluidity-gold',
    nameFa: 'جنل فلوئیدیتی گلد',
    nameEn: 'Maison Francis Kurkdjian Gentle Fluidity Gold',
    brand: 'mfk',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'oriental',
    p100: 23500000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [4, 2, 4, 2, 4, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['formal', 'evening'],
    top: ['cardamom', 'nutmeg'],
    heart: ['coriander', 'musk'],
    base: ['vanilla', 'amber', 'sandalwood'],
    short: 'وانیل و مشک و ادویه؛ نرم، طلایی و مدرن.',
    story:
      'گلد نسخهٔ گرم و مخملیِ جنل فلوئیدیتی است: وانیل و عنبر در بافتی نرم و بی‌درز.',
    perfumer: 'Francis Kurkdjian',
    year: 2019,
    country: 'فرانسه',
    exclusive: true,
    sold: 63,
    rating: [4.7, 38],
  },
  {
    slug: 'chanel-allure-homme-sport',
    nameFa: 'الور هوم اسپرت',
    nameEn: 'Chanel Allure Homme Sport',
    brand: 'chanel',
    gender: 'MEN',
    conc: 'EDT',
    family: 'fresh',
    p100: 8650000,
    longevity: 'GOOD',
    sillage: 'MODERATE',
    radar: [2, 5, 3, 1, 5, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'sports', 'office'],
    top: ['orange', 'mandarin', 'marine'],
    heart: ['pepper', 'neroli', 'cedar'],
    base: ['tonka', 'musk', 'amber'],
    short: 'مرکبات و نُت‌های دریایی؛ تمیز، پرانرژی و ورزشی.',
    story:
      'اسپرت برای روزهای فعال ساخته شده: پرتقالِ سرد، نسیم دریا و پایه‌ای نرم که تا عصر می‌ماند.',
    year: 2004,
    country: 'فرانسه',
    sold: 276,
    rating: [4.5, 104],
  },
  {
    slug: 'dior-miss-dior-blooming-bouquet',
    nameFa: 'میس دیور بلومینگ بوکه',
    nameEn: 'Dior Miss Dior Blooming Bouquet',
    brand: 'dior',
    gender: 'WOMEN',
    conc: 'EDT',
    family: 'floral',
    p100: 7950000,
    discount: 1.15,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [4, 4, 2, 1, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'romantic'],
    top: ['mandarin', 'peony'],
    heart: ['rose', 'jasmine'],
    base: ['musk', 'patchouli'],
    short: 'صدتومانی و رز؛ لطیف، تازه و بهاری.',
    story:
      'بلومینگ بوکه یک دسته‌گل تازه است: سبک، شاد و بی‌تکلف، برای روزهای آفتابی.',
    year: 2014,
    country: 'فرانسه',
    sold: 241,
    rating: [4.3, 118],
  },
  {
    slug: 'gucci-flora-gorgeous-gardenia',
    nameFa: 'گوچی فلورا گاردنیا',
    nameEn: 'Gucci Flora Gorgeous Gardenia',
    brand: 'gucci',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'floral',
    p100: 8150000,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [5, 3, 3, 1, 3, 3],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'romantic', 'party'],
    top: ['pear', 'blackcurrant'],
    heart: ['gardenia', 'jasmine'],
    base: ['vanilla', 'patchouli'],
    short: 'گاردنیا و گلابی؛ شیرین، گل‌گون و دخترانه.',
    story:
      'فلورا گاردنیا تصویر یک باغچهٔ خصوصی است: گل سفیدِ شیرین و میوهٔ آبدار در آفتاب.',
    year: 2021,
    country: 'ایتالیا',
    sold: 132,
    rating: [4.2, 57],
  },
  {
    slug: 'tom-ford-neroli-portofino',
    nameFa: 'تام فورد نرولی پورتوفینو',
    nameEn: 'Tom Ford Neroli Portofino',
    brand: 'tom-ford',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'citrus',
    p100: 14900000,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [1, 5, 2, 1, 4, 4],
    seasons: ['spring', 'summer'],
    occasions: ['daily', 'travel', 'office'],
    top: ['bergamot', 'mandarin', 'lemon'],
    heart: ['neroli', 'lavender', 'orange-blossom'],
    base: ['amber', 'musk'],
    short: 'نرولی و مرکباتِ ایتالیایی؛ خنک، آفتابی و مدیترانه‌ای.',
    story:
      'پورتوفینو همان حسِ نشستن در کافه‌ای ساحلی است: نسیم، مرکبات و شکوفهٔ پرتقال.',
    year: 2011,
    country: 'آمریکا',
    sold: 108,
    rating: [4.5, 66],
  },
  {
    slug: 'armani-code-profumo',
    nameFa: 'آرمانی کد پروفومو',
    nameEn: 'Giorgio Armani Code Profumo',
    brand: 'armani',
    gender: 'MEN',
    conc: 'PARFUM',
    family: 'oriental',
    p100: 9250000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [3, 2, 4, 2, 4, 4],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'formal', 'romantic'],
    top: ['apple', 'cardamom'],
    heart: ['lavender', 'orange-blossom', 'nutmeg'],
    base: ['tonka', 'leather', 'amber'],
    short: 'سیبِ سبز و چرم و تونکا؛ گرم، مردانه و شبانه.',
    story:
      'کد پروفومو نسخهٔ سنگین‌تر و گرم‌ترِ کد است؛ برای شب‌هایی که می‌خواهید دیده شوید.',
    year: 2016,
    country: 'ایتالیا',
    sold: 179,
    rating: [4.5, 81],
  },
  {
    slug: 'versace-dylan-blue',
    nameFa: 'ورساچه دیلان بلو',
    nameEn: 'Versace Dylan Blue Pour Homme',
    brand: 'versace',
    gender: 'MEN',
    conc: 'EDT',
    family: 'aromatic',
    p100: 5250000,
    discount: 1.24,
    longevity: 'GOOD',
    sillage: 'STRONG',
    radar: [2, 4, 3, 2, 4, 3],
    seasons: ['spring', 'summer', 'autumn'],
    occasions: ['daily', 'office', 'party'],
    top: ['bergamot', 'grapefruit', 'fig'],
    heart: ['violet', 'patchouli', 'jasmine'],
    base: ['musk', 'incense', 'tonka'],
    short: 'انجیر و مرکبات و کندر؛ تازه با پایانی دودی.',
    story:
      'دیلان بلو ترکیبِ آبیِ دریا و دودِ کندر است؛ جوان، اما با عمقی غیرمنتظره.',
    year: 2016,
    country: 'ایتالیا',
    sold: 298,
    rating: [4.2, 126],
  },
  {
    slug: 'ysl-black-opium',
    nameFa: 'ایو سن لوران بلک اوپیوم',
    nameEn: 'Yves Saint Laurent Black Opium',
    brand: 'ysl',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'gourmand',
    p100: 9450000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [5, 1, 4, 2, 4, 4],
    seasons: ['autumn', 'winter'],
    occasions: ['evening', 'party', 'romantic'],
    top: ['pear', 'pink-pepper', 'orange-blossom'],
    heart: ['coffee', 'jasmine'],
    base: ['vanilla', 'patchouli', 'cedar'],
    short: 'قهوه و وانیل و گل سفید؛ شیرین، تاریک و اعتیادآور.',
    story:
      'بلک اوپیوم یک شب بی‌خوابِ شهری است: قهوهٔ غلیظ، وانیلِ گرم و رگه‌ای از گل سفید.',
    year: 2014,
    country: 'فرانسه',
    best: true,
    sold: 389,
    rating: [4.6, 171],
  },
  {
    slug: 'creed-royal-oud',
    nameFa: 'کرید رویال عود',
    nameEn: 'Creed Royal Oud',
    brand: 'creed',
    gender: 'UNISEX',
    conc: 'EDP',
    family: 'woody',
    p100: 23800000,
    longevity: 'VERY_LONG',
    sillage: 'STRONG',
    radar: [2, 2, 4, 3, 3, 5],
    seasons: ['autumn', 'winter'],
    occasions: ['formal', 'evening'],
    top: ['bergamot', 'lemon', 'pink-pepper'],
    heart: ['oud', 'cedar'],
    base: ['sandalwood', 'musk', 'galbanum'],
    short: 'عودِ خشک و سروِ نجیب؛ رسمی، بالغ و کم‌نظیر.',
    story:
      'رویال عود عود را در قالبی خشک و رسمی ارائه می‌دهد؛ عطری برای قرارهای مهم.',
    year: 2011,
    country: 'انگلستان',
    exclusive: true,
    sold: 41,
    rating: [4.6, 29],
  },
  {
    slug: 'ch-212-vip-rose',
    nameFa: '۲۱۲ وی‌آی‌پی رز',
    nameEn: 'Carolina Herrera 212 VIP Rose',
    brand: 'carolina-herrera',
    gender: 'WOMEN',
    conc: 'EDP',
    family: 'floral',
    p100: 6250000,
    discount: 1.2,
    longevity: 'MODERATE',
    sillage: 'MODERATE',
    radar: [4, 4, 2, 1, 4, 3],
    seasons: ['spring', 'summer'],
    occasions: ['party', 'daily', 'romantic'],
    top: ['pink-pepper', 'mandarin'],
    heart: ['rose', 'peony'],
    base: ['musk', 'sandalwood'],
    short: 'رز و فلفل صورتی؛ شاد، دخترانه و مهمانی‌پسند.',
    story:
      'وی‌آی‌پی رز برای شب‌های شاد ساخته شده: رزی روشن با جرقه‌ای از فلفل صورتی.',
    year: 2014,
    country: 'اسپانیا',
    sold: 213,
    rating: [4.2, 92],
  },
];

const BRANDS = [
  { slug: 'chanel', nameFa: 'شنل', nameEn: 'Chanel', country: 'فرانسه', desc: 'نمادِ بی‌زمانِ شیک‌پوشی پاریسی؛ از شماره ۵ تا بلو، هر عطر یک نقطهٔ عطف.' },
  { slug: 'dior', nameFa: 'دیور', nameEn: 'Dior', country: 'فرانسه', desc: 'خانوادهٔ عطرهای دیور از ژادر تا سوواژ، تجملِ فرانسوی را با مدرنیته پیوند زده‌اند.' },
  { slug: 'gucci', nameFa: 'گوچی', nameEn: 'Gucci', country: 'ایتالیا', desc: 'گوچی زبانِ مدِ ایتالیایی را به عطر ترجمه می‌کند: جسور، رنگی و پرانرژی.' },
  { slug: 'tom-ford', nameFa: 'تام فورد', nameEn: 'Tom Ford', country: 'آمریکا', desc: 'لوکسِ بی‌پرده؛ عطرهای تام فورد برای کسانی است که می‌خواهند به‌یاد بمانند.' },
  { slug: 'versace', nameFa: 'ورساچه', nameEn: 'Versace', country: 'ایتالیا', desc: 'ورساچه ترکیبی از یونان باستان و میلانِ امروز است؛ پرانرژی و اغواگر.' },
  { slug: 'ysl', nameFa: 'ایو سن لوران', nameEn: 'Yves Saint Laurent', country: 'فرانسه', desc: 'عطرهای ایو سن لوران جسارتِ مد را با ظرافتِ پاریسی در هم می‌آمیزند.' },
  { slug: 'armani', nameFa: 'جورجیو آرمانی', nameEn: 'Giorgio Armani', country: 'ایتالیا', desc: 'آرمانی مینیمالیسمِ ایتالیایی را به عطر آورده: تمیز، آرام و بی‌نهایت پوشیدنی.' },
  { slug: 'creed', nameFa: 'کرید', nameEn: 'Creed', country: 'انگلستان', desc: 'خانه‌ای با تاریخِ سلطنتی؛ کرید از ۱۷۶۰ عطرساز دربار بوده است.' },
  { slug: 'carolina-herrera', nameFa: 'کارولینا هررا', nameEn: 'Carolina Herrera', country: 'اسپانیا', desc: 'کارولینا هررا زنانگیِ مدرن را با شیرینی و جسارت روایت می‌کند.' },
  { slug: 'calvin-klein', nameFa: 'کلوین کلاین', nameEn: 'Calvin Klein', country: 'آمریکا', desc: 'کلوین کلاین پیشگامِ مینیمالیسمِ آمریکایی و عطرهای مشترک است.' },
  { slug: 'montale', nameFa: 'مونتاله', nameEn: 'Montale', country: 'فرانسه', desc: 'مونتاله با عود، گل و ماندگاریِ بالا شناخته می‌شود؛ عطرسازِ شرق در پاریس.' },
  { slug: 'mancera', nameFa: 'مانسرا', nameEn: 'Mancera', country: 'فرانسه', desc: 'مانسرا ترکیب‌های پرانرژی و ماندگار می‌سازد؛ محبوبِ عطرشناسان.' },
  { slug: 'xerjoff', nameFa: 'زرجوف', nameEn: 'Xerjoff', country: 'ایتالیا', desc: 'زرجوف با مواد اولیهٔ نادر و بسته‌بندیِ جواهرگونه، دست‌نیافتنی‌ترین‌ها را می‌سازد.' },
  { slug: 'mfk', nameFa: 'میسن فرانسیس کورکجان', nameEn: 'Maison Francis Kurkdjian', country: 'فرانسه', desc: 'دقتِ علمی و حساسیتِ هنری؛ کورکجان عطر را مثل موسیقی می‌سازد.' },
];

const FAMILIES = [
  { slug: 'floral', nameFa: 'گلی', nameEn: 'Floral' },
  { slug: 'woody', nameFa: 'چوبی', nameEn: 'Woody' },
  { slug: 'oriental', nameFa: 'شرقی', nameEn: 'Oriental' },
  { slug: 'citrus', nameFa: 'مرکباتی', nameEn: 'Citrus' },
  { slug: 'fresh', nameFa: 'تازه', nameEn: 'Fresh' },
  { slug: 'sweet', nameFa: 'شیرین', nameEn: 'Sweet' },
  { slug: 'spicy', nameFa: 'ادویه‌ای', nameEn: 'Spicy' },
  { slug: 'aromatic', nameFa: 'معطر', nameEn: 'Aromatic' },
  { slug: 'aquatic', nameFa: 'آبی', nameEn: 'Aquatic' },
  { slug: 'leather', nameFa: 'چرمی', nameEn: 'Leather' },
  { slug: 'vanilla', nameFa: 'وانیلی', nameEn: 'Vanilla' },
  { slug: 'powdery', nameFa: 'پودری', nameEn: 'Powdery' },
  { slug: 'gourmand', nameFa: 'گورماند', nameEn: 'Gourmand' },
  { slug: 'amber', nameFa: 'عنبری', nameEn: 'Amber' },
  { slug: 'fruity', nameFa: 'میوه‌ای', nameEn: 'Fruity' },
];

const CATEGORIES = [
  { slug: 'women', nameFa: 'عطر زنانه', nameEn: 'Women', image: 'women' },
  { slug: 'men', nameFa: 'عطر مردانه', nameEn: 'Men', image: 'men' },
  { slug: 'unisex', nameFa: 'عطر مشترک', nameEn: 'Unisex', image: 'unisex' },
  { slug: 'gift-sets', nameFa: 'ست هدیه', nameEn: 'Gift Sets', image: 'gift' },
  { slug: 'exclusive', nameFa: 'عطرهای خاص', nameEn: 'Exclusive', image: 'exclusive' },
  { slug: 'best-sellers', nameFa: 'پرفروش‌ها', nameEn: 'Best Sellers', image: 'best' },
];

const ARTICLES = [
  {
    slug: 'how-to-choose-perfume',
    titleFa: 'چگونه عطر مناسب خودمان را انتخاب کنیم؟',
    titleEn: 'How to Choose Your Signature Scent',
    category: 'guides',
    excerpt: 'انتخاب عطر فقط بوی خوش نیست؛ شناخت پوست، فصل و شخصیت است. در این راهنما قدم‌به‌قدم پیش می‌رویم.',
    cover: 'guide',
    author: 'تیم آرومیست',
    readingTime: 7,
    body: `## عطر خوب، عطرِ «خودت» است
بسیاری از ما عطری می‌خریم که در ویترین خوشبو بود، اما روی پوستمان آن حس را ندارد. دلیلش ساده است: عطر روی پوست با عطر روی کاغذ تفاوت دارد.

### سه اصل اول
- **پوست را بشناسید:** پوست چرب عطر را طولانی‌تر نگه می‌دارد؛ پوست خشک به مرطوب‌کننده نیاز دارد.
- **فصل را در نظر بگیرید:** مرکبات و نُت‌های آبی برای گرما، و عود و وانیل برای سرما.
- **یک عطر امضا بسازید:** عطری که همیشه با شما شناخته شود، ارزشمندتر از ده عطر پراکنده است.

### تست درست
روی مچ یا گردن اسپری کنید و دست‌کم دو ساعت صبر کنید. نُت‌های آغازین در چند دقیقه محو می‌شوند؛ آنچه می‌ماند، شخصیت واقعی عطر است.`,
  },
  {
    slug: 'fragrance-concentrations',
    titleFa: 'تفاوت ادو تویلت، ادو پرفیوم و پارفوم چیست؟',
    titleEn: 'EDT vs EDP vs Parfum',
    category: 'education',
    excerpt: 'غلظت اسانس، ماندگاری و پخش بو را تعیین می‌کند. در این مقاله تفاوت‌ها را دقیق بررسی می‌کنیم.',
    cover: 'education',
    author: 'تیم آرومیست',
    readingTime: 5,
    body: `## غلظت، نه کیفیت
هرچه غلظت اسانس بیشتر باشد، عطر ماندگارتر است — اما لزوماً بهتر نیست.

| نوع | غلظت | ماندگاری |
| --- | --- | --- |
| ادو کلن | ۲ تا ۴٪ | ۲ تا ۳ ساعت |
| ادو تویلت | ۵ تا ۱۵٪ | ۳ تا ۵ ساعت |
| ادو پرفیوم | ۱۵ تا ۲۰٪ | ۵ تا ۸ ساعت |
| پارفوم | ۲۰ تا ۳۰٪ | ۸ ساعت به بالا |

### کدام را انتخاب کنیم؟
برای روزهای کاری، ادو تویلت سبک‌تر و مناسب‌تر است. برای شب و مهمانی، ادو پرفیوم یا پارفوم.`,
  },
  {
    slug: 'fragrance-notes-guide',
    titleFa: 'هرم بویایی: نُت‌های آغازین، میانی و پایه',
    titleEn: 'The Fragrance Pyramid Explained',
    category: 'notes',
    excerpt: 'هر عطر مثل یک قطعه موسیقی است: ورودی، اوج و پایان. هرم بویایی همین سه پرده را توضیح می‌دهد.',
    cover: 'notes',
    author: 'تیم آرومیست',
    readingTime: 6,
    body: `## سه پردهٔ یک عطر
**نُت‌های آغازین** اولین برداشت شما هستند: مرکبات، نعناع و ادویه‌های سبک که در چند دقیقه محو می‌شوند.

**نُت‌های میانی** قلبِ عطرند؛ گل‌ها و ادویه‌های گرم که شخصیت اصلی را می‌سازند.

**نُت‌های پایه** ماندگارترین بخش‌اند: عود، صندل، وانیل و مشک که ساعت‌ها روی پوست می‌مانند.

### چرا مهم است؟
وقتی هرم یک عطر را می‌شناسید، می‌توانید پیش‌بینی کنید که در پایان روز چه حسی خواهد داشت.`,
  },
  {
    slug: 'winter-fragrances',
    titleFa: 'بهترین عطرهای زمستانی برای شب‌های سرد',
    titleEn: 'Best Winter Fragrances',
    category: 'seasonal',
    excerpt: 'در سرما، عطرهای گرم و ادویه‌ای بهتر می‌نشینند. این‌ها انتخاب‌های ما برای زمستان‌اند.',
    cover: 'winter',
    author: 'تیم آرومیست',
    readingTime: 4,
    body: `## گرما در بطری
زمستان فصل عطرهای شرقی، گورماند و چوبی است. وانیل، عود، تنباکو و دارچین در هوای سرد عمق بیشتری پیدا می‌کنند.

### پیشنهادهای ما
- عطرهای وانیلی و گورماند برای شب‌های مهمانی
- عود و چوب صندل برای مجالس رسمی
- تنباکو و عسل برای قرارهای گرم`,
  },
  {
    slug: 'perfume-storage',
    titleFa: 'نگهداری درست عطر: ۷ اشتباه رایج',
    titleEn: 'Perfume Storage Mistakes',
    category: 'care',
    excerpt: 'نور، گرما و هوا دشمنان عطر شما هستند. با چند تغییر کوچک، عمر عطرتان را چند برابر کنید.',
    cover: 'care',
    author: 'تیم آرومیست',
    readingTime: 4,
    body: `## قوانین طلایی نگهداری
- عطر را دور از نور مستقیم نگه دارید.
- جای خنک و خشک بهترین گزینه است؛ یخچال لازم نیست.
- درب بطری را محکم ببندید.
- عطر را در حمام نگه ندارید.
- جعبهٔ اصلی بهترین محافظ است.`,
  },
  {
    slug: 'gift-perfume-guide',
    titleFa: 'راهنمای خرید عطر به‌عنوان هدیه',
    titleEn: 'Perfume Gift Guide',
    category: 'guides',
    excerpt: 'هدیهٔ عطر همیشه جواب می‌دهد — اگر درست انتخاب شود. این راهنما کمکتان می‌کند.',
    cover: 'gift',
    author: 'تیم آرومیست',
    readingTime: 5,
    body: `## هدیه‌ای که فراموش نمی‌شود
پیش از خرید، سه چیز را در نظر بگیرید: سلیقهٔ فرد، فصل استفاده و بودجه.

### برای او
عطرهای چوبی و معطر امن‌ترین انتخاب‌اند.

### برای او (زنانه)
گل‌های سفید و میوه‌ای‌ها کمترین ریسک را دارند.

### بسته‌بندی
همیشه گزینهٔ بسته‌بندی هدیه را فعال کنید؛ تجربهٔ باز کردن جعبه نصف هدیه است.`,
  },
];

function descFor(p: SeedProduct) {
  const fam = FAMILIES.find((f) => f.slug === p.family)?.nameFa ?? 'شرقی';
  const genderFa = p.gender === 'MEN' ? 'مردانه' : p.gender === 'WOMEN' ? 'زنانه' : 'مشترک';
  const top = p.top.map((n) => NOTES[n]?.fa).filter(Boolean).slice(0, 3).join('، ');
  const heart = p.heart.map((n) => NOTES[n]?.fa).filter(Boolean).slice(0, 3).join('، ');
  const base = p.base.map((n) => NOTES[n]?.fa).filter(Boolean).slice(0, 3).join('، ');
  return `${p.nameFa} از خانهٔ ${BRANDS.find((b) => b.slug === p.brand)?.nameFa}، عطری ${genderFa} از خانوادهٔ ${fam} است.

این عطر با ${top} آغاز می‌شود؛ ورودی‌ای که در همان لحظهٔ اول تصویر ذهنی‌تان را می‌سازد. در قلب، ${heart} شخصیت اصلی را شکل می‌دهد و در پایه، ${base} ماندگاری و عمق نهایی را تضمین می‌کنند.

${p.short} ${p.story}

اگر به دنبال عطری هستید که در ${p.occasions.includes('office') ? 'محیط کار و' : ''} موقعیت‌های ${p.occasions.includes('formal') ? 'رسمی' : 'روزمره'} درست به نظر برسد و در عین حال امضای شخصی شما باشد، این گزینه ارزش امتحان کردن دارد.`;
}

async function main() {
  console.log('→ seeding AROMIST');

  // Runs once, before any upsert can touch the catalogue: maps the legacy
  // volume/stock data onto the gram model without dropping anything.
  await migrateLegacyToGrams(prisma);

  const brandIds: Record<string, string> = {};
  for (const [i, b] of BRANDS.entries()) {
    const row = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { nameFa: b.nameFa, nameEn: b.nameEn, country: b.country, description: b.desc, sortOrder: i },
      create: {
        slug: b.slug,
        nameFa: b.nameFa,
        nameEn: b.nameEn,
        country: b.country,
        description: b.desc,
        sortOrder: i,
        logoUrl: null,
      },
    });
    brandIds[b.slug] = row.id;
  }

  const familyIds: Record<string, string> = {};
  for (const [i, f] of FAMILIES.entries()) {
    const row = await prisma.fragranceFamily.upsert({
      where: { slug: f.slug },
      update: { nameFa: f.nameFa, nameEn: f.nameEn, sortOrder: i },
      create: { slug: f.slug, nameFa: f.nameFa, nameEn: f.nameEn, sortOrder: i },
    });
    familyIds[f.slug] = row.id;
  }

  const catIds: Record<string, string> = {};
  for (const [i, c] of CATEGORIES.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { nameFa: c.nameFa, nameEn: c.nameEn, sortOrder: i },
      create: { slug: c.slug, nameFa: c.nameFa, nameEn: c.nameEn, sortOrder: i },
    });
    catIds[c.slug] = row.id;
  }

  const noteIds: Record<string, string> = {};
  for (const [slug, n] of Object.entries(NOTES)) {
    const row = await prisma.fragranceNote.upsert({
      where: { slug },
      update: { nameFa: n.fa, nameEn: n.en, description: n.desc },
      create: { slug, nameFa: n.fa, nameEn: n.en, description: n.desc },
    });
    noteIds[slug] = row.id;
  }

  for (const p of PRODUCTS) {
    // The store sells by weight: one price per gram, one shared stock in grams.
    const pricePerGram = Math.max(1000, Math.round(p.p100 / 100 / 1000) * 1000);
    const stockGrams = p.slug === 'bleu-de-chanel-edp' ? 90 : 40 + ((p.sold ?? 0) % 7) * 10;
    const comparePerGram = (perGram: number, grams: number) =>
      p.discount ? Math.round((perGram * grams * p.discount) / 10000) * 10000 : null;
    const photo = `public/images/products/${p.slug}.jpg`;
    const images = existsSync(join(process.cwd(), photo)) ? [`/images/products/${p.slug}.jpg`] : [];

    const seeded = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        nameFa: p.nameFa,
        nameEn: p.nameEn,
        shortDesc: p.short,
        descriptionFa: descFor(p),
        storyFa: p.story,
        ratingAvg: p.rating?.[0] ?? 0,
        ratingCount: p.rating?.[1] ?? 0,
        soldCount: p.sold ?? 0,
        isBestSeller: !!p.best,
        isNew: !!p.fresh,
        isExclusive: !!p.exclusive,
        isFeatured: !!p.featured,
        isGiftSet: !!p.gift,
        images,
      },
      create: {
        slug: p.slug,
        nameFa: p.nameFa,
        nameEn: p.nameEn,
        brandId: brandIds[p.brand],
        categoryId:
          p.gender === 'WOMEN'
            ? catIds.women
            : p.gender === 'MEN'
              ? catIds.men
              : p.gender === 'UNISEX'
                ? catIds.unisex
                : catIds.unisex,
        familyId: familyIds[p.family],
        gender: p.gender,
        concentration: p.conc,
        shortDesc: p.short,
        descriptionFa: descFor(p),
        storyFa: p.story,
        perfumer: p.perfumer ?? null,
        releaseYear: p.year,
        country: p.country,
        longevity: p.longevity,
        sillage: p.sillage,
        sweetness: p.radar[0],
        freshness: p.radar[1],
        warmth: p.radar[2],
        spiciness: p.radar[3],
        versatility: p.radar[4],
        formality: p.radar[5],
        seasons: p.seasons,
        occasions: p.occasions,
        images,
        pricePerGram,
        stockGrams,
        isBestSeller: !!p.best,
        isNew: !!p.fresh,
        isExclusive: !!p.exclusive,
        isFeatured: !!p.featured,
        isGiftSet: !!p.gift,
        soldCount: p.sold ?? 0,
        ratingAvg: p.rating?.[0] ?? 0,
        ratingCount: p.rating?.[1] ?? 0,
        seoTitle: `${p.nameFa} | ${p.nameEn} — آرومیست`,
        seoDescription: p.short,
      },
    });

    // An existing catalogue row keeps its own price per gram and stock: the seed
    // only fills them when they are still empty (a fresh row, or a product the
    // legacy migration could not price). Admin edits survive a re-seed.
    const product =
      seeded.pricePerGram > 0
        ? seeded
        : await prisma.product.update({
            where: { id: seeded.id },
            data: { pricePerGram },
          });
    const perGram = product.pricePerGram;

    // Four fixed purchase weights. They are NOT variations: the price is derived
    // from pricePerGram and the stock lives on the product, shared by all of them.
    // Rows that carry a legacy volume are never deleted.
    await prisma.productVariant.deleteMany({
      where: { productId: product.id, grams: { notIn: [20, 30, 50, 100] }, volumeMl: null },
    });
    for (const grams of [20, 30, 50, 100]) {
      const price = perGram * grams;
      const compareAtPrice = comparePerGram(perGram, grams);
      await prisma.productVariant.upsert({
        where: { sku: `${p.slug}-${grams}g` },
        update: { price, compareAtPrice, grams, isActive: true },
        create: {
          productId: product.id,
          grams,
          sku: `${p.slug}-${grams}g`,
          price,
          compareAtPrice,
        },
      });
    }

    const noteRows = [
      ...p.top.map((n) => ({ noteId: noteIds[n], type: 'TOP' as const })),
      ...p.heart.map((n) => ({ noteId: noteIds[n], type: 'HEART' as const })),
      ...p.base.map((n) => ({ noteId: noteIds[n], type: 'BASE' as const })),
    ].filter((n) => n.noteId);

    for (const n of noteRows) {
      await prisma.productNote.upsert({
        where: { productId_noteId_type: { productId: product.id, noteId: n.noteId, type: n.type } },
        update: {},
        create: { productId: product.id, noteId: n.noteId, type: n.type },
      });
    }
  }

  // Banners
  const bannerData = [
    {
      title: 'جذاب باش، حتی بدون گفتن یک کلمه',
      subtitle: 'مجموعه‌ای از رایحه‌های امضایی که پیش از ورودت، حضور تو را اعلام می‌کنند.',
      badge: 'کالکشن جدید',
      ctaLabel: 'مشاهده مجموعه',
      ctaUrl: '/shop',
      tone: 'orange',
      sortOrder: 1,
    },
    {
      title: 'رایحه‌ای که فراموش نمی‌شوی',
      subtitle: 'گل‌های سفید، وانیل و چوب؛ ترکیبی که تا آخر شب روی پوست می‌ماند.',
      badge: 'پرفروش‌ترین‌ها',
      ctaLabel: 'خرید پرفروش‌ها',
      ctaUrl: '/shop?sort=best-selling',
      tone: 'pink',
      sortOrder: 2,
    },
    {
      title: 'امضای شخصیتی تو، در یک رایحه',
      subtitle: 'با ابزار «عطر مناسب من» در چند قدم رایحه‌ای را پیدا کن که دقیقاً شبیه خودت است.',
      badge: 'ابزار هوشمند',
      ctaLabel: 'شروع کشف رایحه',
      ctaUrl: '/discovery',
      tone: 'gold',
      sortOrder: 3,
    },
  ];
  for (const b of bannerData) {
    const existing = await prisma.banner.findFirst({ where: { title: b.title } });
    if (!existing) await prisma.banner.create({ data: b });
  }

  // Homepage sections
  const sections = [
    { key: 'categories', title: 'دسته‌بندی‌های محبوب', subtitle: 'از کجا شروع کنیم؟', sortOrder: 1 },
    { key: 'offers', title: 'پیشنهادهای ویژه', subtitle: 'تخفیف‌های محدود این هفته', sortOrder: 2 },
    { key: 'bestsellers', title: 'پرفروش‌ترین رایحه‌ها', subtitle: 'انتخاب مشتریان آرومیست', sortOrder: 3 },
    { key: 'new', title: 'تازه‌ها', subtitle: 'جدیدترین‌های رسیده به بوتیک', sortOrder: 4 },
    { key: 'brands', title: 'برندهای منتخب', subtitle: 'خانه‌های عطرسازی جهان', sortOrder: 5 },
    { key: 'families', title: 'کشف خانواده‌های بویایی', subtitle: 'رایحه‌ات را از کجا بشناسی؟', sortOrder: 6 },
    { key: 'seasons', title: 'رایحه هر فصل', subtitle: 'برای هر فصل، یک انتخاب', sortOrder: 7 },
    { key: 'gifts', title: 'کالکشن هدیه', subtitle: 'هدیه‌ای که فراموش نمی‌شود', sortOrder: 8 },
    { key: 'exclusive', title: 'کالکشن اختصاصی', subtitle: 'کمیاب و دست‌نیافتنی', sortOrder: 9 },
    { key: 'magazine', title: 'مجله عطر', subtitle: 'دانش بویایی، ساده و کاربردی', sortOrder: 10 },
  ];
  for (const s of sections) {
    await prisma.homepageSection.upsert({
      where: { key: s.key },
      update: { title: s.title, subtitle: s.subtitle, sortOrder: s.sortOrder },
      create: s,
    });
  }

  // Shipping methods
  if ((await prisma.shippingMethod.count()) === 0) {
    await prisma.shippingMethod.createMany({
      data: [
        { name: 'پست پیشتاز', cost: 65000, estimatedDays: '۳ تا ۵ روز کاری', description: 'ارسال به سراسر ایران', sortOrder: 1 },
        { name: 'تیپاکس (پس‌کرایه)', cost: 0, estimatedDays: '۲ تا ۴ روز کاری', description: 'پرداخت هزینه هنگام تحویل', sortOrder: 2 },
        { name: 'ارسال اکسپرس تهران', cost: 120000, estimatedDays: 'همان روز', description: 'فقط برای تهران و کرج', sortOrder: 3 },
      ],
    });
  }

  // Discounts
  await prisma.discount.upsert({
    where: { code: 'AROMIST10' },
    update: {},
    create: {
      code: 'AROMIST10',
      type: 'PERCENT',
      value: 10,
      minOrderAmount: 3000000,
      maxDiscount: 1500000,
      usageLimit: 200,
      description: '۱۰٪ تخفیف برای خرید بالای ۳ میلیون تومان',
    },
  });
  await prisma.discount.upsert({
    where: { code: 'WELCOME' },
    update: {},
    create: {
      code: 'WELCOME',
      type: 'FIXED',
      value: 300000,
      minOrderAmount: 2000000,
      usageLimit: 500,
      description: '۳۰۰ هزار تومان تخفیف خرید اول',
    },
  });

  // Settings
  await prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      aboutText:
        'آرومیست یک بوتیک آنلاین تخصصی عطر است. ما با تمرکز بر اصالت کالا، توضیح دقیق نُت‌های بویایی و مشاورهٔ واقعی، خرید عطر را از یک انتخاب شانسی به یک تجربهٔ مطمئن تبدیل می‌کنیم. هر محصول با ضمانت اصالت و بسته‌بندی حرفه‌ای ارسال می‌شود.',
      returnPolicyFa:
        'تا ۷ روز پس از دریافت، در صورت باز نشدن پلمب محصول، امکان بازگشت کالا وجود دارد. هزینهٔ ارسال مرجوعی در صورت ایراد کالا با آرومیست است.',
    },
  });

  // Article categories + articles
  const artCats = [
    { slug: 'education', nameFa: 'آموزش عطر' },
    { slug: 'guides', nameFa: 'راهنمای خرید' },
    { slug: 'notes', nameFa: 'نُت‌های بویایی' },
    { slug: 'seasonal', nameFa: 'عطر فصلی' },
    { slug: 'care', nameFa: 'نگهداری عطر' },
    { slug: 'reviews', nameFa: 'معرفی عطر' },
  ];
  const artCatIds: Record<string, string> = {};
  for (const c of artCats) {
    const row = await prisma.articleCategory.upsert({
      where: { slug: c.slug },
      update: { nameFa: c.nameFa },
      create: c,
    });
    artCatIds[c.slug] = row.id;
  }
  for (const a of ARTICLES) {
    await prisma.article.upsert({
      where: { slug: a.slug },
      update: { titleFa: a.titleFa, excerpt: a.excerpt, body: a.body },
      create: {
        slug: a.slug,
        titleFa: a.titleFa,
        titleEn: a.titleEn,
        excerpt: a.excerpt,
        body: a.body,
        author: a.author,
        readingTime: a.readingTime,
        categoryId: artCatIds[a.category],
        seoTitle: `${a.titleFa} | مجله آرومیست`,
        seoDescription: a.excerpt,
      },
    });
  }

  // Users
  const adminPass = await bcrypt.hash('Aromist@1404', 10);
  await prisma.user.upsert({
    where: { email: 'admin@aromist.ir' },
    update: { role: 'ADMIN', passwordHash: adminPass },
    create: {
      name: 'مدیر آرومیست',
      email: 'admin@aromist.ir',
      phone: '09120000000',
      passwordHash: adminPass,
      role: 'ADMIN',
    },
  });

  const demoPass = await bcrypt.hash('Demo@1404', 10);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@aromist.ir' },
    update: { passwordHash: demoPass },
    create: {
      name: 'سارا محمدی',
      email: 'demo@aromist.ir',
      phone: '09121111111',
      passwordHash: demoPass,
    },
  });

  // A delivered order for the demo customer so verified-purchase reviews are real
  const existingOrder = await prisma.order.findFirst({ where: { userId: demo.id } });
  if (!existingOrder) {
    const v1 = await prisma.productVariant.findFirst({
      where: { product: { slug: 'coco-mademoiselle-edp' }, grams: 50 },
      include: { product: { include: { brand: true } } },
    });
    const v2 = await prisma.productVariant.findFirst({
      where: { product: { slug: 'sauvage-edp' }, grams: 30 },
      include: { product: { include: { brand: true } } },
    });
    if (v1 && v2) {
      const subtotal = v1.price + v2.price;
      const order = await prisma.order.create({
        data: {
          orderNumber: 'ARM-14031012-1001',
          userId: demo.id,
          status: 'DELIVERED',
          paymentStatus: 'PAID',
          subtotal,
          discountTotal: 0,
          shippingCost: 65000,
          total: subtotal + 65000,
          receiverName: demo.name,
          receiverPhone: demo.phone ?? '09121111111',
          province: 'تهران',
          city: 'تهران',
          addressLine: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲',
          postalCode: '1234567890',
          buildingNo: '۱۲',
          unit: '۳',
          shippingMethodName: 'پست پیشتاز',
          trackingCode: 'IR-8845123001',
          items: {
            create: [
              {
                variantId: v1.id,
                productId: v1.productId,
                productSlug: v1.product.slug,
                productNameFa: v1.product.nameFa,
                brandNameFa: v1.product.brand.nameFa,
                grams: v1.grams,
                pricePerGram: v1.product.pricePerGram,
                unitPrice: v1.price,
                quantity: 1,
                lineTotal: v1.price,
              },
              {
                variantId: v2.id,
                productId: v2.productId,
                productSlug: v2.product.slug,
                productNameFa: v2.product.nameFa,
                brandNameFa: v2.product.brand.nameFa,
                grams: v2.grams,
                pricePerGram: v2.product.pricePerGram,
                unitPrice: v2.price,
                quantity: 1,
                lineTotal: v2.price,
              },
            ],
          },
          payments: { create: { gateway: 'zarinpal', amount: subtotal + 65000, status: 'PAID', refId: 'DEMO-REF-1001' } },
        },
      });
      console.log('  seeded demo order', order.orderNumber);

      await prisma.review.upsert({
        where: { id: 'seed-review-1' },
        update: {},
        create: {
          id: 'seed-review-1',
          productId: v1.productId,
          userId: demo.id,
          rating: 5,
          title: 'دقیقاً همان چیزی که می‌خواستم',
          body:
            'رایحه‌اش خیلی شیک و ماندگار است. روی پوست من حدود ۸ ساعت ماند و توی محیط کار هم آزاردهنده نبود. بسته‌بندی هم سالم رسید.',
          pros: 'ماندگاری بالا، بسته‌بندی سالم',
          cons: 'قیمت کمی بالا',
          isVerifiedPurchase: true,
          status: 'APPROVED',
          adminReply: 'ممنون از اعتمادتان؛ خوشحالیم که راضی بودید.',
        },
      });
      await prisma.review.upsert({
        where: { id: 'seed-review-2' },
        update: {},
        create: {
          id: 'seed-review-2',
          productId: v2.productId,
          userId: demo.id,
          rating: 4,
          title: 'پخش بوی عالی',
          body: 'برای شب‌های بیرون عالیه. فقط برای دفتر کمی سنگین است.',
          pros: 'پخش بو',
          cons: 'برای روز گرم شاید زیاد باشد',
          isVerifiedPurchase: true,
          status: 'APPROVED',
        },
      });
      await prisma.product.update({
        where: { id: v1.productId },
        data: { ratingAvg: 4.8, ratingCount: 202 },
      });
      await prisma.product.update({
        where: { id: v2.productId },
        data: { ratingAvg: 4.7, ratingCount: 246 },
      });
    }
  }

  console.log('✓ seed complete:', {
    brands: await prisma.brand.count(),
    products: await prisma.product.count(),
    variants: await prisma.productVariant.count(),
    notes: await prisma.fragranceNote.count(),
    articles: await prisma.article.count(),
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
