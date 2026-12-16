import type { Metadata } from 'next';
import { ShopView } from '@/components/shop/ShopView';
import type { RawParams } from '@/lib/shop-query';
import { single } from '@/lib/shop-query';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const q = single(params.q) ?? '';
  return {
    title: q ? `نتایج جستجو برای «${q}»` : 'جستجوی عطر',
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  const q = single(params.q) ?? '';

  return (
    <ShopView
      params={params}
      basePath="/search"
      eyebrow="جستجو"
      title={q ? `نتایج جستجو برای «${q}»` : 'همه محصولات'}
      description="می‌توانید نتایج را با فیلترهای سمت راست دقیق‌تر کنید."
      crumbs={[{ label: 'فروشگاه', href: '/shop' }, { label: 'جستجو' }]}
    />
  );
}
