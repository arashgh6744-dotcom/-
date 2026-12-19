import Link from 'next/link';
import { ArrowLeft, BadgeCheck, Gift, Heart, Lock, RotateCcw, Sparkles, Truck } from 'lucide-react';
import { BottleArt } from '@/components/product/BottleArt';
import { NewsletterForm } from '@/components/site/NewsletterForm';
import { formatFaDate, toFaDigits } from '@/lib/persian';

export function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel = 'مشاهده همه',
}: {
  title: string;
  subtitle?: string | null;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 md:mb-6">
      <div>
        <h2 className="section-title flex items-center gap-2.5">
          <span className="inline-block h-5 w-1 rounded-full bg-gradient-to-b from-brand-gold to-brand-goldsoft" />
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-[12.5px] text-brand-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1.5 rounded-full border border-brand-line bg-brand-surface px-3.5 py-2 text-[12px] font-semibold text-brand-ink transition hover:border-brand-gold hover:text-brand-deep sm:flex"
        >
          {linkLabel}
          <ArrowLeft className="size-3.5 transition group-hover:-translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

const CATEGORY_ITEMS = [
  { label: 'عطر زنانه', href: '/shop?gender=WOMEN', seed: 'women' },
  { label: 'عطر مردانه', href: '/shop?gender=MEN', seed: 'men' },
  { label: 'عطر مشترک', href: '/shop?gender=UNISEX', seed: 'unisex' },
  { label: 'عطرهای خاص', href: '/shop?avail=exclusive', seed: 'exclusive' },
  { label: 'پرفروش‌ها', href: '/shop?sort=best-selling', seed: 'best' },
  { label: 'ست هدیه', href: '/shop?gift=1', seed: 'gift' },
];

export function CategoryCircles() {
  return (
    <section className="shell pt-6 md:pt-8">
      <div className="rounded-[20px] border border-brand-line bg-brand-surface px-3 py-5 shadow-[0_18px_40px_-38px_rgba(36,30,23,0.5)] md:px-6 md:py-6">
        <div className="hide-scrollbar flex items-start gap-1 overflow-x-auto sm:justify-between sm:gap-3">
          {CATEGORY_ITEMS.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group flex w-[86px] shrink-0 flex-col items-center gap-2.5 sm:w-auto sm:flex-1"
            >
              <span className="grid size-[76px] place-items-center rounded-full bg-gradient-to-br from-[#FFF7EA] via-[#FDF0DC] to-[#F6E2CB] ring-1 ring-brand-goldsoft transition duration-300 group-hover:-translate-y-1 group-hover:ring-brand-gold group-hover:shadow-glow sm:size-[92px]">
                <BottleArt seed={c.seed} compact bare className="size-[68%]" />
              </span>
              <span className="text-center text-[12px] font-semibold leading-5 text-brand-ink transition group-hover:text-brand-deep sm:text-[12.5px]">
                {c.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoryCards({
  categories,
}: {
  categories: { slug: string; nameFa: string; _count: { products: number } }[];
}) {
  const items =
    categories.length > 0
      ? categories.map((c) => ({ label: c.nameFa, href: `/category/${c.slug}`, seed: c.slug }))
      : CATEGORY_ITEMS;
  return (
    <section className="shell py-7 md:py-9">
      <SectionHeader title="دسته‌بندی‌های محبوب" subtitle="از کجا شروع کنیم؟" href="/shop" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {items.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[18px] border border-brand-line bg-brand-surface p-2.5 transition hover:-translate-y-1 hover:border-brand-goldsoft hover:shadow-soft"
          >
            <span
              className={`mb-2 flex h-[96px] items-center justify-center rounded-xl ${
                i % 3 === 0
                  ? 'bg-gradient-to-br from-[#FFF3E2] to-[#FCE3C0]'
                  : i % 3 === 1
                    ? 'bg-gradient-to-br from-[#FDEEF4] to-[#F8DDE7]'
                    : 'bg-gradient-to-br from-[#F3F1EA] to-[#E9E4D8]'
              }`}
            >
              <BottleArt seed={c.seed} compact bare className="h-[86%] w-[70%] transition duration-500 group-hover:scale-105" />
            </span>
            <span className="text-center text-[12.5px] font-semibold">{c.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function OfferStrip({
  title,
  subtitle,
  products,
  expiresAt,
}: {
  title: string;
  subtitle?: string | null;
  products: React.ReactNode;
  expiresAt?: Date | null;
}) {
  return (
    <section className="shell py-7 md:py-9">
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-l from-[#C87F26] via-[#B4701F] to-[#8E5313] p-4 md:p-6">
        <div className="absolute -end-10 -top-16 size-56 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-20 start-10 size-64 rounded-full bg-[#F5DBE4]/25 blur-3xl" />
        <div className="relative">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white md:text-xl">{title}</h2>
              {subtitle && <p className="mt-1 text-[12px] text-white/85">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-3">
              {expiresAt && (
                <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur num">
                  تا {formatFaDate(expiresAt)}
                </span>
              )}
              <Link
                href="/offers"
                className="rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#8a4b12] transition hover:bg-[#FFF6EA]"
              >
                مشاهده همه
              </Link>
            </div>
          </div>
          {products}
        </div>
      </div>
    </section>
  );
}

export function BrandStrip({
  brands,
}: {
  brands: { slug: string; nameFa: string; nameEn: string; count: number }[];
}) {
  return (
    <section className="shell py-7 md:py-9">
      <SectionHeader title="برندهای منتخب" subtitle="خانه‌های عطرسازی جهان" href="/brands" />
      <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-1">
        {brands.map((b) => (
          <Link
            key={b.slug}
            href={`/brand/${b.slug}`}
            className="group flex w-[132px] shrink-0 flex-col items-center gap-2 rounded-[18px] border border-brand-line bg-brand-surface px-3 py-4 transition hover:-translate-y-1 hover:border-brand-goldsoft hover:shadow-soft"
          >
            <span className="grid h-16 w-full place-items-center">
              <BottleArt seed={b.slug} compact bare className="h-full w-12 transition group-hover:scale-105" />
            </span>
            <span className="text-center text-[12px] font-semibold leading-5">{b.nameFa}</span>
            <span className="text-[10px] text-brand-muted num">{toFaDigits(b.count)} محصول</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FamilyGrid({ families }: { families: { slug: string; nameFa: string; nameEn: string }[] }) {
  const tints = [
    'from-[#FDEEF4] to-[#F8DDE7]',
    'from-[#F3F1EA] to-[#E9E4D8]',
    'from-[#FFF3E2] to-[#FCE3C0]',
    'from-[#EAF2EF] to-[#DCE9E3]',
    'from-[#F6EFF6] to-[#EDE2F0]',
    'from-[#FBF3E2] to-[#F5E5C6]',
  ];
  return (
    <section className="shell py-7 md:py-9">
      <SectionHeader title="خانواده‌های بویایی" subtitle="رایحه‌ات را از کجا بشناسی؟" href="/families" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {families.map((f, i) => (
          <Link
            key={f.slug}
            href={`/shop?family=${f.slug}`}
            className={`group relative overflow-hidden rounded-[18px] bg-gradient-to-br p-4 transition hover:-translate-y-1 hover:shadow-soft ${tints[i % tints.length]}`}
          >
            <p className="text-[13px] font-bold text-[#2f2a24]">{f.nameFa}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-widest text-[#7a6a55]" dir="ltr">
              {f.nameEn}
            </p>
            <span className="absolute -end-3 -bottom-3 size-12 rounded-full bg-white/40" />
          </Link>
        ))}
      </div>
    </section>
  );
}

const SEASON_CARDS = [
  { code: 'spring', label: 'بهار', desc: 'گل‌های تازه و مرکبات', cls: 'from-[#EAF4EC] to-[#D9EBDD]' },
  { code: 'summer', label: 'تابستان', desc: 'نُت‌های آبی و خنک', cls: 'from-[#E6F1F5] to-[#D3E7EF]' },
  { code: 'autumn', label: 'پاییز', desc: 'چوبی و ادویه‌ای', cls: 'from-[#F8ECDC] to-[#EFD8BE]' },
  { code: 'winter', label: 'زمستان', desc: 'وانیل، عود و عنبر', cls: 'from-[#F1E9F0] to-[#E2D3E1]' },
];

export function SeasonGrid() {
  return (
    <section className="shell py-7 md:py-9">
      <SectionHeader title="رایحه هر فصل" subtitle="برای هر فصل، یک انتخاب" href="/shop" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SEASON_CARDS.map((s) => (
          <Link
            key={s.code}
            href={`/shop?season=${s.code}`}
            className={`group relative flex h-32 flex-col justify-end overflow-hidden rounded-[20px] bg-gradient-to-br p-4 transition hover:-translate-y-1 hover:shadow-soft ${s.cls}`}
          >
            <span className="absolute -end-4 -top-6 size-20 rounded-full bg-white/50" />
            <span className="absolute end-6 top-4 size-3 rounded-full bg-white/70" />
            <p className="relative text-[15px] font-bold">{s.label}</p>
            <p className="relative mt-0.5 text-[11px] text-[#5f574c]">{s.desc}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function BenefitsRow() {
  const items = [
    { icon: BadgeCheck, title: 'ضمانت اصالت', desc: 'تمام محصولات اورجینال' },
    { icon: Lock, title: 'پرداخت امن', desc: 'درگاه بانکی معتبر' },
    { icon: Truck, title: 'ارسال سریع', desc: 'تهران و سراسر ایران' },
    { icon: RotateCcw, title: '۷ روز بازگشت', desc: 'در صورت باز نشدن پلمب' },
    { icon: Gift, title: 'بسته‌بندی هدیه', desc: 'به‌صورت رایگان' },
  ];
  return (
    <section className="shell py-7 md:py-9">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 rounded-[20px] border border-brand-line bg-brand-surface p-4 md:grid-cols-5 md:p-5">
        {items.map((i) => (
          <div key={i.title} className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-cream text-brand-gold ring-1 ring-brand-goldsoft">
              <i.icon className="size-[18px]" strokeWidth={1.6} />
            </span>
            <div>
              <p className="text-[12.5px] font-bold text-brand-ink">{i.title}</p>
              <p className="mt-0.5 text-[11px] leading-5 text-brand-muted">{i.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MagazinePreview({
  articles,
}: {
  articles: {
    slug: string;
    titleFa: string;
    excerpt: string;
    readingTime: number;
    publishedAt: Date;
    category: string | null;
  }[];
}) {
  return (
    <section className="shell py-7 md:py-9">
      <SectionHeader title="مجله عطر" subtitle="دانش بویایی، ساده و کاربردی" href="/magazine" />
      <div className="grid gap-4 md:grid-cols-3">
        {articles.map((a, i) => (
          <Link
            key={a.slug}
            href={`/magazine/${a.slug}`}
            className="group flex flex-col overflow-hidden rounded-[18px] border border-brand-line bg-brand-surface transition hover:-translate-y-1 hover:border-brand-goldsoft hover:shadow-soft"
          >
            <span
              className={`relative flex h-36 items-center justify-center ${
                i % 3 === 0
                  ? 'bg-gradient-to-br from-[#FFF3E2] to-[#FCE3C0]'
                  : i % 3 === 1
                    ? 'bg-gradient-to-br from-[#FDEEF4] to-[#F8DDE7]'
                    : 'bg-gradient-to-br from-[#F1EFE7] to-[#E3DED1]'
              }`}
            >
              <Sparkles className="size-7 text-[#a9855a]" />
            </span>
            <span className="flex flex-1 flex-col p-4">
              {a.category && (
                <span className="text-[10.5px] font-semibold text-brand-deep">{a.category}</span>
              )}
              <span className="mt-1 line-clamp-2 text-[13.5px] font-bold leading-6">{a.titleFa}</span>
              <span className="mt-1.5 line-clamp-2 text-[11.5px] leading-6 text-brand-muted">
                {a.excerpt}
              </span>
              <span className="mt-auto flex items-center gap-2 pt-3 text-[10.5px] text-brand-muted num">
                {formatFaDate(a.publishedAt)}
                <span className="size-1 rounded-full bg-brand-line" />
                {toFaDigits(a.readingTime)} دقیقه مطالعه
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function NewsletterCta() {
  return (
    <section className="shell py-8 md:py-12">
      <div className="relative overflow-hidden rounded-[22px] border border-brand-goldsoft bg-gradient-to-l from-[#F3E7D2] via-[#FBF3E4] to-[#FFF9EE] p-6 md:p-10">
        <div className="absolute -start-10 -top-16 size-56 rounded-full bg-white/70 blur-2xl" />
        <div className="absolute -bottom-20 end-10 size-64 rounded-full bg-[#E9D9B8]/60 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-2">
          <div>
            <span className="eyebrow">
              <Heart className="size-3.5" /> خبرنامه آرومیست
            </span>
            <h2 className="mt-2 text-xl font-bold md:text-2xl">
              اولین نفری باشید که رایحه‌های تازه را می‌بیند
            </h2>
            <p className="mt-2 max-w-md text-[12.5px] leading-7 text-[#5f574c]">
              هر هفته یک نامه کوتاه درباره عطرهای جدید، تخفیف‌های ویژه و نکته‌های کاربردی انتخاب رایحه.
            </p>
          </div>
          <div>
            <NewsletterForm />
            <p className="mt-2 text-[10.5px] text-brand-muted">
              با عضویت، با قوانین حریم خصوصی آرومیست موافقت می‌کنید.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
