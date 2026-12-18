import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { CartDrawer } from '@/components/site/CartDrawer';
import { MobileTabBar } from '@/components/site/MobileTabBar';
import { InfoBand } from './_components/InfoBand';

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh] pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
        <InfoBand />
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <MobileTabBar />
    </>
  );
}
