'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { toFaDigits } from '@/lib/persian';
import { adminFetch } from '@/components/admin/api';

const REASONS = [
  { value: 'ورود کالا به انبار', label: 'ورود کالا' },
  { value: 'اصلاح دستی موجودی', label: 'اصلاح دستی' },
  { value: 'شمردن و تطبیق انبار', label: 'تطبیق انبار' },
  { value: 'ضایعات / آسیب‌دیده', label: 'ضایعات' },
];

export function StockCell({ variantId, stock }: { variantId: string; stock: number }) {
  const router = useRouter();
  const [value, setValue] = useState(String(stock));
  const [reason, setReason] = useState(REASONS[1].value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const dirty = Number(value) !== stock;

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-1.5">
        <input
          dir="ltr"
          inputMode="numeric"
          className="field !w-20 !px-2 !py-1.5 text-center text-xs"
          value={value}
          onChange={(e) => {
            setValue(e.target.value.replace(/[^0-9]/g, ''));
            setSaved(false);
          }}
          title={toFaDigits(stock)}
        />
        <select
          className="field !w-auto !px-2 !py-1.5 text-[11px]"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          title="دلیل تغییر"
        >
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!dirty || saving}
          className="btn btn-primary !p-1.5"
          title="ثبت موجودی جدید"
          onClick={async () => {
            setSaving(true);
            setError(null);
            const res = await adminFetch('/api/admin/inventory', 'PATCH', {
              variantId,
              stock: Number(value || '0'),
              reason,
            });
            setSaving(false);
            if (!res.ok) setError(res.error ?? null);
            else {
              setSaved(true);
              router.refresh();
            }
          }}
        >
          <Check size={14} />
        </button>
      </div>
      {saved && <span className="text-[10px] text-emerald-600">ذخیره شد</span>}
      {error && <span className="text-[10px] text-brand-red">{error}</span>}
    </div>
  );
}