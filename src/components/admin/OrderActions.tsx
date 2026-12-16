'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '@/lib/labels';
import { adminFetch } from '@/components/admin/api';
import { Field, FormMessage, SubmitButton } from '@/components/admin/ui';

export function OrderActions({
  orderId,
  status,
  paymentStatus,
  trackingCode,
  adminNote,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
  trackingCode: string;
  adminNote: string;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState(status);
  const [nextPayment, setNextPayment] = useState(paymentStatus);
  const [tracking, setTracking] = useState(trackingCode);
  const [note, setNote] = useState(adminNote);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingTracking, setSavingTracking] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // keep local state in sync with refreshed server data (e.g. auto-appended history)
  useEffect(() => setNextStatus(status), [status]);
  useEffect(() => setNextPayment(paymentStatus), [paymentStatus]);
  useEffect(() => setTracking(trackingCode), [trackingCode]);
  useEffect(() => setNote(adminNote), [adminNote]);

  async function patch(patchBody: Record<string, unknown>, successMsg: string, onDone: () => void) {
    const res = await adminFetch(`/api/admin/orders/${orderId}`, 'PATCH', patchBody);
    if (!res.ok) {
      setError(res.error ?? 'ذخیره ناموفق بود.');
      setSuccess(null);
    } else {
      setError(null);
      setSuccess(successMsg);
      onDone();
      router.refresh();
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Field label="تغییر وضعیت سفارش">
          <select className="field" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
            {Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <div className="mt-2 flex items-center gap-2">
          <SubmitButton
            loading={savingStatus}
            disabled={nextStatus === status}
            onClick={async () => {
              setSavingStatus(true);
              await patch({ status: nextStatus }, 'وضعیت سفارش به‌روزرسانی شد.', () => {});
              setSavingStatus(false);
            }}
          >
            ثبت وضعیت
          </SubmitButton>
        </div>
      </div>

      <div className="border-t border-brand-line pt-4">
        <Field label="وضعیت پرداخت">
          <select className="field" value={nextPayment} onChange={(e) => setNextPayment(e.target.value)}>
            {Object.entries(PAYMENT_STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <div className="mt-2">
          <SubmitButton
            variant="outline"
            loading={false}
            disabled={nextPayment === paymentStatus}
            onClick={async () => {
              await patch({ paymentStatus: nextPayment }, 'وضعیت پرداخت به‌روزرسانی شد.', () => {});
            }}
          >
            ثبت وضعیت پرداخت
          </SubmitButton>
        </div>
      </div>

      <div className="border-t border-brand-line pt-4">
        <Field label="کد رهگیری پست">
          <input
            dir="ltr"
            className="field"
            placeholder="مثلاً ۲۴۵۶۷۸۹۰۱۲۳۴"
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
          />
        </Field>
        <div className="mt-2">
          <SubmitButton
            variant="outline"
            loading={savingTracking}
            onClick={async () => {
              setSavingTracking(true);
              await patch({ trackingCode: tracking }, 'کد رهگیری ثبت شد.', () => {});
              setSavingTracking(false);
            }}
          >
            ذخیره کد رهگیری
          </SubmitButton>
        </div>
      </div>

      <div className="border-t border-brand-line pt-4">
        <Field label="یادداشت مدیر" hint="تاریخچه تغییر وضعیت به‌صورت خودکار به انتهای یادداشت اضافه می‌شود.">
          <textarea
            rows={4}
            className="field"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <div className="mt-2">
          <SubmitButton
            variant="dark"
            loading={savingNote}
            onClick={async () => {
              setSavingNote(true);
              await patch({ adminNote: note }, 'یادداشت ذخیره شد.', () => {});
              setSavingNote(false);
            }}
          >
            ذخیره یادداشت
          </SubmitButton>
        </div>
      </div>

      <FormMessage error={error} success={success} />
    </div>
  );
}