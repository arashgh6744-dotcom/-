import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'خانواده‌های بویایی | راهنمای رایحه‌ها',
  description:
    'گلی، چوبی، شرقی، مرکباتی، آبی، گورماند و… راهنمای کامل خانواده‌های بویایی و انتخاب عطر بر اساس آن.',
  alternates: { canonical: '/families' },
};

const TINTS = [
  'from-[#FDEEF4] to-[#F8DDE7]',
  'from-[#F3F1EA] to-[#E9E4D8]',
  'from-[#FFF3E2] to-[#FCE3C0]',
  'from-[#EAF2EF] to-[#DCE9E3]',
  'from-[#F6EFF6] to-[#EDE2F0]',
  'from-[#FBF3E2] to-[#F5E5C6]',
];

const BLURB: Record<string, string> = {
  floral: 'گل‌های سفید، رز و یاس؛ کلاسیک‌ترین و زنانه‌ترین خانواده بویایی.',
  woody: 'صندل، سرو و وتیور؛ خشک، آرام و بالغ.',
  oriental: 'عنبر، ادویه و رزین؛ گرم، مرموز و شبانه.',
  citrus: 'برگاموت، لیمو و نارنگی؛ شفاف، پرانرژی و تابستانی.',
  fresh: 'نُت‌های سبز و دریایی؛ تمیز، سبک و بی‌تکلف.',
  sweet: 'وانیل، کارامل و میوه؛ دلچسب و جوان.',
  spicy: 'فلفل، دارچین و زعفران؛ گرم و پرحضور.',
  aromatic: 'اسطوخودوس، مریم‌گلی و نعنا؛ معطر و کلاسیک.',
  aquatic: 'نمک، موج و هوای آزاد؛ خنک و مدرن.',
  leather: 'چرم، تنباکو و دود؛ جدی و مردانه.',
  vanilla: 'وانیل گرم و مخملی؛ آرام‌بخش و ماندگار.',
  powdery: 'زنبق و بنفشه؛ نرم، خشک و اشرافی.',
  gourmand: 'قهوه، کاکائو و کارامل؛ خوراکی و اعتیادآور.',
  amber: 'عنبر و رزین؛ طلایی، گرم و بی‌نهایت ماندگار.',
  fruity: 'آناناس، سیب و انگورفرنگی؛ شاد و آبدار.',
};

export default async function FamiliesPage() {
  const families = await prisma.fragranceFamily.findMany({
    orderBy: { sortOrder: 'asc' },
    select: { slug: true, nameFa: true, nameEn: true, _count: { select: { products: true } } },
  });

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={[{ label: 'خانواده‌های بویایی' }]} />
      <header className="mb-6">
        <p className="eyebrow">راهنمای بویایی</p>
        <h1 className="mt-1 text-xl font-bold md:text-2xl">خانواده‌های بویایی</h1>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-6 text-brand-muted">
          هر عطر در یک خانواده بویایی جای می‌گیرد. شناخت این خانواده‌ها سریع‌ترین راه برای پیدا کردن
          رایحه‌ای است که دوستش دارید.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {families.map((f, i) => (
          <Link
            key={f.slug}
            href={`/shop?family=${f.slug}`}
            className={`group relative overflow-hidden rounded-[20px] bg-gradient-to-br p-5 transition hover:-translate-y-1 hover:shadow-soft ${TINTS[i % TINTS.length]}`}
          >
            <span className="absolute -end-6 -top-8 size-24 rounded-full bg-white/50" />
            <p className="relative text-[15px] font-bold">{f.nameFa}</p>
            <p className="relative mt-0.5 text-[10px] uppercase tracking-[0.2em] text-[#7a6a55]" dir="ltr">
              {f.nameEn}
            </p>
            <p className="relative mt-2 line-clamp-2 text-[11.5px] leading-6 text-[#5f574c]">
              {BLURB[f.slug] ?? 'یکی از خانواده‌های بویایی محبوب آرومیست.'}
            </p>
            <p className="relative mt-3 text-[11px] font-semibold text-[#8a4b12] num">
              {toFaDigits(f._count.products)} محصول
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
