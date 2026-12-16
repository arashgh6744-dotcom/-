import type { Metadata, Viewport } from 'next';
import './globals.css';
import { StoreProvider } from '@/components/providers/StoreProvider';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'آرومیست | بوتیک آنلاین عطر و رایحه',
    template: '%s | آرومیست',
  },
  description:
    'آرومیست، بوتیک آنلاین عطرهای اورجینال؛ کشف رایحه‌های زنانه، مردانه و مشترک از برندهای شنل، دیور، تام فورد، کرید و دیگر خانه‌های عطرسازی جهان.',
  keywords: ['عطر', 'ادکلن', 'عطر اورجینال', 'آرومیست', 'خرید عطر', 'رایحه'],
  openGraph: {
    title: 'آرومیست | هنر انتخاب رایحه‌ای ماندگار',
    description: 'کشف و خرید عطرهای اورجینال با ضمانت اصالت.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#F49A16',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-brand-canvas font-sans text-brand-ink antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
