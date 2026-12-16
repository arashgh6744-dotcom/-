'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogIn,
  Menu,
  Phone,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { SearchBox } from './SearchBox';
import { useStore } from '@/components/providers/StoreProvider';
import {
  MEGA_CONCENTRATIONS,
  MEGA_FAMILIES,
  MEGA_GENDERS,
  MEGA_OCCASIONS,
  MEGA_PRICES,
  MEGA_SEASONS,
  NAV_LINKS,
} from '@/lib/nav';
import { toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';

type HeaderUser = { name: string; role: 'ADMIN' | 'CUSTOMER' } | null;

function MegaColumn({
  title,
  items,
}: {
  title: string;
  items: readonly { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-bold text-brand-deep">{title}</p>
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i.href + i.label}>
            <Link
              href={i.href}
              className="block rounded-lg px-1.5 py-1 text-[12.5px] text-[#4a4a4a] transition hover:bg-[#FBF3E6] hover:text-brand-deep"
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HeaderClient({
  user,
  shippingNote,
  phone,
}: {
  user: HeaderUser;
  shippingNote: string;
  phone: string;
}) {
  const pathname = usePathname();
  const { cartCount, favorites, setCartOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-[90] w-full">
      {/* announcement strip — collapses on scroll */}
      <div
        className={cn(
          'overflow-hidden bg-gradient-to-l from-brand-orange to-brand-deep text-white transition-all duration-300',
          scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100',
        )}
      >
        <div className="shell flex h-9 items-center justify-between text-[11px]">
          <span className="flex items-center gap-1.5">
            <Truck className="size-3.5" />
            {shippingNote}
          </span>
          <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="hidden items-center gap-1.5 sm:flex">
            <Phone className="size-3.5" />
            پشتیبانی: <span className="num">{phone}</span>
          </a>
        </div>
      </div>

      <div
        className={cn(
          'border-b border-brand-line/70 bg-white/92 backdrop-blur-md transition-all duration-300',
          scrolled && 'shadow-[0_10px_30px_-24px_rgba(37,37,37,0.5)]',
        )}
      >
        <div className={cn('shell flex items-center gap-3 transition-all', scrolled ? 'h-16' : 'h-20')}>
          {/* logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="آرومیست، صفحه اصلی">
            <span className="flex flex-col leading-none">
              <span className="text-[19px] font-bold tracking-[0.32em] text-brand-ink md:text-[22px]">
                AROMIST
              </span>
              <span className="mt-1 text-[9px] tracking-[0.18em] text-brand-gold">
                THE ART OF FRAGRANCE
              </span>
            </span>
            <span className="mt-[-10px] size-1.5 rounded-full bg-brand-orange" />
          </Link>

          <div className="mx-auto hidden w-full max-w-xl md:block">
            <SearchBox />
          </div>

          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <Link
              href={user ? '/account' : '/login'}
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-brand-ink transition hover:bg-[#F5F2EC] sm:flex"
            >
              <User className="size-4" />
              {user ? user.name.split(' ')[0] : 'ورود / ثبت‌نام'}
            </Link>
            {user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                aria-label="پنل مدیریت"
                className="hidden size-9 place-items-center rounded-full text-brand-ink transition hover:bg-[#F5F2EC] sm:grid"
              >
                <LayoutDashboard className="size-4" />
              </Link>
            )}
            <Link
              href="/wishlist"
              aria-label="علاقه‌مندی‌ها"
              className="relative grid size-9 place-items-center rounded-full text-brand-ink transition hover:bg-[#F5F2EC]"
            >
              <Heart className="size-4" />
              {favorites.length > 0 && (
                <span className="absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-brand-orange text-[9px] font-bold text-[#1f1a12] num">
                  {toFaDigits(favorites.length)}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="سبد خرید"
              className="relative grid size-9 place-items-center rounded-full text-brand-ink transition hover:bg-[#F5F2EC]"
            >
              <ShoppingBag className="size-4" />
              {cartCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-brand-orange text-[9px] font-bold text-[#1f1a12] num">
                  {toFaDigits(cartCount)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="منو"
              className="grid size-9 place-items-center rounded-full text-brand-ink transition hover:bg-[#F5F2EC] md:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>

        {/* main navigation row */}
        <nav
          className="hidden border-t border-brand-line/60 md:block"
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="shell flex h-11 items-center gap-1 overflow-x-auto hide-scrollbar">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href.split('?')[0]);
              return (
                <div
                  key={item.label}
                  className="relative shrink-0"
                  onMouseEnter={() => setMegaOpen('mega' in item && !!item.mega)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-medium transition',
                      active
                        ? 'bg-[#FBF3E6] text-brand-deep'
                        : 'text-[#3f3f3f] hover:bg-[#F7F4EE] hover:text-brand-deep',
                    )}
                  >
                    {item.label}
                    {'mega' in item && item.mega && <ChevronDown className="size-3" />}
                  </Link>
                </div>
              );
            })}
          </div>

          {/* mega menu */}
          {megaOpen && (
            <div
              className="absolute inset-x-0 top-full border-t border-brand-line bg-white shadow-lift animate-fade-in"
              onMouseEnter={() => setMegaOpen(true)}
            >
              <div className="shell grid grid-cols-2 gap-6 py-6 lg:grid-cols-6">
                <MegaColumn title="بر اساس جنسیت" items={MEGA_GENDERS} />
                <MegaColumn title="غلظت رایحه" items={MEGA_CONCENTRATIONS} />
                <MegaColumn title="خانواده بویایی" items={MEGA_FAMILIES.slice(0, 7)} />
                <MegaColumn title="مناسبت" items={MEGA_OCCASIONS} />
                <MegaColumn title="فصل" items={MEGA_SEASONS} />
                <div className="space-y-3">
                  <MegaColumn title="محدوده قیمت" items={MEGA_PRICES} />
                  <Link
                    href="/offers"
                    className="block rounded-2xl bg-gradient-to-l from-[#FCE3C0] to-[#F8DDE7] p-3 transition hover:brightness-[1.02]"
                  >
                    <p className="text-[11px] font-bold text-[#8a4b12]">پیشنهاد ویژه هفته</p>
                    <p className="mt-1 text-[12px] leading-5 text-[#5a3a1a]">
                      تا ۳۰٪ تخفیف روی رایحه‌های منتخب
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* mobile search */}
        <div className="shell pb-3 md:hidden">
          <SearchBox compact />
        </div>
      </div>

      {/* mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div
            className="absolute inset-0 bg-[#252525]/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 start-0 flex w-[86%] max-w-xs flex-col bg-white shadow-lift animate-fade-in">
            <div className="flex items-center justify-between border-b border-brand-line px-4 py-4">
              <span className="text-base font-bold tracking-[0.3em]">AROMIST</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="بستن منو"
                className="grid size-8 place-items-center rounded-full hover:bg-[#F3F1EC]"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              <ul className="space-y-0.5">
                {NAV_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="block rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#3a3a3a] transition hover:bg-[#FBF3E6]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="mt-4 px-3 text-[11px] font-bold text-brand-muted">دسته‌بندی‌ها</p>
              <div className="mt-1 flex flex-wrap gap-1.5 px-3">
                {[...MEGA_GENDERS, ...MEGA_SEASONS, ...MEGA_PRICES].map((i) => (
                  <Link key={i.href + i.label} href={i.href} className="chip">
                    {i.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="border-t border-brand-line p-4">
              {user ? (
                <Link href="/account" className="btn btn-dark w-full">
                  حساب کاربری من
                </Link>
              ) : (
                <Link href="/login" className="btn btn-primary w-full">
                  <LogIn className="size-4" />
                  ورود / ثبت‌نام
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
