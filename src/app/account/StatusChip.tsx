import { cn } from '@/lib/utils';

/** Small pill with a tone class map (e.g. ORDER_STATUS_TONE). */
export function StatusChip({
  label,
  tone,
  className,
}: {
  label: string;
  tone: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold leading-none',
        tone,
        className,
      )}
    >
      {label}
    </span>
  );
}
