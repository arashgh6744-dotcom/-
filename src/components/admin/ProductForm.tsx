'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import {
  CONCENTRATION_LABEL,
  GENDER_LABEL,
  LONGEVITY_LABEL,
  NOTE_TYPE_LABEL,
  OCCASIONS,
  SEASONS,
  SILLAGE_LABEL,
} from '@/lib/labels';
import { cn } from '@/lib/utils';
import { toFaDigits } from '@/lib/persian';
import { adminFetch } from '@/components/admin/api';
import { Field, FormMessage, PanelCard, SubmitButton, Toggle } from '@/components/admin/ui';

type IdOption = { id: string; label: string };

export type VariantRow = {
  id?: string;
  volumeMl: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  isActive: boolean;
};

export type ProductFormData = {
  id?: string;
  nameFa: string;
  nameEn: string;
  slug: string;
  brandId: string;
  categoryId: string;
  familyId: string;
  gender: string;
  concentration: string;
  shortDesc: string;
  descriptionFa: string;
  storyFa: string;
  perfumer: string;
  releaseYear: string;
  country: string;
  longevity: string;
  sillage: string;
  sweetness: number;
  freshness: number;
  warmth: number;
  spiciness: number;
  versatility: number;
  formality: number;
  seasons: string[];
  occasions: string[];
  images: string;
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  isExclusive: boolean;
  isGiftSet: boolean;
  seoTitle: string;
  seoDescription: string;
  variants: VariantRow[];
  notes: { TOP: string[]; HEART: string[]; BASE: string[] };
};

export const emptyProductForm: ProductFormData = {
  nameFa: '',
  nameEn: '',
  slug: '',
  brandId: '',
  categoryId: '',
  familyId: '',
  gender: 'UNISEX',
  concentration: 'EDP',
  shortDesc: '',
  descriptionFa: '',
  storyFa: '',
  perfumer: '',
  releaseYear: '',
  country: '',
  longevity: 'MODERATE',
  sillage: 'MODERATE',
  sweetness: 3,
  freshness: 3,
  warmth: 3,
  spiciness: 3,
  versatility: 3,
  formality: 3,
  seasons: [],
  occasions: [],
  images: '',
  isActive: true,
  isFeatured: false,
  isBestSeller: false,
  isNew: false,
  isExclusive: false,
  isGiftSet: false,
  seoTitle: '',
  seoDescription: '',
  variants: [{ volumeMl: '50', sku: '', price: '', compareAtPrice: '', stock: '0', isActive: true }],
  notes: { TOP: [], HEART: [], BASE: [] },
};

const RADAR_SLIDERS = [
  { key: 'sweetness', label: 'شیرینی' },
  { key: 'freshness', label: 'طراوت' },
  { key: 'warmth', label: 'گرمی' },
  { key: 'spiciness', label: 'ادویه‌ای' },
  { key: 'versatility', label: 'همه‌کاره بودن' },
  { key: 'formality', label: 'رسمی بودن' },
] as const;

export function ProductForm({
  initial,
  brands,
  categories,
  families,
  notes,
}: {
  initial: ProductFormData;
  brands: IdOption[];
  categories: IdOption[];
  families: IdOption[];
  notes: Array<{ id: string; nameFa: string }>;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setVariant = (index: number, patch: Partial<VariantRow>) =>
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    }));

  const toggleInList = (list: string[], code: string) =>
    list.includes(code) ? list.filter((c) => c !== code) : [...list, code];

  const toggleNote = (type: 'TOP' | 'HEART' | 'BASE', noteId: string) =>
    setForm((f) => ({
      ...f,
      notes: {
        ...f.notes,
        [type]: f.notes[type].includes(noteId)
          ? f.notes[type].filter((n) => n !== noteId)
          : [...f.notes[type], noteId],
      },
    }));

  function buildPayload() {
    const images = form.images
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const variants = form.variants.map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      volumeMl: Number(v.volumeMl),
      sku: v.sku.trim(),
      price: Number(v.price),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
      stock: Number(v.stock || '0'),
      isActive: v.isActive,
    }));

    const noteRefs = (['TOP', 'HEART', 'BASE'] as const).flatMap((type) =>
      form.notes[type].map((noteId) => ({ noteId, type })),
    );

    return {
      nameFa: form.nameFa.trim(),
      nameEn: form.nameEn.trim(),
      slug: form.slug.trim(),
      brandId: form.brandId,
      categoryId: form.categoryId || null,
      familyId: form.familyId || null,
      gender: form.gender,
      concentration: form.concentration,
      shortDesc: form.shortDesc.trim(),
      descriptionFa: form.descriptionFa.trim(),
      storyFa: form.storyFa || null,
      perfumer: form.perfumer || null,
      releaseYear: form.releaseYear ? Number(form.releaseYear) : null,
      country: form.country || null,
      longevity: form.longevity,
      sillage: form.sillage,
      sweetness: form.sweetness,
      freshness: form.freshness,
      warmth: form.warmth,
      spiciness: form.spiciness,
      versatility: form.versatility,
      formality: form.formality,
      seasons: form.seasons,
      occasions: form.occasions,
      images,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      isBestSeller: form.isBestSeller,
      isNew: form.isNew,
      isExclusive: form.isExclusive,
      isGiftSet: form.isGiftSet,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
      variants,
      notes: noteRefs,
    };
  }

  function validate(): string | null {
    if (!form.nameFa.trim()) return 'نام فارسی محصول را وارد کنید.';
    if (!form.nameEn.trim()) return 'نام انگلیسی محصول را وارد کنید.';
    if (!form.brandId) return 'برند محصول را انتخاب کنید.';
    if (!form.shortDesc.trim()) return 'توضیح کوتاه محصول را وارد کنید.';
    if (!form.descriptionFa.trim()) return 'توضیحات کامل محصول را وارد کنید.';
    if (form.variants.length === 0) return 'حداقل یک تنوع (حجم/قیمت) تعریف کنید.';
    for (const [i, v] of form.variants.entries()) {
      if (!v.sku.trim()) return `کد SKU برای ردیف ${toFaDigits(i + 1)} تنوع‌ها الزامی است.`;
      if (!Number(v.volumeMl) || Number(v.volumeMl) <= 0)
        return `حجم برای ردیف ${toFaDigits(i + 1)} تنوع‌ها معتبر نیست.`;
      if (v.price === '' || Number.isNaN(Number(v.price)) || Number(v.price) < 0)
        return `قیمت ردیف ${toFaDigits(i + 1)} تنوع‌ها معتبر نیست.`;
    }
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    setSaving(true);
    setError(null);
    const payload = buildPayload();
    const res = form.id
      ? await adminFetch(`/api/admin/products/${form.id}`, 'PATCH', payload)
      : await adminFetch('/api/admin/products', 'POST', payload);
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? 'ذخیره ناموفق بود.');
      return;
    }
    router.push('/admin/products');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 pb-24">
      <PanelCard title="اطلاعات اصلی">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="نام فارسی">
            <input className="field" value={form.nameFa} onChange={(e) => set('nameFa', e.target.value)} />
          </Field>
          <Field label="نام انگلیسی">
            <input dir="ltr" className="field" value={form.nameEn} onChange={(e) => set('nameEn', e.target.value)} />
          </Field>
          <Field label="نامک (اسلاگ)" hint="در صورت خالی بودن از نام انگلیسی ساخته می‌شود.">
            <input dir="ltr" className="field" value={form.slug} onChange={(e) => set('slug', e.target.value)} />
          </Field>
          <Field label="برند">
            <select className="field" value={form.brandId} onChange={(e) => set('brandId', e.target.value)}>
              <option value="">انتخاب برند…</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.label}</option>
              ))}
            </select>
          </Field>
          <Field label="دسته‌بندی">
            <select className="field" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
              <option value="">بدون دسته‌بندی</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field label="خانواده رایحه">
            <select className="field" value={form.familyId} onChange={(e) => set('familyId', e.target.value)}>
              <option value="">بدون خانواده</option>
              {families.map((f) => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
          </Field>
          <Field label="گروه هدف">
            <select className="field" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
              {Object.entries(GENDER_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="غلظت">
            <select className="field" value={form.concentration} onChange={(e) => set('concentration', e.target.value)}>
              {Object.entries(CONCENTRATION_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="کشور سازنده">
            <input className="field" value={form.country} onChange={(e) => set('country', e.target.value)} />
          </Field>
          <Field label="عطار (Perfumer)">
            <input className="field" value={form.perfumer} onChange={(e) => set('perfumer', e.target.value)} />
          </Field>
          <Field label="سال انتشار">
            <input dir="ltr" inputMode="numeric" className="field" value={form.releaseYear} onChange={(e) => set('releaseYear', e.target.value)} />
          </Field>
          <Field label="توضیح کوتاه" className="md:col-span-3">
            <input className="field" value={form.shortDesc} onChange={(e) => set('shortDesc', e.target.value)} />
          </Field>
        </div>
      </PanelCard>

      <PanelCard title="توضیحات">
        <div className="grid gap-4">
          <Field label="توضیحات کامل">
            <textarea rows={5} className="field" value={form.descriptionFa} onChange={(e) => set('descriptionFa', e.target.value)} />
          </Field>
          <Field label="داستان رایحه (اختیاری)">
            <textarea rows={3} className="field" value={form.storyFa} onChange={(e) => set('storyFa', e.target.value)} />
          </Field>
        </div>
      </PanelCard>

      <PanelCard title="مشخصات رایحه">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="ماندگاری">
            <select className="field" value={form.longevity} onChange={(e) => set('longevity', e.target.value)}>
              {Object.entries(LONGEVITY_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="پخش بو (Sillage)">
            <select className="field" value={form.sillage} onChange={(e) => set('sillage', e.target.value)}>
              {Object.entries(SILLAGE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {RADAR_SLIDERS.map(({ key, label }) => (
            <label key={key} className="block">
              <span className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-brand-muted">{label}</span>
                <span className="font-bold text-brand-ink">{toFaDigits(form[key])}</span>
              </span>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={form[key]}
                onChange={(e) => set(key, Number(e.target.value))}
                className="w-full accent-brand-orange"
              />
            </label>
          ))}
        </div>
      </PanelCard>

      <PanelCard title="فصل و مناسب بودن">
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((s) => (
            <button
              key={s.code}
              type="button"
              className={cn('chip', form.seasons.includes(s.code) && 'chip-active')}
              onClick={() => set('seasons', toggleInList(form.seasons, s.code))}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-brand-line pt-3">
          {OCCASIONS.map((o) => (
            <button
              key={o.code}
              type="button"
              className={cn('chip', form.occasions.includes(o.code) && 'chip-active')}
              onClick={() => set('occasions', toggleInList(form.occasions, o.code))}
            >
              {o.label}
            </button>
          ))}
        </div>
      </PanelCard>

      <PanelCard title="نُت‌های رایحه">
        <div className="grid gap-4 md:grid-cols-3">
          {(['TOP', 'HEART', 'BASE'] as const).map((type) => (
            <div key={type}>
              <p className="label">{NOTE_TYPE_LABEL[type]}</p>
              <div className="hide-scrollbar flex max-h-44 flex-wrap content-start gap-1.5 overflow-y-auto rounded-xl border border-brand-line bg-brand-canvas/50 p-2">
                {notes.length === 0 && (
                  <span className="text-[11px] text-brand-muted">نتی ثبت نشده است.</span>
                )}
                {notes.map((n) => {
                  const active = form.notes[type].includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className={cn('chip !text-[11px]', active && 'chip-active')}
                      onClick={() => toggleNote(type, n.id)}
                    >
                      {n.nameFa}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-[10px] text-brand-muted">
                {toFaDigits(form.notes[type].length)} نت انتخاب شده
              </p>
            </div>
          ))}
        </div>
      </PanelCard>

      <PanelCard
        title="تنوع‌ها، قیمت و موجودی"
        actions={
          <button
            type="button"
            className="btn btn-outline !px-3 !py-1.5 text-xs"
            onClick={() =>
              setForm((f) => ({
                ...f,
                variants: [
                  ...f.variants,
                  { volumeMl: '', sku: '', price: '', compareAtPrice: '', stock: '0', isActive: true },
                ],
              }))
            }
          >
            <Plus size={14} />
            افزودن تنوع
          </button>
        }
      >
        <div className="space-y-3">
          {form.variants.map((v, i) => (
            <div
              key={v.id ?? `new-${i}`}
              className="grid items-end gap-2 rounded-xl border border-brand-line bg-brand-canvas/40 p-3 md:grid-cols-7"
            >
              <Field label="حجم (میلی‌لیتر)">
                <input dir="ltr" className="field !py-2" value={v.volumeMl} onChange={(e) => setVariant(i, { volumeMl: e.target.value })} />
              </Field>
              <Field label="کد SKU">
                <input dir="ltr" className="field !py-2" value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} />
              </Field>
              <Field label="قیمت (تومان)">
                <input dir="ltr" className="field !py-2" value={v.price} onChange={(e) => setVariant(i, { price: e.target.value })} />
              </Field>
              <Field label="قیمت قبل تخفیف">
                <input dir="ltr" className="field !py-2" value={v.compareAtPrice} onChange={(e) => setVariant(i, { compareAtPrice: e.target.value })} />
              </Field>
              <Field label="موجودی">
                <input dir="ltr" className="field !py-2" value={v.stock} onChange={(e) => setVariant(i, { stock: e.target.value })} />
              </Field>
              <div className="pb-2.5">
                <Toggle
                  checked={v.isActive}
                  onChange={(next) => setVariant(i, { isActive: next })}
                  label="فعال"
                />
              </div>
              <button
                type="button"
                className="btn btn-ghost !p-2.5 text-brand-red hover:bg-rose-50"
                title="حذف این تنوع"
                disabled={form.variants.length <= 1}
                onClick={() => setForm((f) => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }))}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </PanelCard>

      <PanelCard title="تصاویر">
        <Field label="آدرس تصاویر" hint="هر خط یک آدرس تصویر (یا با کاما جدا کنید).">
          <textarea
            dir="ltr"
            rows={3}
            className="field"
            placeholder="https://…"
            value={form.images}
            onChange={(e) => set('images', e.target.value)}
          />
        </Field>
      </PanelCard>

      <PanelCard title="وضعیت و برچسب‌ها">
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <Toggle checked={form.isActive} onChange={(v) => set('isActive', v)} label="فعال در فروشگاه" />
          <Toggle checked={form.isFeatured} onChange={(v) => set('isFeatured', v)} label="ویترین (پیشنهاد)" />
          <Toggle checked={form.isBestSeller} onChange={(v) => set('isBestSeller', v)} label="پرفروش" />
          <Toggle checked={form.isNew} onChange={(v) => set('isNew', v)} label="جدید" />
          <Toggle checked={form.isExclusive} onChange={(v) => set('isExclusive', v)} label="انحصاری" />
          <Toggle checked={form.isGiftSet} onChange={(v) => set('isGiftSet', v)} label="ست هدیه" />
        </div>
      </PanelCard>

      <PanelCard title="سئو (SEO)">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="عنوان سئو">
            <input className="field" value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} />
          </Field>
          <Field label="توضیح سئو">
            <input className="field" value={form.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} />
          </Field>
        </div>
      </PanelCard>

      {error && <FormMessage error={error} />}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-line bg-white/95 px-4 py-3 backdrop-blur md:pr-[264px]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-end gap-3">
          <Link href="/admin/products" className="btn btn-ghost !py-2 text-xs">
            انصراف
          </Link>
          <SubmitButton loading={saving}>
            {form.id ? 'ذخیره تغییرات' : 'ایجاد محصول'}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}