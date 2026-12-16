import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowUpLeft,
  BadgeCheck,
  Compass,
  Droplets,
  Headphones,
  HeartHandshake,
  Layers,
  PackageCheck,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'درباره آرومیست — داستان، ارزش‌ها و تعهدهای ما' },
  description:
    'آرومیست یک بوتیک آنلاین تخصصی عطر است؛ با ضمانت اصالت کالا، توضیح شفاف هرم بویایی و مشاورهٔ واقعی برای انتخاب رایحه‌ای که با شما هم‌خوان باشد.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'درباره آرومیست',
    description: 'داستان، ارزش‌ها و روش ما برای انتخاب رایحه‌ای که شبیه شماست.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/about',
  },
};

const STATS = [
  { value: '۴۰+', label: 'عطر اورجینال در کاتالوگ' },
  { value: '۱۴', label: 'خانهٔ عطرسازی معتبر' },
  { value: '۶', label: 'خانوادهٔ بویایی' },
  { value: '۹۸٪', label: 'رضایت مشتریان از خرید' },
];

const VALUES = [
  {
    icon: BadgeCheck,
    title: 'اصالت تضمین‌شده',
    desc: 'هر محصول با پلمب کارخانه، بارکد و ضمانت اصالت آرومیست ارسال می‌شود. اگر اصالت کالایی خدشه‌دار باشد، مبلغ سفارش کامل بازگردانده می‌شود.',
  },
  {
    icon: HeartHandshake,
    title: 'مشاورهٔ صادقانه',
    desc: 'اگر عطری به سلیقهٔ شما نخورد، همان‌جا می‌گوییم. هدف ما فروش یک بطری نیست؛ ساختن تجربه‌ای است که دوست داشته باشید تکرار شود.',
  },
  {
    icon: Layers,
    title: 'توضیح شفاف رایحه',
    desc: 'برای هر عطر، هرم بویایی، ماندگاری، پخش بو و مناسبت استفاده را دقیق می‌نویسیم تا پیش از خرید بدانید چه انتظاری داشته باشید.',
  },
  {
    icon: PackageCheck,
    title: 'بسته‌بندی حرفه‌ای',
    desc: 'بطری‌های شیشه‌ای در چند لایه محافظ و جعبهٔ مقاوم بسته‌بندی می‌شوند؛ گزینهٔ بسته‌بندی هدیه هم برای مناسبت‌ها آماده است.',
  },
  {
    icon: ShieldCheck,
    title: 'خرید بدون ریسک',
    desc: 'تا ۷ روز پس از دریافت، در صورت باز نشدن پلمب، امکان بازگشت کالا وجود دارد. مسیر مرجوعی روشن و بدون اصطکاک است.',
  },
  {
    icon: Sparkles,
    title: 'انتخاب آگاهانه',
    desc: 'مجلهٔ عطر و ابزار «عطر مناسب من» را ساختیم تا انتخاب عطر از یک حدس گران‌قیمت به یک تصمیم آگاهانه تبدیل شود.',
  },
];

const STEPS = [
  {
    icon: Compass,
    title: 'کشف سلیقه',
    desc: 'با آزمون «عطر مناسب من» یا مطالعهٔ مجله، سبک بویایی، فصل و مناسبت مورد نظرتان را مشخص می‌کنید.',
  },
  {
    icon: Droplets,
    title: 'انتخاب رایحه',
    desc: 'از میان گزینه‌های پیشنهادی، هرم بویایی و نظرات خریداران را می‌خوانید و آگاهانه انتخاب می‌کنید.',
  },
  {
    icon: ShoppingBag,
    title: 'ثبت سفارش',
    desc: 'پرداخت امن بانکی، بسته‌بندی محافظ و ارسال با پست پیشتاز، تیپاکس یا پیک تهران.',
  },
  {
    icon: Headphones,
    title: 'همراهی پس از خرید',
    desc: 'اگر رایحه آن‌طور که انتظار داشتید نبود، تیم پشتیبانی برای بازگشت کالا یا انتخاب جایگزین کنار شماست.',
  },
];

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <>
      <section className="shell grid gap-8 py-10 md:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <p className="eyebrow">
            <Sparkles className="size-3.5" />
            داستان ما
          </p>
          <h2 className="mt-3 text-[21px] font-bold leading-9 text-brand-ink md:text-[27px]">
            از یک ویترین کوچک تا مرجع انتخاب رایحه
          </h2>
          <div className="mt-4 space-y-4 text-[13px] leading-8 text-[#4a4a4a] md:text-[13.5px]">
            <p>
              آرومیست با یک تجربهٔ شخصی شروع شد: خریدن عطری گران‌قیمت بر اساس تعریف دیگران، و پشیمانی از
              رایحه‌ای که هرگز شبیه ما نبود. آن تجربه به یک پرسش ساده تبدیل شد — چرا انتخاب عطر باید این‌قدر
              شانسی باشد؟
            </p>
            <p>{settings.aboutText}</p>
            <p>
              امروز کاتالوگ آرومیست شامل عطرهای زنانه، مردانه و مشترک از خانه‌های شناخته‌شدهٔ عطرسازی است؛ اما
              تفاوت ما در چیزی جز تعداد محصولات است: برای هر عطر توضیح می‌دهیم چه نُت‌هایی دارد، در چه فصلی
              بهتر می‌نشیند و برای چه مناسبت‌هایی مناسب است. کنار هر محصول، صادقانه می‌نویسیم که برای چه کسی
              مناسب نیست.
            </p>
            <p>
              تیم ما ترکیبی از عطرشناسان، نویسندگان و کارشناسان پشتیبانی است که همهٔ آن‌ها یک باور مشترک
              دارند: رایحهٔ خوب، رایحه‌ای است که با شخصیت شما هم‌خوان باشد — نه گران‌ترین بطری ویترین.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link href="/discovery" className="btn btn-primary">
              عطر مناسب من
            </Link>
            <Link href="/magazine" className="btn btn-outline">
              مجلهٔ عطر
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF4E4] via-[#FBE9D4] to-[#F3D8BB] p-6 md:p-8">
          <div className="pointer-events-none absolute -end-10 -top-12 size-40 rounded-full bg-white/50 blur-2xl" />
          <Quote className="size-8 text-[#b99a6a]" />
          <p className="relative mt-4 font-editorial text-[17px] leading-9 text-[#4a3f2f] md:text-[19px]">
            «عطر، لباسی است که فقط با چشم دیده نمی‌شود.»
          </p>
          <p className="relative mt-4 text-[12px] leading-7 text-[#6b5c45]">
            ما در آرومیست این لباس نامرئی را با دقت انتخاب می‌کنیم؛ با شناخت پوست، فصل، سلیقه و شخصیت شما —
            نه با حدس.
          </p>

          <dl className="relative mt-6 grid grid-cols-2 gap-3">
            {STATS.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/70 bg-white/70 p-3 backdrop-blur">
                <dt className="text-[10.5px] leading-5 text-[#7a6a52]">{stat.label}</dt>
                <dd className="mt-1 text-[18px] font-bold text-[#3d352a] num">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-y border-brand-line bg-white">
        <div className="shell py-10 md:py-14">
          <div className="max-w-2xl">
            <p className="eyebrow">
              <ShieldCheck className="size-3.5" />
              ارزش‌های ما
            </p>
            <h2 className="mt-3 text-[20px] font-bold leading-9 text-brand-ink md:text-[26px]">
              شش تعهدی که کنار هر سفارش می‌ماند
            </h2>
            <p className="mt-2 text-[12.5px] leading-7 text-[#5a5a5a]">
              این‌ها شعار نیستند؛ قواعدی هستند که کار روزانهٔ ما را شکل می‌دهند و در شرایط بازگشت کالا و
              پشتیبانی هم به آن‌ها پایبندیم.
            </p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((value) => (
              <div key={value.title} className="card h-full p-5">
                <span className="grid size-10 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
                  <value.icon className="size-5" />
                </span>
                <h3 className="mt-3 text-[13.5px] font-bold text-brand-ink">{value.title}</h3>
                <p className="mt-1.5 text-[12px] leading-7 text-[#5a5a5a]">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-10 md:py-14">
        <div className="max-w-2xl">
          <p className="eyebrow">
            <Compass className="size-3.5" />
            مسیر خرید
          </p>
          <h2 className="mt-3 text-[20px] font-bold leading-9 text-brand-ink md:text-[26px]">
            از اولین پرسش تا آخرین اسپری
          </h2>
        </div>

        <ol className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative card h-full p-5">
              <span className="absolute end-4 top-4 text-[26px] font-bold text-[#F2E7D5] num">
                {toFaDigits(index + 1)}
              </span>
              <span className="grid size-10 place-items-center rounded-full bg-brand-ink text-brand-gold">
                <step.icon className="size-5" />
              </span>
              <h3 className="mt-3 text-[13.5px] font-bold text-brand-ink">{step.title}</h3>
              <p className="mt-1.5 text-[12px] leading-7 text-[#5a5a5a]">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell pb-14">
        <div className="relative overflow-hidden rounded-[24px] border border-[#F1E3CB] bg-gradient-to-l from-[#FDEEF4] via-[#FDF3E6] to-[#FFF6EA] p-6 md:p-10">
          <div className="pointer-events-none absolute -start-10 -top-16 size-56 rounded-full bg-white/60 blur-2xl" />
          <div className="relative flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-[18px] font-bold leading-8 text-brand-ink md:text-[22px]">
                پرسشی دارید؟ ما همان‌جا هستیم
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-7 text-[#5a5a5a]">
                برای مشاورهٔ انتخاب عطر، پیگیری سفارش یا هر پیشنهادی، با تیم آرومیست در تماس باشید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/contact" className="btn btn-dark">
                تماس با ما
                <ArrowUpLeft className="size-4" />
              </Link>
              <Link href="/faq" className="btn btn-outline">
                پرسش‌های متداول
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
