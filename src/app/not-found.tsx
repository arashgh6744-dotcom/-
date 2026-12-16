import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-canvas px-4">
      <div className="w-full max-w-md rounded-[24px] border border-brand-line bg-white p-8 text-center shadow-soft">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#FBF3E6]">
          <Compass className="size-7 text-brand-orange" />
        </div>
        <h1 className="mt-4 text-lg font-bold">این صفحه پیدا نشد</h1>
        <p className="mt-2 text-[12.5px] leading-6 text-brand-muted">
          ممکن است نشانی را اشتباه وارد کرده باشید یا این محصول از مجموعه حذف شده باشد.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Link href="/" className="btn btn-primary w-full">
            بازگشت به صفحه اصلی
          </Link>
          <Link href="/shop" className="btn btn-outline w-full text-xs">
            مشاهده فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}
