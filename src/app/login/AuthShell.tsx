import Link from 'next/link';
import { Sparkles, ShieldCheck, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Split-screen shell for auth pages (RTL):
 * right side = soft gradient brand panel, left side = the form.
 * The panel is hidden on mobile and a slim brand bar takes its place.
 */
export function AuthShell({
  children,
  eyebrow,
}: {
  children: React.ReactNode;
  eyebrow: string;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Right — brand panel (first column in RTL) */}
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(210deg,#FDF4E3_0%,#FAF6EF_42%,#F8E5EC_100%)] lg:flex lg:flex-col lg:justify-between lg:p-14 xl:p-20">
        <div className="pointer-events-none absolute -bottom-32 -start-32 size-[420px] rounded-full bg-brand-orange/15 blur-3xl" />
        <div className="pointer-events-none absolute -top-24 -end-24 size-[320px] rounded-full bg-brand-pink/40 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-full bg-brand-ink text-lg font-bold text-brand-gold">
            آ
          </span>
          <span className="text-xl font-bold tracking-tight text-brand-ink">آرومیست</span>
        </Link>

        <div className="relative">
          <p className="eyebrow">
            <Sparkles className="size-4" />
            {eyebrow}
          </p>
          <h2 className="mt-4 max-w-md text-4xl font-bold leading-[1.6] text-brand-ink xl:text-[2.6rem]">
            رایحه‌ای که
            <br />
            امضای شماست.
          </h2>
          <p className="mt-5 max-w-sm leading-8 text-brand-muted">
            آرومیست بوتیک آنلاین عطرهای اورجینال است؛ از خانه‌های عطرسازی جهان تا دستان شما، با
            ضمانت اصالت و تجربه‌ای که در خاطر می‌ماند.
          </p>

          <ul className="mt-10 flex flex-col gap-4">
            {[
              { icon: ShieldCheck, text: 'ضمانت اصالت تمام محصولات' },
              { icon: Truck, text: 'ارسال سریع به سراسر ایران' },
              { icon: Sparkles, text: 'مشاوره رایگان انتخاب رایحه' },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-sm font-semibold text-brand-ink">
                <span className="grid size-9 place-items-center rounded-full bg-white/80 text-brand-deep shadow-soft">
                  <item.icon className="size-4" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs leading-6 text-brand-muted">
          «عطر آخرین چیزی است که از شما باقی می‌ماند؛ آن را آگاهانه انتخاب کنید.»
        </p>
      </aside>

      {/* Left — the form */}
      <main className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 py-4 lg:px-10 lg:py-6">
          <Link href="/" className="flex items-center gap-2 lg:invisible">
            <span className="grid size-9 place-items-center rounded-full bg-brand-ink text-base font-bold text-brand-gold">
              آ
            </span>
            <span className="text-lg font-bold text-brand-ink">آرومیست</span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-brand-muted transition hover:text-brand-deep">
            بازگشت به فروشگاه
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-2 sm:px-6">
          <div className={cn('card w-full max-w-[440px] animate-fade-up p-6 shadow-soft md:p-9')}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
