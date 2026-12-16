'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { ORDER_STATUS_LABEL } from '@/lib/labels';

export function OrderFilters({
  current,
}: {
  current: { q: string; status: string };
}) {
  const router = useRouter();
  const [q, setQ] = useState(current.q);

  function push(next: { q?: string; status?: string }) {
    const merged = { ...current, ...next };
    const sp = new URLSearchParams();
    if (merged.q) sp.set('q', merged.q);
    if (merged.status) sp.set('status', merged.status);
    router.push(`/admin/orders${sp.size ? `?${sp.toString()}` : ''}`);
  }

  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-2">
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
            placeholder="جستجوی شماره سفارش، نام یا شماره تماس گیرنده…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>
        {(current.q || current.status) && (
          <button
            type="button"
            className="btn btn-ghost !p-2.5 text-brand-muted"
            title="پاک کردن فیلترها"
            onClick={() => {
              setQ('');
              router.push('/admin/orders');
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="hide-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          className={`chip whitespace-nowrap ${current.status === '' ? 'chip-active' : ''}`}
          onClick={() => push({ status: '' })}
        >
          همه
        </button>
        {Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`chip whitespace-nowrap ${current.status === value ? 'chip-active' : ''}`}
            onClick={() => push({ status: value })}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}