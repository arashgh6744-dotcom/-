'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Pencil, Search, Trash2, X } from 'lucide-react';
import { GENDER_LABEL } from '@/lib/labels';
import { ConfirmButton, Toggle } from '@/components/admin/ui';
import { adminFetch } from '@/components/admin/api';

type Option = { value: string; label: string };

export function ProductFilters({
  brands,
  current,
}: {
  brands: Option[];
  current: { q: string; brand: string; gender: string; status: string };
}) {
  const router = useRouter();
  const [q, setQ] = useState(current.q);

  function push(next: Partial<typeof current>) {
    const merged = { ...current, ...next };
    const sp = new URLSearchParams();
    if (merged.q) sp.set('q', merged.q);
    if (merged.brand) sp.set('brand', merged.brand);
    if (merged.gender) sp.set('gender', merged.gender);
    if (merged.status) sp.set('status', merged.status);
    router.push(`/admin/products${sp.size ? `?${sp.toString()}` : ''}`);
  }

  const hasFilter = current.q || current.brand || current.gender || current.status;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <form
        className="relative min-w-[220px] flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          push({ q });
        }}
      >
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted" />
        <input
          className="field !py-2.5 pr-9"
          placeholder="جستجوی نام، نامک یا نام انگلیسی…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </form>

      <select
        className="field !w-auto !py-2.5"
        value={current.brand}
        onChange={(e) => push({ brand: e.target.value })}
      >
        <option value="">همه برندها</option>
        {brands.map((b) => (
          <option key={b.value} value={b.value}>
            {b.label}
          </option>
        ))}
      </select>

      <select
        className="field !w-auto !py-2.5"
        value={current.gender}
        onChange={(e) => push({ gender: e.target.value })}
      >
        <option value="">همه گروه‌ها</option>
        {Object.entries(GENDER_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <select
        className="field !w-auto !py-2.5"
        value={current.status}
        onChange={(e) => push({ status: e.target.value })}
      >
        <option value="">همه وضعیت‌ها</option>
        <option value="active">فعال</option>
        <option value="inactive">غیرفعال</option>
      </select>

      {hasFilter && (
        <button
          type="button"
          className="btn btn-ghost !p-2 text-brand-muted"
          title="پاک کردن فیلترها"
          onClick={() => {
            setQ('');
            router.push('/admin/products');
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function ProductRowActions({
  id,
  isActive,
  name,
}: {
  id: string;
  isActive: boolean;
  name: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle(next: boolean) {
    setLoading(true);
    setError(null);
    const res = await adminFetch(`/api/admin/products/${id}`, 'PATCH', { isActive: next });
    setLoading(false);
    if (!res.ok) setError(res.error ?? null);
    else router.refresh();
  }

  async function remove() {
    setError(null);
    const res = await adminFetch(`/api/admin/products/${id}`, 'DELETE');
    if (!res.ok) setError(res.error ?? null);
    else router.refresh();
  }

  return (
    <span className="flex flex-col items-end gap-1">
      <span className="flex items-center gap-3">
        <Link href={`/admin/products/${id}/edit`} className="btn btn-ghost !p-2" title="ویرایش محصول">
          <Pencil size={15} />
        </Link>
        <Toggle checked={isActive} onChange={toggle} disabled={loading} />
        <ConfirmButton onConfirm={remove} confirmLabel="حذف؟">
          <Trash2 size={15} />
        </ConfirmButton>
      </span>
      {error && <span className="text-[10px] text-brand-red">{error}</span>}
    </span>
  );
}