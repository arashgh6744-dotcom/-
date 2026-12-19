'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  MapPin,
  UserRound,
  MessageSquareQuote,
  ShieldCheck,
  LogOut,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: '/account', label: 'نمای کلی', icon: LayoutDashboard, exact: true },
  { href: '/account/orders', label: 'سفارش‌های من', icon: Package },
  { href: '/account/addresses', label: 'آدرس‌ها', icon: MapPin },
  { href: '/account/profile', label: 'اطلاعات حساب', icon: UserRound },
  { href: '/account/reviews', label: 'نظرهای من', icon: MessageSquareQuote },
  { href: '/account/security', label: 'امنیت حساب', icon: ShieldCheck },
];

export function AccountNav({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (item: (typeof NAV_ITEMS)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const linkClasses = (active: boolean) =>
    cn(
      'flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition',
      active
        ? 'bg-brand-ink text-[#FFF8EC] shadow-soft'
        : 'text-brand-muted hover:bg-brand-cream hover:text-brand-ink',
    );

  return (
    <>
      {/* Mobile — horizontal scroll tabs */}
      <nav className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" aria-label="منوی حساب کاربری">
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className={linkClasses(isActive(item))}>
            <item.icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        ))}
        <button type="button" onClick={onLogout} disabled={loggingOut} className={linkClasses(false)}>
          {loggingOut ? <Loader2 className="size-4 shrink-0 animate-spin" /> : <LogOut className="size-4 shrink-0" />}
          خروج
        </button>
      </nav>

      {/* Desktop — sticky sidebar */}
      <aside className="hidden lg:block">
        <div className="card sticky top-8 flex flex-col gap-1 p-3">
          <p className="px-4 pb-2 pt-1 text-xs font-semibold text-brand-muted">حساب کاربری</p>
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={linkClasses(isActive(item))}>
              <item.icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          ))}
          <div className="my-2 h-px bg-brand-line" />
          <p className="truncate px-4 pb-2 text-xs text-brand-muted">ورود با: {name}</p>
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold text-brand-red transition hover:bg-rose-50"
          >
            {loggingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
            خروج از حساب
          </button>
        </div>
      </aside>
    </>
  );
}