import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, Clock, ListTree, Sparkles, UserRound } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { CARD_PRODUCT_SELECT, toCardProduct, type CardProduct } from '@/lib/product-view';
import { formatFaDate, toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';
import { ProductCard } from '@/components/product/ProductCard';
import { ArticleBody } from '@/components/magazine/ArticleBody';
import { ArticleCard, articleTone } from '@/components/magazine/ArticleCard';
import { extractArticleHeadings } from '@/components/magazine/article-markdown';

export const dynamic = 'force-dynamic';

type ArticlePageProps = { params: Promise<{ slug: string }> };

async function getArticle(slug: string) {
  return prisma.article.findFirst({
    where: { slug, isPublished: true },
    include: { category: { select: { slug: true, nameFa: true } } },
  });
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'مقاله پیدا نشد' };

  const title = article.seoTitle ?? article.titleFa;
  const description = article.seoDescription ?? article.excerpt;

  return {
    title: article.seoTitle ? { absolute: article.seoTitle } : title,
    description,
    alternates: { canonical: `/magazine/${article.slug}` },
    openGraph: {
      title,
      description,
      type: 'article',
      locale: 'fa_IR',
      siteName: 'AROMIST',
      url: `/magazine/${article.slug}`,
      publishedTime: article.publishedAt.toISOString(),
      authors: [article.author],
      section: article.category?.nameFa,
      images: article.coverImage ? [{ url: article.coverImage, alt: article.titleFa }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

function toCards(rows: unknown[]): CardProduct[] {
  return (rows as Parameters<typeof toCardProduct>[0][]).map(toCardProduct);
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const explicitIds = article.relatedProductIds.filter(Boolean);

  const [explicitProducts, relatedArticles, categories] = await Promise.all([
    explicitIds.length
      ? prisma.product.findMany({
          where: { id: { in: explicitIds }, isActive: true },
          select: CARD_PRODUCT_SELECT,
        })
      : Promise.resolve([]),
    prisma.article.findMany({
      where: {
        isPublished: true,
        id: { not: article.id },
        ...(article.categoryId ? { categoryId: article.categoryId } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      include: { category: { select: { slug: true, nameFa: true } } },
    }),
    prisma.articleCategory.findMany({
      orderBy: { nameFa: 'asc' },
      select: { slug: true, nameFa: true },
    }),
  ]);

  const productRows: unknown[] = [...explicitProducts];

  if (productRows.length < 4) {
    const usedIds = [
      ...explicitIds,
      ...(explicitProducts as { id: string }[]).map((product) => product.id),
    ];
    const fillers = await prisma.product.findMany({
      where: {
        isActive: true,
        variants: { some: { isActive: true } },
        ...(usedIds.length ? { id: { notIn: usedIds } } : {}),
      },
      orderBy: [{ soldCount: 'desc' }, { ratingAvg: 'desc' }],
      take: 4 - productRows.length,
      select: CARD_PRODUCT_SELECT,
    });
    productRows.push(...fillers);
  }

  const relatedProducts = toCards(productRows);

  let moreArticles = relatedArticles;
  if (moreArticles.length < 3) {
    const excludeIds = [article.id, ...moreArticles.map((item) => item.id)];
    const extra = await prisma.article.findMany({
      where: { isPublished: true, id: { notIn: excludeIds } },
      orderBy: { publishedAt: 'desc' },
      take: 3 - moreArticles.length,
      include: { category: { select: { slug: true, nameFa: true } } },
    });
    moreArticles = [...moreArticles, ...extra];
  }

  const headings = extractArticleHeadings(article.body);

  return (
    <>
      <section className="relative overflow-hidden border-b border-brand-line bg-gradient-to-l from-[#FDF3E6] via-[#FAFAF8] to-[#FDEEF4]">
        <div className="pointer-events-none absolute -start-16 -top-20 size-56 rounded-full bg-white/60 blur-3xl" />
        <div className="shell relative py-8 md:py-12">
          <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-1 text-[11px] text-brand-muted">
            <Link href="/" className="transition hover:text-brand-deep">
              خانه
            </Link>
            <ChevronLeft className="size-3 shrink-0" />
            <Link href="/magazine" className="transition hover:text-brand-deep">
              مجله عطر
            </Link>
            {article.category && (
              <>
                <ChevronLeft className="size-3 shrink-0" />
                <Link
                  href={`/magazine?cat=${article.category.slug}`}
                  className="transition hover:text-brand-deep"
                >
                  {article.category.nameFa}
                </Link>
              </>
            )}
            <ChevronLeft className="size-3 shrink-0" />
            <span className="line-clamp-1 max-w-[14rem] text-brand-ink md:max-w-md">{article.titleFa}</span>
          </nav>

          <div className="mt-5 max-w-3xl">
            {article.category && (
              <Link
                href={`/magazine?cat=${article.category.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-bold text-brand-deep"
              >
                <Sparkles className="size-3" />
                {article.category.nameFa}
              </Link>
            )}
            <h1 className="mt-3 text-[23px] font-bold leading-[1.6] text-brand-ink md:text-[34px] md:leading-[1.45]">
              {article.titleFa}
            </h1>
            {article.titleEn && (
              <p dir="ltr" className="mt-2 font-editorial text-[14px] italic text-[#8a7a5f] md:text-[17px]">
                {article.titleEn}
              </p>
            )}
            <p className="mt-3 max-w-2xl text-[12.5px] leading-7 text-[#5a5a5a] md:text-[13.5px]">
              {article.excerpt}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-3.5" />
                {article.author}
              </span>
              <span className="num">{formatFaDate(article.publishedAt)}</span>
              <span className="inline-flex items-center gap-1.5 num">
                <Clock className="size-3.5" />
                {toFaDigits(article.readingTime)} دقیقه مطالعه
              </span>
            </div>
          </div>
        </div>
      </section>

      {article.coverImage && (
        <div className="shell mt-6">
          <div className="overflow-hidden rounded-[22px] border border-brand-line bg-white">
            <img
              src={article.coverImage}
              alt={article.titleFa}
              className="h-auto max-h-[420px] w-full object-cover"
            />
          </div>
        </div>
      )}

      <div className="shell grid gap-8 py-8 md:py-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="min-w-0">
          <ArticleBody body={article.body} />

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-brand-line bg-white p-4">
            <div>
              <p className="text-[12.5px] font-bold text-brand-ink">این مقاله برایتان مفید بود؟</p>
              <p className="mt-1 text-[11px] leading-6 text-brand-muted">
                سلیقهٔ شما با هر فرد متفاوت است؛ برای پیشنهاد دقیق‌تر، آزمون «عطر مناسب من» را امتحان کنید.
              </p>
            </div>
            <Link href="/discovery" className="btn btn-primary shrink-0">
              عطر مناسب من
            </Link>
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {headings.length > 0 && (
            <nav className="card p-4" aria-label="فهرست مقاله">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
                <ListTree className="size-3.5 text-brand-gold" />
                در این مقاله می‌خوانید
              </p>
              <ol className="mt-3 space-y-2">
                {headings.map((heading, index) => (
                  <li key={heading.id}>
                    <a
                      href={`#${heading.id}`}
                      className="flex items-start gap-2 text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep"
                    >
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#FBF3E6] text-[9px] font-bold text-brand-deep num">
                        {toFaDigits(index + 1)}
                      </span>
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div
            className={cn(
              'overflow-hidden rounded-[20px] border border-brand-line bg-gradient-to-br p-4',
              articleTone(article.slug),
            )}
          >
            <p className="text-[10px] tracking-[0.3em] text-[#8a7a5f]">AROMIST JOURNAL</p>
            <p className="mt-2 text-[13px] font-bold leading-6 text-[#3d352a]">
              رایحهٔ مناسب را با آزمون سلیقه پیدا کنید
            </p>
            <p className="mt-1.5 text-[11px] leading-6 text-[#6b5c45]">
              هشت پرسش کوتاه؛ پیشنهاد از میان عطرهای موجود فروشگاه.
            </p>
            <Link href="/discovery" className="btn btn-dark mt-3 w-full text-[12px]">
              شروع آزمون
            </Link>
          </div>

          <nav className="card p-4" aria-label="دسته‌بندی‌های مجله">
            <p className="text-[12px] font-bold text-brand-ink">دسته‌بندی‌های مجله</p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/magazine?cat=${category.slug}`}
                    className={cn(
                      'chip text-[10.5px]',
                      article.category?.slug === category.slug && 'chip-active',
                    )}
                  >
                    {category.nameFa}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/magazine"
              className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-deep"
            >
              همهٔ مقالات مجله
              <ChevronLeft className="size-3.5" />
            </Link>
          </nav>
        </aside>
      </div>

      {relatedProducts.length > 0 && (
        <section className="shell pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="section-title">عطرهای مرتبط با این مقاله</h2>
              <p className="mt-1 text-[11.5px] text-brand-muted">
                انتخاب‌هایی از کاتالوگ آرومیست که با موضوع این نوشته هم‌خوانی دارند.
              </p>
            </div>
            <Link href="/shop" className="btn btn-outline text-[12px]">
              مشاهده فروشگاه
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {moreArticles.length > 0 && (
        <section className="shell py-10">
          <h2 className="section-title">از مجله آرومیست</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {moreArticles.map((item) => (
              <ArticleCard
                key={item.id}
                article={{
                  slug: item.slug,
                  titleFa: item.titleFa,
                  excerpt: item.excerpt,
                  coverImage: item.coverImage,
                  author: item.author,
                  readingTime: item.readingTime,
                  publishedAt: item.publishedAt,
                  category: item.category,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
