import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { CartDrawer } from '@/components/site/CartDrawer';
import { InfoBand } from './_components/InfoBand';

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">
        <InfoBand />
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
