import type { Metadata } from 'next';
import { ShopView } from '@/components/shop/ShopView';
import type { RawParams } from '@/lib/shop-query';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'پیشنهادهای ویژه و تخفیف‌ها',
  description: 'عطرهای اورجینال دارای تخفیف در آرومیست؛ فرصت محدود روی رایحه‌های منتخب.',
  alternates: { canonical: '/offers' },
};

export default async function OffersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  return (
    <ShopView
      params={{ sort: 'discount', ...params }}
      basePath="/offers"
      eyebrow="فرصت محدود"
      title="پیشنهادهای ویژه"
      description="رایحه‌های منتخب با تخفیف واقعی؛ قیمت پیش از تخفیف و درصد تخفیف روی هر کارت نمایش داده می‌شود."
      crumbs={[{ label: 'تخفیف‌ها' }]}
      extraWhere={{ variants: { some: { compareAtPrice: { not: null }, isActive: true } } }}
    />
  );
}
