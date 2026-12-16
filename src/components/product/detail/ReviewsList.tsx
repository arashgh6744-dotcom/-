'use client';

import { useMemo, useState } from 'react';
import { BadgeCheck, MessageSquareDashed, ThumbsDown, ThumbsUp } from 'lucide-react';
import { StarRating } from '@/components/product/StarRating';
import { formatFaDate } from '@/lib/persian';
import { cn } from '@/lib/utils';
import type { DetailReview } from './types';

type SortKey = 'newest' | 'highest' | 'lowest';

const SORT_OPTIONS: Array<{ key: SortKey; label: string }> = [
  { key: 'newest', label: 'جدیدترین' },
  { key: 'highest', label: 'بالاترین امتیاز' },
  { key: 'lowest', label: 'پایین‌ترین امتیاز' },
];

function sortReviews(items: DetailReview[], key: SortKey) {
  const copy = [...items];
  if (key === 'highest') return copy.sort((a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt));
  if (key === 'lowest') return copy.sort((a, b) => a.rating - b.rating || b.createdAt.localeCompare(a.createdAt));
  return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function ReviewsList({ items }: { items: DetailReview[] }) {
  const [sort, setSort] = useState<SortKey>('newest');
  const sorted = useMemo(() => sortReviews(items, sort), [items, sort]);

  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[20px] border border-dashed border-brand-line bg-white px-6 py-12 text-center">
        <MessageSquareDashed className="size-8 text-brand-line" />
        <p className="text-sm text-brand-muted">هنوز نظری ثبت نشده است.</p>
        <p className="text-[12px] text-brand-muted">
          اولین نفری باشید که تجربه‌اش از این رایحه را می‌نویسد.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* sort control */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-[12px] text-brand-muted">ترتیب نمایش:</span>
        {SORT_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setSort(option.key)}
            aria-pressed={sort === option.key}
            className={cn('chip', sort === option.key && 'chip-active')}
          >
            {option.label}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-3.5">
        {sorted.map((review) => {
          const firstName = review.author.trim().split(/\s+/)[0] || 'کاربر آرومیست';
          return (
            <li key={review.id}>
              <article className="card p-4 md:p-5">
                <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-pink text-[13px] font-bold text-[#8A4A62]"
                  >
                    {firstName.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-brand-ink">{firstName}</p>
                    <p className="num text-[11px] text-brand-muted">{formatFaDate(review.createdAt)}</p>
                  </div>
                  <StarRating value={review.rating} showCount={false} size={13} className="ms-auto" />
                  {review.isVerifiedPurchase && (
                    <span className="flex items-center gap-1 rounded-full bg-[#EAF5EE] px-2.5 py-1 text-[10.5px] font-bold text-brand-green">
                      <BadgeCheck className="size-3.5" />
                      خرید تأییدشده
                    </span>
                  )}
                </header>

                {review.title && (
                  <h3 className="mt-3 text-[14px] font-bold text-brand-ink">{review.title}</h3>
                )}
                <p className="mt-2 whitespace-pre-line text-[13px] leading-7 text-[#444]">
                  {review.body}
                </p>

                {(review.pros || review.cons) && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {review.pros && (
                      <p className="flex items-start gap-2 rounded-xl bg-[#F3FAF5] p-3 text-[12.5px] leading-6 text-[#2F6B4E]">
                        <ThumbsUp className="mt-0.5 size-4 shrink-0 text-brand-green" />
                        <span>
                          <span className="font-bold">نقاط قوت: </span>
                          {review.pros}
                        </span>
                      </p>
                    )}
                    {review.cons && (
                      <p className="flex items-start gap-2 rounded-xl bg-[#FDF1F1] p-3 text-[12.5px] leading-6 text-[#8A3030]">
                        <ThumbsDown className="mt-0.5 size-4 shrink-0 text-brand-red" />
                        <span>
                          <span className="font-bold">نقاط ضعف: </span>
                          {review.cons}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                {review.adminReply && (
                  <div className="mt-3 rounded-xl border border-brand-line bg-brand-canvas p-3.5">
                    <p className="text-[11.5px] font-bold text-brand-deep">پاسخ آرومیست</p>
                    <p className="mt-1 whitespace-pre-line text-[12.5px] leading-6 text-[#555]">
                      {review.adminReply}
                    </p>
                  </div>
                )}
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}