import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { CARD_PRODUCT_SELECT, toCardProduct } from '@/lib/product-view';
import { ProductCard } from '@/components/product/ProductCard';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'علاقه‌مندی‌های من',
  robots: { index: false, follow: false },
};

export default async function WishlistPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="shell pb-12">
        <Breadcrumbs items={[{ label: 'علاقه‌مندی‌ها' }]} />
        <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-brand-line bg-white py-16 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-[#FBF3E6]">
            <Heart className="size-7 text-brand-orange" />
          </div>
          <p className="mt-3 text-sm font-bold">برای ذخیره علاقه‌مندی‌ها وارد شوید</p>
          <p className="mt-1 max-w-sm text-[12px] leading-6 text-brand-muted">
            با ورود به حساب کاربری، عطرهای مورد علاقه‌تان برای همیشه در این صفحه می‌مانند.
          </p>
          <Link href="/login?next=/wishlist" className="btn btn-primary mt-4">
            ورود / ثبت‌نام
          </Link>
        </div>
      </div>
    );
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    select: { product: { select: CARD_PRODUCT_SELECT } },
  });

  const cards = favorites.map((f) => toCardProduct(f.product));

  return (
    <div className="shell pb-12">
      <Breadcrumbs items={[{ label: 'علاقه‌مندی‌ها' }]} />
      <header className="mb-5">
        <p className="eyebrow">لیست شخصی شما</p>
        <h1 className="mt-1 text-xl font-bold md:text-2xl">علاقه‌مندی‌های من</h1>
      </header>

      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-brand-line bg-white py-16 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-[#FBF3E6]">
            <Heart className="size-7 text-brand-orange" />
          </div>
          <p className="mt-3 text-sm font-bold">هنوز عطری را نشان نکرده‌اید</p>
          <p className="mt-1 max-w-sm text-[12px] leading-6 text-brand-muted">
            روی آیکون قلب هر محصول بزنید تا اینجا ذخیره شود.
          </p>
          <Link href="/shop" className="btn btn-primary mt-4">
            مشاهده فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {cards.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
