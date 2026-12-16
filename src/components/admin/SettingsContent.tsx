'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { toFaDigits } from '@/lib/persian';
import { adminFetch } from '@/components/admin/api';
import {
  ConfirmButton,
  Field,
  FormMessage,
  PanelCard,
  SubmitButton,
  TableWrap,
  Td,
  Th,
  Toggle,
} from '@/components/admin/ui';

export type SettingsData = {
  storeName: string;
  tagline: string;
  taglineFa: string;
  logoText: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  instagram: string;
  telegram: string;
  whatsapp: string;
  aboutText: string;
  shippingNote: string;
  returnPolicyFa: string;
  freeShippingThreshold: string;
};

export function SettingsForm({ initial }: { initial: SettingsData }) {
  const router = useRouter();
  const [form, setForm] = useState<SettingsData>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const set = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.storeName.trim()) {
      setError('نام فروشگاه الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    const res = await adminFetch('/api/admin/settings', 'PUT', {
      storeName: form.storeName,
      tagline: form.tagline,
      taglineFa: form.taglineFa,
      logoText: form.logoText,
      phone: form.phone,
      email: form.email,
      address: form.address,
      workingHours: form.workingHours,
      instagram: form.instagram,
      telegram: form.telegram,
      whatsapp: form.whatsapp,
      aboutText: form.aboutText,
      shippingNote: form.shippingNote,
      returnPolicyFa: form.returnPolicyFa,
      freeShippingThreshold: Number(form.freeShippingThreshold || '0'),
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'ذخیره ناموفق بود.');
      return;
    }
    setSuccess('تنظیمات با موفقیت ذخیره شد.');
    router.refresh();
  }

  return (
    <PanelCard title="اطلاعات فروشگاه">
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <Field label="نام فروشگاه">
          <input className="field" value={form.storeName} onChange={(e) => set('storeName', e.target.value)} />
        </Field>
        <Field label="متن لوگو">
          <input dir="ltr" className="field" value={form.logoText} onChange={(e) => set('logoText', e.target.value)} />
        </Field>
        <Field label="شعار (فارسی)">
          <input className="field" value={form.taglineFa} onChange={(e) => set('taglineFa', e.target.value)} />
        </Field>
        <Field label="شعار (انگلیسی)">
          <input dir="ltr" className="field" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
        </Field>
        <Field label="تلفن">
          <input className="field" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </Field>
        <Field label="ایمیل">
          <input dir="ltr" className="field" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </Field>
        <Field label="ساعات کاری">
          <input className="field" value={form.workingHours} onChange={(e) => set('workingHours', e.target.value)} />
        </Field>
        <Field label="سقف ارسال رایگان (تومان)">
          <input
            dir="ltr"
            inputMode="numeric"
            className="field"
            value={form.freeShippingThreshold}
            onChange={(e) => set('freeShippingThreshold', e.target.value.replace(/[^0-9]/g, ''))}
          />
        </Field>
        <Field label="آدرس" className="md:col-span-2">
          <input className="field" value={form.address} onChange={(e) => set('address', e.target.value)} />
        </Field>
        <Field label="اینستاگرام">
          <input dir="ltr" className="field" value={form.instagram} onChange={(e) => set('instagram', e.target.value)} />
        </Field>
        <Field label="تلگرام">
          <input dir="ltr" className="field" value={form.telegram} onChange={(e) => set('telegram', e.target.value)} />
        </Field>
        <Field label="واتساپ">
          <input dir="ltr" className="field" value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
        </Field>
        <Field label="یادداشت ارسال">
          <input className="field" value={form.shippingNote} onChange={(e) => set('shippingNote', e.target.value)} />
        </Field>
        <Field label="درباره ما" className="md:col-span-2">
          <textarea rows={4} className="field" value={form.aboutText} onChange={(e) => set('aboutText', e.target.value)} />
        </Field>
        <Field label="قوانین مرجوعی" className="md:col-span-2">
          <textarea rows={4} className="field" value={form.returnPolicyFa} onChange={(e) => set('returnPolicyFa', e.target.value)} />
        </Field>

        <div className="flex items-center justify-between gap-3 md:col-span-2">
          <FormMessage error={error} success={success} />
          <SubmitButton loading={saving}>ذخیره تنظیمات</SubmitButton>
        </div>
      </form>
    </PanelCard>
  );
}

/* ----------------------------- shipping methods ----------------------------- */

export type ShippingRow = {
  id: string;
  name: string;
  cost: number;
  estimatedDays: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
};

type ShippingFormState = {
  id: string | null;
  name: string;
  cost: string;
  estimatedDays: string;
  description: string;
  isActive: boolean;
  sortOrder: string;
};

const emptyShipping: ShippingFormState = {
  id: null,
  name: '',
  cost: '0',
  estimatedDays: '',
  description: '',
  isActive: true,
  sortOrder: '0',
};

export function ShippingMethodsManager({ methods }: { methods: ShippingRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<ShippingFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof ShippingFormState>(key: K, value: ShippingFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.name.trim() || !form.estimatedDays.trim()) {
      setError('نام روش ارسال و زمان تحویل الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name,
      cost: Number(form.cost || '0'),
      estimatedDays: form.estimatedDays,
      description: form.description,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder || '0'),
    };
    const res = form.id
      ? await adminFetch(`/api/admin/shipping-methods/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/shipping-methods', 'POST', payload);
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
    const res = await adminFetch(`/api/admin/shipping-methods/${id}`, 'PATCH', { isActive: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/shipping-methods/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <PanelCard
      title="روش‌های ارسال"
      actions={
        <button type="button" className="btn btn-outline !py-1.5 text-xs" onClick={() => setForm({ ...emptyShipping })}>
          <Plus size={14} />
          روش ارسال جدید
        </button>
      }
    >
      {form && (
        <form onSubmit={save} className="mb-5 grid gap-3 rounded-xl border border-brand-line bg-brand-canvas/40 p-4 md:grid-cols-3">
          <Field label="نام روش ارسال">
            <input className="field" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="هزینه (تومان)">
            <input dir="ltr" inputMode="numeric" className="field" value={form.cost} onChange={(e) => set('cost', e.target.value.replace(/[^0-9]/g, ''))} />
          </Field>
          <Field label="زمان تحویل">
            <input className="field" placeholder="۲ تا ۴ روز کاری" value={form.estimatedDays} onChange={(e) => set('estimatedDays', e.target.value)} />
          </Field>
          <Field label="توضیح (اختیاری)">
            <input className="field" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
          <Field label="ترتیب">
            <input dir="ltr" className="field" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value.replace(/[^0-9]/g, ''))} />
          </Field>
          <div className="flex items-end justify-between gap-2 pb-1">
            <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="فعال" />
          </div>
          <div className="flex items-center justify-end gap-2 md:col-span-3">
            {error && <FormMessage error={error} />}
            <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
              <X size={14} />
              انصراف
            </button>
            <SubmitButton loading={saving}>{form.id ? 'ذخیره' : 'ایجاد'}</SubmitButton>
          </div>
        </form>
      )}

      {methods.length === 0 ? (
        <p className="py-8 text-center text-xs text-brand-muted">روش ارسالی ثبت نشده است.</p>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>نام</Th>
              <Th>هزینه</Th>
              <Th>زمان تحویل</Th>
              <Th>ترتیب</Th>
              <Th>فعال</Th>
              <Th className="text-left">عملیات</Th>
            </tr>
          </thead>
          <tbody>
            {methods.map((m) => (
              <tr key={m.id} className="hover:bg-brand-canvas/60">
                <Td className="font-semibold">{m.name}</Td>
                <Td className="whitespace-nowrap text-xs">
                  {m.cost === 0 ? 'رایگان' : `${toFaDigits(m.cost.toLocaleString('en-US'))} تومان`}
                </Td>
                <Td className="text-xs">{m.estimatedDays}</Td>
                <Td className="text-xs">{toFaDigits(m.sortOrder)}</Td>
                <Td>
                  <Toggle checked={m.isActive} onChange={(next) => toggle(m.id, next)} />
                </Td>
                <Td className="text-left">
                  <span className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost !p-2"
                      title="ویرایش"
                      onClick={() =>
                        setForm({
                          id: m.id,
                          name: m.name,
                          cost: String(m.cost),
                          estimatedDays: m.estimatedDays,
                          description: m.description ?? '',
                          isActive: m.isActive,
                          sortOrder: String(m.sortOrder),
                        })
                      }
                    >
                      <Pencil size={15} />
                    </button>
                    <ConfirmButton onConfirm={() => remove(m.id)} confirmLabel="حذف؟">
                      <Trash2 size={15} />
                    </ConfirmButton>
                  </span>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
      {rowError && <div className="mt-3"><FormMessage error={rowError} /></div>}
    </PanelCard>
  );
}