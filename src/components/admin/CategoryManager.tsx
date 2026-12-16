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

export type CategoryRow = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string | null;
  parentId: string | null;
  parentName: string | null;
  sortOrder: number;
  isVisible: boolean;
  productCount: number;
};

type CategoryFormState = {
  id: string | null;
  nameFa: string;
  nameEn: string;
  slug: string;
  parentId: string;
  sortOrder: string;
  isVisible: boolean;
};

const emptyForm: CategoryFormState = {
  id: null,
  nameFa: '',
  nameEn: '',
  slug: '',
  parentId: '',
  sortOrder: '0',
  isVisible: true,
};

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<CategoryFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof CategoryFormState>(key: K, value: CategoryFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.nameFa.trim()) {
      setError('نام دسته‌بندی الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      nameFa: form.nameFa.trim(),
      nameEn: form.nameEn,
      slug: form.slug.trim(),
      parentId: form.parentId || null,
      sortOrder: Number(form.sortOrder || '0'),
      isVisible: form.isVisible,
    };
    const res = form.id
      ? await adminFetch(`/api/admin/categories/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/categories', 'POST', payload);
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'ذخیره ناموفق بود.');
      return;
    }
    setForm(null);
    router.refresh();
  }

  async function toggleVisible(id: string, next: boolean) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/categories/${id}`, 'PATCH', { isVisible: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/categories/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">دسته‌بندی‌ها</h1>
        <button
          type="button"
          className="btn btn-primary !py-2.5 text-xs"
          onClick={() => setForm({ ...emptyForm })}
        >
          <Plus size={16} />
          دسته جدید
        </button>
      </div>

      {form && (
        <PanelCard title={form.id ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}>
          <form onSubmit={save} className="grid gap-4 md:grid-cols-3">
            <Field label="نام فارسی">
              <input className="field" value={form.nameFa} onChange={(e) => set('nameFa', e.target.value)} />
            </Field>
            <Field label="نام انگلیسی (اختیاری)">
              <input dir="ltr" className="field" value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} />
            </Field>
            <Field label="نامک (خودی=از نام فارسی)">
              <input dir="ltr" className="field" value={form.slug} onChange={(e) => set('slug', e.target.value)} />
            </Field>
            <Field label="دسته والد">
              <select className="field" value={form.parentId} onChange={(e) => set('parentId', e.target.value)}>
                <option value="">— دسته اصلی —</option>
                {categories
                  .filter((c) => c.id !== form.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameFa}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="ترتیب نمایش">
              <input dir="ltr" className="field" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
            </Field>
            <div className="flex items-end pb-1">
              <Toggle checked={form.isVisible} onChange={(v) => set('isVisible', v)} label="نمایش در منو" />
            </div>
            <div className="md:col-span-3 flex items-center justify-end gap-2">
              {error && <FormMessage error={error} />}
              <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
                <X size={14} />
                انصراف
              </button>
              <SubmitButton loading={saving}>
                {form.id ? 'ذخیره تغییرات' : 'ایجاد دسته'}
              </SubmitButton>
            </div>
          </form>
        </PanelCard>
      )}

      <div className="card overflow-hidden">
        {categories.length === 0 ? (
          <EmptyState title="دسته‌بندی‌ای ثبت نشده است" description="اولین دسته را بسازید." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>نام</Th>
                <Th>دسته والد</Th>
                <Th>نامک</Th>
                <Th>محصولات</Th>
                <Th>ترتیب</Th>
                <Th>نمایش</Th>
                <Th className="text-left">عملیات</Th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-brand-canvas/60">
                  <Td className="font-semibold">{c.nameFa}</Td>
                  <Td className="text-xs text-brand-muted">{c.parentName ?? '—'}</Td>
                  <Td dir="ltr" className="text-xs text-brand-muted">{c.slug}</Td>
                  <Td className="text-xs">{toFaDigits(c.productCount)}</Td>
                  <Td className="text-xs">{toFaDigits(c.sortOrder)}</Td>
                  <Td>
                    <Toggle checked={c.isVisible} onChange={(next) => toggleVisible(c.id, next)} />
                  </Td>
                  <Td className="text-left">
                    <span className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="btn btn-ghost !p-2"
                        title="ویرایش"
                        onClick={() =>
                          setForm({
                            id: c.id,
                            nameFa: c.nameFa,
                            nameEn: c.nameEn ?? '',
                            slug: c.slug,
                            parentId: c.parentId ?? '',
                            sortOrder: String(c.sortOrder),
                            isVisible: c.isVisible,
                          })
                        }
                      >
                        <Pencil size={15} />
                      </button>
                      <ConfirmButton onConfirm={() => remove(c.id)} confirmLabel="حذف؟">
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