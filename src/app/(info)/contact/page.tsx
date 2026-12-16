import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { toEnDigits } from '@/lib/persian';
import { ContactForm } from '../_components/ContactForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'تماس با آرومیست — پشتیبانی، مشاورهٔ عطر و آدرس' },
  description:
    'راه‌های ارتباط با آرومیست: تلفن، ایمیل، آدرس دفتر مرکزی و ساعت پاسخ‌گویی؛ همچنین فرم تماس برای مشاورهٔ انتخاب عطر و پیگیری سفارش.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'تماس با آرومیست',
    description: 'مشاورهٔ انتخاب عطر، پیگیری سفارش و پاسخ به پرسش‌های شما.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/contact',
  },
};

function telHref(phone: string): string {
  const digits = toEnDigits(phone).replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

export default async function ContactPage() {
  const settings = await getSettings();
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;

  const cards = [
    {
      icon: Phone,
      title: 'تلفن پشتیبانی',
      value: settings.phone,
      href: telHref(settings.phone),
      hint: 'پاسخ‌گویی در ساعات کاری',
    },
    {
      icon: Mail,
      title: 'ایمیل',
      value: settings.email,
      href: `mailto:${settings.email}`,
      hint: 'پاسخ حداکثر تا یک روز کاری',
    },
    {
      icon: MapPin,
      title: 'دفتر مرکزی',
      value: settings.address,
      href: mapUrl,
      hint: 'مراجعهٔ حضوری با هماهنگی قبلی',
    },
    {
      icon: Clock,
      title: 'ساعت کاری',
      value: settings.workingHours,
      href: null,
      hint: 'جمعه‌ها و تعطیلات رسمی پاسخ‌گویی نداریم',
    },
  ];

  return (
    <>
      <section className="shell grid gap-6 py-8 md:py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {cards.map((card) => {
              const inner = (
                <>
                  <span className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
                    <card.icon className="size-4" />
                  </span>
                  <span className="mt-3 block text-[11px] text-brand-muted">{card.title}</span>
                  <span className="mt-1 block break-words text-[13px] font-bold leading-6 text-brand-ink">
                    {card.value}
                  </span>
                  <span className="mt-1 block text-[10.5px] leading-5 text-brand-muted">{card.hint}</span>
                </>
              );

              return card.href ? (
                <a
                  key={card.title}
                  href={card.href}
                  target={card.href.startsWith('http') ? '_blank' : undefined}
                  rel={card.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                  className="card block p-4 transition hover:-translate-y-0.5 hover:border-[#F1E3CB] hover:shadow-soft"
                >
                  {inner}
                </a>
              ) : (
                <div key={card.title} className="card p-4">
                  {inner}
                </div>
              );
            })}
          </div>

          <ContactForm />
        </div>

        <div className="space-y-4">
          <div className="card overflow-hidden">
            <div className="relative h-40 bg-[#F3EFE6]">
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    'linear-gradient(#E3DCCB 1px, transparent 1px), linear-gradient(90deg, #E3DCCB 1px, transparent 1px)',
                  backgroundSize: '26px 26px',
                }}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-[#F8DDE7]/40" />
              <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand-orange text-white shadow-glow">
                <MapPin className="size-5" />
              </span>
              <span className="absolute bottom-3 start-3 rounded-full bg-white/85 px-2 py-1 text-[10px] font-semibold text-brand-ink backdrop-blur">
                دفتر مرکزی آرومیست
              </span>
            </div>
            <div className="p-4">
              <p className="text-[12px] font-bold text-brand-ink">نشانی</p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">{settings.address}</p>
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-outline mt-3 w-full text-[12px]"
              >
                <MapPin className="size-4" />
                مشاهده روی نقشه
              </a>
              <p className="mt-2 text-[10.5px] leading-5 text-brand-muted">
                پیش از مراجعهٔ حضوری، برای هماهنگی با پشتیبانی تماس بگیرید.
              </p>
            </div>
          </div>

          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
              <MessageCircle className="size-3.5 text-brand-orange" />
              شبکه‌های اجتماعی
            </p>
            <p className="mt-1.5 text-[11px] leading-6 text-brand-muted">
              پیشنهادهای ویژه و معرفی رایحه‌های تازه را در شبکه‌های اجتماعی آرومیست دنبال کنید.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="اینستاگرام آرومیست"
                className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep transition hover:bg-brand-orange hover:text-white"
              >
                <Instagram className="size-4" />
              </a>
              <a
                href={settings.telegram}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="تلگرام آرومیست"
                className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep transition hover:bg-brand-orange hover:text-white"
              >
                <Send className="size-4" />
              </a>
              <a
                href={settings.whatsapp}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="واتس‌اپ آرومیست"
                className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep transition hover:bg-brand-orange hover:text-white"
              >
                <MessageCircle className="size-4" />
              </a>
            </div>
          </div>

          <div className="rounded-[20px] border border-brand-line bg-white p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
              <Truck className="size-3.5 text-brand-green" />
              شاید پاسخ شما اینجا باشد
            </p>
            <ul className="mt-2 space-y-1.5">
              {[
                { label: 'پرسش‌های متداول دربارهٔ سفارش و اصالت', href: '/faq' },
                { label: 'شرایط ارسال و زمان تحویل', href: '/shipping' },
                { label: 'شرایط بازگشت کالا', href: '/returns' },
                { label: 'عطر مناسب من — آزمون سلیقه', href: '/discovery' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[20px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF4E4] to-[#FBE3C8] p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#3d352a]">
              <Sparkles className="size-3.5 text-[#b98a2e]" />
              مشاورهٔ تخصصی عطر
            </p>
            <p className="mt-1.5 text-[11px] leading-6 text-[#6b5c45]">
              اگر بین دو عطر مردد هستید، سبک بویایی، فصل و بودجه‌تان را برای ما بنویسید؛ پیشنهاد دقیق‌تری
              دریافت می‌کنید.
            </p>
            <Link href="/discovery" className="btn btn-dark mt-3 w-full text-[12px]">
              شروع آزمون سلیقه
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
