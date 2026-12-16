'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Pencil, Trash2, Star, AlertCircle, MapPin } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/components/providers/StoreProvider';
import { PROVINCES } from '@/lib/labels';
import { toFaDigits } from '@/lib/persian';
import { cn } from '@/lib/utils';
import { z } from 'zod';

export type AddressItem = {
  id: string;
  title: string;
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  addressLine: string;
  postalCode: string;
  buildingNo: string | null;
  unit: string | null;
  isDefault: boolean;
};

type FormState = {
  title: string;
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  addressLine: string;
  postalCode: string;
  buildingNo: string;
  unit: string;
  isDefault: boolean;
};

const EMPTY_FORM: FormState = {
  title: 'خانه',
  receiverName: '',
  phone: '',
  province: '',
  city: '',
  addressLine: '',
  postalCode: '',
  buildingNo: '',
  unit: '',
  isDefault: false,
};

const addressFormSchema = z.object({
  title: z.string().trim().min(1, 'عنوان آدرس را وارد کنید.'),
  receiverName: z.string().trim().min(2, 'نام گیرنده باید حداقل ۲ کاراکتر باشد.'),
  phone: z.string().trim().regex(/^09\d{9}$/, 'شماره موبایل گیرنده معتبر نیست.'),
  province: z.string().min(1, 'استان را انتخاب کنید.'),
  city: z.string().trim().min(2, 'نام شهر را وارد کنید.'),
  addressLine: z.string().trim().min(5, 'نشانی باید حداقل ۵ کاراکتر باشد.'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'کد پستی باید ۱۰ رقم باشد.'),
});

export function AddressManager({ initialAddresses }: { initialAddresses: AddressItem[] }) {
  const router = useRouter();
  const { notify } = useStore();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (address: AddressItem) => {
    setEditingId(address.id);
    setForm({
      title: address.title,
      receiverName: address.receiverName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      addressLine: address.addressLine,
      postalCode: address.postalCode,
      buildingNo: address.buildingNo ?? '',
      unit: address.unit ?? '',
      isDefault: address.isDefault,
    });
    setError(null);
    setModalOpen(true);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = addressFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `/api/account/addresses/${editingId}` : '/api/account/addresses',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...parsed.data,
            buildingNo: form.buildingNo,
            unit: form.unit,
            isDefault: form.isDefault,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'ذخیره آدرس ممکن نشد.');
        return;
      }

      const saved = data.address as AddressItem;
      setAddresses((prev) => {
        let next = editingId ? prev.filter((a) => a.id !== editingId) : [...prev];
        if (saved.isDefault) {
          next = next.map((a) => ({ ...a, isDefault: false }));
        }
        next.push(saved);
        // The user must always keep exactly one default address.
        if (!next.some((a) => a.isDefault) && next.length) {
          next = next.map((a) => ({ ...a }));
          next[0] = { ...next[0], isDefault: true };
        }
        return next;
      });
      setModalOpen(false);
      notify(editingId ? 'آدرس با موفقیت ویرایش شد.' : 'آدرس جدید اضافه شد.');
      router.refresh();
    } catch {
      setError('خطای شبکه. لطفاً اتصال خود را بررسی کنید.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (address: AddressItem) => {
    if (!window.confirm('این آدرس حذف شود؟')) return;
    setBusyId(address.id);
    try {
      const res = await fetch(`/api/account/addresses/${address.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error ?? 'حذف آدرس ممکن نشد.', 'error');
        return;
      }
      setAddresses((prev) => {
        const rest = prev.filter((a) => a.id !== address.id);
        if (address.isDefault && rest.length) {
          rest[0] = { ...rest[0], isDefault: true };
        }
        return rest;
      });
      notify('آدرس حذف شد.');
      router.refresh();
    } catch {
      notify('خطای شبکه.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const onSetDefault = async (address: AddressItem) => {
    setBusyId(address.id);
    try {
      const res = await fetch(`/api/account/addresses/${address.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: address.title,
          receiverName: address.receiverName,
          phone: address.phone,
          province: address.province,
          city: address.city,
          addressLine: address.addressLine,
          postalCode: address.postalCode,
          buildingNo: address.buildingNo ?? '',
          unit: address.unit ?? '',
          isDefault: true,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify(data.error ?? 'انجام نشد.', 'error');
        return;
      }
      const data = await res.json();
      setAddresses((prev) =>
        prev.map((a) => (a.id === address.id ? { ...data.address } : { ...a, isDefault: false })),
      );
      notify('آدرس پیش‌فرض به‌روزرسانی شد.');
      router.refresh();
    } catch {
      notify('خطای شبکه.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">
            <MapPin className="size-4" />
            حساب کاربری
          </p>
          <h1 className="mt-2 text-2xl font-bold text-brand-ink">آدرس‌های من</h1>
        </div>
        <button type="button" onClick={openNew} className="btn btn-primary px-5 py-2.5 text-[13px]">
          <Plus className="size-4" />
          افزودن آدرس جدید
        </button>
      </div>

      {addresses.length === 0 ? (
        <section className="card flex flex-col items-center gap-4 px-4 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-canvas text-brand-muted">
            <MapPin className="size-6" />
          </span>
          <p className="text-sm leading-7 text-brand-muted">
            هنوز آدرسی ثبت نکرده‌اید.
            <br />
            برای دریافت سریع‌تر سفارش، اولین آدرس خود را اضافه کنید.
          </p>
          <button type="button" onClick={openNew} className="btn btn-primary px-6 py-3 text-[13px]">
            افزودن اولین آدرس
          </button>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={cn(
                'card flex flex-col p-5',
                address.isDefault && 'border-brand-orange/60 shadow-soft',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-bold text-brand-ink">
                  <MapPin className="size-4 text-brand-deep" />
                  {address.title}
                </h2>
                {address.isDefault && (
                  <span className="rounded-full bg-[#FFF5E6] px-2.5 py-1 text-[11px] font-bold text-[#A9640B]">
                    پیش‌فرض
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm font-semibold text-brand-ink">
                {address.receiverName}
                <span className="ms-2 text-xs font-normal text-brand-muted num" dir="ltr">
                  {toFaDigits(address.phone)}
                </span>
              </p>
              <p className="mt-2 text-sm leading-7 text-brand-muted">
                {address.province}، {address.city}
                <span className="block">{address.addressLine}</span>
                {address.buildingNo && <span className="block">پلاک {toFaDigits(address.buildingNo)}</span>}
                {address.unit && <span className="block">واحد {toFaDigits(address.unit)}</span>}
                <span className="block num" dir="ltr">
                  کد پستی: {toFaDigits(address.postalCode)}
                </span>
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-brand-line pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(address)}
                  className="btn btn-outline px-4 py-2 text-xs"
                >
                  <Pencil className="size-3.5" />
                  ویرایش
                </button>
                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => onSetDefault(address)}
                    disabled={busyId === address.id}
                    className="btn btn-outline px-4 py-2 text-xs"
                  >
                    {busyId === address.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Star className="size-3.5" />
                    )}
                    پیش‌فرض کن
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDelete(address)}
                  disabled={busyId === address.id}
                  className="btn btn-ghost ms-auto px-4 py-2 text-xs text-brand-red"
                >
                  {busyId === address.id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  حذف
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="فرم آدرس">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 p-6 md:p-8">
          <h2 className="text-xl font-bold text-brand-ink">
            {editingId ? 'ویرایش آدرس' : 'آدرس جدید'}
          </h2>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="addr-title">
                عنوان آدرس
              </label>
              <input
                id="addr-title"
                className="field"
                placeholder="مثلاً خانه یا محل کار"
                value={form.title}
                onChange={set('title')}
                disabled={saving}
              />
            </div>
            <div>
              <label className="label" htmlFor="addr-receiver">
                نام گیرنده
              </label>
              <input
                id="addr-receiver"
                className="field"
                placeholder="نام و نام خانوادگی"
                value={form.receiverName}
                onChange={set('receiverName')}
                disabled={saving}
              />
            </div>
            <div>
              <label className="label" htmlFor="addr-phone">
                شماره موبایل گیرنده
              </label>
              <input
                id="addr-phone"
                type="tel"
                dir="ltr"
                inputMode="numeric"
                className="field text-left"
                placeholder="09123456789"
                value={form.phone}
                onChange={set('phone')}
                disabled={saving}
              />
            </div>
            <div>
              <label className="label" htmlFor="addr-province">
                استان
              </label>
              <select
                id="addr-province"
                className="field"
                value={form.province}
                onChange={set('province')}
                disabled={saving}
              >
                <option value="">انتخاب استان…</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="addr-city">
                شهر
              </label>
              <input
                id="addr-city"
                className="field"
                placeholder="مثلاً تهران"
                value={form.city}
                onChange={set('city')}
                disabled={saving}
              />
            </div>
            <div>
              <label className="label" htmlFor="addr-postal">
                کد پستی
              </label>
              <input
                id="addr-postal"
                type="text"
                dir="ltr"
                inputMode="numeric"
                className="field text-left"
                placeholder="۱۰ رقم"
                value={form.postalCode}
                onChange={set('postalCode')}
                disabled={saving}
              />
            </div>
            <div>
              <label className="label" htmlFor="addr-building">
                پلاک / شماره ساختمان <span className="font-normal text-brand-muted">(اختیاری)</span>
              </label>
              <input
                id="addr-building"
                className="field"
                value={form.buildingNo}
                onChange={set('buildingNo')}
                disabled={saving}
              />
            </div>
            <div>
              <label className="label" htmlFor="addr-unit">
                واحد <span className="font-normal text-brand-muted">(اختیاری)</span>
              </label>
              <input
                id="addr-unit"
                className="field"
                value={form.unit}
                onChange={set('unit')}
                disabled={saving}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="addr-line">
              نشانی کامل
            </label>
            <textarea
              id="addr-line"
              rows={3}
              className="field resize-none"
              placeholder="خیابان، کوچه، محل و …"
              value={form.addressLine}
              onChange={set('addressLine')}
              disabled={saving}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-ink">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm((prev) => ({ ...prev, isDefault: e.target.checked }))}
              disabled={saving}
              className="size-4 accent-[#F49A16]"
            />
            این آدرس را به‌عنوان آدرس پیش‌فرض ثبت کن
          </label>

          <div className="mt-1 flex items-center gap-3">
            <button type="submit" className="btn btn-primary px-6" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              {saving ? 'در حال ذخیره…' : 'ذخیره آدرس'}
            </button>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-ghost px-4" disabled={saving}>
              انصراف
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}