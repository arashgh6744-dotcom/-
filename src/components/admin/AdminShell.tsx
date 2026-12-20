'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  Boxes,
  Download,
  ExternalLink,
  FileText,
  Images,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingBag,
  TicketPercent,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: Array<{ group: string; items: NavItem[] }> = [
  {
    group: 'اصلی',
    items: [{ href: '/admin', label: 'داشبورد', icon: LayoutDashboard }],
  },
  {
    group: 'فروش',
    items: [
      { href: '/admin/orders', label: 'سفارش‌ها', icon: ShoppingBag },
      { href: '/admin/customers', label: 'مشتریان', icon: Users },
      { href: '/admin/inventory', label: 'موجودی انبار', icon: Boxes },
    ],
  },
  {
    group: 'کاتالوگ',
    items: [
      { href: '/admin/products', label: 'محصولات', icon: Package },
      { href: '/admin/brands', label: 'برندها', icon: Award },
      { href: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Layers },
    ],
  },
  {
    group: 'بازاریابی',
    items: [
      { href: '/admin/discounts', label: 'کدهای تخفیف', icon: TicketPercent },
      { href: '/admin/reviews', label: 'نظرات مشتریان', icon: MessageSquareQuote },
      { href: '/admin/content', label: 'محتوای صفحه اصلی', icon: Images },
    ],
  },
  {
    group: 'محتوا و تنظیمات',
    items: [
      { href: '/admin/articles', label: 'مقالات', icon: FileText },
      { href: '/admin/settings', label: 'تنظیمات فروشگاه', icon: Settings },
      { href: '/go-live', label: 'فایل‌های خروجی وردپرس', icon: Download },
    ],
  },
];

function pageTitle(pathname: string): string {
  for (const group of NAV) {
    for (const item of group.items) {
      if (item.href !== '/admin' && pathname.startsWith(item.href)) return item.label;
    }
  }
  if (pathname === '/admin') return 'داشبورد';
  return 'پنل مدیریت';
}

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const title = pageTitle(pathname);

  return (
    <div className="min-h-screen bg-brand-canvas">
      {/* mobile overlay */}
      {open && (
        <button
          aria-label="بستن منو"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-40 flex w-[240px] flex-col border-l border-brand-line bg-white transition-transform duration-200 md:translate-x-0',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center gap-2.5 border-b border-brand-line px-5 py-4">
          <span className="grid size-9 place-items-center rounded-full bg-brand-ink text-sm font-black text-brand-gold">
            A
          </span>
          <div className="leading-tight">
            <p className="text-sm font-black tracking-widest text-brand-ink">AROMIST</p>
            <p className="text-[10px] text-brand-muted">پنل مدیریت فروشگاه</p>
          </div>
        </div>

        <nav className="hide-scrollbar flex-1 overflow-y-auto px-3 py-4">
          {NAV.map((group) => (
            <div key={group.group} className="mb-5">
              <p className="mb-1.5 px-3 text-[10px] font-bold tracking-wide text-brand-muted">
                {group.group}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors',
                          active
                            ? 'bg-[#FFF5E6] font-bold text-brand-deep'
                            : 'text-brand-ink/75 hover:bg-brand-canvas hover:text-brand-ink',
                        )}
                      >
                        <item.icon size={17} className={active ? 'text-brand-orange' : ''} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-brand-line px-4 py-3">
          <p className="truncate text-xs font-bold text-brand-ink">{adminName}</p>
          <p className="truncate text-[10px] text-brand-muted">{adminEmail}</p>
        </div>
      </aside>

      <div className="md:pr-[240px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-brand-line bg-white/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="باز کردن منو"
              className="btn btn-ghost !p-2 md:hidden"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-sm font-bold text-brand-ink md:text-base">{title}</h1>
          </div>
          <Link
            href="/"
            target="_blank"
            className="btn btn-outline !px-3.5 !py-2 text-xs md:text-xs"
          >
            <ExternalLink size={14} />
            مشاهده فروشگاه
          </Link>
        </header>
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}