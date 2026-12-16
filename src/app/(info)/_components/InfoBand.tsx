'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const PAGES: Record<string, { title: string; subtitle: string }> = {
  '/about': {
    title: 'درباره آرومیست',
    subtitle:
      'از یک ایدهٔ ساده شروع کردیم: خرید عطر نباید شانسی باشد. داستان ما، ارزش‌هایمان و روشی که برای انتخاب رایحه داریم.',
  },
  '/contact': {
    title: 'تماس با ما',
    subtitle:
      'تیم پشتیبانی آرومیست شنبه تا پنجشنبه پاسخگوی شماست؛ برای مشاورهٔ انتخاب عطر، پیگیری سفارش یا هر پرسش دیگری در ارتباط باشید.',
  },
  '/faq': {
    title: 'پرسش‌های متداول',
    subtitle:
      'پاسخ روشن به پرتکرارترین پرسش‌ها دربارهٔ اصالت کالا، سفارش، ارسال، بازگشت و انتخاب عطر.',
  },
  '/shipping': {
    title: 'شرایط ارسال',
    subtitle:
      'روش‌های ارسال، زمان تحویل، هزینه‌ها و نکته‌های بسته‌بندی عطر؛ همه‌چیز پیش از ثبت سفارش.',
  },
  '/returns': {
    title: 'شرایط بازگشت کالا',
    subtitle: 'اگر رایحه آن‌طور که انتظار داشتید نبود، مسیر بازگشت روشن و بدون ابهام است.',
  },
  '/privacy': {
    title: 'حریم خصوصی',
    subtitle: 'چه اطلاعاتی از شما نگه می‌داریم، چرا، و چگونه از آن محافظت می‌کنیم.',
  },
  '/terms': {
    title: 'قوانین و مقررات',
    subtitle: 'شرایط استفاده از فروشگاه آرومیست، ثبت سفارش، پرداخت و مسئولیت‌ها.',
  },
};

const QUICK_LINKS = [
  { label: 'درباره ما', href: '/about' },
  { label: 'تماس با ما', href: '/contact' },
  { label: 'پرسش‌های متداول', href: '/faq' },
  { label: 'شرایط ارسال', href: '/shipping' },
  { label: 'بازگشت کالا', href: '/returns' },
  { label: 'حریم خصوصی', href: '/privacy' },
  { label: 'قوانین و مقررات', href: '/terms' },
];

export function InfoBand() {
  const pathname = usePathname() ?? '';
  const page = PAGES[pathname] ?? { title: 'آرومیست', subtitle: '' };

  return (
    <section className="relative overflow-hidden border-b border-brand-line bg-gradient-to-l from-[#FDF3E6] via-[#FAFAF8] to-[#FDEEF4]">
      <div className="pointer-events-none absolute -start-20 -top-24 size-64 rounded-full bg-white/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 end-6 size-56 rounded-full bg-[#F8DDE7]/60 blur-3xl" />

      <div className="shell relative py-8 md:py-12">
        <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-1 text-[11px] text-brand-muted">
          <Link href="/" className="transition hover:text-brand-deep">
            خانه
          </Link>
          <ChevronLeft className="size-3 shrink-0" />
          <span className="text-brand-ink">{page.title}</span>
        </nav>

        <p className="eyebrow mt-4">
          <Sparkles className="size-3.5" />
          آرومیست
        </p>
        <h1 className="mt-2 text-[24px] font-bold leading-[1.6] text-brand-ink md:text-[36px] md:leading-[1.45]">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="mt-2.5 max-w-2xl text-[12.5px] leading-7 text-[#5a5a5a] md:text-[13.5px]">
            {page.subtitle}
          </p>
        )}

        <div className="hide-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn('chip shrink-0', pathname === link.href && 'chip-active')}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
