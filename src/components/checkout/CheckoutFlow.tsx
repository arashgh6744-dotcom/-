'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  Gift,
  Loader2,
  MapPin,
  Package,
  Tag,
  User,
} from 'lucide-react';
import { PROVINCES } from '@/lib/labels';
import { formatToman, toFaDigits } from '@/lib/persian';
import { useStore } from '@/components/providers/StoreProvider';
import { cn } from '@/lib/utils';

type Method = { id: string; name: string; cost: number; estimatedDays: string; description: string | null };

type Props = {
  methods: Method[];
  subtotal: number;
  savings: number;
  count: number;
  freeShippingThreshold: number;
  user: { name: string; phone: string | null; email: string } | null;
  defaultAddress: {
    province: string;
    city: string;
    addressLine: string;
    postalCode: string;
    buildingNo: string | null;
    unit: string | null;
    receiverName: string;
    phone: string;
  } | null;
};

const STEPS = [
  { id: 1, label: 'اطلاعات مشتری', icon: User },
  { id: 2, label: 'نشانی ارسال', icon: MapPin },
  { id: 3, label: 'روش ارسال', icon: Package },
  { id: 4, label: 'پرداخت', icon: CreditCard },
];

export function CheckoutFlow(props: Props) {
  const router = useRouter();
  const { refreshCart, notify } = useStore();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [gatewayMessage, setGatewayMessage] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  const [form, setForm] = useState({
    name: props.user?.name ?? props.defaultAddress?.receiverName ?? '',
    phone: props.user?.phone ?? props.defaultAddress?.phone ?? '',
    email: props.user?.email ?? '',
    province: props.defaultAddress?.province ?? 'تهران',
    city: props.defaultAddress?.city ?? '',
    addressLine: props.defaultAddress?.addressLine ?? '',
    postalCode: props.defaultAddress?.postalCode ?? '',
    buildingNo: props.defaultAddress?.buildingNo ?? '',
    unit: props.defaultAddress?.unit ?? '',
    note: '',
  });

  const [isGift, setIsGift] = useState(false);
  const [giftName, setGiftName] = useState('');

  const [methodId, setMethodId] = useState(props.methods[0]?.id ?? '');
  const [discountInput, setDiscountInput] = useState('');
  const [discount, setDiscount] = useState<{ code: string; amount: number } | null>(null);
  const [discountError, setDiscountError] = useState('');
  const [checkingCode, setCheckingCode] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const method = props.methods.find((m) => m.id === methodId);
  const shippingCost =
    props.subtotal >= props.freeShippingThreshold ? 0 : (method?.cost ?? 0);
  const total = Math.max(0, props.subtotal - (discount?.amount ?? 0) + shippingCost);

  const stepOneValid =
    form.name.trim().length >= 3 && /^09\d{9}$/.test(form.phone.trim());
  const stepTwoValid =
    form.city.trim().length >= 2 &&
    form.addressLine.trim().length >= 10 &&
    /^\d{10}$/.test(form.postalCode.trim());

  const applyDiscount = async () => {
    if (!discountInput.trim()) return;
    setCheckingCode(true);
    setDiscountError('');
    try {
      const res = await fetch('/api/discounts/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: discountInput, subtotal: props.subtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setDiscount(null);
        setDiscountError(data.error ?? 'کد تخفیف معتبر نیست.');
      } else {
        setDiscount({ code: data.code, amount: data.amount });
        setDiscountError('');
        notify('کد تخفیف اعمال شد.');
      }
    } catch {
      setDiscountError('خطای شبکه. دوباره تلاش کنید.');
    } finally {
      setCheckingCode(false);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          email: form.email || undefined,
          isGift,
          giftName: isGift ? giftName.trim() || undefined : undefined,
          shippingMethodId: methodId,
          discountCode: discount?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'ثبت سفارش انجام نشد.');
        return;
      }

      setOrderNumber(data.orderNumber);
      await refreshCart();

      const pay = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: data.orderNumber }),
      });
      const payData = await pay.json().catch(() => ({}));

      if (pay.ok && payData.redirect) {
        window.location.href = payData.redirect;
        return;
      }

      setGatewayMessage(
        payData.error ??
          'درگاه پرداخت آنلاین هنوز پیکربندی نشده است. سفارش شما ثبت شد و برای هماهنگی پرداخت با شما تماس می‌گیریم.',
      );
      router.push(`/order/${data.orderNumber}`);
    } catch {
      setError('خطای شبکه. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div>
        {/* stepper */}
        <ol className="mb-5 flex items-center gap-1 overflow-x-auto hide-scrollbar">
          {STEPS.map((s, i) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <li key={s.id} className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition',
                    current && 'bg-brand-orange text-[#1f1a12]',
                    done && 'bg-[#EAF7EF] text-[#2f7a52]',
                    !current && !done && 'bg-white text-brand-muted',
                  )}
                >
                  {done ? <Check className="size-3.5" /> : <s.icon className="size-3.5" />}
                  {s.label}
                </button>
                {i < STEPS.length - 1 && <span className="h-px w-4 bg-brand-line" />}
              </li>
            );
          })}
        </ol>

        <div className="rounded-[22px] border border-brand-line bg-white p-4 md:p-5">
          {step === 1 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold">اطلاعات مشتری</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="name">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    id="name"
                    className="field"
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    placeholder="مثلاً سارا محمدی"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="phone">
                    شماره موبایل *
                  </label>
                  <input
                    id="phone"
                    className="field"
                    inputMode="numeric"
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value.replace(/[^\d]/g, '').slice(0, 11))}
                    placeholder="09121234567"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="email">
                    ایمیل (اختیاری)
                  </label>
                  <input
                    id="email"
                    className="field"
                    dir="ltr"
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* personalised bottle label */}
              <div className="rounded-2xl border border-brand-line bg-brand-cream/60 p-3.5">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-brand-ink">
                  <Gift className="size-4 text-brand-gold" />
                  نام روی لیبل عطر
                  <span className="text-[10.5px] font-normal text-brand-muted">(اختیاری)</span>
                </p>
                <p className="mt-1 text-[11px] leading-6 text-brand-muted">
                  اگر دوست دارید نامی روی شیشه عطر چاپ شود، همین‌جا بنویسید. به‌صورت پیش‌فرض نام
                  خودتان روی لیبل چاپ می‌شود.
                </p>

                <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 rounded-full bg-brand-surface px-3 py-1.5 text-[12px] font-medium text-brand-ink ring-1 ring-brand-line">
                  <input
                    type="checkbox"
                    checked={isGift}
                    onChange={(e) => setIsGift(e.target.checked)}
                    className="size-4 accent-[#B4883F]"
                  />
                  بله، هدیه است
                </label>

                {isGift ? (
                  <div className="mt-3">
                    <label className="label" htmlFor="giftName">
                      نام گیرنده برای درج روی لیبل
                    </label>
                    <input
                      id="giftName"
                      className="field"
                      value={giftName}
                      maxLength={40}
                      onChange={(e) => setGiftName(e.target.value)}
                      placeholder="مثلاً سارا"
                    />
                    <p className="mt-1.5 text-[10.5px] text-brand-muted">
                      اگر خالی بماند، نام شما روی لیبل چاپ می‌شود.
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-[10.5px] text-brand-muted">
                    نام فعلی روی لیبل: <span className="font-semibold text-brand-ink">{form.name || '—'}</span>
                  </p>
                )}
              </div>

              {!props.user && (
                <p className="text-[11px] text-brand-muted">
                  حساب دارید؟{' '}
                  <Link href="/login?next=/checkout" className="font-semibold text-brand-deep hover:underline">
                    وارد شوید
                  </Link>{' '}
                  تا اطلاعات شما ذخیره شود.
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold">نشانی ارسال</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="province">
                    استان *
                  </label>
                  <select
                    id="province"
                    className="field"
                    value={form.province}
                    onChange={(e) => set('province', e.target.value)}
                  >
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="city">
                    شهر *
                  </label>
                  <input
                    id="city"
                    className="field"
                    value={form.city}
                    onChange={(e) => set('city', e.target.value)}
                    placeholder="مثلاً تهران"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="addressLine">
                    نشانی کامل *
                  </label>
                  <textarea
                    id="addressLine"
                    className="field min-h-[80px] resize-y"
                    value={form.addressLine}
                    onChange={(e) => set('addressLine', e.target.value)}
                    placeholder="خیابان، کوچه، پلاک"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="postalCode">
                    کد پستی * (۱۰ رقم)
                  </label>
                  <input
                    id="postalCode"
                    className="field"
                    inputMode="numeric"
                    dir="ltr"
                    value={form.postalCode}
                    onChange={(e) => set('postalCode', e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                    placeholder="1234567890"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label" htmlFor="buildingNo">
                      پلاک
                    </label>
                    <input
                      id="buildingNo"
                      className="field"
                      value={form.buildingNo}
                      onChange={(e) => set('buildingNo', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="unit">
                      واحد
                    </label>
                    <input
                      id="unit"
                      className="field"
                      value={form.unit}
                      onChange={(e) => set('unit', e.target.value)}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="note">
                    توضیحات تحویل (اختیاری)
                  </label>
                  <input
                    id="note"
                    className="field"
                    value={form.note}
                    onChange={(e) => set('note', e.target.value)}
                    placeholder="مثلاً زنگ واحد ۳ خراب است"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold">روش ارسال</h2>
              {props.methods.map((m) => {
                const cost = props.subtotal >= props.freeShippingThreshold ? 0 : m.cost;
                return (
                  <label
                    key={m.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition',
                      methodId === m.id ? 'border-brand-orange bg-[#FFF9F0]' : 'border-brand-line bg-white hover:border-[#F1E3CB]',
                    )}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={methodId === m.id}
                      onChange={() => setMethodId(m.id)}
                      className="mt-1 accent-[#F49A16]"
                    />
                    <span className="flex-1">
                      <span className="block text-[13px] font-semibold">{m.name}</span>
                      <span className="mt-0.5 block text-[11px] text-brand-muted">
                        {m.estimatedDays}
                        {m.description ? ` — ${m.description}` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 text-[12.5px] font-bold num">
                      {cost === 0 ? 'رایگان' : `${formatToman(cost)} تومان`}
                    </span>
                  </label>
                );
              })}
              {props.subtotal >= props.freeShippingThreshold && (
                <p className="rounded-xl bg-[#EAF7EF] px-3 py-2 text-[11px] text-[#2f7a52]">
                  سفارش شما مشمول ارسال رایگان است.
                </p>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold">پرداخت</h2>

              <div className="rounded-2xl bg-[#FAFAF8] p-3 text-[12px] leading-6">
                <p className="font-semibold">تحویل‌گیرنده</p>
                <p className="text-brand-muted">
                  {form.name} — <span dir="ltr" className="num">{form.phone}</span>
                </p>
                <p className="mt-1.5 font-semibold">نشانی</p>
                <p className="text-brand-muted">
                  {form.province}، {form.city}، {form.addressLine}
                  {form.buildingNo ? `، پلاک ${form.buildingNo}` : ''}
                  {form.unit ? `، واحد ${form.unit}` : ''} — کد پستی {toFaDigits(form.postalCode)}
                </p>
                <p className="mt-1.5 font-semibold">روش ارسال</p>
                <p className="text-brand-muted">
                  {method?.name} ({method?.estimatedDays})
                </p>
                <p className="mt-1.5 font-semibold">نام روی لیبل عطر</p>
                <p className="text-brand-muted">
                  {isGift && giftName.trim() ? giftName.trim() : form.name}
                  {isGift && <span className="text-[10.5px]"> (سفارش هدیه)</span>}
                </p>
              </div>

              <div>
                <label className="label" htmlFor="discount">
                  کد تخفیف
                </label>
                <div className="flex gap-2">
                  <input
                    id="discount"
                    className="field"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value.toUpperCase())}
                    placeholder="مثلاً AROMIST10"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={applyDiscount}
                    disabled={checkingCode || !discountInput.trim()}
                    className="btn btn-outline shrink-0 px-4"
                  >
                    {checkingCode ? <Loader2 className="size-4 animate-spin" /> : <Tag className="size-4" />}
                    اعمال
                  </button>
                </div>
                {discount && (
                  <p className="mt-1.5 text-[11px] font-semibold text-brand-green">
                    کد {discount.code} اعمال شد — {formatToman(discount.amount)} تومان تخفیف
                  </p>
                )}
                {discountError && <p className="mt-1.5 text-[11px] text-brand-red">{discountError}</p>}
              </div>

              <div className="rounded-2xl border border-brand-line p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <CreditCard className="size-4 text-brand-orange" />
                  پرداخت آنلاین از طریق درگاه بانکی
                </p>
                <p className="mt-1.5 text-[11px] leading-6 text-brand-muted">
                  پس از ثبت سفارش به درگاه بانکی منتقل می‌شوید. سفارش شما فقط پس از تأیید قطعی درگاه
                  بانکی به‌عنوان «پرداخت‌شده» ثبت می‌شود.
                </p>
                {gatewayMessage && (
                  <p className="mt-2 rounded-xl bg-[#FFF6E8] px-3 py-2 text-[11px] leading-6 text-[#8a4b12]">
                    {gatewayMessage}
                  </p>
                )}
                {orderNumber && (
                  <Link href={`/order/${orderNumber}`} className="mt-2 inline-block text-[11px] font-semibold text-brand-deep hover:underline">
                    مشاهده سفارش {orderNumber}
                  </Link>
                )}
              </div>

              {error && <p className="rounded-xl bg-[#FDECEC] px-3 py-2 text-[11.5px] text-brand-red">{error}</p>}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-brand-line pt-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="btn btn-ghost text-xs disabled:opacity-40"
            >
              <ArrowRight className="size-4" />
              مرحله قبل
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                disabled={(step === 1 && !stepOneValid) || (step === 2 && !stepTwoValid) || (step === 3 && !methodId)}
                className="btn btn-primary"
              >
                مرحله بعد
                <ArrowLeft className="size-4" />
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={submitting} className="btn btn-primary">
                {submitting ? <Loader2 className="size-4 animate-spin" /> : <BadgeCheck className="size-4" />}
                ثبت سفارش و پرداخت
              </button>
            )}
          </div>
        </div>
      </div>

      <aside className="h-fit rounded-[22px] border border-brand-line bg-white p-4 lg:sticky lg:top-32">
        <h2 className="text-sm font-bold">خلاصه سفارش</h2>
        <dl className="mt-3 space-y-2 text-[12.5px]">
          <div className="flex items-center justify-between">
            <dt className="text-brand-muted">جمع کالاها ({toFaDigits(props.count)} قلم)</dt>
            <dd className="font-semibold num">{formatToman(props.subtotal)}</dd>
          </div>
          {props.savings > 0 && (
            <div className="flex items-center justify-between text-brand-green">
              <dt>سود شما از تخفیف</dt>
              <dd className="font-semibold num">{formatToman(props.savings)}</dd>
            </div>
          )}
          {discount && (
            <div className="flex items-center justify-between text-brand-green">
              <dt>کد تخفیف</dt>
              <dd className="font-semibold num">− {formatToman(discount.amount)}</dd>
            </div>
          )}
          <div className="flex items-center justify-between">
            <dt className="text-brand-muted">هزینه ارسال</dt>
            <dd className="font-semibold num">
              {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
            </dd>
          </div>
        </dl>
        <div className="mt-3 flex items-center justify-between border-t border-brand-line pt-3">
          <span className="text-[13px] font-bold">مبلغ قابل پرداخت</span>
          <span className="text-[15px] font-bold num">
            {formatToman(total)} <span className="text-[10px] font-normal text-brand-muted">تومان</span>
          </span>
        </div>
        <Link href="/cart" className="btn btn-ghost mt-3 w-full text-xs">
          ویرایش سبد خرید
        </Link>
      </aside>
    </div>
  );
}
