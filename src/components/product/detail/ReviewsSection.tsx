import { Star as StarIcon } from 'lucide-react';
import { StarRating } from '@/components/product/StarRating';
import { faNumber, toFaDigits } from '@/lib/persian';
import { ReviewForm } from './ReviewForm';
import { ReviewsList } from './ReviewsList';
import type { DetailReview } from './types';

/**
 * Reviews block: summary (score + distribution), sorted approved list,
 * and the submission form (login-gated for guests). PENDING reviews are
 * never part of `reviews` — the page query filters them out.
 */
export function ReviewsSection({
  slug,
  ratingAvg,
  ratingCount,
  reviews,
  userName,
}: {
  slug: string;
  ratingAvg: number;
  ratingCount: number;
  reviews: DetailReview[];
  userName: string | null;
}) {
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    return { star, count, pct: reviews.length ? (count / reviews.length) * 100 : 0 };
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start lg:gap-10">
      {/* summary */}
      <aside className="flex flex-col gap-6">
        <div className="card flex flex-col items-center gap-3 p-6 text-center">
          <p className="text-[44px] font-extrabold leading-none text-brand-ink num">
            {ratingCount > 0 ? faNumber(Number(ratingAvg.toFixed(1))) : '—'}
          </p>
          <StarRating value={ratingAvg} showCount={false} size={18} />
          <p className="text-[12px] text-brand-muted">
            از مجموع <span className="num font-bold">{faNumber(ratingCount)}</span> دیدگاه
          </p>

          <div className="mt-2 flex w-full flex-col gap-1.5">
            {distribution.map(({ star, count, pct }) => (
              <div key={star} className="flex items-center gap-2">
                <span className="flex w-8 items-center gap-0.5 text-[11px] font-bold text-brand-muted num">
                  {faNumber(star)}
                  <StarIcon className="size-3 fill-[#E7E1D6] text-[#E7E1D6]" />
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-brand-line">
                  <span
                    className="block h-full rounded-full bg-brand-orange transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </span>
                <span className="w-7 text-end text-[11px] text-brand-muted num">
                  {faNumber(count)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <ReviewForm slug={slug} userName={userName} />
      </aside>

      <ReviewsList items={reviews} />
    </div>
  );
}