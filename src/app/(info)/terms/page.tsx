import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText, Sparkles } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'قوانین و مقررات | آرومیست' },
  description:
    'قوانین استفاده از فروشگاه آرومیست: شرایط ثبت سفارش، قیمت‌گذاری، پرداخت، ارسال، لغو سفارش، اصالت کالا و مسئولیت‌ها.',
  alternates: { canonical: '/terms' },
  openGraph: {
    title: 'قوانین و مقررات | آرومیست',
    description: 'شرایط استفاده از فروشگاه آنلاین آرومیست.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/terms',
  },
};

const SECTIONS: { title: string; body: string[]; bullets?: string[] }[] = [
  {
    title: 'پذیرش قوانین',
    body: [
      'با ورود به فروشگاه آرومیست و ثبت سفارش، شما می‌پذیرید که این قوانین را خوانده‌اید و به آن‌ها پایبند هستید. این قوانین در کنار قوانین عمومی تجارت الکترونیک و حمایت از حقوق مصرف‌کننده اعمال می‌شود.',
      'اگر با هر بخشی از این شرایط موافق نیستید، لطفاً پیش از ثبت سفارش با پشتیبانی گفت‌وگو کنید.',
    ],
  },
  {
    title: 'حساب کاربری',
    body: [
      'برای خرید نیازی به ساخت حساب کاربری نیست، اما اگر حساب بسازید مسئولیت حفظ محرمانگی گذرواژه با شماست. در صورت مشاهدهٔ ورود غیرمجاز به حساب، سریعاً به پشتیبانی اطلاع دهید.',
      'اطلاعات واردشده در حساب باید صحیح و به‌روز باشد؛ سفارش‌هایی که به‌دلیل نشانی یا شمارهٔ نادرست تحویل داده نشوند، مشمول هزینهٔ ارسال مجدد هستند.',
    ],
  },
  {
    title: 'ثبت سفارش و تأیید آن',
    body: [
      'ثبت سفارش در سایت به‌معنای نهایی شدن خرید نیست؛ سفارش پس از تأیید پرداخت و موجودی کالا قطعی می‌شود. در صورت اتمام موجودی پس از پرداخت، مبلغ حداکثر تا ۴۸ ساعت کاری بازگردانده یا کالای جایگزین پیشنهاد می‌شود.',
      'برای برخی سفارش‌ها ممکن است برای تأیید هویت خریدار با شما تماس بگیریم؛ این کار برای جلوگیری از سوءاستفاده انجام می‌شود.',
    ],
  },
  {
    title: 'قیمت‌ها و تخفیف‌ها',
    body: [
      'همهٔ قیمت‌ها به تومان و شامل مالیات بر ارزش افزودهٔ قانونی است. قیمت‌ها ممکن است بدون اطلاع قبلی تغییر کنند؛ ملاک، قیمت لحظهٔ ثبت سفارش است.',
      'کدهای تخفیف محدود به بازهٔ زمانی و شرایط اعلام‌شده هستند و با سایر تخفیف‌ها قابل جمع شدن نیستند، مگر خلاف آن ذکر شده باشد.',
    ],
  },
  {
    title: 'پرداخت',
    body: [
      'پرداخت از طریق درگاه بانکی معتبر انجام می‌شود. آرومیست هیچ‌گاه اطلاعات کارت بانکی شما را دریافت یا ذخیره نمی‌کند.',
      'در صورت کسر مبلغ از حساب و ثبت‌نشدن سفارش، مبلغ طبق رویهٔ بانکی حداکثر تا ۷۲ ساعت بازگردانده می‌شود. شمارهٔ پیگیری تراکنش را نگه دارید تا در صورت نیاز پیگیری سریع‌تر انجام شود.',
    ],
  },
  {
    title: 'ارسال و تحویل',
    body: [
      'زمان تحویل اعلام‌شده تخمینی است و به مقصد، شرایط جوی و ازدحام شرکت‌های ارسال بستگی دارد. تأخیر در تحویل، حق انصراف شما را از بین نمی‌برد.',
      'مسئولیت بررسی سلامت ظاهری مرسوله هنگام تحویل با خریدار است؛ در صورت آسیب واضح، مرسوله را تحویل نگیرید و موضوع را به پشتیبانی اطلاع دهید.',
    ],
  },
  {
    title: 'لغو سفارش',
    body: [
      'تا پیش از تحویل مرسوله به شرکت ارسال، امکان لغو سفارش با تماس با پشتیبانی وجود دارد و مبلغ به‌طور کامل بازگردانده می‌شود. پس از ارسال، فرایند بازگشت کالا مطابق صفحهٔ شرایط بازگشت انجام می‌شود.',
    ],
  },
  {
    title: 'اصالت کالا و ضمانت',
    body: [
      'همهٔ محصولات آرومیست اورجینال و دارای پلمب کارخانه هستند. ضمانت اصالت آرومیست شامل حالتی است که خلاف آن اثبات شود؛ در این صورت مبلغ سفارش به‌طور کامل بازگردانده می‌شود.',
      'کیفیت رایحه و ماندگاری می‌تواند بر اساس پوست، فصل و شرایط نگهداری متفاوت باشد؛ این تفاوت‌ها به‌معنای غیراصل بودن کالا نیست.',
    ],
  },
  {
    title: 'نظرات و محتوای کاربران',
    body: [
      'نظرات ثبت‌شده پیش از انتشار بررسی می‌شوند. محتوای توهین‌آمیز، تبلیغاتی، نامرتبط یا نادرست منتشر نخواهد شد.',
      'با ثبت نظر، به آرومیست اجازه می‌دهید آن را همراه با نام نمایشی شما در صفحهٔ محصول منتشر کند. مسئولیت درستی محتوای نظر با نویسندهٔ آن است.',
    ],
  },
  {
    title: 'مالکیت معنوی',
    body: [
      'متن‌ها، عکس‌ها، توضیحات محصولات، مقالات مجله و طراحی سایت متعلق به آرومیست است. استفادهٔ تجاری یا بازنشر بدون اجازهٔ کتبی مجاز نیست. نقل بخشی از مطالب با ذکر منبع و پیوند به صفحهٔ اصلی بلامانع است.',
    ],
  },
  {
    title: 'محدودیت مسئولیت',
    body: [
      'آرومیست مسئول خسارات غیرمستقیم ناشی از استفادهٔ نادرست محصول، نگهداری در شرایط نامناسب یا حساسیت‌های فردی به ترکیبات عطر نیست. در صورت داشتن پوست حساس یا حساسیت شناخته‌شده، پیش از استفاده آزمایش کوچک روی پوست انجام دهید.',
      'مسئولیت ما در هر حالت محدود به مبلغ همان سفارش است.',
    ],
  },
  {
    title: 'تغییر قوانین و حل اختلاف',
    body: [
      'آرومیست می‌تواند این قوانین را به‌روزرسانی کند؛ نسخهٔ معتبر همیشه همین صفحه است. تغییرات از زمان انتشار لازم‌الاجرا می‌شود.',
      'در صورت بروز اختلاف، ابتدا از طریق پشتیبانی برای حل‌وفصل تلاش می‌کنیم. در غیر این صورت، مراجع قانونی جمهوری اسلامی ایران صالح به رسیدگی خواهند بود.',
    ],
  },
];

export default async function TermsPage() {
  const settings = await getSettings();

  return (
    <section className="shell py-8 md:py-12">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-6">
          <div className="card p-5 md:p-7">
            <p className="flex items-center gap-2 text-[13px] font-bold text-brand-ink">
              <FileText className="size-4 text-brand-orange" />
              شرایط استفاده از فروشگاه
            </p>
            <p className="mt-2 text-[12.5px] leading-8 text-[#555]">
              این صفحه شرایط استفاده از فروشگاه آنلاین {settings.storeName} را توضیح می‌دهد. اگر پس از خواندن
              این قوانین پرسشی داشتید، پیش از ثبت سفارش با پشتیبانی تماس بگیرید تا ابهامی باقی نماند.
            </p>
            <p className="mt-2 text-[11px] text-brand-muted">آخرین بازبینی: آذر ۱۴۰۳</p>
          </div>

          {SECTIONS.map((section, index) => (
            <div key={section.title} id={`bakhsh-${index + 1}`} className="scroll-mt-28">
              <h2 className="text-[14.5px] font-bold text-brand-ink md:text-[16px]">
                <span className="me-2 text-brand-gold num">{toFaDigits(index + 1)}.</span>
                {section.title}
              </h2>
              <div className="mt-2 space-y-2">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-[12px] leading-7 text-[#555]">
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-1.5 ps-4">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="list-disc text-[12px] leading-7 text-[#555]">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}

          <div className="rounded-[20px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF6EA] to-[#FDEEF4] p-5">
            <p className="flex items-center gap-2 text-[12.5px] font-bold text-[#3d352a]">
              <Sparkles className="size-4 text-[#b98a2e]" />
              نیاز به گفت‌وگو دارید؟
            </p>
            <p className="mt-1.5 text-[11.5px] leading-6 text-[#6b5c45]">
              برای هر پرسش دربارهٔ سفارش، اصالت کالا یا شرایط فروش، کارشناسان ما آمادهٔ پاسخ‌گویی هستند.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/contact" className="btn btn-dark text-[12px]">
                تماس با ما
              </Link>
              <Link href="/faq" className="btn btn-outline text-[12px]">
                پرسش‌های متداول
              </Link>
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <nav className="card p-4" aria-label="فهرست بخش‌ها">
            <p className="text-[12px] font-bold text-brand-ink">فهرست بندها</p>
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
                <Link href="/privacy" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                  حریم خصوصی
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                  شرایط ارسال
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                  شرایط بازگشت کالا
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
