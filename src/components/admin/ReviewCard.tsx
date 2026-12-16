'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, MessageCircle, Trash2, X } from 'lucide-react';
import { REVIEW_STATUS_LABEL } from '@/lib/labels';
import { formatFaDate, toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';
import { adminFetch } from '@/components/admin/api';
import { ConfirmButton, Stars, SubmitButton } from '@/components/admin/ui';

export type ReviewRow = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  pros: string | null;
  cons: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminReply: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  productName: string;
  userName: string;
};

const STATUS_CLASS: Record<ReviewRow['status'], string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function ReviewCard({ review }: { review: ReviewRow }) {
  const router = useRouter();
  const [reply, setReply] = useState(review.adminReply ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => setReply(review.adminReply ?? ''), [review.adminReply]);

  async function patch(body: Record<string, unknown>, message: string) {
    setBusy(true);
    setError(null);
    setSuccess(null);
    const res = await adminFetch(`/api/admin/reviews/${review.id}`, 'PATCH', body);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'عملیات ناموفق بود.');
    } else {
      setSuccess(message);
      router.refresh();
    }
  }

  async function remove() {
    setError(null);
    const res = await adminFetch(`/api/admin/reviews/${review.id}`, 'DELETE');
    if (!res.ok) setError(res.error ?? 'حذف ناموفق بود.');
    else router.refresh();
  }

  return (
    <article className="card p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Stars rating={review.rating} />
            {review.title && <span className="text-[13px] font-bold">{review.title}</span>}
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_CLASS[review.status]}`}>
              {REVIEW_STATUS_LABEL[review.status]}
            </span>
            {review.isVerifiedPurchase && (
              <span className="text-[10px] text-emerald-600">خرید تاییدشده</span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-brand-muted">
            {review.userName} — درباره {review.productName} — {formatFaDate(review.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy || review.status === 'APPROVED'}
            className="btn btn-outline !px-3 !py-1.5 text-xs disabled:opacity-40"
            onClick={() => patch({ status: 'APPROVED' }, 'نظر تایید شد.')}
          >
            <Check size={13} />
            تایید
          </button>
          <button
            type="button"
            disabled={busy || review.status === 'REJECTED'}
            className="btn btn-ghost !px-3 !py-1.5 text-xs !text-brand-red hover:bg-rose-50 disabled:opacity-40"
            onClick={() => patch({ status: 'REJECTED' }, 'نظر رد شد.')}
          >
            <X size={13} />
            رد
          </button>
          <ConfirmButton onConfirm={remove} confirmLabel="حذف؟">
            <Trash2 size={14} />
          </ConfirmButton>
        </div>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-brand-ink">{review.body}</p>

      {(review.pros || review.cons) && (
        <div className="mt-2 flex flex-wrap gap-4 text-[11px]">
          {review.pros && (
            <span className="text-emerald-700">نقاط قوت: {review.pros}</span>
          )}
          {review.cons && <span className="text-brand-red">نقاط ضعف: {review.cons}</span>}
        </div>
      )}

      {review.adminReply && (
        <p className="mt-3 rounded-xl border border-brand-line bg-brand-canvas px-3 py-2 text-[12px] text-brand-ink">
          <span className="font-bold">پاسخ آرومیست: </span>
          {review.adminReply}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-end gap-2">
        <textarea
          rows={2}
          className={cn('field min-w-[240px] flex-1 !py-2 text-xs')}
          placeholder="پاسخ عمومی به این نظر…"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
        />
        <SubmitButton
          variant="outline"
          loading={busy}
          onClick={() => patch({ adminReply: reply }, 'پاسخ ذخیره شد.')}
        >
          <MessageCircle size={14} />
          ذخیره پاسخ
        </SubmitButton>
      </div>

      {error && <p className="mt-2 text-[11px] text-brand-red">{error}</p>}
      {success && <p className="mt-2 text-[11px] text-emerald-600">{success}</p>}
      {reply.length > 0 && (
        <p className="mt-1 text-[10px] text-brand-muted">{toFaDigits(reply.length)} کاراکتر</p>
      )}
    </article>
  );
}