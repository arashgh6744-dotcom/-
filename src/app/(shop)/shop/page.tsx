import type { Metadata } from 'next';
import { ShopView } from '@/components/shop/ShopView';
import type { RawParams } from '@/lib/shop-query';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'فروشگاه عطر | خرید عطر اورجینال',
  description:
    'همه عطرهای اورجینال آرومیست با فیلتر بر اساس جنسیت، برند، خانواده بویایی، نُت‌ها، ماندگاری، پخش بو، حجم و قیمت.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await searchParams;
  return (
    <ShopView
      params={params}
      basePath="/shop"
      eyebrow="کلکسیون آرومیست"
      title="همه عطرها"
      description="با فیلترهای دقیق، از میان رایحه‌های اورجینال، عطری را پیدا کنید که با پوست و شخصیت شما هم‌خوانی دارد."
      crumbs={[{ label: 'فروشگاه' }]}
    />
  );
}
