import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { BottleArt } from '@/components/product/BottleArt';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'برندهای عطر | خانه‌های عطرسازی جهان',
  description:
    'فهرست کامل برندهای عطر موجود در آرومیست: شنل، دیور، گوچی، تام فورد، ورساچه، کرید، زر‌جوف و دیگر خانه‌های عطرسازی.',
  alternates: { canonical: '/brands' },
};

export default async function BrandsPage() {
  const brands = await prisma.brand.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    select: {
      slug: true,
      nameFa: true,
      nameEn: true,
      country: true,
      description: true,
      _count: { select: { products: true } },
    },
  });

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={[{ label: 'برندها' }]} />
      <header className="mb-6">
        <p className="eyebrow">خانه‌های عطرسازی</p>
        <h1 className="mt-1 text-xl font-bold md:text-2xl">برندهای آرومیست</h1>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-6 text-brand-muted">
          از خانه‌های تاریخی پاریس تا نیش‌های ایتالیایی؛ هر برند، زبان بویایی خودش را دارد.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {brands.map((b) => (
          <Link
            key={b.slug}
            href={`/brand/${b.slug}`}
            className="group flex flex-col overflow-hidden rounded-[20px] border border-brand-line bg-white transition hover:-translate-y-1 hover:border-[#F1E3CB] hover:shadow-lift"
          >
            <span className="flex h-28 items-center justify-center bg-gradient-to-br from-[#FFF7EC] to-[#FCE9F1]">
              <BottleArt seed={b.slug} compact bare className="h-[80%] w-16 transition duration-500 group-hover:scale-105" />
            </span>
            <span className="flex flex-1 flex-col p-3.5">
              <span className="text-[13px] font-bold">{b.nameFa}</span>
              <span className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-brand-muted" dir="ltr">
                {b.nameEn}
              </span>
              <span className="mt-2 line-clamp-2 text-[11px] leading-5 text-brand-muted">
                {b.description}
              </span>
              <span className="mt-auto pt-3 text-[11px] font-semibold text-brand-deep num">
                {toFaDigits(b._count.products)} محصول
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
