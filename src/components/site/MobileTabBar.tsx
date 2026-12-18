'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Home, ShoppingBag, Store, UserRound } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: 'خانه', icon: Home, match: (path: string) => path === '/' },
  { href: '/shop', label: 'فروشگاه', icon: Store, match: (path: string) => path.startsWith('/shop') },
  {
    href: '/discovery',
    label: 'راهنمای عطر',
    icon: Compass,
    match: (path: string) => path.startsWith('/discovery'),
    featured: true,
  },
  {
    href: '/cart',
    label: 'سبد خرید',
    icon: ShoppingBag,
    match: (path: string) => path.startsWith('/cart') || path.startsWith('/checkout'),
  },
  {
    href: '/account',
    label: 'حساب کاربری',
    icon: UserRound,
    match: (path: string) => path.startsWith('/account') || path.startsWith('/login'),
  },
] as const;

export function MobileTabBar() {
  const pathname = usePathname();
  const { cartCount } = useStore();

  return (
    <nav
      aria-label="ناوبری موبایل"
      className="fixed inset-x-0 bottom-0 z-[95] border-t border-brand-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          const featured = 'featured' in tab && tab.featured;
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className="relative flex flex-col items-center gap-1 px-1 py-2"
              >
                <span
                  className={cn(
                    'relative grid place-items-center rounded-2xl transition',
                    featured ? 'size-11 -mt-4 shadow-lift' : 'size-9',
                    featured
                      ? active
                        ? 'bg-gradient-to-br from-brand-orange to-brand-deep text-white'
                        : 'bg-gradient-to-br from-[#FFF4E4] to-[#FBE3C8] text-brand-deep'
                      : active
                        ? 'bg-[#FBF3E6] text-brand-deep'
                        : 'text-[#6b6b6b]',
                  )}
                >
                  <Icon className={featured ? 'size-[22px]' : 'size-[21px]'} strokeWidth={1.7} />
                  {tab.href === '/cart' && cartCount > 0 && (
                    <span className="absolute -end-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-brand-orange px-1 text-[9px] font-bold leading-4 text-[#1f1a12] num">
                      {toFaDigits(cartCount)}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    'text-[10px] leading-4',
                    active ? 'font-bold text-brand-deep' : 'font-medium text-[#6b6b6b]',
                  )}
                >
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
