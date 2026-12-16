import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ShopView } from '@/components/shop/ShopView';
import type { RawParams } from '@/lib/shop-query';

export const dynamic = 'force-dynamic';

const SPECIAL: Record<string, { where: Record<string, unknown>; description: string }> = {
  'gift-sets': { where: { isGiftSet: true }, description: 'ست‌های هدیه و بسته‌بندی‌های ویژه آرومیست.' },
  exclusive: { where: { isExclusive: true }, description: 'رایحه‌های کمیاب و دست‌نیافتنی برای علاقه‌مندان جدی عطر.' },
  'best-sellers': { where: { isBestSeller: true }, description: 'محبوب‌ترین رایحه‌ها بر اساس انتخاب مشتریان آرومیست.' },
  women: { where: { gender: 'WOMEN' }, description: 'رایحه‌های زنانه از برندهای منتخب جهان.' },
  men: { where: { gender: 'MEN' }, description: 'رایحه‌های مردانه برای هر سلیقه و هر فصل.' },
  unisex: { where: { gender: 'UNISEX' }, description: 'رایحه‌های مشترک که مرز جنسیت را پاک می‌کنند.' },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: 'دسته‌بندی یافت نشد' };
  return {
    title: `${category.nameFa} | خرید عطر اورجینال`,
    description: `خرید ${category.nameFa} اورجینال از آرومیست با ضمانت اصالت و ارسال سریع.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawParams>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const special = SPECIAL[slug];

  return (
    <ShopView
      params={query}
      basePath={`/category/${slug}`}
      eyebrow="دسته‌بندی"
      title={category.nameFa}
      description={special?.description ?? `مجموعه‌ای از ${category.nameFa} اورجینال با ضمانت اصالت.`}
      crumbs={[{ label: 'فروشگاه', href: '/shop' }, { label: category.nameFa }]}
      extraWhere={special ? (special.where as never) : { categoryId: category.id }}
    />
  );
}
