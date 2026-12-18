import type { Metadata } from 'next';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { CartDrawer } from '@/components/site/CartDrawer';
import { MobileTabBar } from '@/components/site/MobileTabBar';

export const metadata: Metadata = {
  description:
    'مجله تخصصی عطر آرومیست: آموزش عطرشناسی، راهنمای خرید عطر، معرفی نُت‌های بویایی، عطرهای فصلی و نگهداری از رایحه.',
};

export default function MagazineLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh] pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">{children}</main>
      <Footer />
      <CartDrawer />
      <MobileTabBar />
    </>
  );
}
