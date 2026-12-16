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

/* ---------------------------------- banners --------------------------------- */

export type BannerRow = {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string | null;
  imageMobile: string | null;
  tone: string;
  sortOrder: number;
  isActive: boolean;
};

type BannerFormState = {
  id: string | null;
  title: string;
  subtitle: string;
  badge: string;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string;
  imageMobile: string;
  tone: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyBanner: BannerFormState = {
  id: null,
  title: '',
  subtitle: '',
  badge: '',
  ctaLabel: 'مشاهده',
  ctaUrl: '/',
  imageUrl: '',
  imageMobile: '',
  tone: 'orange',
  sortOrder: '0',
  isActive: true,
};

const TONES = [
  { value: 'orange', label: 'نارنجی' },
  { value: 'dark', label: 'تیره' },
  { value: 'gold', label: 'طلایی' },
  { value: 'light', label: 'روشن' },
];

export function BannerManager({ banners }: { banners: BannerRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<BannerFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof BannerFormState>(key: K, value: BannerFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim() || !form.ctaLabel.trim() || !form.ctaUrl.trim()) {
      setError('عنوان، متن و لینک دکمه بنر الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      badge: form.badge,
      ctaLabel: form.ctaLabel,
      ctaUrl: form.ctaUrl,
      imageUrl: form.imageUrl,
      imageMobile: form.imageMobile,
      tone: form.tone,
      sortOrder: Number(form.sortOrder || '0'),
      isActive: form.isActive,
    };
    const res = form.id
      ? await adminFetch(`/api/admin/banners/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/banners', 'POST', payload);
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
    const res = await adminFetch(`/api/admin/banners/${id}`, 'PATCH', { isActive: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/banners/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <PanelCard
      title="بنرهای اسلایدر"
      actions={
        <button type="button" className="btn btn-outline !py-1.5 text-xs" onClick={() => setForm({ ...emptyBanner })}>
          <Plus size={14} />
          بنر جدید
        </button>
      }
    >
      {form && (
        <form onSubmit={save} className="mb-5 grid gap-3 rounded-xl border border-brand-line bg-brand-canvas/40 p-4 md:grid-cols-3">
          <Field label="عنوان">
            <input className="field" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label="زیرعنوان">
            <input className="field" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
          </Field>
          <Field label="برچسب (Badge)">
            <input className="field" value={form.badge} onChange={(e) => set('badge', e.target.value)} />
          </Field>
          <Field label="متن دکمه">
            <input className="field" value={form.ctaLabel} onChange={(e) => set('ctaLabel', e.target.value)} />
          </Field>
          <Field label="لینک دکمه">
            <input dir="ltr" className="field" value={form.ctaUrl} onChange={(e) => set('ctaUrl', e.target.value)} />
          </Field>
          <Field label="رنگ‌بندی">
            <select className="field" value={form.tone} onChange={(e) => set('tone', e.target.value)}>
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="تصویر دسکتاپ">
            <input dir="ltr" className="field" placeholder="https://…" value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} />
          </Field>
          <Field label="تصویر موبایل">
            <input dir="ltr" className="field" placeholder="https://…" value={form.imageMobile} onChange={(e) => set('imageMobile', e.target.value)} />
          </Field>
          <Field label="ترتیب">
            <input dir="ltr" className="field" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value.replace(/[^0-9]/g, ''))} />
          </Field>
          <div className="flex items-end pb-1">
            <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="فعال" />
          </div>
          <div className="flex items-center justify-end gap-2 md:col-span-2">
            {error && <FormMessage error={error} />}
            <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
              <X size={14} />
              انصراف
            </button>
            <SubmitButton loading={saving}>{form.id ? 'ذخیره' : 'ایجاد بنر'}</SubmitButton>
          </div>
        </form>
      )}

      {banners.length === 0 ? (
        <EmptyState title="بنری ثبت نشده است" description="اولین بنر اسلایدر را بسازید." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>عنوان</Th>
              <Th>لینک</Th>
              <Th>رنگ</Th>
              <Th>ترتیب</Th>
              <Th>فعال</Th>
              <Th className="text-left">عملیات</Th>
            </tr>
          </thead>
          <tbody>
            {banners.map((b) => (
              <tr key={b.id} className="hover:bg-brand-canvas/60">
                <Td>
                  <span className="text-[13px] font-semibold">{b.title}</span>
                  {b.badge && <span className="chip mt-1 !text-[10px]">{b.badge}</span>}
                </Td>
                <Td dir="ltr" className="text-[11px] text-brand-muted">
                  {b.ctaUrl} — {b.ctaLabel}
                </Td>
                <Td className="text-xs">{TONES.find((t) => t.value === b.tone)?.label ?? b.tone}</Td>
                <Td className="text-xs">{toFaDigits(b.sortOrder)}</Td>
                <Td>
                  <Toggle checked={b.isActive} onChange={(next) => toggle(b.id, next)} />
                </Td>
                <Td className="text-left">
                  <span className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost !p-2"
                      title="ویرایش"
                      onClick={() => setForm({ ...emptyBanner, id: b.id, title: b.title, subtitle: b.subtitle ?? '', badge: b.badge ?? '', ctaLabel: b.ctaLabel, ctaUrl: b.ctaUrl, imageUrl: b.imageUrl ?? '', imageMobile: b.imageMobile ?? '', tone: b.tone, sortOrder: String(b.sortOrder), isActive: b.isActive })}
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
      {rowError && <div className="mt-3"><FormMessage error={rowError} /></div>}
    </PanelCard>
  );
}

/* --------------------------------- sections --------------------------------- */

export type SectionRow = {
  id: string;
  key: string;
  title: string;
  subtitle: string | null;
  isActive: boolean;
  sortOrder: number;
};

type SectionFormState = {
  id: string | null;
  key: string;
  title: string;
  subtitle: string;
  isActive: boolean;
  sortOrder: string;
};

const emptySection: SectionFormState = {
  id: null,
  key: '',
  title: '',
  subtitle: '',
  isActive: true,
  sortOrder: '0',
};

export function SectionManager({ sections }: { sections: SectionRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<SectionFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof SectionFormState>(key: K, value: SectionFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.key.trim() || !form.title.trim()) {
      setError('کلید و عنوان بخش الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      key: form.key.trim(),
      title: form.title,
      subtitle: form.subtitle,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder || '0'),
    };
    const res = form.id
      ? await adminFetch(`/api/admin/sections/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/sections', 'POST', payload);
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
    const res = await adminFetch(`/api/admin/sections/${id}`, 'PATCH', { isActive: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/sections/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <PanelCard
      title="بخش‌های صفحه اصلی"
      actions={
        <button type="button" className="btn btn-outline !py-1.5 text-xs" onClick={() => setForm({ ...emptySection })}>
          <Plus size={14} />
          بخش جدید
        </button>
      }
    >
      {form && (
        <form onSubmit={save} className="mb-5 grid gap-3 rounded-xl border border-brand-line bg-brand-canvas/40 p-4 md:grid-cols-3">
          <Field label="کلید (یکتا)" hint="مثلاً bestsellers یا new-arrivals">
            <input dir="ltr" className="field" value={form.key} onChange={(e) => set('key', e.target.value)} />
          </Field>
          <Field label="عنوان">
            <input className="field" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label="ترتیب">
            <input dir="ltr" className="field" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value.replace(/[^0-9]/g, ''))} />
          </Field>
          <Field label="زیرعنوان" className="md:col-span-2">
            <input className="field" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
          </Field>
          <div className="flex items-end pb-1">
            <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="فعال" />
          </div>
          <div className="flex items-center justify-end gap-2 md:col-span-3">
            {error && <FormMessage error={error} />}
            <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
              <X size={14} />
              انصراف
            </button>
            <SubmitButton loading={saving}>{form.id ? 'ذخیره' : 'ایجاد بخش'}</SubmitButton>
          </div>
        </form>
      )}

      {sections.length === 0 ? (
        <EmptyState title="بخشی ثبت نشده است" />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>عنوان</Th>
              <Th>کلید</Th>
              <Th>زیرعنوان</Th>
              <Th>ترتیب</Th>
              <Th>فعال</Th>
              <Th className="text-left">عملیات</Th>
            </tr>
          </thead>
          <tbody>
            {sections.map((s) => (
              <tr key={s.id} className="hover:bg-brand-canvas/60">
                <Td className="font-semibold">{s.title}</Td>
                <Td dir="ltr" className="text-[11px] text-brand-muted">{s.key}</Td>
                <Td className="max-w-[220px] truncate text-xs text-brand-muted">{s.subtitle ?? '—'}</Td>
                <Td className="text-xs">{toFaDigits(s.sortOrder)}</Td>
                <Td>
                  <Toggle checked={s.isActive} onChange={(next) => toggle(s.id, next)} />
                </Td>
                <Td className="text-left">
                  <span className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost !p-2"
                      title="ویرایش"
                      onClick={() => setForm({ id: s.id, key: s.key, title: s.title, subtitle: s.subtitle ?? '', isActive: s.isActive, sortOrder: String(s.sortOrder) })}
                    >
                      <Pencil size={15} />
                    </button>
                    <ConfirmButton onConfirm={() => remove(s.id)} confirmLabel="حذف؟">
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