import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { MobileTabBar } from '@/components/site/MobileTabBar';
import { AccountNav } from './AccountNav';

export const dynamic = 'force-dynamic';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account');

  return (
    <div className="min-h-screen bg-brand-canvas">
      <header className="border-b border-brand-line bg-white">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-brand-ink text-base font-bold text-brand-gold">
              آ
            </span>
            <span className="text-lg font-bold text-brand-ink">آرومیست</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-brand-muted sm:block">سلام، {user.name}</span>
            <Link
              href="/"
              className="flex items-center gap-1.5 font-semibold text-brand-deep transition hover:text-brand-orange"
            >
              <ShoppingBag className="size-4" />
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </header>

      <div className="shell py-6 pb-[calc(88px+env(safe-area-inset-bottom))] lg:py-10 lg:pb-10">
        <div className="grid gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:gap-8">
          <AccountNav name={user.name} />
          <main className="min-w-0 animate-fade-up">{children}</main>
        </div>
      </div>

      <MobileTabBar />
    </div>
  );
}
