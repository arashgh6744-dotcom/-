import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BadgeCheck,
  ChevronDown,
  CreditCard,
  Droplets,
  HelpCircle,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { formatToman, toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'پرسش‌های متداول خرید عطر | آرومیست' },
  description:
    'پاسخ پرسش‌های پرتکرار دربارهٔ ثبت سفارش، اصالت کالا، زمان و هزینهٔ ارسال، شرایط بازگشت، پرداخت و انتخاب عطر مناسب.',
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'پرسش‌های متداول آرومیست',
    description: 'هر چیزی که پیش از خرید عطر باید بدانید.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/faq',
  },
};

type FaqItem = { q: string; a: string; link?: { label: string; href: string } };

export default async function FaqPage() {
  const settings = await getSettings();

  const groups: { id: string; title: string; icon: typeof ShoppingBag; items: FaqItem[] }[] = [
    {
      id: 'order',
      title: 'سفارش و خرید',
      icon: ShoppingBag,
      items: [
        {
          q: 'چطور در آرومیست سفارش ثبت کنم؟',
          a: 'محصول را از فروشگاه یا از طریق جست‌وجو پیدا کنید، حجم دلخواه را انتخاب و به سبد خرید اضافه کنید. در سبد خرید، تعداد و حجم را بررسی کنید و سپس با تکمیل نشانی و انتخاب روش ارسال، به درگاه بانکی هدایت می‌شوید. پس از پرداخت موفق، شمارهٔ سفارش برای شما ثبت می‌شود.',
          link: { label: 'رفتن به فروشگاه', href: '/shop' },
        },
        {
          q: 'برای خرید باید ثبت‌نام کنم؟',
          a: 'خیر. خرید مهمان ممکن است و می‌توانید بدون ساخت حساب سفارش را نهایی کنید. اما اگر حساب کاربری بسازید، سبد خرید، علاقه‌مندی‌ها و تاریخچهٔ سفارش‌ها برایتان ذخیره می‌شود و پیگیری سفارش ساده‌تر است.',
        },
        {
          q: 'می‌توانم سفارشم را تغییر دهم یا لغو کنم؟',
          a: 'تا پیش از تحویل مرسوله به شرکت ارسال، تغییر حجم، تعداد یا لغو سفارش با تماس با پشتیبانی امکان‌پذیر است. اگر سفارش ارسال شده باشد، مسیر بازگشت کالا در پیش است؛ برای هماهنگی سریع‌تر شمارهٔ سفارش را آماده داشته باشید.',
          link: { label: 'تماس با پشتیبانی', href: '/contact' },
        },
        {
          q: 'حداقل مبلغ سفارش چقدر است؟',
          a: `حداقل مبلغی برای ثبت سفارش تعیین نکرده‌ایم. برای سفارش‌های بالای ${formatToman(
            settings.freeShippingThreshold,
          )} تومان، ارسال رایگان است.`,
        },
      ],
    },
    {
      id: 'authenticity',
      title: 'اصالت و کیفیت کالا',
      icon: BadgeCheck,
      items: [
        {
          q: 'از کجا مطمئن باشم عطر اورجینال است؟',
          a: 'همهٔ محصولات با پلمب کارخانه، بارکد و جعبهٔ اصلی عرضه می‌شوند و ضمانت اصالت آرومیست دارند. اگر پس از دریافت، اصالت کالایی خدشه‌دار باشد، مبلغ سفارش به‌طور کامل بازگردانده می‌شود.',
        },
        {
          q: 'عطرها تاریخ انقضا دارند؟',
          a: 'عطرهای الکلی تاریخ انقضای رسمی ندارند، اما کیفیت رایحه پس از باز شدن درب بطری به‌تدریج تغییر می‌کند. در شرایط نگهداری درست (دور از نور و گرما) معمولاً تا ۳ تا ۵ سال کیفیت خود را حفظ می‌کند. تاریخ تولید روی جعبه درج شده است.',
        },
        {
          q: 'چرا رایحه روی پوست من با کاغذ تست فرق دارد؟',
          a: 'کاغذ تست فقط نُت‌های آغازین را نشان می‌دهد؛ روی پوست، عطر با چربی طبیعی پوست ترکیب می‌شود و در ۱۵ تا ۳۰ دقیقه به شخصیت واقعی خود می‌رسد. پوست خشک رایحه را کوتاه‌تر و پوست چرب آن را طولانی‌تر نگه می‌دارد.',
        },
      ],
    },
    {
      id: 'shipping',
      title: 'ارسال و تحویل',
      icon: Truck,
      items: [
        {
          q: 'ارسال چقدر زمان می‌برد؟',
          a: 'ارسال اکسپرس تهران در همان روز کاری انجام می‌شود، تیپاکس ۲ تا ۴ روز کاری و پست پیشتاز ۳ تا ۵ روز کاری زمان می‌برد. زمان‌ها از لحظهٔ تأیید پرداخت محاسبه می‌شوند و در روزهای تعطیل رسمی جابه‌جا می‌شوند.',
          link: { label: 'جزئیات شرایط ارسال', href: '/shipping' },
        },
        {
          q: 'هزینهٔ ارسال چقدر است؟',
          a: `هزینهٔ ارسال بر اساس روش انتخابی و مقصد محاسبه می‌شود؛ از ۶۵٬۰۰۰ تومان برای پست پیشتاز آغاز می‌شود. سفارش‌های بالای ${formatToman(
            settings.freeShippingThreshold,
          )} تومان از ارسال رایگان بهره‌مند می‌شوند.`,
        },
        {
          q: 'ارسال به شهرستان و خارج از کشور هم دارید؟',
          a: 'بله، ارسال به سراسر ایران با پست پیشتاز و تیپاکس انجام می‌شود. برای ارسال خارج از کشور، به‌دلیل محدودیت حمل هوایی مایعات حاوی الکل، سفارش‌ها موردی بررسی می‌شوند؛ پیش از ثبت سفارش با پشتیبانی تماس بگیرید.',
        },
        {
          q: 'سفارشم را چطور پیگیری کنم؟',
          a: 'پس از ارسال، کد رهگیری مرسوله در حساب کاربری شما ثبت می‌شود و می‌توانید وضعیت آن را از صفحهٔ سفارش‌ها ببینید. اگر کد رهگیری را در اختیار ندارید، با شمارهٔ سفارش با پشتیبانی تماس بگیرید.',
        },
      ],
    },
    {
      id: 'returns',
      title: 'بازگشت و تعویض',
      icon: RotateCcw,
      items: [
        {
          q: 'شرایط بازگشت کالا چیست؟',
          a: `${settings.returnPolicyFa} کالا باید همراه با جعبهٔ اصلی و لوازم همراه باشد.`,
          link: { label: 'شرایط کامل بازگشت', href: '/returns' },
        },
        {
          q: 'پول چه زمانی به حساب من برمی‌گردد؟',
          a: 'پس از دریافت و تأیید سلامت کالا، مبلغ حداکثر تا ۴۸ ساعت کاری به شمارهٔ کارت یا حسابی که پرداخت از آن انجام شده بود بازگردانده می‌شود. زمان نشستن مبلغ در حساب بستگی به بانک مبدأ دارد.',
        },
      ],
    },
    {
      id: 'payment',
      title: 'پرداخت',
      icon: CreditCard,
      items: [
        {
          q: 'چه روش‌های پرداختی دارید؟',
          a: 'پرداخت آنلاین از طریق درگاه بانکی معتبر انجام می‌شود و نیازی به کارت به کارت یا انتقال مستقیم نیست. برای سفارش با تیپاکس (پس‌کرایه)، هزینهٔ ارسال هنگام تحویل پرداخت می‌شود.',
        },
        {
          q: 'اطلاعات کارت من ذخیره می‌شود؟',
          a: 'خیر. اطلاعات کارت شما فقط در صفحهٔ درگاه بانکی و روی سرور بانک وارد می‌شود و آرومیست هیچ‌گاه به آن دسترسی ندارد. ما فقط شمارهٔ پیگیری پرداخت را نگه می‌داریم.',
          link: { label: 'حریم خصوصی', href: '/privacy' },
        },
        {
          q: 'اگر پرداخت از حسابم کسر شد ولی سفارش ثبت نشد چه کنم؟',
          a: 'در موارد نادر قطعی ارتباط با درگاه، مبلغ طی ۷۲ ساعت به‌طور خودکار بازگردانده می‌شود. اگر پس از این مدت مبلغ برنگشت، شمارهٔ پیگیری تراکنش را برای پشتیبانی بفرستید تا پیگیری کنیم.',
        },
      ],
    },
    {
      id: 'choosing',
      title: 'انتخاب عطر',
      icon: Droplets,
      items: [
        {
          q: 'چطور عطر مناسب خودم را پیدا کنم؟',
          a: 'ابزار «عطر مناسب من» در هشت گام کوتاه سلیقه، فصل، مناسبت، ماندگاری و بودجهٔ شما را می‌پرسد و از میان عطرهای موجود فروشگاه نزدیک‌ترین گزینه‌ها را پیشنهاد می‌دهد. مقاله‌های مجله هم برای درک هرم بویایی کمک می‌کنند.',
          link: { label: 'شروع آزمون سلیقه', href: '/discovery' },
        },
        {
          q: 'ماندگاری و پخش بو چگونه سنجیده می‌شود؟',
          a: 'در آرومیست ماندگاری در چهار سطح (کم، متوسط، خوب، بسیار ماندگار) و پخش بو در چهار سطح (ملایم تا بسیار قوی) گزارش می‌شود. این ارزیابی بر پایهٔ غلظت اسانس، نُت‌های پایه و تجربهٔ واقعی استفاده در شرایط معمول است؛ پوست، فصل و رطوبت هوا می‌تواند نتیجه را تغییر دهد.',
        },
        {
          q: 'برای هدیه دادن چه عطری مناسب‌تر است؟',
          a: 'برای هدیه، عطرهای همه‌کاره با پخش بوی ملایم و بسته‌بندی شکیل کمترین ریسک را دارند. اگر سلیقهٔ فرد را نمی‌دانید، عطرهای مشترک (یونیسکس) گزینهٔ امن‌تری هستند. راهنمای کامل خرید عطر هدیه در مجله منتشر شده است.',
          link: { label: 'راهنمای خرید عطر هدیه', href: '/magazine/gift-perfume-guide' },
        },
        {
          q: 'عطر را روی کدام نقطه از بدن بزنم؟',
          a: 'روی نقاط نبض‌دار مثل مچ دست، گردن و پشت گوش؛ این نواحی گرم‌ترند و رایحه را بهتر منتشر می‌کنند. از مالیدن مچ به مچ خودداری کنید، چون ساختار نُت‌ها را می‌شکند. دو تا سه اسپری برای استفادهٔ روزانه کافی است.',
        },
      ],
    },
  ];

  const totalItems = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <>
      <section className="shell py-8 md:py-12">
        <div className="flex flex-wrap items-center gap-2">
          {groups.map((group) => (
            <a key={group.id} href={`#${group.id}`} className="chip">
              <group.icon className="size-3.5" />
              {group.title}
            </a>
          ))}
          <span className="text-[11px] text-brand-muted num">
            {toFaDigits(totalItems)} پرسش پاسخ‌داده‌شده
          </span>
        </div>

        <div className="mt-6 space-y-8">
          {groups.map((group) => (
            <section key={group.id} id={group.id} className="scroll-mt-28">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
                  <group.icon className="size-4" />
                </span>
                <h2 className="text-[15px] font-bold text-brand-ink md:text-[17px]">{group.title}</h2>
              </div>

              <div className="mt-3 divide-y divide-brand-line overflow-hidden rounded-[20px] border border-brand-line bg-white">
                {group.items.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-4 py-4 transition hover:bg-[#FCFBF7] md:px-5 [&::-webkit-details-marker]:hidden">
                      <span className="flex items-start gap-2 text-[12.5px] font-bold leading-7 text-brand-ink md:text-[13px]">
                        <HelpCircle className="mt-1.5 size-3.5 shrink-0 text-brand-gold" />
                        {item.q}
                      </span>
                      <ChevronDown className="mt-1 size-4 shrink-0 text-brand-muted transition group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-4 md:px-5">
                      <p className="text-[12px] leading-7 text-[#555]">{item.a}</p>
                      {item.link && (
                        <Link
                          href={item.link.href}
                          className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-deep transition hover:text-brand-orange"
                        >
                          {item.link.label}
                        </Link>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="shell pb-14">
        <div className="relative overflow-hidden rounded-[24px] border border-[#F1E3CB] bg-gradient-to-l from-[#FDEEF4] via-[#FDF3E6] to-[#FFF6EA] p-6 md:p-10">
          <div className="pointer-events-none absolute -start-10 -top-16 size-56 rounded-full bg-white/60 blur-2xl" />
          <div className="relative flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow">
                <Sparkles className="size-3.5" />
                پاسخ شما اینجا نبود؟
              </p>
              <h2 className="mt-2 text-[18px] font-bold leading-8 text-brand-ink md:text-[22px]">
                بپرسید؛ کارشناسان ما پاسخ می‌دهند
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-7 text-[#5a5a5a]">
                برای مشاورهٔ انتخاب عطر، پیگیری سفارش یا پرسش‌های تخصصی دربارهٔ نُت‌ها، با ما در تماس باشید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/contact" className="btn btn-dark">
                <MessageCircle className="size-4" />
                تماس با ما
              </Link>
              <Link href="/discovery" className="btn btn-outline">
                عطر مناسب من
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
