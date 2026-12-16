'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { formatFaDate, toFaDigits } from '@/lib/persian';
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

export type ArticleRow = {
  id: string;
  slug: string;
  titleFa: string;
  titleEn: string | null;
  excerpt: string;
  body: string;
  author: string;
  readingTime: number;
  categoryId: string | null;
  categoryName: string | null;
  isPublished: boolean;
  publishedAt: string;
};

type ArticleFormState = {
  id: string | null;
  titleFa: string;
  titleEn: string;
  slug: string;
  excerpt: string;
  body: string;
  author: string;
  readingTime: string;
  categoryId: string;
  isPublished: boolean;
};

const emptyForm: ArticleFormState = {
  id: null,
  titleFa: '',
  titleEn: '',
  slug: '',
  excerpt: '',
  body: '',
  author: '',
  readingTime: '5',
  categoryId: '',
  isPublished: true,
};

export function ArticleManager({
  articles,
  categories,
}: {
  articles: ArticleRow[];
  categories: Array<{ id: string; nameFa: string }>;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ArticleFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const set = <K extends keyof ArticleFormState>(key: K, value: ArticleFormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.titleFa.trim() || !form.excerpt.trim() || !form.body.trim() || !form.author.trim()) {
      setError('عنوان، چکیده، متن و نام نویسنده الزامی است.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      titleFa: form.titleFa,
      titleEn: form.titleEn,
      slug: form.slug,
      excerpt: form.excerpt,
      body: form.body,
      author: form.author,
      readingTime: Number(form.readingTime || '5'),
      categoryId: form.categoryId || null,
      isPublished: form.isPublished,
    };
    const res = form.id
      ? await adminFetch(`/api/admin/articles/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/articles', 'POST', payload);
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
    const res = await adminFetch(`/api/admin/articles/${id}`, 'PATCH', { isPublished: next });
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  async function remove(id: string) {
    setRowError(null);
    const res = await adminFetch(`/api/admin/articles/${id}`, 'DELETE');
    if (!res.ok) setRowError(res.error ?? null);
    else router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">مقالات</h1>
        <button
          type="button"
          className="btn btn-primary !py-2.5 text-xs"
          onClick={() => setForm({ ...emptyForm })}
        >
          <Plus size={16} />
          مقاله جدید
        </button>
      </div>

      {form && (
        <PanelCard title={form.id ? 'ویرایش مقاله' : 'مقاله جدید'}>
          <form onSubmit={save} className="grid gap-4 md:grid-cols-3">
            <Field label="عنوان فارسی">
              <input className="field" value={form.titleFa} onChange={(e) => set('titleFa', e.target.value)} />
            </Field>
            <Field label="عنوان انگلیسی (اختیاری)">
              <input dir="ltr" className="field" value={form.titleEn} onChange={(e) => set('titleEn', e.target.value)} />
            </Field>
            <Field label="نامک (خودی=از عنوان)">
              <input dir="ltr" className="field" value={form.slug} onChange={(e) => set('slug', e.target.value)} />
            </Field>
            <Field label="نویسنده">
              <input className="field" value={form.author} onChange={(e) => set('author', e.target.value)} />
            </Field>
            <Field label="دسته‌بندی">
              <select className="field" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
                <option value="">بدون دسته</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.nameFa}</option>
                ))}
              </select>
            </Field>
            <Field label="زمان مطالعه (دقیقه)">
              <input dir="ltr" inputMode="numeric" className="field" value={form.readingTime} onChange={(e) => set('readingTime', e.target.value.replace(/[^0-9]/g, ''))} />
            </Field>
            <Field label="چکیده" className="md:col-span-3">
              <textarea rows={2} className="field" value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
            </Field>
            <Field label="متن مقاله" className="md:col-span-3">
              <textarea rows={8} className="field" value={form.body} onChange={(e) => set('body', e.target.value)} />
            </Field>
            <div className="flex items-center pb-1 md:col-span-1">
              <Toggle checked={form.isPublished} onChange={(v) => set('isPublished', v)} label="منتشر شده" />
            </div>
            <div className="md:col-span-2 flex items-center justify-end gap-2">
              {error && <FormMessage error={error} />}
              <button type="button" className="btn btn-ghost text-xs" onClick={() => setForm(null)}>
                <X size={14} />
                انصراف
              </button>
              <SubmitButton loading={saving}>
                {form.id ? 'ذخیره تغییرات' : 'ایجاد مقاله'}
              </SubmitButton>
            </div>
          </form>
        </PanelCard>
      )}

      <div className="card overflow-hidden">
        {articles.length === 0 ? (
          <EmptyState title="مقاله‌ای ثبت نشده است" description="اولین مقاله وبلاگ را بنویسید." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>عنوان</Th>
                <Th>نویسنده</Th>
                <Th>دسته</Th>
                <Th>زمان مطالعه</Th>
                <Th>تاریخ انتشار</Th>
                <Th>وضعیت</Th>
                <Th className="text-left">عملیات</Th>
              </tr>
            </thead>
            <tbody>
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-brand-canvas/60">
                  <Td>
                    <span className="line-clamp-1 text-[13px] font-semibold">{a.titleFa}</span>
                    <span dir="ltr" className="block text-[10px] text-brand-muted">{a.slug}</span>
                  </Td>
                  <Td className="text-xs">{a.author}</Td>
                  <Td className="text-xs text-brand-muted">{a.categoryName ?? '—'}</Td>
                  <Td className="text-xs">{toFaDigits(a.readingTime)} دقیقه</Td>
                  <Td className="whitespace-nowrap text-[11px] text-brand-muted">
                    {formatFaDate(a.publishedAt)}
                  </Td>
                  <Td>
                    <Toggle checked={a.isPublished} onChange={(next) => toggle(a.id, next)} />
                  </Td>
                  <Td className="text-left">
                    <span className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="btn btn-ghost !p-2"
                        title="ویرایش"
                        onClick={() =>
                          setForm({
                            id: a.id,
                            titleFa: a.titleFa,
                            titleEn: a.titleEn ?? '',
                            slug: a.slug,
                            excerpt: a.excerpt,
                            body: a.body,
                            author: a.author,
                            readingTime: String(a.readingTime),
                            categoryId: a.categoryId ?? '',
                            isPublished: a.isPublished,
                          })
                        }
                      >
                        <Pencil size={15} />
                      </button>
                      <ConfirmButton onConfirm={() => remove(a.id)} confirmLabel="حذف؟">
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