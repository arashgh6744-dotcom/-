import type { Metadata } from 'next';
import type { Prisma } from '@prisma/client';
import Link from 'next/link';
import { BookOpen, Sparkles } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { toFaDigits } from '@/lib/persian';
import { ArticleCard } from '@/components/magazine/ArticleCard';
import { CategoryChips } from '@/components/magazine/CategoryChips';
import { MagazinePagination } from '@/components/magazine/MagazinePagination';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 6;

export const metadata: Metadata = {
  title: { absolute: 'مجله عطر آرومیست — آموزش، راهنما و معرفی رایحه‌ها' },
  description:
    'آموزش عطرشناسی، تفاوت ادو پرفیوم و ادو تویلت، هرم بویایی، عطرهای مناسب هر فصل و نگهداری درست عطر — همه در مجله آرومیست.',
  alternates: { canonical: '/magazine' },
  openGraph: {
    title: 'مجله عطر آرومیست',
    description: 'دانش بویایی، ساده و کاربردی؛ نوشته‌های تیم آرومیست دربارهٔ عطر و رایحه.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/magazine',
  },
};

type MagazineSearchParams = { cat?: string | string[]; page?: string | string[] };

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function MagazinePage({
  searchParams,
}: {
  searchParams: Promise<MagazineSearchParams>;
}) {
  const resolved = await searchParams;
  const catSlug = firstValue(resolved.cat)?.trim() || undefined;
  const requestedPage = Number.parseInt(firstValue(resolved.page) ?? '1', 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [categories, totalPublished] = await Promise.all([
    prisma.articleCategory.findMany({
      orderBy: { nameFa: 'asc' },
      select: {
        id: true,
        slug: true,
        nameFa: true,
        _count: { select: { articles: { where: { isPublished: true } } } },
      },
    }),
    prisma.article.count({ where: { isPublished: true } }),
  ]);

  const activeCategory = catSlug ? categories.find((category) => category.slug === catSlug) : undefined;
  const categoryFilter: Prisma.ArticleWhereInput = activeCategory
    ? { categoryId: activeCategory.id }
    : catSlug
      ? { category: { slug: catSlug } }
      : {};
  const baseWhere: Prisma.ArticleWhereInput = { isPublished: true, ...categoryFilter };

  // The newest article is promoted to the wide hero card on page 1 and stays out
  // of the paginated list, so it never shows up twice across pages.
  const newest = !catSlug
    ? await prisma.article.findFirst({
        where: baseWhere,
        orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }],
        include: { category: { select: { slug: true, nameFa: true } } },
      })
    : null;
  const featured = page === 1 ? newest : null;

  const listWhere = newest ? { ...baseWhere, id: { not: newest.id } } : baseWhere;

  const total = await prisma.article.count({ where: listWhere });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const articles = await prisma.article.findMany({
    where: listWhere,
    orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }],
    skip: (safePage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { category: { select: { slug: true, nameFa: true } } },
  });

  const categoryChips = categories.map((category) => ({
    slug: category.slug,
    nameFa: category.nameFa,
    count: category._count.articles,
  }));

  const unknownCategory = Boolean(catSlug) && !activeCategory;
  const heading = activeCategory
    ? activeCategory.nameFa
    : unknownCategory
      ? 'دستهٔ انتخابی پیدا نشد'
      : 'تازه‌ترین نوشته‌ها';

  return (
    <>
      <section className="relative overflow-hidden border-b border-brand-line bg-gradient-to-l from-[#FDF3E6] via-[#FAFAF8] to-[#FDEEF4]">
        <div className="pointer-events-none absolute -start-20 -top-24 size-64 rounded-full bg-white/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 end-6 size-64 rounded-full bg-[#F8DDE7]/60 blur-3xl" />
        <div className="shell relative py-10 md:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">
              <Sparkles className="size-3.5" />
              مجله آرومیست
            </p>
            <h1 className="mt-3 text-[26px] font-bold leading-[1.55] text-brand-ink md:text-[40px] md:leading-[1.4]">
              دنیای رایحه‌ها را <span className="text-brand-deep">بخوانید</span>، نه فقط بو بکشید
            </h1>
            <p className="mt-3 max-w-xl text-[12.5px] leading-7 text-[#5a5a5a] md:text-[13.5px]">
              آموزش عطرشناسی، راهنمای خرید، معرفی هرم بویایی و نگهداری از عطر؛ نوشته‌های تیم آرومیست برای
              اینکه انتخاب بعدی‌تان آگاهانه و بی‌پشیمانی باشد.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link href="/discovery" className="btn btn-primary">
                عطر مناسب من را پیدا کن
              </Link>
              <Link href="/shop" className="btn btn-outline">
                مشاهده فروشگاه
              </Link>
            </div>
          </div>

          <dl className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-brand-line/80 pt-5">
            <div className="flex items-baseline gap-2">
              <dt className="text-[11px] text-brand-muted">مقاله منتشرشده</dt>
              <dd className="text-[15px] font-bold text-brand-ink num">{toFaDigits(totalPublished)}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="text-[11px] text-brand-muted">دسته‌بندی موضوعی</dt>
              <dd className="text-[15px] font-bold text-brand-ink num">{toFaDigits(categories.length)}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="text-[11px] text-brand-muted">به‌روزرسانی</dt>
              <dd className="text-[13px] font-bold text-brand-ink">هفتگی</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="shell py-8 md:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">{heading}</h2>
          <span className="text-[11px] text-brand-muted num">
            {toFaDigits(total)} مقاله در این بخش
          </span>
        </div>

        <div className="mt-4">
          <CategoryChips
            categories={categoryChips}
            activeSlug={activeCategory?.slug}
            totalCount={totalPublished}
          />
        </div>

        {featured && (
          <div className="mt-6">
            <ArticleCard
              article={{
                slug: featured.slug,
                titleFa: featured.titleFa,
                excerpt: featured.excerpt,
                coverImage: featured.coverImage,
                author: featured.author,
                readingTime: featured.readingTime,
                publishedAt: featured.publishedAt,
                category: featured.category,
              }}
              featured
            />
          </div>
        )}

        {articles.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={{
                  slug: article.slug,
                  titleFa: article.titleFa,
                  excerpt: article.excerpt,
                  coverImage: article.coverImage,
                  author: article.author,
                  readingTime: article.readingTime,
                  publishedAt: article.publishedAt,
                  category: article.category,
                }}
              />
            ))}
          </div>
        ) : (
          !featured && (
            <div className="mt-6 rounded-[20px] border border-dashed border-brand-line bg-white p-8 text-center md:p-12">
              <BookOpen className="mx-auto size-8 text-brand-gold" />
              <p className="mt-3 text-[13.5px] font-bold text-brand-ink">
                {unknownCategory
                  ? 'دسته‌بندی‌ای با این نشانی در مجله وجود ندارد'
                  : activeCategory
                    ? `در دستهٔ «${activeCategory.nameFa}» هنوز مقاله‌ای منتشر نشده است`
                    : 'هنوز مقاله‌ای در مجله منتشر نشده است'}
              </p>
              <p className="mx-auto mt-2 max-w-md text-[12px] leading-6 text-brand-muted">
                تیم تحریریهٔ آرومیست در حال آماده‌سازی نوشته‌های تازه است. تا آن زمان می‌توانید از ابزار «عطر
                مناسب من» استفاده کنید.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Link href="/magazine" className="btn btn-outline">
                  دیدن همه مقالات
                </Link>
                <Link href="/discovery" className="btn btn-primary">
                  عطر مناسب من
                </Link>
              </div>
            </div>
          )
        )}

        <MagazinePagination
          page={safePage}
          totalPages={totalPages}
          basePath="/magazine"
          categorySlug={activeCategory?.slug}
        />
      </section>

      <section className="shell pb-12">
        <div className="relative overflow-hidden rounded-[24px] border border-[#F1E3CB] bg-gradient-to-l from-[#FDEEF4] via-[#FDF3E6] to-[#FFF6EA] p-6 md:p-10">
          <div className="pointer-events-none absolute -start-10 -top-16 size-56 rounded-full bg-white/60 blur-2xl" />
          <div className="relative flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow">
                <Sparkles className="size-3.5" />
                عطر مناسب من
              </p>
              <h2 className="mt-2 text-[18px] font-bold leading-8 text-brand-ink md:text-[22px]">
                هنوز مطمئن نیستید کدام رایحه برای شماست؟
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-7 text-[#5a5a5a]">
                در هشت گام کوتاه سلیقه، فصل، مناسبت و بودجه‌تان را بگویید تا از میان عطرهای موجود فروشگاه،
                نزدیک‌ترین رایحه‌ها را پیشنهاد کنیم.
              </p>
            </div>
            <Link href="/discovery" className="btn btn-dark shrink-0">
              شروع آزمون سلیقه
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
