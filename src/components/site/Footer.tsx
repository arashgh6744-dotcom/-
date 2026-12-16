import Link from 'next/link';
import { BadgeCheck, Instagram, Lock, MessageCircle, Phone, RotateCcw, Send, Truck } from 'lucide-react';
import { NewsletterForm } from './NewsletterForm';
import { getSettings } from '@/lib/settings';

const SHOP_LINKS = [
  { label: 'همه عطرها', href: '/shop' },
  { label: 'عطر زنانه', href: '/shop?gender=WOMEN' },
  { label: 'عطر مردانه', href: '/shop?gender=MEN' },
  { label: 'عطر مشترک', href: '/shop?gender=UNISEX' },
  { label: 'عطرهای خاص', href: '/shop?avail=exclusive' },
  { label: 'تخفیف‌ها', href: '/offers' },
];

const HELP_LINKS = [
  { label: 'راهنمای خرید', href: '/faq' },
  { label: 'شرایط ارسال', href: '/shipping' },
  { label: 'شرایط بازگشت کالا', href: '/returns' },
  { label: 'پرسش‌های متداول', href: '/faq' },
  { label: 'پیگیری سفارش', href: '/account/orders' },
  { label: 'تماس با ما', href: '/contact' },
];

const ABOUT_LINKS = [
  { label: 'درباره آرومیست', href: '/about' },
  { label: 'مجله عطر', href: '/magazine' },
  { label: 'عطر مناسب من', href: '/discovery' },
  { label: 'حریم خصوصی', href: '/privacy' },
  { label: 'قوانین و مقررات', href: '/terms' },
  { label: 'برندها', href: '/brands' },
];

const BENEFITS = [
  { icon: BadgeCheck, title: 'ضمانت اصالت کالا', desc: 'تمام محصولات اورجینال' },
  { icon: Truck, title: 'ارسال سریع', desc: 'تهران و سراسر ایران' },
  { icon: RotateCcw, title: '۷ روز ضمانت بازگشت', desc: 'در صورت باز نشدن پلمب' },
  { icon: Lock, title: 'پرداخت امن', desc: 'درگاه بانکی معتبر' },
];

export async function Footer() {
  const settings = await getSettings();

  return (
    <footer className="mt-16 border-t border-brand-line bg-white">
      <div className="shell grid grid-cols-2 gap-6 border-b border-brand-line py-8 md:grid-cols-4">
        {BENEFITS.map((b) => (
          <div key={b.title} className="flex items-start gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
              <b.icon className="size-4" />
            </span>
            <div>
              <p className="text-[12.5px] font-bold">{b.title}</p>
              <p className="mt-0.5 text-[11px] text-brand-muted">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="shell grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-[0.32em]">AROMIST</span>
            <span className="mt-[-8px] size-1.5 rounded-full bg-brand-orange" />
          </div>
          <p className="mt-1 text-[10px] tracking-[0.2em] text-brand-gold">THE ART OF FRAGRANCE</p>
          <p className="mt-4 max-w-md text-[12.5px] leading-6 text-[#555]">{settings.aboutText}</p>

          <div className="mt-5 space-y-2 text-[12.5px] text-[#555]">
            <p className="flex items-center gap-2">
              <Phone className="size-3.5 text-brand-orange" />
              <span className="num">{settings.phone}</span>
              <span className="text-brand-muted">({settings.workingHours})</span>
            </p>
            <p className="flex items-center gap-2">
              <MessageCircle className="size-3.5 text-brand-orange" />
              {settings.email}
            </p>
            <p className="flex items-start gap-2">
              <Truck className="mt-0.5 size-3.5 shrink-0 text-brand-orange" />
              {settings.address}
            </p>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <a
              href={settings.instagram}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="اینستاگرام"
              className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep transition hover:bg-brand-orange hover:text-white"
            >
              <Instagram className="size-4" />
            </a>
            <a
              href={settings.telegram}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="تلگرام"
              className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep transition hover:bg-brand-orange hover:text-white"
            >
              <Send className="size-4" />
            </a>
            <a
              href={settings.whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="واتس‌اپ"
              className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep transition hover:bg-brand-orange hover:text-white"
            >
              <MessageCircle className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="mb-3 text-[12.5px] font-bold">خرید</p>
          <ul className="space-y-1.5">
            {SHOP_LINKS.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="text-[12.5px] text-[#555] transition hover:text-brand-deep">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-[12.5px] font-bold">خدمات مشتریان</p>
          <ul className="space-y-1.5">
            {HELP_LINKS.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="text-[12.5px] text-[#555] transition hover:text-brand-deep">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-[12.5px] font-bold">آرومیست</p>
          <ul className="space-y-1.5">
            {ABOUT_LINKS.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="text-[12.5px] text-[#555] transition hover:text-brand-deep">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-line">
        <div className="shell flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md">
            <p className="text-[12.5px] font-bold">عضویت در خبرنامه آرومیست</p>
            <p className="mt-1 text-[11px] text-brand-muted">
              از کالکشن‌های جدید و پیشنهادهای ویژه زودتر از دیگران باخبر شوید.
            </p>
          </div>
          <div className="w-full md:max-w-sm">
            <NewsletterForm />
          </div>
        </div>
      </div>

      <div className="border-t border-brand-line bg-[#FAFAF8]">
        <div className="shell flex flex-col items-center justify-between gap-2 py-4 text-[11px] text-brand-muted md:flex-row">
          <p>© {new Date().getFullYear()} آرومیست — تمامی حقوق محفوظ است.</p>
          <p className="flex items-center gap-3">
            <span>پرداخت امن از طریق درگاه بانکی</span>
            <span className="hidden h-3 w-px bg-brand-line sm:block" />
            <span>نماد اعتماد الکترونیکی</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
