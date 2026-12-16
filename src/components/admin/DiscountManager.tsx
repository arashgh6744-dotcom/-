'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, TicketPercent, Trash2, X } from 'lucide-react';
import { formatFaDate, formatToman, toFaDigits } from '@/lib/persian';
import { adminFetch } from '@/components/admin/api';
import {
  ConfirmButton,
  EmptyState,
  Field,
  FormMessage,
  PanelCard,
  SubmitButton,
  TableWrap,
  Td,
  Th,
  Toggle,
} from '@/components/admin/ui';

export type DiscountRow = {
  id: string;
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  startsAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
  description: string | null;
};

type DiscountFormState = {
  id: string | null;
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: string;
  minOrderAmount: string;
  maxDiscount: string;
  usageLimit: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
  description: string;
};

const emptyForm: DiscountFormState = {
  id: null,
  code: '',
  type: 'PERCENT',
  value: '',
  minOrderAmount: '0',
  maxDiscount: '',
  usageLimit: '',
  startsAt: '',
  expiresAt: '',
  isActive: true,
  description: '',
};

function toDateInput(iso: string | null): string {
  return iso ? new Date(iso).toISOString().slice(0, 10) : '';
}

export function DiscountManager({ discounts }: { discounts: DiscountRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<DiscountFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof DiscountFormState>(key: K, value: DiscountFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.code.trim()) {
      setError('کد تخفیف را وارد کنید.');
      return;
    }
    if (!Number(form.value) || Number(form.value) <= 0) {
      setError('مقدار تخفیف باید بزرگ‌تر از صفر باشد.');
      return;
    }
    if (form.type === 'PERCENT' && Number(form.value) > 100) {
      setError('درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrderAmount: Number(form.minOrderAmount || '0'),
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      startsAt: form.startsAt || null,
      expiresAt: form.expiresAt || null,
      isActive: form.isActive,
      description: form.description,
    };
    const res = form.id
      ? await adminFetch(`/api/admin/discounts/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/discounts', 'POST', payload);
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'ذخیره ناموفق بود.');
      return;
    }
    setForm(null);
    router.refresh();
  }

  async function toggle(id: string, next: boolean) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/discounts/${id}`, 'PATCH', { isActive: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/discounts/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">کدهای تخفیف</h1>
        <button
          type="button"
          className="btn btn-primary !py-2.5 text-xs"
          onClick={() => setForm({ ...emptyForm })}
        >
          <Plus size={16} />
          کد تخفیف جدید
        </button>
      </div>

      {form && (
        <PanelCard title={form.id ? 'ویرایش کد تخفیف' : 'کد تخفیف جدید'}>
          <form onSubmit={save} className="grid gap-4 md:grid-cols-3">
            <Field label="کد">
              <input dir="ltr" className="field !uppercase" placeholder="SUMMER20" value={form.code} onChange={(e) => set('code', e.target.value)} />
            </Field>
            <Field label="نوع تخفیف">
              <select className="field" value={form.type} onChange={(e) => set('type', e.target.value as 'PERCENT' | 'FIXED')}>
                <option value="PERCENT">درصدی</option>
                <option value="FIXED">مبلغ ثابت (تومان)</option>
              </select>
            </Field>
            <Field label={form.type === 'PERCENT' ? 'درصد تخفیف' : 'مبلغ تخفیف (تومان)'}>
              <input dir="ltr" inputMode="numeric" className="field" value={form.value} onChange={(e) => set('value', e.target.value.replace(/[^0-9]/g, ''))} />
            </Field>
            <Field label="حداقل مبلغ سفارش (تومان)">
              <input dir="ltr" inputMode="numeric" className="field" value={form.minOrderAmount} onChange={(e) => set('minOrderAmount', e.target.value.replace(/[^0-9]/g, ''))} />
            </Field>
            <Field label="سقف تخفیف (تومان — اختیاری)">
              <input dir="ltr" inputMode="numeric" className="field" value={form.maxDiscount} onChange={(e) => set('maxDiscount', e.target.value.replace(/[^0-9]/g, ''))} />
            </Field>
            <Field label="محدودیت تعداد استفاده (اختیاری)">
              <input dir="ltr" inputMode="numeric" className="field" value={form.usageLimit} onChange={(e) => set('usageLimit', e.target.value.replace(/[^0-9]/g, ''))} />
            </Field>
            <Field label="تاریخ شروع">
              <input type="date" dir="ltr" className="field" value={form.startsAt} onChange={(e) => set('startsAt', e.target.value)} />
            </Field>
            <Field label="تاریخ پایان">
              <input type="date" dir="ltr" className="field" value={form.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} />
            </Field>
            <div className="flex items-end pb-1">
              <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="فعال" />
            </div>
            <Field label="توضیح (اختیاری)" className="md:col-span-3">
              <input className="field" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
            <div className="md:col-span-3 flex items-center justify-end gap-2">
              {error && <FormMessage error={error} />}
              <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
                <X size={14} />
                انصراف
              </button>
              <SubmitButton loading={saving}>
                {form.id ? 'ذخیره تغییرات' : 'ایجاد کد تخفیف'}
              </SubmitButton>
            </div>
          </form>
        </PanelCard>
      )}

      <div className="card overflow-hidden">
        {discounts.length === 0 ? (
          <EmptyState
            title="کد تخفیفی ثبت نشده است"
            description="با دکمه «کد تخفیف جدید» اولین کد را بسازید."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>کد</Th>
                <Th>مقدار</Th>
                <Th>حداقل سفارش</Th>
                <Th>استفاده</Th>
                <Th>اعتبار</Th>
                <Th>وضعیت</Th>
                <Th className="text-left">عملیات</Th>
              </tr>
            </thead>
            <tbody>
              {discounts.map((d) => (
                <tr key={d.id} className="hover:bg-brand-canvas/60">
                  <Td>
                    <span dir="ltr" className="inline-flex items-center gap-1.5 font-bold">
                      <TicketPercent size={14} className="text-brand-gold" />
                      {d.code}
                    </span>
                    {d.description && (
                      <span className="block text-[10px] text-brand-muted">{d.description}</span>
                    )}
                  </Td>
                  <Td className="text-xs font-semibold">
                    {d.type === 'PERCENT'
                      ? `${toFaDigits(d.value)}٪`
                      : `${formatToman(d.value)} تومان`}
                    {d.maxDiscount ? (
                      <span className="block text-[10px] text-brand-muted">
                        حداکثر {formatToman(d.maxDiscount)}
                      </span>
                    ) : null}
                  </Td>
                  <Td className="whitespace-nowrap text-xs">
                    {d.minOrderAmount > 0 ? formatToman(d.minOrderAmount) : '—'}
                  </Td>
                  <Td className="text-xs">
                    {toFaDigits(d.usedCount)}
                    {d.usageLimit ? ` از ${toFaDigits(d.usageLimit)}` : ''}
                  </Td>
                  <Td className="whitespace-nowrap text-[11px] text-brand-muted">
                    {d.expiresAt
                      ? d.startsAt
                        ? `${formatFaDate(d.startsAt)} تا ${formatFaDate(d.expiresAt)}`
                        : `تا ${formatFaDate(d.expiresAt)}`
                      : 'بدون محدودیت'}
                  </Td>
                  <Td>
                    <Toggle checked={d.isActive} onChange={(next) => toggle(d.id, next)} />
                  </Td>
                  <Td className="text-left">
                    <span className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="btn btn-ghost !p-2"
                        title="ویرایش"
                        onClick={() =>
                          setForm({
                            id: d.id,
                            code: d.code,
                            type: d.type,
                            value: String(d.value),
                            minOrderAmount: String(d.minOrderAmount),
                            maxDiscount: d.maxDiscount ? String(d.maxDiscount) : '',
                            usageLimit: d.usageLimit ? String(d.usageLimit) : '',
                            startsAt: toDateInput(d.startsAt),
                            expiresAt: toDateInput(d.expiresAt),
                            isActive: d.isActive,
                            description: d.description ?? '',
                          })
                        }
                      >
                        <Pencil size={15} />
                      </button>
                      <ConfirmButton onConfirm={() => remove(d.id)} confirmLabel="حذف؟">
                        <Trash2 size={15} />
                      </ConfirmButton>
                    </span>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </div>
      {rowError && <FormMessage error={rowError} />}
    </div>
  );
}