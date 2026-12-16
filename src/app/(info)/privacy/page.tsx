import type { Metadata } from 'next';
import Link from 'next/link';
import { Cookie, Database, Lock, Mail, Share2, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'حریم خصوصی | آرومیست' },
  description:
    'سیاست حریم خصوصی آرومیست: چه اطلاعاتی جمع‌آوری می‌شود، چگونه استفاده و نگهداری می‌شود و شما چه حقوقی نسبت به داده‌هایتان دارید.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    title: 'حریم خصوصی | آرومیست',
    description: 'شفافیت دربارهٔ داده‌هایی که در آرومیست نگهداری می‌شود.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/privacy',
  },
};

const SECTIONS = [
  {
    icon: Database,
    title: 'چه اطلاعاتی جمع‌آوری می‌کنیم',
    items: [
      'اطلاعاتی که خودتان وارد می‌کنید: نام، شمارهٔ تماس، ایمیل، نشانی و کد پستی برای ارسال سفارش.',
      'اطلاعات سفارش: اقلام خریداری‌شده، مبلغ، روش ارسال و وضعیت پرداخت.',
      'اطلاعات فنی محدود: نوع مرورگر و دستگاه، برای اینکه نمایش صفحات و سبد خرید درست کار کند.',
      'نظرات و امتیازهایی که برای محصولات ثبت می‌کنید (پس از تأیید، به‌صورت عمومی نمایش داده می‌شود).',
    ],
  },
  {
    icon: Sparkles,
    title: 'چرا این اطلاعات را نگه می‌داریم',
    items: [
      'پردازش سفارش، صدور فاکتور، بسته‌بندی و تحویل مرسوله به شرکت ارسال.',
      'پاسخ به پرسش‌ها و پیگیری سفارش‌ها در پشتیبانی.',
      'اطلاع‌رسانی وضعیت سفارش و در صورت رضایت شما، پیشنهادهای ویژه.',
      'بهبود کیفیت کاتالوگ، دسته‌بندی و ابزار پیشنهاد رایحه بر اساس بازخورد کاربران.',
    ],
  },
  {
    icon: Cookie,
    title: 'کوکی‌ها و ذخیرهٔ محلی',
    items: [
      'برای نگه‌داشتن سبد خرید، علاقه‌مندی‌ها و وضعیت ورود، از کوکی و حافظهٔ محلی مرورگر استفاده می‌کنیم.',
      'این داده‌ها روی دستگاه خود شما ذخیره می‌شوند و با پاک کردن حافظهٔ مرورگر حذف می‌شوند.',
      'هیچ کوکی تبلیغاتی شخص ثالث برای ردیابی رفتار شما در سایت‌های دیگر استفاده نمی‌شود.',
    ],
  },
  {
    icon: Share2,
    title: 'اشتراک‌گذاری با اشخاص ثالث',
    items: [
      'درگاه پرداخت بانکی برای انجام تراکنش؛ اطلاعات کارت شما هرگز در اختیار آرومیست قرار نمی‌گیرد.',
      'شرکت‌های ارسال (پست، تیپاکس، پیک شهری) فقط برای تحویل مرسوله و به‌اندازهٔ نیاز (نام، نشانی، تلفن).',
      'در صورت الزام قانونی یا دستور مرجع قضایی صالح.',
    ],
  },
  {
    icon: Lock,
    title: 'نگهداری و امنیت',
    items: [
      'ارتباط شما با سایت روی پروتکل امن (HTTPS) انجام می‌شود.',
      'گذرواژه‌ها به‌صورت هش‌شده ذخیره می‌شوند و متن اصلی آن‌ها در هیچ نقطه‌ای نگه‌داری نمی‌شود.',
      'دسترسی به داده‌های سفارش تنها برای کارکنان مرتبط و در حد نیاز کاری ممکن است.',
      'اطلاعات سفارش تا زمانی که برای پیگیری، حسابداری و الزامات قانونی لازم است نگهداری می‌شود.',
    ],
  },
  {
    icon: UserCheck,
    title: 'حقوق شما',
    items: [
      'می‌توانید بخواهید اطلاعات حساب شما اصلاح یا حذف شود؛ کافی است با پشتیبانی تماس بگیرید.',
      'می‌توانید اشتراک خبرنامه را در هر زمان لغو کنید.',
      'می‌توانید نظر ثبت‌شدهٔ خود را حذف کنید.',
      'پاسخ‌های آزمون «عطر مناسب من» تنها برای همان لحظه پردازش می‌شود و ذخیره نمی‌گردد.',
    ],
  },
];

export default async function PrivacyPage() {
  const settings = await getSettings();

  return (
    <>
      <section className="shell py-8 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-6">
            <div className="card p-5 md:p-7">
              <p className="flex items-center gap-2 text-[13px] font-bold text-brand-ink">
                <ShieldCheck className="size-4 text-brand-green" />
                خلاصهٔ کوتاه
              </p>
              <p className="mt-2 text-[12.5px] leading-8 text-[#555]">
                آرومیست فقط اطلاعاتی را می‌گیرد که برای پردازش سفارش و پشتیبانی لازم است. اطلاعات کارت بانکی شما
                هرگز به سرورهای ما نمی‌رسد، داده‌ها را به تبلیغ‌دهندگان نمی‌فروشیم و هر زمان بخواهید می‌توانید
                حذف آن‌ها را درخواست کنید.
              </p>
            </div>

            {SECTIONS.map((section, index) => (
              <div key={section.title} id={`bakhsh-${index + 1}`} className="scroll-mt-28">
                <h2 className="flex items-center gap-2 text-[15px] font-bold text-brand-ink md:text-[17px]">
                  <span className="grid size-8 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
                    <section.icon className="size-4" />
                  </span>
                  {section.title}
                </h2>
                <ul className="mt-2.5 space-y-2 ps-1">
                  {section.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[12px] leading-7 text-[#555]">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="card p-5 md:p-6">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-brand-ink">
                <Mail className="size-4 text-brand-orange" />
                ارتباط دربارهٔ حریم خصوصی
              </h2>
              <p className="mt-2 text-[12px] leading-7 text-[#555]">
                برای هر پرسش یا درخواست مربوط به داده‌های شخصی، از طریق ایمیل{' '}
                <a href={`mailto:${settings.email}`} dir="ltr" className="font-semibold text-brand-deep">
                  {settings.email}
                </a>{' '}
                یا شمارهٔ <span className="num">{settings.phone}</span> با ما در تماس باشید. درخواست‌ها حداکثر تا
                ۷ روز کاری بررسی می‌شوند.
              </p>
            </div>

            <p className="text-[11px] leading-6 text-brand-muted">
              این سند ممکن است با تغییر خدمات به‌روزرسانی شود؛ تاریخ آخرین بازبینی در پایین همین صفحه درج شده
              است. استفادهٔ مستمر از فروشگاه به‌معنای پذیرش نسخهٔ جاری این سیاست است.
            </p>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <nav className="card p-4" aria-label="فهرست بخش‌ها">
              <p className="text-[12px] font-bold text-brand-ink">در این صفحه</p>
              <ol className="mt-2.5 space-y-1.5">
                {SECTIONS.map((section, index) => (
                  <li key={section.title}>
                    <a
                      href={`#bakhsh-${index + 1}`}
                      className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="rounded-[20px] border border-brand-line bg-white p-4">
              <p className="text-[12px] font-bold text-brand-ink">مطالب مرتبط</p>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <Link href="/terms" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    قوانین و مقررات
                  </Link>
                </li>
                <li>
                  <Link href="/returns" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    شرایط بازگشت کالا
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    تماس با ما
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
