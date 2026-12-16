import {
  Briefcase,
  Crown,
  Dumbbell,
  Flower2,
  Heart,
  Leaf,
  MoonStar,
  Plane,
  Snowflake,
  Sun,
  PartyPopper,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { OCCASION_LABEL, SEASONS } from '@/lib/labels';
import { cn } from '@/lib/utils';

const OCCASION_ICONS: Record<string, LucideIcon> = {
  daily: Sun,
  office: Briefcase,
  evening: MoonStar,
  formal: Crown,
  party: PartyPopper,
  romantic: Heart,
  sports: Dumbbell,
  travel: Plane,
};

const SEASON_ICONS: Record<string, LucideIcon> = {
  spring: Flower2,
  summer: Sun,
  autumn: Leaf,
  winter: Snowflake,
};

/**
 * Visual summary of when to wear the fragrance: icon tiles for the
 * occasions the product actually carries, and a season selector whose
 * matching tiles are lit. 'all' counts as all four seasons.
 */
export function OccasionSeason({ occasions, seasons }: { occasions: string[]; seasons: string[] }) {
  const seasonSet = new Set(
    seasons.includes('all') ? SEASONS.filter((s) => s.code !== 'all').map((s) => s.code) : seasons,
  );
  const fourSeasons = SEASONS.filter((s) => s.code !== 'all');
  const uniqueOccasions = Array.from(new Set(occasions));

  return (
    <div className="flex flex-col gap-7">
      {uniqueOccasions.length > 0 && (
        <div>
          <p className="eyebrow">مناسبت‌های پیشنهادی</p>
          <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {uniqueOccasions.map((code) => {
              const Icon = OCCASION_ICONS[code] ?? Sun;
              return (
                <li
                  key={code}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-brand-line bg-white px-2 py-4 text-center transition hover:border-brand-gold"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-[#FFF5E6] text-brand-deep">
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="text-[11.5px] font-semibold text-brand-ink">
                    {OCCASION_LABEL[code] ?? code}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">فصل‌های مناسب</p>
          {seasons.includes('all') && (
            <span className="rounded-full bg-[#FFF5E6] px-2.5 py-1 text-[11px] font-bold text-[#A9640B]">
              مناسب همه فصول
            </span>
          )}
        </div>
        <ul className="mt-3 grid grid-cols-4 gap-2.5" aria-label="فصل‌های مناسب این رایحه">
          {fourSeasons.map((season) => {
            const Icon = SEASON_ICONS[season.code] ?? Sun;
            const active = seasonSet.has(season.code);
            return (
              <li key={season.code}>
                <div
                  aria-label={active ? `مناسب برای ${season.label}` : `${season.label} — مناسب نیست`}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 text-center transition',
                    active
                      ? 'border-brand-orange bg-[#FFF5E6] text-[#A9640B] shadow-soft'
                      : 'border-brand-line bg-white opacity-45',
                  )}
                >
                  <Icon className="size-[18px]" />
                  <span className="text-[11.5px] font-semibold">{season.label}</span>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[11px] text-brand-muted">
          فصل‌های مناسب این رایحه با رنگ نارنجی مشخص شده‌اند.
        </p>
      </div>
    </div>
  );
}