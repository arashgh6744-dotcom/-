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

/**
 * Gram-based stock editor for one product: sets the new total balance in grams,
 * requires a reason and records the change in the inventory ledger via
 * PATCH /api/admin/inventory.
 */
export function InventoryStockEditor({
  productId,
  currentGrams,
}: {
  productId: string;
  currentGrams: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState(String(currentGrams));
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const nextGrams = Number(value || '0');
  const delta = nextGrams - currentGrams;
  const dirty = delta !== 0;

  const save = async () => {
    if (!reason) {
      setError('دلیل تغییر موجودی الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const res = await adminFetch('/api/admin/inventory', 'PATCH', {
      productId,
      nextGrams,
      reason,
      note: note.trim() ? note.trim() : undefined,
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'ثبت موجودی ممکن نشد.');
      return;
    }
    setSaved(true);
    router.refresh();
  };

  return (
    <div className="flex flex-col items-start gap-1.5">
      <span className="text-[10px] text-brand-muted">
        موجودی فعلی: {toFaDigits(currentGrams)} گرم
      </span>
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
          title={`${toFaDigits(currentGrams)} گرم`}
        />
        <select
          className="field !w-auto !px-2 !py-1.5 text-[11px]"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setSaved(false);
          }}
          title="دلیل تغییر"
        >
          <option value="">دلیل…</option>
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!dirty || saving || !reason}
          className="btn btn-primary !p-1.5"
          title="ثبت موجودی جدید"
          onClick={save}
        >
          <Check size={14} />
        </button>
      </div>
      <input
        className="field !w-full max-w-56 !px-2 !py-1 text-[11px]"
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setSaved(false);
        }}
        placeholder="یادداشت (اختیاری)"
      />
      {dirty && (
        <span
          className={`text-[10px] font-bold ${
            delta > 0 ? 'text-emerald-600' : 'text-brand-red'
          }`}
        >
          تغییر: {delta > 0 ? '+' : '−'}
          {toFaDigits(Math.abs(delta))} گرم
        </span>
      )}
      {saved && <span className="text-[10px] text-emerald-600">ذخیره شد</span>}
      {error && <span className="text-[10px] text-brand-red">{error}</span>}
    </div>
  );
}