'use client';

import { useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Two-step inline confirm — no window.confirm dialogs. */
export function ConfirmButton({
  onConfirm,
  children,
  className,
  confirmLabel = 'تایید حذف',
  cancelLabel = 'انصراف',
}: {
  onConfirm: () => void | Promise<void>;
  children: ReactNode;
  className?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [loading, setLoading] = useState(false);

  if (armed) {
    return (
      <span className={cn('inline-flex items-center gap-1', className)}>
        <button
          type="button"
          disabled={loading}
          onClick={async () => {
            setLoading(true);
            try {
              await onConfirm();
            } finally {
              setLoading(false);
              setArmed(false);
            }
          }}
          className="btn !px-3 !py-1.5 bg-brand-red text-white hover:brightness-95"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          {confirmLabel}
        </button>
        <button
          type="button"
          onClick={() => setArmed(false)}
          className="btn btn-ghost !px-2 !py-1.5 text-xs"
        >
          {cancelLabel}
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setArmed(true)}
      className={cn('btn btn-ghost !px-2 !py-1.5 text-brand-red hover:bg-rose-50', className)}
    >
      {children}
    </button>
  );
}
