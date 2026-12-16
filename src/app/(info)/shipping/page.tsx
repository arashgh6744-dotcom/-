import type { Metadata } from 'next';
import Link from 'next/link';
import { Box, Clock, MapPin, PackageCheck, Sparkles, ThermometerSun, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { formatToman, toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'شرایط ارسال سفارش | آرومیست' },
  description:
    'روش‌های ارسال آرومیست، هزینه و زمان تحویل، ارسال رایگان، بسته‌بندی محافظ عطر و نکته‌های پیگیری مرسوله.',
  alternates: { canonical: '/shipping' },
  openGraph: {
    title: 'شرایط ارسال | آرومیست',
    description: 'زمان، هزینه و روش‌های ارسال سفارش‌های عطر در سراسر ایران.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/shipping',
  },
};

const PACKAGING = [
  'بطری شیشه‌ای در چند لایه فوم محافظ پیچیده می‌شود تا در مسیر ضربه نبیند.',
  'جعبهٔ مقاوم بیرونی با نوار پلمب آرومیست بسته می‌شود؛ هرگونه آسیب یا بازشدگی پلمب را هنگام تحویل بررسی کنید.',
  'برای سفارش‌های هدیه، بسته‌بندی شکیل و کارت تبریک (بدون درج قیمت) قابل انتخاب است.',
  'فاکتور خرید داخل جعبه قرار می‌گیرد؛ اگر هدیه است، در توضیحات سفارش ذکر کنید تا فاکتور جداگانه ارسال شود.',
];

const TIPS = [
  {
    icon: ThermometerSun,
    title: 'دمای مرسوله',
    text: 'عطر به گرما و نور حساس است. در فصل تابستان، مرسوله‌های شهری با پیک و در بسته‌بندی عایق ارسال می‌شوند تا رایحه آسیب نبیند.',
  },
  {
    icon: MapPin,
    title: 'نشانی دقیق',
    text: 'پیش از ثبت سفارش، استان، شهر، نشانی کامل و کد پستی را بررسی کنید. تغییر نشانی پس از ارسال، هزینهٔ مجدد ارسال را در پی دارد.',
  },
  {
    icon: Clock,
    title: 'زمان تحویل',
    text: 'زمان‌های اعلام‌شده از لحظهٔ تأیید پرداخت و در روزهای کاری محاسبه می‌شوند. سفارش‌های ثبت‌شده پس از ساعت ۱۴، روز کاری بعد پردازش می‌شوند.',
  },
  {
    icon: PackageCheck,
    title: 'تحویل و بررسی',
    text: 'هنگام تحویل، سالم بودن جعبه و پلمب را بررسی کنید. در صورت آسیب ظاهری، مرسوله را تحویل نگیرید و همان لحظه با پشتیبانی تماس بگیرید.',
  },
];

export default async function ShippingPage() {
  const [settings, methods] = await Promise.all([
    getSettings(),
    prisma.shippingMethod.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  return (
    <>
      <section className="shell py-8 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
          <div>
            <h2 className="text-[18px] font-bold text-brand-ink md:text-[22px]">روش‌های ارسال و هزینه‌ها</h2>
            <p className="mt-1.5 max-w-2xl text-[12.5px] leading-7 text-[#5a5a5a]">
              سفارش‌ها پس از تأیید پرداخت، در همان روز کاری بسته‌بندی و تحویل شرکت ارسال می‌شوند. روش ارسال را
              هنگام ثبت سفارش انتخاب می‌کنید.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {methods.map((method) => (
                <div key={method.id} className="card flex h-full flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex items-center gap-2 text-[13px] font-bold text-brand-ink">
                      <Truck className="size-4 text-brand-orange" />
                      {method.name}
                    </span>
                    <span className="rounded-full bg-[#FBF3E6] px-2 py-1 text-[10px] font-bold text-brand-deep">
                      {method.cost > 0 ? `${formatToman(method.cost)} تومان` : 'پس‌کرایه'}
                    </span>
                  </div>
                  <p className="mt-2 text-[11.5px] leading-6 text-[#5a5a5a]">
                    {method.description ?? 'ارسال مطمئن با بسته‌بندی محافظ آرومیست.'}
                  </p>
                  <p className="mt-auto pt-3 text-[11px] text-brand-muted num">
                    زمان تقریبی تحویل: {method.estimatedDays}
                  </p>
                </div>
              ))}

              {methods.length === 0 && (
                <div className="card p-4 text-[12px] leading-7 text-brand-muted sm:col-span-2">
                  روش‌های ارسال در حال به‌روزرسانی است. برای هماهنگی ارسال سفارش با پشتیبانی تماس بگیرید.
                </div>
              )}
            </div>

            <div className="mt-4 rounded-[18px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF6EA] to-[#FBE3C8] p-4">
              <p className="flex items-center gap-2 text-[12.5px] font-bold text-[#3d352a]">
                <Sparkles className="size-4 text-[#b98a2e]" />
                ارسال رایگان
              </p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-[#6b5c45]">
                برای سفارش‌های بالای{' '}
                <span className="font-bold num">{formatToman(settings.freeShippingThreshold)} تومان</span>{' '}
                هزینهٔ ارسال با پست پیشتاز رایگان است. این مزیت به‌طور خودکار در سبد خرید اعمال می‌شود.
              </p>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
                <Box className="size-3.5 text-brand-gold" />
                بسته‌بندی سفارش
              </p>
              <ul className="mt-2 space-y-2">
                {PACKAGING.map((item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-4">
              <p className="text-[12px] font-bold text-brand-ink">پیگیری مرسوله</p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">
                کد رهگیری پس از تحویل مرسوله به شرکت ارسال، در صفحهٔ سفارش‌های حساب کاربری ثبت می‌شود. با همان
                کد می‌توانید وضعیت مرسوله را در سامانهٔ شرکت پست یا تیپاکس ببینید.
              </p>
              <Link href="/contact" className="btn btn-outline mt-3 w-full text-[12px]">
                پیگیری با پشتیبانی
              </Link>
            </div>

            <div className="rounded-[20px] border border-brand-line bg-white p-4">
              <p className="text-[12px] font-bold text-brand-ink">پرسش دیگری دارید؟</p>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <Link href="/faq" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    پرسش‌های متداول ارسال
                  </Link>
                </li>
                <li>
                  <Link href="/returns" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    شرایط بازگشت کالا
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-[11.5px] leading-6 text-[#5a5a5a] transition hover:text-brand-deep">
                    قوانین و مقررات فروشگاه
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-y border-brand-line bg-white">
        <div className="shell py-10 md:py-12">
          <h2 className="text-[18px] font-bold text-brand-ink md:text-[22px]">نکته‌های مهم پیش از ارسال</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIPS.map((tip) => (
              <div key={tip.title} className="card h-full p-4">
                <span className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
                  <tip.icon className="size-4" />
                </span>
                <p className="mt-3 text-[12.5px] font-bold text-brand-ink">{tip.title}</p>
                <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">{tip.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-10">
        <div className="card p-5 md:p-7">
          <h2 className="text-[15px] font-bold text-brand-ink">ارسال به شهرهای مختلف ایران</h2>
          <p className="mt-2 text-[12px] leading-7 text-[#555]">
            مراکز استان‌ها معمولاً در بازهٔ اعلام‌شدهٔ روش انتخابی تحویل داده می‌شوند. شهرهای کوچک‌تر و
            روستاها ممکن است یک تا دو روز کاری بیشتر زمان ببرند. برای مرسوله‌های حاوی چند بطری، بسته‌بندی در
            جعبهٔ بزرگ‌تر و با حفاظ اضافه انجام می‌شود و هزینهٔ ارسال بر اساس وزن محاسبه می‌گردد.
          </p>
          <p className="mt-2 text-[12px] leading-7 text-[#555]">
            در روزهای اوج فروش (مناسبت‌ها و تعطیلات) ممکن است پردازش سفارش‌ها تا{' '}
            <span className="num">{toFaDigits(2)}</span> روز کاری به‌طول بیانجامد؛ در این بازه اطلاع‌رسانی از
            طریق پیامک انجام می‌شود.
          </p>
        </div>
      </section>
    </>
  );
}
