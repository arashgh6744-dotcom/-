import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';

function pageHref(basePath: string, page: number, categorySlug?: string): string {
  const params = new URLSearchParams();
  if (categorySlug) params.set('cat', categorySlug);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** Server-side pagination — every control is a real link, no client state. */
export function MagazinePagination({
  page,
  totalPages,
  basePath = '/magazine',
  categorySlug,
}: {
  page: number;
  totalPages: number;
  basePath?: string;
  categorySlug?: string;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (candidate) =>
      candidate === 1 ||
      candidate === totalPages ||
      Math.abs(candidate - page) <= 1,
  );

  return (
    <nav aria-label="صفحه‌بندی مقالات" className="mt-8 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={pageHref(basePath, page - 1, categorySlug)}
          aria-label="صفحه قبل"
          className="grid size-9 place-items-center rounded-full border border-brand-line bg-white text-brand-ink transition hover:border-brand-orange hover:text-brand-deep"
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className="grid size-9 place-items-center rounded-full border border-brand-line bg-white/50 text-brand-muted/50">
          <ChevronRight className="size-4" />
        </span>
      )}

      {pages.map((candidate, index) => {
        const previous = pages[index - 1];
        const gap = previous && candidate - previous > 1;
        return (
          <span key={candidate} className="flex items-center gap-1.5">
            {gap && <span className="px-1 text-[11px] text-brand-muted">…</span>}
            <Link
              href={pageHref(basePath, candidate, categorySlug)}
              aria-current={candidate === page ? 'page' : undefined}
              className={cn(
                'grid size-9 place-items-center rounded-full border text-[12px] font-semibold transition num',
                candidate === page
                  ? 'border-brand-orange bg-[#FFF5E6] text-brand-deep'
                  : 'border-brand-line bg-white text-brand-ink hover:border-brand-orange hover:text-brand-deep',
              )}
            >
              {toFaDigits(candidate)}
            </Link>
          </span>
        );
      })}

      {page < totalPages ? (
        <Link
          href={pageHref(basePath, page + 1, categorySlug)}
          aria-label="صفحه بعد"
          className="grid size-9 place-items-center rounded-full border border-brand-line bg-white text-brand-ink transition hover:border-brand-orange hover:text-brand-deep"
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className="grid size-9 place-items-center rounded-full border border-brand-line bg-white/50 text-brand-muted/50">
          <ChevronLeft className="size-4" />
        </span>
      )}
    </nav>
  );
}
