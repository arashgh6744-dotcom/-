import type { Metadata } from 'next';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { CartDrawer } from '@/components/site/CartDrawer';

export const metadata: Metadata = {
  description:
    'آزمون انتخاب عطر آرومیست: در هشت گام کوتاه سلیقه، فصل، مناسبت، ماندگاری و بودجه‌تان را بگویید و پیشنهاد رایحه بگیرید.',
};

export default function DiscoveryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}
