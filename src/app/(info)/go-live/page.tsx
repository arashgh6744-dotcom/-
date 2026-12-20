import type { Metadata } from 'next';
import Link from 'next/link';
import { statSync } from 'node:fs';
import path from 'node:path';
import {
  ArrowUpLeft,
  Download,
  FileArchive,
  FileJson,
  FileSpreadsheet,
  FileText,
  Images,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { toFaDigits } from '@/lib/persian';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'فایل‌های خروجی وردپرس و المنتور | آرومیست' },
  description:
    'دانلود افزونهٔ AROMIST Core، فایل محصولات ووکامرس، قالب‌های المنتور، تصاویر محصولات و راهنمای کامل بالا آوردن فروشگاه روی هاست.',
};

type Deliverable = {
  file: string;
  title: string;
  desc: string;
  icon: LucideIcon;
};

const PLUGIN: Deliverable = {
  file: 'downloads/aromist-core.zip',
  title: 'افزونهٔ AROMIST Core',
  desc: 'قیمت هر گرم، موجودی مشترک به گرم، رزرو ۱۵ دقیقه‌ای در تسویه‌حساب و دفتر ثبت جابه‌جایی گرم‌ها. در وردپرس از «افزونه‌ها ← بارگذاری افزونه» نصب می‌شود.',
  icon: FileArchive,
};

const PRODUCTS: Deliverable = {
  file: 'downloads/aromist-woocommerce-products.csv',
  title: 'محصولات آمادهٔ ایمپورت (۴۰ عطر)',
  desc: 'فایل CSV ووکامرس با قیمت هر گرم و موجودی گرم هر عطر. از «محصولات ← وارد کردن» آپلود می‌شود.',
  icon: FileSpreadsheet,
};

const GUIDE: Deliverable = {
  file: 'downloads/GO-LIVE-HOST.md',
  title: 'راهنمای بالا آوردن روی هاست',
  desc: 'نصب وردپرس و ووکامرس، نصب افزونه، ایمپورت محصولات، المنتور، زرین‌پال و چک‌لیست تست پیش از انتشار.',
  icon: FileText,
};

const IMAGES: Deliverable = {
  file: 'downloads/aromist-product-images.zip',
  title: 'تصاویر محصولات',
  desc: '۳۰ تصویر عطر؛ نام هر فایل همان SKU محصول در فایل CSV است، پس تطبیق تصویر شاخص ساده است.',
  icon: Images,
};

const ELEMENTOR: Deliverable[] = [
  {
    file: 'downloads/elementor/01-home.json',
    title: 'صفحهٔ اصلی',
    desc: 'هیرو، «چرا عطر را با گرم می‌خریم؟»، شبکهٔ پرفروش‌ها و بخش راهنمای انتخاب عطر.',
    icon: FileJson,
  },
  {
    file: 'downloads/elementor/02-product-weights.json',
    title: 'بلوک انتخاب وزن',
    desc: 'برای صفحهٔ محصول: قیمت هر گرم و انتخاب وزن ۲۰ / ۳۰ / ۵۰ / ۱۰۰ گرم.',
    icon: FileJson,
  },
  {
    file: 'downloads/elementor/03-guide-cta.json',
    title: 'بلوک راهنمای انتخاب عطر',
    desc: 'بخش دعوت به راهنمای انتخاب عطر؛ در هر برگه یا فوتر قابل استفاده است.',
    icon: FileJson,
  },
];

function sizeLabel(relative: string): string {
  try {
    const bytes = statSync(path.join(process.cwd(), 'public', relative)).size;
    if (bytes >= 1024 * 1024) return `${toFaDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`;
    return `${toFaDigits(Math.round(bytes / 1024))} کیلوبایت`;
  } catch {
    return '';
  }
}

function DeliverableCard({ item }: { item: Deliverable }) {
  const Icon = item.icon;
  const size = sizeLabel(item.file);

  return (
    <article className="card flex h-full flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-2 text-[13.5px] font-bold text-brand-ink">
          <Icon className="size-4 text-brand-gold" />
          {item.title}
        </span>
        {size ? (
          <span className="shrink-0 rounded-full bg-brand-cream px-2 py-0.5 text-[10.5px] font-medium text-brand-muted">
            {size}
          </span>
        ) : null}
      </div>
      <p className="mt-2 grow text-[12.5px] leading-6 text-brand-soft">{item.desc}</p>
      <a
        href={`/${item.file}`}
        download
        className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-pill bg-brand-ink px-4 py-2 text-[12.5px] font-semibold text-brand-surface transition hover:bg-brand-soft"
      >
        <Download className="size-3.5" />
        دانلود فایل
      </a>
    </article>
  );
}

export default function GoLivePage() {
  return (
    <section className="shell py-8 md:py-12">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-brand-muted">
        <Link href="/" className="hover:text-brand-ink">
          خانه
        </Link>
        <span>/</span>
        <span className="text-brand-soft">فایل‌های خروجی وردپرس</span>
      </div>

      <h1 className="mt-3 text-[22px] font-black text-brand-ink md:text-[28px]">
        فایل‌های خروجی برای بالا آوردن سایت روی هاست
      </h1>
      <p className="mt-2 max-w-3xl text-[12.5px] leading-7 text-brand-soft">
        هرچه برای انتقال آرومیست به وردپرس + ووکامرس + المنتور لازم است، همین‌جاست: افزونهٔ اختصاصی فروش بر
        اساس گرم، محصولات آمادهٔ ایمپورت، قالب‌های المنتور، تصاویر و راهنمای گام‌به‌گام. برای شروع، اول راهنما
        را دانلود کنید.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <DeliverableCard item={GUIDE} />
        <DeliverableCard item={PLUGIN} />
        <DeliverableCard item={PRODUCTS} />
        <DeliverableCard item={IMAGES} />
      </div>

      <div className="mt-8 flex items-center gap-2">
        <Sparkles className="size-4 text-brand-gold" />
        <h2 className="text-[15px] font-bold text-brand-ink md:text-[17px]">قالب‌های المنتور</h2>
      </div>
      <p className="mt-1.5 max-w-3xl text-[12.5px] leading-7 text-brand-soft">
        از مسیر «قالب‌ها ← قالب‌های ذخیره‌شده ← Import Templates» وارد کنید. هر سه فایل با شورت‌کدهای افزونه
        کار می‌کنند، پس به المنتور Pro نیازی نیست.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ELEMENTOR.map((item) => (
          <DeliverableCard key={item.file} item={item} />
        ))}
      </div>

      <div className="card mt-8 p-4">
        <h2 className="text-[13.5px] font-bold text-brand-ink">ترتیب پیشنهادی نصب</h2>
        <ol className="mt-2 list-inside list-decimal space-y-1.5 text-[12.5px] leading-6 text-brand-soft">
          <li>وردپرس فارسی + ووکامرس با واحد پول تومان را نصب کنید.</li>
          <li>افزونهٔ AROMIST Core را بارگذاری و فعال کنید.</li>
          <li>فایل CSV محصولات را ایمپورت کنید و تصاویر را از فایل ZIP در رسانه آپلود کنید.</li>
          <li>قالب‌های المنتور را ایمپورت و صفحهٔ اصلی را با قالب «AROMIST — صفحهٔ اصلی» بسازید.</li>
          <li>درگاه زرین‌پال را وصل کنید و چک‌لیست انتهای راهنما را اجرا کنید.</li>
        </ol>
        <p className="mt-3 text-[11.5px] leading-6 text-brand-muted">
          نکته: ایمپورت CSV در ووکامرس و ایمپورت قالب‌ها در المنتور هنوز روی نصب واقعی تست نشده است؛ اولین
          بار روی هاست تست انجام دهید. ۱۰ محصول هم تصویر اختصاصی ندارند.
        </p>
        <Link
          href="/shop"
          className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-brand-deep hover:text-brand-ink"
        >
          بازگشت به فروشگاه
          <ArrowUpLeft className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}
