import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MessageSquareQuote, Sparkles, Reply } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { REVIEW_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, toFaDigits } from '@/lib/persian';
import { StarRating } from '@/components/product/StarRating';
import { ProductImage } from '@/components/product/BottleArt';
import { StatusChip } from '../StatusChip';

export const metadata: Metadata = { title: 'نظرهای من' };
export const dynamic = 'force-dynamic';

const REVIEW_STATUS_TONE: Record<'PENDING' | 'APPROVED' | 'REJECTED', string> = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
  APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  REJECTED: 'border-rose-200 bg-rose-50 text-rose-700',
};

export default async function AccountReviewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/reviews');

  const reviews = await prisma.review.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        select: {
          slug: true,
          nameFa: true,
          images: true,
          brand: { select: { nameFa: true } },
        },
      },
    },
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="eyebrow">
          <MessageSquareQuote className="size-4" />
          حساب کاربری
        </p>
        <h1 className="mt-2 text-2xl font-bold text-brand-ink">نظرهای من</h1>
        <p className="mt-2 text-sm leading-7 text-brand-muted">
          نظرهای شما پس از بررسی کارشناسان آرومیست منتشر می‌شوند.
        </p>
      </div>

      {reviews.length === 0 ? (
        <section className="card flex flex-col items-center gap-4 px-4 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-canvas text-brand-muted">
            <MessageSquareQuote className="size-6" />
          </span>
          <p className="text-sm leading-7 text-brand-muted">
            هنوز نظری ثبت نکرده‌اید.
            <br />
            بعد از خرید، تجربه خود از رایحه را با دیگران به اشتراک بگذارید.
          </p>
          <Link href="/" className="btn btn-primary px-6 py-3 text-[13px]">
            مشاهده محصولات
          </Link>
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          {reviews.map((review) => (
            <article key={review.id} className="card p-5">
              <div className="flex flex-wrap items-start gap-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-[14px] bg-[#FBF7F0]">
                  <ProductImage
                    src={review.product.images?.[0] ?? null}
                    seed={review.product.slug}
                    alt={review.product.nameFa}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${review.product.slug}`}
                    className="text-sm font-bold text-brand-ink transition hover:text-brand-deep"
                  >
                    {review.product.nameFa}
                  </Link>
                  <p className="mt-0.5 text-xs text-brand-muted">{review.product.brand.nameFa}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusChip
                    label={REVIEW_STATUS_LABEL[review.status]}
                    tone={REVIEW_STATUS_TONE[review.status]}
                  />
                  <span className="text-[11px] text-brand-muted">{formatFaDate(review.createdAt)}</span>
                </div>
              </div>

              <div className="mt-4">
                <StarRating value={review.rating} showCount={false} size={14} />
              </div>

              {review.title && <h2 className="mt-2.5 font-bold text-brand-ink">{review.title}</h2>}
              <p className="mt-2 text-sm leading-8 text-[#444]">{review.body}</p>

              {(review.pros || review.cons) && (
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs leading-6">
                  {review.pros && (
                    <p className="text-brand-green">
                      <span className="font-bold">نقاط قوت:</span> {review.pros}
                    </p>
                  )}
                  {review.cons && (
                    <p className="text-brand-red">
                      <span className="font-bold">نقاط ضعف:</span> {review.cons}
                    </p>
                  )}
                </div>
              )}

              {review.isVerifiedPurchase && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <Sparkles className="size-3" />
                  خرید تایید‌شده ({toFaDigits(1)} خرید)
                </p>
              )}

              {review.adminReply && (
                <div className="mt-4 rounded-[16px] border border-brand-line bg-brand-canvas p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-brand-deep">
                    <Reply className="size-3.5" />
                    پاسخ آرومیست
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[#444]">{review.adminReply}</p>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
