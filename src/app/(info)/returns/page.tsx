import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, CircleAlert, Clock, PackageOpen, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'شرایط بازگشت کالا | آرومیست' },
  description:
    'شرایط بازگشت و تعویض عطر در آرومیست: مهلت ۷ روزه، الزام باز نشدن پلمب، مراحل درخواست مرجوعی و زمان بازگشت وجه.',
  alternates: { canonical: '/returns' },
  openGraph: {
    title: 'شرایط بازگشت کالا | آرومیست',
    description: 'مسیر روشن بازگشت یا تعویض سفارش‌های عطر.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/returns',
  },
};

const CONDITIONS = [
  'مهلت اعلام درخواست بازگشت، ۷ روز پس از تحویل مرسوله است.',
  'پلمب کارخانه‌ای محصول باید باز نشده و سالم باشد؛ عطر باز‌شده به‌دلیل مسائل بهداشتی قابل بازگشت نیست.',
  'جعبهٔ اصلی، لوازم همراه، فاکتور و بسته‌بندی محافظ باید کامل ارسال شوند.',
  'آسیب ناشی از استفادهٔ نادرست، نگهداری در شرایط نامناسب یا افتادن بطری، مشمول بازگشت نیست.',
  'در صورت ارسال کالای اشتباه یا معیوب، هزینهٔ ارسال مرجوعی با آرومیست است.',
];

const STEPS = [
  {
    title: 'اعلام درخواست',
    desc: 'حداکثر تا ۷ روز پس از تحویل، با شمارهٔ سفارش از طریق فرم تماس یا تلفن پشتیبانی درخواست بازگشت را ثبت کنید.',
  },
  {
    title: 'بررسی کارشناس',
    desc: 'کارشناس آرومیست وضعیت سفارش و دلیل بازگشت را بررسی می‌کند و نتیجه را حداکثر تا یک روز کاری اعلام می‌کند.',
  },
  {
    title: 'ارسال کالا',
    desc: 'کالا را در بسته‌بندی محافظ و همراه با جعبهٔ اصلی ارسال کنید. نشانی مرجوعی در همان مکالمه اعلام می‌شود.',
  },
  {
    title: 'بازگشت وجه یا تعویض',
    desc: 'پس از دریافت و تأیید سلامت کالا، مبلغ حداکثر تا ۴۸ ساعت کاری بازگردانده می‌شود یا کالای جایگزین ارسال می‌گردد.',
  },
];

const NOT_RETURNABLE = [
  'عطرهایی که پلمب آن‌ها باز شده یا مقداری از محتوا استفاده شده باشد.',
  'محصولاتی که به‌درخواست مشتری شخصی‌سازی یا حکاکی شده‌اند.',
  'نمونه‌های تستری و دکنت‌های تک‌نفره (به‌دلیل ماهیت مصرفی).',
  'کالاهایی که آسیب آن‌ها ناشی از نگهداری نامناسب پس از تحویل است.',
];

export default async function ReturnsPage() {
  const settings = await getSettings();

  return (
    <>
      <section className="shell py-8 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
          <div className="space-y-6">
            <div className="rounded-[22px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF6EA] via-[#FDF3E6] to-[#FDEEF4] p-5 md:p-6">
              <p className="eyebrow">
                <RotateCcw className="size-3.5" />
                سیاست بازگشت آرومیست
              </p>
              <p className="mt-2 text-[13px] leading-8 text-[#4a4238]">{settings.returnPolicyFa}</p>
              <p className="mt-2 text-[11.5px] leading-6 text-[#6b5c45]">
                هدف ما این است که بدون اصطکاک و با احترام به شما، مسئله حل شود؛ اگر رایحه انتخاب‌شده با انتظار
                شما فاصله داشت، با ما تماس بگیرید تا بهترین راه‌حل را پیدا کنیم.
              </p>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-[16px] font-bold text-brand-ink md:text-[19px]">
                <BadgeCheck className="size-4 text-brand-green" />
                شرایط پذیرش بازگشت
              </h2>
              <ul className="mt-3 space-y-2">
                {CONDITIONS.map((condition) => (
                  <li key={condition} className="flex items-start gap-2 text-[12px] leading-7 text-[#555]">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-gold" />
                    {condition}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-[16px] font-bold text-brand-ink md:text-[19px]">مراحل درخواست بازگشت</h2>
              <ol className="mt-3 grid gap-3 sm:grid-cols-2">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="card h-full p-4">
                    <span className="grid size-7 place-items-center rounded-full bg-brand-ink text-[11px] font-bold text-brand-gold num">
                      {toFaDigits(index + 1)}
                    </span>
                    <p className="mt-2 text-[12.5px] font-bold text-brand-ink">{step.title}</p>
                    <p className="mt-1 text-[11.5px] leading-6 text-[#5a5a5a]">{step.desc}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="flex items-center gap-2 text-[16px] font-bold text-brand-ink md:text-[19px]">
                <CircleAlert className="size-4 text-brand-red" />
                مواردی که قابل بازگشت نیست
              </h2>
              <ul className="mt-3 space-y-2">
                {NOT_RETURNABLE.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12px] leading-7 text-[#555]">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-red/60" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
                <Clock className="size-3.5 text-brand-orange" />
                زمان بازگشت وجه
              </p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">
                پس از تأیید کارشناس و دریافت کالا، بازگشت وجه حداکثر تا ۴۸ ساعت کاری انجام می‌شود. مبلغ به همان
                کارت یا حسابی بازمی‌گردد که پرداخت از آن انجام شده بود.
              </p>
            </div>

            <div className="card p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
                <PackageOpen className="size-3.5 text-brand-gold" />
                تعویض به‌جای بازگشت
              </p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">
                اگر رایحه را دوست ندارید اما کالا سالم است، می‌توانید آن را با عطری دیگر در همان محدودهٔ قیمت
                تعویض کنید؛ تفاوت قیمت به‌صورت جداگانه محاسبه می‌شود.
              </p>
            </div>

            <div className="rounded-[20px] border border-brand-line bg-white p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
                <ShieldCheck className="size-3.5 text-brand-green" />
                ضمانت اصالت
              </p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">
                اگر اصالت کالایی خدشه‌دار باشد، مستقل از شرایط بالا، مبلغ سفارش کامل بازگردانده می‌شود.
              </p>
            </div>

            <div className="rounded-[20px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF4E4] to-[#FBE3C8] p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#3d352a]">
                <Sparkles className="size-3.5 text-[#b98a2e]" />
                ثبت درخواست
              </p>
              <p className="mt-1.5 text-[11px] leading-6 text-[#6b5c45]">
                شمارهٔ سفارش و دلیل بازگشت را برای ما بنویسید؛ کارشناس مربوطه در اولین فرصت پاسخ می‌دهد.
              </p>
              <Link href="/contact" className="btn btn-dark mt-3 w-full text-[12px]">
                تماس با پشتیبانی
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="shell pb-12">
        <div className="card p-5 md:p-7">
          <h2 className="text-[15px] font-bold text-brand-ink">اگر کالا آسیب‌دیده به دستتان رسید</h2>
          <p className="mt-2 text-[12px] leading-7 text-[#555]">
            اگر جعبهٔ مرسوله در بدو تحویل آسیب ظاهری داشت، مرسوله را تحویل نگیرید و همان لحظه با پشتیبانی تماس
            بگیرید. اگر پس از باز کردن جعبه متوجه آسیب بطری شدید، از وضعیت بسته‌بندی و بطری عکس تهیه کنید و
            حداکثر تا ۲۴ ساعت برای ما ارسال کنید؛ در این حالت ارسال جایگزین یا بازگشت کامل وجه بدون هزینه انجام
            می‌شود.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link href="/contact" className="btn btn-primary text-[12px]">
              گزارش آسیب کالا
            </Link>
            <Link href="/shipping" className="btn btn-outline text-[12px]">
              شرایط ارسال
            </Link>
            <Link href="/faq" className="btn btn-outline text-[12px]">
              پرسش‌های متداول
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
