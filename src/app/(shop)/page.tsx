import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { CARD_PRODUCT_SELECT, toCardProduct, type CardProduct } from '@/lib/product-view';
import { HeroSlider, type HeroSlide } from '@/components/home/HeroSlider';
import { ProductRail } from '@/components/home/ProductRail';
import {
  BenefitsRow,
  BrandStrip,
  CategoryCards,
  CategoryCircles,
  FamilyGrid,
  MagazinePreview,
  NewsletterCta,
  OfferStrip,
  SeasonGrid,
  SectionHeader,
} from '@/components/home/HomeSections';
import { FragranceGuide } from '@/components/home/FragranceGuide';
import { ProductCard } from '@/components/product/ProductCard';
import { discountPercent } from '@/lib/utils';

export const metadata: Metadata = {
  title: { absolute: 'آرومیست | بوتیک آنلاین عطر و رایحه' },
  description:
    'کشف و خرید عطرهای اورجینال زنانه، مردانه و مشترک؛ با هرم بویایی کامل، ابزار «عطر مناسب من» و ارسال سریع به سراسر ایران.',
  alternates: { canonical: '/' },
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [
    banners,
    brands,
    families,
    categories,
    bestsellers,
    newest,
    exclusive,
    giftProducts,
    discountedPool,
    articles,
    heroSeeds,
  ] = await Promise.all([
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, nameFa: true, nameEn: true, _count: { select: { products: true } } },
    }),
    prisma.fragranceFamily.findMany({ orderBy: { sortOrder: 'asc' }, take: 12 }),
    prisma.category.findMany({
      where: { isVisible: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, nameFa: true, _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true, isBestSeller: true },
      orderBy: { soldCount: 'desc' },
      take: 8,
      select: CARD_PRODUCT_SELECT,
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: CARD_PRODUCT_SELECT,
    }),
    prisma.product.findMany({
      where: { isActive: true, isExclusive: true },
      orderBy: { soldCount: 'desc' },
      take: 8,
      select: CARD_PRODUCT_SELECT,
    }),
    prisma.product.findMany({
      where: { isActive: true, isGiftSet: true },
      take: 4,
      select: CARD_PRODUCT_SELECT,
    }),
    prisma.product.findMany({
      where: { isActive: true, variants: { some: { compareAtPrice: { not: null } } } },
      take: 16,
      select: CARD_PRODUCT_SELECT,
    }),
    prisma.article.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      include: { category: { select: { nameFa: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true, isBestSeller: true },
      orderBy: { soldCount: 'desc' },
      take: 6,
      select: { slug: true },
    }),
  ]);

  const toCards = (rows: unknown[]) => (rows as Parameters<typeof toCardProduct>[0][]).map(toCardProduct);

  const bestsellerCards = toCards(bestsellers);
  const newCards = toCards(newest);
  const exclusiveCards = toCards(exclusive);

  const offerCards: CardProduct[] = toCards(discountedPool)
    .filter((p) => p.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 8);

  const giftCards: CardProduct[] =
    giftProducts.length > 0
      ? toCards(giftProducts)
      : [...bestsellerCards].sort((a, b) => b.ratingAvg - a.ratingAvg).slice(0, 4);

  const seeds = heroSeeds.map((s) => s.slug);
  const slides: HeroSlide[] = banners.map((b, i) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    badge: b.badge,
    ctaLabel: b.ctaLabel,
    ctaUrl: b.ctaUrl,
    imageUrl: b.imageUrl,
    imageMobile: b.imageMobile,
    tone: b.tone,
    seeds: [seeds[i % Math.max(1, seeds.length)] ?? 'hero-a', seeds[(i + 1) % Math.max(1, seeds.length)] ?? 'hero-b'],
  }));

  const bestOffer = discountedPool
    .map((p) => {
      const v = p.variants.find((x) => x.compareAtPrice);
      return v ? discountPercent(v) : 0;
    })
    .sort((a, b) => b - a)[0];

  return (
    <>
      <HeroSlider slides={slides} />

      <CategoryCircles />

      {offerCards.length > 0 && (
        <OfferStrip
          title={`پیشنهادهای ویژه${bestOffer ? ` — تا ${bestOffer}٪ تخفیف` : ''}`}
          subtitle="فرصت محدود روی رایحه‌های منتخب"
          products={<ProductRail products={offerCards} />}
        />
      )}

      <section className="shell py-7 md:py-9">
        <SectionHeader
          title="پرفروش‌ترین رایحه‌ها"
          subtitle="انتخاب مشتریان آرومیست"
          href="/shop?sort=best-selling"
        />
        <ProductRail products={bestsellerCards} />
      </section>

      <CategoryCards categories={categories} />

      <section className="shell py-7 md:py-9">
        <SectionHeader title="تازه‌ها" subtitle="جدیدترین‌های رسیده به بوتیک" href="/shop?sort=newest" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {newCards.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <BrandStrip
        brands={brands.map((b) => ({
          slug: b.slug,
          nameFa: b.nameFa,
          nameEn: b.nameEn,
          count: b._count.products,
        }))}
      />

      <FamilyGrid families={families.map((f) => ({ slug: f.slug, nameFa: f.nameFa, nameEn: f.nameEn }))} />

      <FragranceGuide />

      <SeasonGrid />

      <section className="shell py-7 md:py-9">
        <SectionHeader title="کالکشن هدیه" subtitle="هدیه‌ای که فراموش نمی‌شود" href="/shop?gift=1" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {giftCards.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {exclusiveCards.length > 0 && (
        <section className="shell py-7 md:py-9">
          <div className="relative overflow-hidden rounded-[22px] border border-[#3A2E22] bg-[#221C15] p-5 md:p-8">
            <div className="absolute -end-16 -top-20 size-64 rounded-full bg-[#B4883F]/25 blur-3xl" />
            <div className="relative">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="eyebrow text-brand-gold">کالکشن اختصاصی</span>
                  <h2 className="mt-1.5 text-lg font-bold text-white md:text-xl">
                    کمیاب‌ترین رایحه‌های جهان
                  </h2>
                  <p className="mt-1 text-[12px] text-white/60">
                    انتخاب‌هایی برای کسانی که دنبال چیزهای معمولی نیستند.
                  </p>
                </div>
                <a
                  href="/shop?avail=exclusive"
                  className="rounded-full border border-white/25 px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-white/10"
                >
                  مشاهده کالکشن
                </a>
              </div>
              <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-1">
                {exclusiveCards.map((p) => (
                  <div key={p.id} className="w-[47%] shrink-0 sm:w-[31%] lg:w-[23.5%] xl:w-[19.2%]">
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <MagazinePreview
        articles={articles.map((a) => ({
          slug: a.slug,
          titleFa: a.titleFa,
          excerpt: a.excerpt,
          readingTime: a.readingTime,
          publishedAt: a.publishedAt,
          category: a.category?.nameFa ?? null,
        }))}
      />

      <BenefitsRow />

      <NewsletterCta />
    </>
  );
}
