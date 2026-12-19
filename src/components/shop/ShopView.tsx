import Link from 'next/link';
import { SearchX } from 'lucide-react';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { buildShopQuery, buildQueryString, runShopQuery, type RawParams } from '@/lib/shop-query';
import { FilterPanel, MobileFilterButton } from './FilterPanel';
import { ShopToolbar } from './ShopToolbar';

const ACTIVE_FILTER_KEYS = [
  'gender',
  'brand',
  'conc',
  'family',
  'notes',
  'season',
  'occasion',
  'longevity',
  'sillage',
  'volume',
  'avail',
  'min',
  'max',
  'price',
  'q',
];
import { ProductCard } from '@/components/product/ProductCard';
import { Breadcrumbs, type Crumb } from '@/components/site/Breadcrumbs';
import { toFaDigits } from '@/lib/persian';

export async function ShopView({
  params,
  title,
  description,
  crumbs,
  extraWhere,
  basePath,
  eyebrow,
}: {
  params: RawParams;
  title: string;
  description?: string;
  crumbs: Crumb[];
  extraWhere?: Prisma.ProductWhereInput;
  basePath: string;
  eyebrow?: string;
}) {
  const query = buildShopQuery(params, extraWhere);

  const [brands, families, notes, result] = await Promise.all([
    prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { slug: true, nameFa: true, _count: { select: { products: true } } },
    }),
    prisma.fragranceFamily.findMany({ orderBy: { sortOrder: 'asc' }, select: { slug: true, nameFa: true } }),
    prisma.fragranceNote.findMany({
      orderBy: { products: { _count: 'desc' } },
      take: 40,
      select: { slug: true, nameFa: true },
    }),
    runShopQuery(prisma, query),
  ]);

  const options = {
    brands: brands.map((b) => ({ slug: b.slug, nameFa: b.nameFa, count: b._count.products })),
    families,
    notes,
  };

  const activeCount = ACTIVE_FILTER_KEYS.reduce((sum, key) => {
    const raw = params[key];
    if (!raw) return sum;
    const values = Array.isArray(raw) ? raw : raw.split(',');
    return sum + values.filter(Boolean).length;
  }, 0);

  const pageHref = (page: number) => `${basePath}${buildQueryString(params, { page: page > 1 ? String(page) : undefined })}`;

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={crumbs} />

      <header className="mb-5">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-1 text-xl font-bold md:text-2xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-3xl text-[12.5px] leading-6 text-brand-muted">{description}</p>
        )}
      </header>

      <div className="flex items-start gap-6">
        <aside className="sticky top-28 hidden max-h-[calc(100vh-8rem)] w-[252px] shrink-0 overflow-y-auto rounded-[18px] border border-brand-line bg-brand-surface p-4 lg:block">
          <FilterPanel options={options} />
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[16px] border border-brand-line bg-brand-surface px-3 py-2.5">
            <MobileFilterButton activeCount={activeCount}>
              <FilterPanel options={options} />
            </MobileFilterButton>
            <div className="min-w-0 flex-1">
              <ShopToolbar
                total={result.total}
                labels={{
                  brands: Object.fromEntries(options.brands.map((b) => [b.slug, b.nameFa])),
                  families: Object.fromEntries(options.families.map((f) => [f.slug, f.nameFa])),
                  notes: Object.fromEntries(options.notes.map((n) => [n.slug, n.nameFa])),
                }}
              />
            </div>
          </div>

          {result.cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[18px] border border-dashed border-brand-line bg-brand-surface py-16 text-center">
              <div className="grid size-14 place-items-center rounded-full bg-[#FBF3E6]">
                <SearchX className="size-6 text-brand-orange" />
              </div>
              <p className="mt-3 text-sm font-bold">محصولی با این فیلترها پیدا نشد</p>
              <p className="mt-1 max-w-sm text-[12px] leading-6 text-brand-muted">
                فیلترها را ساده‌تر کنید یا عبارت جستجو را تغییر دهید تا نتایج بیشتری ببینید.
              </p>
              <Link href={basePath} className="btn btn-outline mt-4 text-xs">
                حذف همه فیلترها
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
              {result.cards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {result.pageCount > 1 && (
            <nav aria-label="صفحه‌بندی" className="mt-8 flex items-center justify-center gap-1.5">
              {result.page > 1 && (
                <Link href={pageHref(result.page - 1)} className="chip">
                  قبلی
                </Link>
              )}
              {Array.from({ length: result.pageCount }).map((_, i) => {
                const p = i + 1;
                if (
                  result.pageCount > 7 &&
                  p !== 1 &&
                  p !== result.pageCount &&
                  Math.abs(p - result.page) > 1
                ) {
                  if (p === 2 || p === result.pageCount - 1) {
                    return (
                      <span key={p} className="px-1 text-brand-muted">
                        …
                      </span>
                    );
                  }
                  return null;
                }
                return (
                  <Link
                    key={p}
                    href={pageHref(p)}
                    aria-current={p === result.page}
                    className={`chip num ${p === result.page ? 'chip-active' : ''}`}
                  >
                    {toFaDigits(p)}
                  </Link>
                );
              })}
              {result.page < result.pageCount && (
                <Link href={pageHref(result.page + 1)} className="chip">
                  بعدی
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
