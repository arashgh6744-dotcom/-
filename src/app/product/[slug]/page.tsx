import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { CARD_PRODUCT_SELECT, toCardProduct } from '@/lib/product-view';
import { GENDER_LABEL } from '@/lib/labels';
import { faNumber } from '@/lib/persian';
import { Breadcrumbs, type Crumb } from '@/components/product/detail/Breadcrumbs';
import { Gallery } from '@/components/product/detail/Gallery';
import { PurchasePanel } from '@/components/product/detail/PurchasePanel';
import { SpecTable, specHasRows } from '@/components/product/detail/SpecTable';
import { NotePyramid } from '@/components/product/detail/NotePyramid';
import { RadarChart } from '@/components/product/detail/RadarChart';
import { OccasionSeason } from '@/components/product/detail/OccasionSeason';
import { ReviewsSection } from '@/components/product/detail/ReviewsSection';
import { RelatedProducts } from '@/components/product/detail/RelatedProducts';
import { RecentlyViewed } from '@/components/product/detail/RecentlyViewed';
import type { DetailNote, DetailReview, PurchaseProduct, SpecInput } from '@/components/product/detail/types';

export const dynamic = 'force-dynamic';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

const NOTE_ORDER = { TOP: 0, HEART: 1, BASE: 2 } as const;

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-5">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title mt-1">{title}</h2>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      nameFa: true,
      shortDesc: true,
      seoTitle: true,
      seoDescription: true,
      images: true,
      brand: { select: { nameFa: true } },
    },
  });
  if (!product) return { title: 'محصول یافت نشد' };

  const title = product.seoTitle ?? `${product.nameFa} | ${product.brand.nameFa}`;
  const description = product.seoDescription ?? product.shortDesc;

  return {
    title,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'fa_IR',
      images: product.images.length ? product.images.slice(0, 3) : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: { select: { id: true, slug: true, nameFa: true, nameEn: true } },
      family: { select: { id: true, nameFa: true } },
      variants: {
        select: {
          id: true,
          grams: true,
          sku: true,
          price: true,
          compareAtPrice: true,
          isActive: true,
        },
        orderBy: { grams: 'asc' },
      },
      notes: {
        select: {
          type: true,
          note: { select: { slug: true, nameFa: true, nameEn: true, description: true } },
        },
      },
    },
  });
  if (!product || !product.isActive) notFound();

  const [reviews, user, familyProducts, brandProducts] = await Promise.all([
    prisma.review.findMany({
      where: { productId: product.id, status: 'APPROVED' },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    getCurrentUser(),
    product.family
      ? prisma.product.findMany({
          where: { familyId: product.family.id, isActive: true, id: { not: product.id } },
          orderBy: [{ ratingAvg: 'desc' }, { ratingCount: 'desc' }],
          take: 4,
          select: CARD_PRODUCT_SELECT,
        })
      : Promise.resolve([]),
    prisma.product.findMany({
      where: { brandId: product.brand.id, isActive: true, id: { not: product.id } },
      orderBy: { soldCount: 'desc' },
      take: 4,
      select: CARD_PRODUCT_SELECT,
    }),
  ]);

  // fire-and-forget view counter
  void prisma.product
    .update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } })
    .catch(() => {});

  const activeVariants = product.variants.filter((v) => v.isActive);
  const totalStock = product.stockGrams;
  // JSON-LD needs one concrete offer: the lightest weight of the four.
  const offerVariant =
    [...(activeVariants.length ? activeVariants : product.variants)].sort(
      (a, b) => a.grams - b.grams,
    )[0] ?? null;

  const crumbs: Crumb[] = [
    { label: 'خانه', href: '/' },
    { label: `عطر ${GENDER_LABEL[product.gender]}`, href: `/shop?gender=${product.gender}` },
    { label: product.brand.nameFa, href: `/shop?brand=${product.brand.slug}` },
    { label: product.nameFa },
  ];

  const purchaseProduct: PurchaseProduct = {
    id: product.id,
    slug: product.slug,
    nameFa: product.nameFa,
    nameEn: product.nameEn,
    shortDesc: product.shortDesc,
    brandSlug: product.brand.slug,
    brandNameFa: product.brand.nameFa,
    brandNameEn: product.brand.nameEn,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    gender: product.gender,
    concentration: product.concentration,
    pricePerGram: product.pricePerGram,
    stockGrams: product.stockGrams,
    variants: product.variants,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    isExclusive: product.isExclusive,
  };

  const spec: SpecInput = {
    brandNameFa: product.brand.nameFa,
    perfumer: product.perfumer,
    releaseYear: product.releaseYear,
    country: product.country,
    gender: product.gender,
    familyNameFa: product.family?.nameFa ?? null,
    concentration: product.concentration,
    weightsGrams: activeVariants.map((v) => v.grams),
    seasons: product.seasons,
    occasions: product.occasions,
    longevity: product.longevity,
    sillage: product.sillage,
  };

  const notes: DetailNote[] = product.notes
    .map((pn) => ({
      type: pn.type,
      slug: pn.note.slug,
      nameFa: pn.note.nameFa,
      nameEn: pn.note.nameEn,
      description: pn.note.description,
    }))
    .sort((a, b) => NOTE_ORDER[a.type] - NOTE_ORDER[b.type]);

  const reviewItems: DetailReview[] = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    pros: r.pros,
    cons: r.cons,
    isVerifiedPurchase: r.isVerifiedPurchase,
    adminReply: r.adminReply,
    createdAt: r.createdAt.toISOString(),
    author: r.user.name,
  }));

  const descriptionParagraphs = product.descriptionFa
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const productLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.nameFa,
    description: product.seoDescription ?? product.shortDesc,
    brand: { '@type': 'Brand', name: product.brand.nameEn || product.brand.nameFa },
    category: product.family?.nameFa ?? GENDER_LABEL[product.gender],
  };
  if (product.images.length) productLd.image = product.images;
  if (offerVariant) {
    productLd.sku = offerVariant.sku;
    productLd.offers = {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'IRT',
      price: String(offerVariant.price),
      availability: totalStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    };
  }
  if (product.ratingCount > 0) {
    productLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.ratingAvg.toFixed(1)),
      reviewCount: product.ratingCount,
    };
  }

  return (
    <div className="shell pb-4 pt-4 md:pt-6">
      <Breadcrumbs items={crumbs} origin={SITE_URL} />

      {/* gallery + buy box */}
      <div className="mt-4 grid gap-6 lg:mt-6 lg:grid-cols-2 lg:gap-12">
        <div className="self-start lg:sticky lg:top-24">
          <Gallery slug={product.slug} nameFa={product.nameFa} images={product.images} />
        </div>
        <PurchasePanel product={purchaseProduct} />
      </div>

      {/* specifications */}
      {specHasRows(spec) && (
        <section className="mt-10 lg:mt-14" aria-label="مشخصات">
          <SectionHeader eyebrow="شناسنامه رایحه" title="مشخصات محصول" />
          <div className="rule-gold mb-6" />
          <SpecTable spec={spec} />
        </section>
      )}

      {/* fragrance pyramid */}
      {notes.length > 0 && (
        <section className="mt-10 lg:mt-14" aria-label="هرم بویایی">
          <SectionHeader eyebrow="کالبدشکافی رایحه" title="هرم بویایی و نُت‌ها" />
          <div className="rule-gold mb-6" />
          <div className="card p-4 md:p-7">
            <NotePyramid notes={notes} />
          </div>
        </section>
      )}

      {/* character radar + occasions */}
      <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-2 lg:gap-10">
        <section className="card p-5 md:p-7" aria-label="نمودار ویژگی‌ها">
          <SectionHeader eyebrow="شخصیت‌شناسی" title="نمودار ویژگی‌های رایحه" />
          <RadarChart
            longevity={product.longevity}
            sillage={product.sillage}
            sweetness={product.sweetness}
            freshness={product.freshness}
            warmth={product.warmth}
            spiciness={product.spiciness}
            versatility={product.versatility}
            formality={product.formality}
          />
        </section>
        <section className="card p-5 md:p-7" aria-label="مناسبت و فصل">
          <SectionHeader eyebrow="چه زمانی؟" title="مناسبت و فصل" />
          <OccasionSeason occasions={product.occasions} seasons={product.seasons} />
        </section>
      </div>

      {/* story + description */}
      {(product.storyFa || descriptionParagraphs.length > 0) && (
        <section className="mt-10 lg:mt-14" aria-label="معرفی رایحه">
          <SectionHeader eyebrow="از زبان عطرساز" title="داستان رایحه" />
          <div className="rule-gold mb-6" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-12">
            {product.storyFa && (
              <blockquote className="relative rounded-[20px] border border-[#F1E3CB] bg-[#FFFBF2] p-6 md:p-7">
                <span
                  aria-hidden
                  className="absolute -top-4 start-6 rounded-full bg-brand-gold px-3 py-1 text-[10px] font-bold text-white"
                >
                  داستان رایحه
                </span>
                <p className="whitespace-pre-line text-[14px] leading-8 text-[#4A4234]">
                  {product.storyFa}
                </p>
              </blockquote>
            )}
            {descriptionParagraphs.length > 0 && (
              <div className="prose-fa text-[13.5px]">
                {descriptionParagraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* reviews */}
      <section id="reviews" className="mt-10 scroll-mt-24 lg:mt-14" aria-label="دیدگاه‌ها">
        <SectionHeader
          eyebrow="تجربه مشتریان"
          title={`دیدگاه‌ها${product.ratingCount > 0 ? ` (${faNumber(product.ratingCount)} نظر)` : ''}`}
        />
        <div className="rule-gold mb-6" />
        <ReviewsSection
          slug={product.slug}
          ratingAvg={product.ratingAvg}
          ratingCount={product.ratingCount}
          reviews={reviewItems}
          userName={user?.name ?? null}
        />
      </section>

      {/* related */}
      <div className="mt-12 lg:mt-16">
        <RelatedProducts
          familyProducts={familyProducts.map(toCardProduct)}
          brandProducts={brandProducts.map(toCardProduct)}
        />
      </div>

      {/* recently viewed */}
      <div className="mt-12 lg:mt-16">
        <RecentlyViewed slug={product.slug} />
      </div>

      {/* trailing space so the mobile sticky bar never covers the last card */}
      <div aria-hidden className="h-20 md:hidden" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
    </div>
  );
}