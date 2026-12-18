import type { Metadata } from 'next';
import Link from 'next/link';
import { Compass, Layers, ShieldCheck, Sparkles, Wand2 } from 'lucide-react';
import { DiscoveryWizard } from '@/components/discovery/DiscoveryWizard';

export const metadata: Metadata = {
  title: { absolute: 'عطر مناسب من — آزمون انتخاب رایحه | آرومیست' },
  description:
    'با آزمون «عطر مناسب من» آرومیست در هفت گام کوتاه، عطرهایی را پیدا کنید که با سلیقه، فصل و موقعیت‌های موردنظر شما هم‌خوان باشند.',
  alternates: { canonical: '/discovery' },
  openGraph: {
    title: 'عطر مناسب من | آزمون انتخاب رایحه آرومیست',
    description: 'هفت پرسش کوتاه تا رسیدن به رایحه‌ای که شبیه شماست.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'AROMIST',
    url: '/discovery',
  },
};

const BENEFITS = [
  {
    icon: Wand2,
    title: 'پیشنهاد از موجودی واقعی',
    text: 'پیشنهادها از میان عطرهای موجود فروشگاه انتخاب می‌شوند؛ لینک هر پیشنهاد به صفحهٔ همان محصول می‌رود.',
  },
  {
    icon: Layers,
    title: 'بر پایهٔ ویژگی‌های رایحه',
    text: 'خانوادهٔ بویایی، ماندگاری، پخش بو، فصل و مناسبت هر عطر در امتیازدهی دخالت دارد.',
  },
  {
    icon: ShieldCheck,
    title: 'بدون ذخیرهٔ پاسخ‌ها',
    text: 'پاسخ‌های شما جایی ذخیره نمی‌شود؛ فقط برای محاسبهٔ همین پیشنهادها استفاده می‌شود.',
  },
];

export default function DiscoveryPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-brand-line bg-gradient-to-l from-[#FDF3E6] via-[#FAFAF8] to-[#FDEEF4]">
        <div className="pointer-events-none absolute -start-20 -top-24 size-64 rounded-full bg-white/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 end-6 size-64 rounded-full bg-[#F8DDE7]/60 blur-3xl" />
        <div className="shell relative py-10 md:py-14">
          <div className="max-w-2xl">
            <p className="eyebrow">
              <Sparkles className="size-3.5" />
              عطر مناسب من
            </p>
            <h1 className="mt-3 text-[26px] font-bold leading-[1.55] text-brand-ink md:text-[38px] md:leading-[1.4]">
              رایحه‌ای که <span className="text-brand-deep">شبیه شماست</span>، در هفت گام
            </h1>
            <p className="mt-3 max-w-xl text-[12.5px] leading-7 text-[#5a5a5a] md:text-[13.5px]">
              انتخاب عطر نباید شانسی باشد. با چند پرسش کوتاه دربارهٔ سلیقه، فصل و موقعیت‌هایی که عطر را برایشان
              می‌خواهید، از میان عطرهای موجود آرومیست نزدیک‌ترین رایحه‌ها را پیشنهاد می‌دهیم — همراه با دلیل هر
              پیشنهاد.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="size-3.5 text-brand-gold" />
                هفت گام کوتاه، حدود دو دقیقه
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-brand-gold" />
                پیشنهاد از میان عطرهای موجود فروشگاه
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-8 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <DiscoveryWizard />

          <aside className="space-y-4">
            {BENEFITS.map((benefit) => (
              <div key={benefit.title} className="card p-4">
                <span className="grid size-9 place-items-center rounded-full bg-[#FBF3E6] text-brand-deep">
                  <benefit.icon className="size-4" />
                </span>
                <p className="mt-3 text-[12.5px] font-bold text-brand-ink">{benefit.title}</p>
                <p className="mt-1.5 text-[11.5px] leading-6 text-[#5a5a5a]">{benefit.text}</p>
              </div>
            ))}

            <div className="rounded-[20px] border border-[#F1E3CB] bg-gradient-to-br from-[#FFF4E4] to-[#FBE3C8] p-4">
              <p className="text-[12px] font-bold text-[#3d352a]">پیش از آزمون بدانید</p>
              <p className="mt-1.5 text-[11px] leading-6 text-[#6b5c45]">
                اگر بین چند سبک بویایی مردد هستید، گزینه‌های نزدیک به هم را انتخاب کنید؛ امتیازدهی بر اساس
                مجموع تطابق‌ها انجام می‌شود.
              </p>
              <Link href="/magazine" className="btn btn-outline mt-3 w-full bg-white/80 text-[12px]">
                خواندن مجلهٔ عطر
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-brand-line bg-white">
        <div className="shell py-10 md:py-12">
          <h2 className="text-[18px] font-bold text-brand-ink md:text-[22px]">پیشنهاد ما چطور محاسبه می‌شود؟</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="card h-full p-4">
              <span className="text-[11px] font-bold text-brand-gold num">۰۱</span>
              <p className="mt-1.5 text-[12.5px] font-bold text-brand-ink">فیلتر اولیه</p>
              <p className="mt-1 text-[11.5px] leading-6 text-[#5a5a5a]">
                ابتدا عطرهای فعال فروشگاه که با جنسیت انتخابی شما هم‌خوان‌اند جدا می‌شوند و فقط گزینه‌های موجود
                در فهرست پیشنهاد باقی می‌مانند.
              </p>
            </div>
            <div className="card h-full p-4">
              <span className="text-[11px] font-bold text-brand-gold num">۰۲</span>
              <p className="mt-1.5 text-[12.5px] font-bold text-brand-ink">امتیازدهی تطابق</p>
              <p className="mt-1 text-[11.5px] leading-6 text-[#5a5a5a]">
                هر عطر بر اساس تطابق خانوادهٔ بویایی، فصل، مناسبت، ماندگاری، پخش بو، شیرینی یا طراوت و امتیاز
                کاربران امتیاز می‌گیرد.
              </p>
            </div>
            <div className="card h-full p-4">
              <span className="text-[11px] font-bold text-brand-gold num">۰۳</span>
              <p className="mt-1.5 text-[12.5px] font-bold text-brand-ink">نمایش شش پیشنهاد</p>
              <p className="mt-1 text-[11.5px] leading-6 text-[#5a5a5a]">
                شش عطر با بالاترین امتیاز نمایش داده می‌شود و برای هر کدام دلیل انتخاب به‌صورت کوتاه نوشته
                می‌شود تا بدانید چرا پیشنهاد شده است.
              </p>
            </div>
          </div>

          <p className="mt-6 text-[11px] leading-6 text-brand-muted">
            پیشنهادها همیشه از میان عطرهای فعال و موجود فروشگاه انتخاب می‌شوند؛ اگر هیچ گزینه‌ای با پاسخ‌های
            شما هم‌خوان نباشد، این موضوع را شفاف اعلام می‌کنیم.
          </p>
        </div>
      </section>
    </>
  );
}
