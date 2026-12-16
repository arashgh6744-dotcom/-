import { type ReactNode } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toFaDigits } from '@/lib/persian';

/* ---------------------------------- layout --------------------------------- */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-brand-ink md:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-brand-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: {
  title: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'orange' | 'green' | 'red';
}) {
  const toneClass = {
    default: 'bg-brand-canvas text-brand-ink',
    orange: 'bg-[#FFF5E6] text-brand-deep',
    green: 'bg-emerald-50 text-emerald-600',
    red: 'bg-rose-50 text-brand-red',
  }[tone];
  return (
    <div className="card flex items-start justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="text-xs font-medium text-brand-muted">{title}</p>
        <p className="mt-1.5 truncate text-lg font-bold text-brand-ink md:text-xl">{value}</p>
        {hint && <p className="mt-1 text-[11px] text-brand-muted">{hint}</p>}
      </div>
      {Icon && (
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', toneClass)}>
          <Icon size={19} />
        </span>
      )}
    </div>
  );
}

export function PanelCard({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn('card overflow-hidden', className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-brand-line px-4 py-3 md:px-5">
          <h2 className="text-sm font-bold text-brand-ink">{title}</h2>
          {actions}
        </header>
      )}
      <div className={cn('p-4 md:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

/* ---------------------------------- table ---------------------------------- */

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        'whitespace-nowrap border-b border-brand-line px-3 py-3 text-right text-[11px] font-semibold text-brand-muted md:px-4',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  dir,
}: {
  children: ReactNode;
  className?: string;
  dir?: string;
}) {
  return (
    <td
      dir={dir}
      className={cn(
        'border-b border-brand-line px-3 py-3 text-sm text-brand-ink md:px-4',
        className,
      )}
    >
      {children}
    </td>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="hide-scrollbar w-full overflow-x-auto">
      <table className="w-full min-w-[640px] text-right">{children}</table>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-brand-canvas text-brand-muted">
        <Icon size={24} />
      </span>
      <p className="mt-3 text-sm font-bold text-brand-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-brand-muted">{description}</p>}
    </div>
  );
}

/* ---------------------------------- forms ---------------------------------- */

export function Field({
  label,
  children,
  hint,
  className,
}: {
  label?: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-[11px] text-brand-muted">{hint}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 disabled:opacity-50"
    >
      <span
        className={cn(
          'relative inline-block h-6 w-11 shrink-0 rounded-full border transition-colors',
          checked ? 'border-brand-green bg-brand-green' : 'border-brand-line bg-neutral-200',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-all',
            checked ? 'right-0.5' : 'right-[22px]',
          )}
        />
      </span>
      {label && <span className="text-xs text-brand-ink">{label}</span>}
    </button>
  );
}

export function SubmitButton({
  loading,
  children,
  variant = 'primary',
  className,
  type = 'submit',
  disabled,
  onClick,
}: {
  loading?: boolean;
  children: ReactNode;
  variant?: 'primary' | 'dark' | 'outline';
  className?: string;
  type?: 'submit' | 'button';
  disabled?: boolean;
  onClick?: () => void | Promise<void>;
}) {
  const variantClass = {
    primary: 'btn-primary',
    dark: 'btn-dark',
    outline: 'btn-outline',
  }[variant];
  return (
    <button
      type={type}
      disabled={loading || disabled}
      onClick={onClick}
      className={cn('btn', variantClass, className)}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export function FormMessage({
  error,
  success,
}: {
  error?: string | null;
  success?: string | null;
}) {
  if (!error && !success) return null;
  return (
    <p
      className={cn(
        'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs',
        error
          ? 'border-rose-200 bg-rose-50 text-brand-red'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700',
      )}
    >
      {error ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
      {error ?? success}
    </p>
  );
}

/* --------------------------------- helpers --------------------------------- */

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={13}
          className={i <= rating ? 'fill-brand-gold text-brand-gold' : 'text-brand-line'}
        />
      ))}
    </span>
  );
}

export function ChipLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn('chip', active && 'chip-active')}>
      {children}
    </Link>
  );
}

export function Pagination({
  page,
  totalPages,
  makeHref,
}: {
  page: number;
  totalPages: number;
  makeHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const windowed = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2,
  );
  return (
    <nav className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && (
        <Link href={makeHref(page - 1)} className="btn btn-ghost !p-2" aria-label="صفحه قبل">
          <ChevronRight size={16} />
        </Link>
      )}
      {windowed.map((p, idx) => (
        <span key={p} className="flex items-center gap-1.5">
          {idx > 0 && p - windowed[idx - 1] > 1 && (
            <span className="text-xs text-brand-muted">…</span>
          )}
          <Link
            href={makeHref(p)}
            className={cn('chip', p === page && 'chip-active')}
            aria-current={p === page ? 'page' : undefined}
          >
            {toFaDigits(p)}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={makeHref(page + 1)} className="btn btn-ghost !p-2" aria-label="صفحه بعد">
          <ChevronLeft size={16} />
        </Link>
      )}
    </nav>
  );
}

export { ConfirmButton } from './ConfirmButton';
