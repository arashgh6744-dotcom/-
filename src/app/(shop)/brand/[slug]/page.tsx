import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ShopView } from '@/components/shop/ShopView';
import type { RawParams } from '@/lib/shop-query';
import { BottleArt } from '@/components/product/BottleArt';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await prisma.brand.findUnique({ where: { slug } });
  if (!brand) return { title: 'برند یافت نشد' };
  return {
    title: `عطرهای ${brand.nameFa} (${brand.nameEn})`,
    description:
      brand.description ??
      `خرید عطرهای اورجینال ${brand.nameFa} از آرومیست با ضمانت اصالت و ارسال سریع.`,
    alternates: { canonical: `/brand/${brand.slug}` },
  };
}

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawParams>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const brand = await prisma.brand.findUnique({
    where: { slug },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) notFound();

  return (
    <>
      <div className="shell pt-6">
        <div className="relative overflow-hidden rounded-[24px] border border-brand-line bg-gradient-to-l from-[#FFF6EA] via-[#FDF3E6] to-[#FDEEF4] p-5 md:p-8">
          <div className="absolute -end-10 -top-16 size-56 rounded-full bg-white/50 blur-2xl" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="grid size-20 shrink-0 place-items-center rounded-2xl border border-white bg-white/70 p-2">
              <BottleArt seed={brand.slug} compact bare className="h-full w-full" />
            </span>
            <div className="min-w-0">
              <p className="eyebrow">خانه عطرسازی</p>
              <h1 className="mt-1 text-xl font-bold md:text-2xl">{brand.nameFa}</h1>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-brand-muted" dir="ltr">
                {brand.nameEn}
              </p>
              {brand.country && (
                <p className="mt-1 text-[11.5px] text-brand-muted">کشور سازنده: {brand.country}</p>
              )}
            </div>
          </div>
          {brand.description && (
            <p className="relative mt-4 max-w-3xl text-[12.5px] leading-6 text-[#555]">
              {brand.description}
            </p>
          )}
        </div>
      </div>

      <ShopView
        params={query}
        basePath={`/brand/${slug}`}
        title={`عطرهای ${brand.nameFa}`}
        crumbs={[{ label: 'برندها', href: '/brands' }, { label: brand.nameFa }]}
        extraWhere={{ brandId: brand.id }}
      />

      <div className="shell pb-10">
        <Link href="/brands" className="btn btn-outline text-xs">
          مشاهده همه برندها
        </Link>
      </div>
    </>
  );
}
