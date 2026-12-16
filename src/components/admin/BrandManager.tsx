'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { toFaDigits } from '@/lib/persian';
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

export type BrandRow = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  country: string | null;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  productCount: number;
};

type BrandFormState = {
  id: string | null;
  nameFa: string;
  nameEn: string;
  slug: string;
  country: string;
  description: string;
  isActive: boolean;
  sortOrder: string;
};

const emptyForm: BrandFormState = {
  id: null,
  nameFa: '',
  nameEn: '',
  slug: '',
  country: '',
  description: '',
  isActive: true,
  sortOrder: '0',
};

export function BrandManager({ brands }: { brands: BrandRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<BrandFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof BrandFormState>(key: K, value: BrandFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.nameFa.trim() || !form.nameEn.trim()) {
      setError('نام فارسی و انگلیسی برند الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      nameFa: form.nameFa.trim(),
      nameEn: form.nameEn.trim(),
      slug: form.slug.trim(),
      country: form.country,
      description: form.description,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder || '0'),
    };
    const res = form.id
      ? await adminFetch(`/api/admin/brands/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/brands', 'POST', payload);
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
    const res = await adminFetch(`/api/admin/brands/${id}`, 'PATCH', { isActive: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/brands/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">برندها</h1>
        <button
          type="button"
          className="btn btn-primary !py-2.5 text-xs"
          onClick={() => setForm({ ...emptyForm })}
        >
          <Plus size={16} />
          برند جدید
        </button>
      </div>

      {form && (
        <PanelCard title={form.id ? 'ویرایش برند' : 'برند جدید'}>
          <form onSubmit={save} className="grid gap-4 md:grid-cols-3">
            <Field label="نام فارسی">
              <input className="field" value={form.nameFa} onChange={(e) => set('nameFa', e.target.value)} />
            </Field>
            <Field label="نام انگلیسی">
              <input dir="ltr" className="field" value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} />
            </Field>
            <Field label="نامک (خودی=از نام انگلیسی)">
              <input dir="ltr" className="field" value={form.slug} onChange={(e) => set('slug', e.target.value)} />
            </Field>
            <Field label="کشور">
              <input className="field" value={form.country} onChange={(e) => set('country', e.target.value)} />
            </Field>
            <Field label="ترتیب نمایش">
              <input dir="ltr" className="field" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
            </Field>
            <div className="flex items-end pb-1">
              <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="فعال" />
            </div>
            <Field label="توضیحات" className="md:col-span-3">
              <textarea rows={2} className="field" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
            <div className="md:col-span-3 flex items-center justify-end gap-2">
              {error && <FormMessage error={error} />}
              <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
                <X size={14} />
                انصراف
              </button>
              <SubmitButton loading={saving}>
                {form.id ? 'ذخیره تغییرات' : 'ایجاد برند'}
              </SubmitButton>
            </div>
          </form>
        </PanelCard>
      )}

      <div className="card overflow-hidden">
        {brands.length === 0 ? (
          <EmptyState title="برندی ثبت نشده است" description="با دکمه «برند جدید» اولین برند را اضافه کنید." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>نام</Th>
                <Th>نام انگلیسی</Th>
                <Th>نامک</Th>
                <Th>کشور</Th>
                <Th>محصولات</Th>
                <Th>وضعیت</Th>
                <Th className="text-left">عملیات</Th>
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.id} className="hover:bg-brand-canvas/60">
                  <Td className="font-semibold">{b.nameFa}</Td>
                  <Td dir="ltr" className="text-xs text-brand-muted">{b.nameEn}</Td>
                  <Td dir="ltr" className="text-xs text-brand-muted">{b.slug}</Td>
                  <Td className="text-xs">{b.country ?? '—'}</Td>
                  <Td className="text-xs">{toFaDigits(b.productCount)}</Td>
                  <Td>
                    <Toggle checked={b.isActive} onChange={(next) => toggle(b.id, next)} />
                  </Td>
                  <Td className="text-left">
                    <span className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="btn btn-ghost !p-2"
                        title="ویرایش"
                        onClick={() =>
                          setForm({
                            id: b.id,
                            nameFa: b.nameFa,
                            nameEn: b.nameEn,
                            slug: b.slug,
                            country: b.country ?? '',
                            description: b.description ?? '',
                            isActive: b.isActive,
                            sortOrder: String(b.sortOrder),
                          })
                        }
                      >
                        <Pencil size={15} />
                      </button>
                      <ConfirmButton onConfirm={() => remove(b.id)} confirmLabel="حذف؟">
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