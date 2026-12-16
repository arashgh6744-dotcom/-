'use client';

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-[24px] border border-brand-line bg-white p-8 text-center shadow-soft">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#FDECEC]">
          <RefreshCw className="size-7 text-brand-red" />
        </div>
        <h1 className="mt-4 text-lg font-bold">خطایی رخ داد</h1>
        <p className="mt-2 text-[12.5px] leading-6 text-brand-muted">
          متأسفانه در بارگذاری این بخش مشکلی پیش آمد. لطفاً دوباره تلاش کنید.
        </p>
        <button type="button" onClick={reset} className="btn btn-primary mt-5 w-full">
          تلاش دوباره
        </button>
      </div>
    </div>
  );
}
