import { Star } from 'lucide-react';
import { faNumber } from '@/lib/persian';
import { cn } from '@/lib/utils';

export function StarRating({
  value,
  count,
  size = 14,
  showCount = true,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  showCount?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <div className={cn('flex items-center gap-1.5', className)} dir="ltr">
      <div className="relative inline-flex" aria-label={`امتیاز ${value} از ۵`}>
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} style={{ width: size, height: size }} className="text-[#E7E1D6]" strokeWidth={1.6} />
          ))}
        </div>
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                style={{ width: size, height: size, flex: 'none' }}
                className="fill-brand-orange text-brand-orange"
                strokeWidth={1.6}
              />
            ))}
          </div>
        </div>
      </div>
      {showCount && (
        <span className="text-[11px] text-brand-muted num">
          {value > 0 ? faNumber(Number(value.toFixed(1))) : '—'}
          {typeof count === 'number' && count > 0 ? ` (${faNumber(count)})` : ''}
        </span>
      )}
    </div>
  );
}
