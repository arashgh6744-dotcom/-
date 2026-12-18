import Link from 'next/link';
import { ArrowLeft, Flower2, Leaf, Scale, Sparkles } from 'lucide-react';
import { SectionHeader } from './HomeSections';
import { faNumber } from '@/lib/persian';

const NOTE_TIERS = [
  {
    key: 'TOP',
    label: 'نُت‌های آغازین',
    icon: Sparkles,
    desc: 'اولین برخورد، همان چند دقیقهٔ اول؛ سبک، تازه و پرانرژی.',
    examples: 'مرکبات، نعناع، هل، زنجبیل',
    width: 'w-full',
    tone: 'from-[#FFF3E2] to-[#FCE3C0]',
  },
  {
    key: 'HEART',
    label: 'نُت‌های میانی',
    icon: Flower2,
    desc: 'قلب رایحه؛ شخصیت اصلی عطر که چند ساعت همراه شماست.',
    examples: 'گل رز، یاس، زعفران، دارچین',
    width: 'w-[84%]',
    tone: 'from-[#FDEEF4] to-[#F8DDE7]',
  },
  {
    key: 'BASE',
    label: 'نُت‌های پایه',
    icon: Leaf,
    desc: 'ردپای ماندگار؛ چیزی که روی لباس و پوست باقی می‌ماند.',
    examples: 'چوب صندل، مشک، عنبر، وانیل',
    width: 'w-[66%]',
    tone: 'from-[#F3F1EA] to-[#E9E4D8]',
  },
] as const;

const WEIGHT_COPY = [
  { grams: 20, description: 'برای آشنایی و امتحان' },
  { grams: 30, description: 'مصرف روزمره و سفر' },
  { grams: 50, description: 'انتخاب بیشتر مشتریان' },
  { grams: 100, description: 'صرفه‌جویی برای عطر محبوب' },
];

const GUIDE_STEPS = [
  { title: 'سلیقه‌تان را بگویید', text: 'جنسیت، سبک‌های بویایی و فصلی که در آن عطر می‌زنید.' },
  { title: 'موقعیت را مشخص کنید', text: 'محیط کار، مهمانی، قرار عاشقانه یا سفر؛ حداکثر سه موقعیت.' },
  { title: 'پیشنهاد آماده است', text: 'شش رایحهٔ موجود فروشگاه، همراه با دلیل انتخاب هر کدام.' },
];

export function FragranceGuide() {
  return (
    <section className="shell py-8 md:py-10">
      {/* signature guide promo */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-l from-[#1f1f1f] via-[#242424] to-[#2b2b2b] p-5 md:p-9">
        <div className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-[#D8A83E]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 start-0 size-64 rounded-full bg-[#F49A16]/15 blur-3xl" />
        <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
          <div>
            <span className="eyebrow text-brand-gold">
              <Sparkles className="size-3.5" />
              امضای آرومیست
            </span>
            <h2 className="mt-2.5 text-[22px] font-bold leading-[1.5] text-white md:text-[30px]">
              راهنمای انتخاب عطر
            </h2>
            <p className="mt-2.5 max-w-xl text-[12.5px] leading-7 text-white/70 md:text-[13.5px]">
              نمی‌دانید کدام رایحه مال شماست؟ در هفت گام کوتاه سلیقه، فصل، موقعیت استفاده و ماندگاری مورد
              نظرتان را بگویید؛ از میان عطرهای موجود آرومیست نزدیک‌ترین رایحه‌ها را با دلیل پیشنهاد می‌دهیم.
            </p>

            <ol className="mt-5 grid gap-2.5 sm:grid-cols-3">
              {GUIDE_STEPS.map((item, index) => (
                <li key={item.title} className="rounded-2xl border border-white/12 bg-white/[0.06] p-3">
                  <span className="text-[11px] font-bold text-brand-gold num">۰{faNumber(index + 1)}</span>
                  <p className="mt-1 text-[12px] font-bold text-white">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-5 text-white/60">{item.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/discovery"
                className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-[12.5px] font-bold text-[#1f1a12] transition hover:bg-[#FFB13B]"
              >
                شروع راهنمای انتخاب عطر
                <ArrowLeft className="size-4" />
              </Link>
              <span className="text-[11px] text-white/50">حدود دو دقیقه · بدون ذخیرهٔ پاسخ‌ها</span>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="rounded-[24px] border border-white/12 bg-white/[0.05] p-4">
              {NOTE_TIERS.map((tier) => {
                const Icon = tier.icon;
                return (
                  <div
                    key={tier.key}
                    className={`${tier.width} mx-auto mb-2 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5 last:mb-0`}
                  >
                    <Icon className="size-3.5 shrink-0 text-brand-gold" />
                    <span className="text-[11.5px] font-semibold text-white/85">{tier.label}</span>
                  </div>
                );
              })}
              <p className="mt-3 text-center text-[10.5px] text-white/45">یک رایحه، سه لایه</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <SectionHeader
          title="راهنمای عطر"
          subtitle="هرم بویایی را بشناسید و به اندازهٔ خودتان بخرید"
          href="/shop"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* note pyramid */}
        <div className="rounded-[24px] border border-brand-line bg-white p-4 md:p-6">
          <p className="eyebrow">هرم بویایی</p>
          <h3 className="mt-1.5 text-base font-bold text-brand-deep md:text-lg">یک رایحه، سه لایه</h3>
          <p className="mt-1.5 text-[12.5px] leading-6 text-brand-muted">
            عطر در طول روز تغییر می‌کند؛ از نُت‌های سبک آغازین تا لایهٔ گرم و ماندگار پایه.
          </p>

          <div className="mt-5 flex flex-col items-center gap-2">
            {NOTE_TIERS.map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.key}
                  className={`${tier.width} rounded-[18px] border border-brand-line bg-gradient-to-br ${tier.tone} p-3`}
                >
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/70 text-brand-deep">
                      <Icon className="size-3.5" />
                    </span>
                    <span className="text-[12.5px] font-bold text-[#3f3f3f]">{tier.label}</span>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-5 text-[#5a5a5a]">{tier.desc}</p>
                  <p className="num mt-1 text-[11px] text-brand-muted">{tier.examples}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* gram-based buying */}
        <div className="rounded-[24px] border border-brand-line bg-white p-4 md:p-6">
          <p className="eyebrow">خرید گرمی</p>
          <h3 className="mt-1.5 flex items-center gap-2 text-base font-bold text-brand-deep md:text-lg">
            <Scale className="size-4 text-brand-orange" />
            به اندازهٔ نیازتان
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-6 text-brand-muted">
            در آرومیست عطر را گرمی می‌خرید: یک قیمت برای هر گرم، و چهار وزن آماده برای انتخاب.
          </p>

          <ul className="mt-4 grid grid-cols-2 gap-2">
            {WEIGHT_COPY.map((w) => (
              <li key={w.grams} className="rounded-2xl border border-brand-line bg-[#FDFBF7] px-3 py-2.5">
                <span className="num block text-[13px] font-bold text-brand-deep">
                  {faNumber(w.grams)} گرم
                </span>
                <span className="mt-0.5 block text-[11px] leading-5 text-brand-muted">
                  {w.description}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#2b2b2b]"
            >
              شروع خرید
              <ArrowLeft className="size-3.5" />
            </Link>
            <Link
              href="/discovery"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-line px-4 py-2 text-[12px] font-semibold text-brand-deep transition hover:border-brand-orange"
            >
              راهنمای انتخاب رایحه
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
