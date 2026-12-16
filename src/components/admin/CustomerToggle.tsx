'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Toggle } from '@/components/admin/ui';
import { adminFetch } from '@/components/admin/api';

export function CustomerToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="flex flex-col items-start gap-1">
      <Toggle
        checked={isActive}
        disabled={loading}
        onChange={async (next) => {
          setLoading(true);
          setError(null);
          const res = await adminFetch(`/api/admin/customers/${id}`, 'PATCH', { isActive: next });
          setLoading(false);
          if (!res.ok) setError(res.error ?? null);
          else router.refresh();
        }}
      />
      {error && <span className="text-[10px] text-brand-red">{error}</span>}
    </span>
  );
}