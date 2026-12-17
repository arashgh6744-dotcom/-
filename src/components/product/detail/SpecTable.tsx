import { CONCENTRATION_LABEL, GENDER_LABEL, LONGEVITY_LABEL, OCCASION_LABEL, SEASON_LABEL, SILLAGE_LABEL } from '@/lib/labels';
import { faNumber, toFaDigits } from '@/lib/persian';
import type { SpecInput } from './types';

/** روز/شب is derived from the occasion codes — never invented. */
function dayNight(occasions: string[]): string | null {
  const isDay = occasions.some((c) => c === 'daily' || c === 'office');
  const isNight = occasions.some((c) => ['evening', 'party', 'romantic', 'formal'].includes(c));
  if (isDay && isNight) return 'روز و شب';
  if (isDay) return 'روز';
  if (isNight) return 'شب';
  return null;
}

type Row = { label: string; value: string; ltr?: boolean };

/** True when at least one spec row has data — used to hide the whole section. */
export function specHasRows(spec: SpecInput) {
  return (
    Boolean(spec.brandNameFa) ||
    Boolean(spec.perfumer) ||
    Boolean(spec.releaseYear) ||
    Boolean(spec.country) ||
    Boolean(spec.familyNameFa) ||
    spec.weightsGrams.length > 0 ||
    spec.seasons.length > 0 ||
    spec.occasions.length > 0 ||
    Boolean(dayNight(spec.occasions))
  );
}

/**
 * Two-column spec list. Rows without data are omitted entirely.
 */
export function SpecTable({ spec }: { spec: SpecInput }) {
  const rows: Row[] = [];

  const push = (label: string, value: string | null | undefined, ltr = false) => {
    if (value && value.trim()) rows.push({ label, value: value.trim(), ltr });
  };

  push('برند', spec.brandNameFa);
  push('عطرساز', spec.perfumer);
  push('سال عرضه', spec.releaseYear ? toFaDigits(spec.releaseYear) : null, true);
  push('کشور سازنده', spec.country);
  push('جنسیت', GENDER_LABEL[spec.gender]);
  push('خانواده بویایی', spec.familyNameFa);
  push('غلظت', CONCENTRATION_LABEL[spec.concentration]);
  push(
    'وزن‌های قابل خرید',
    spec.weightsGrams.length
      ? Array.from(new Set(spec.weightsGrams))
          .sort((a, b) => a - b)
          .map((g) => `${faNumber(g)} گرم`)
          .join('، ')
      : null,
  );
  push(
    'فصل‌ها',
    spec.seasons.length ? Array.from(new Set(spec.seasons)).map((s) => SEASON_LABEL[s] ?? s).join('، ') : null,
  );
  push(
    'مناسبت‌ها',
    spec.occasions.length
      ? Array.from(new Set(spec.occasions)).map((o) => OCCASION_LABEL[o] ?? o).join('، ')
      : null,
  );
  push('مناسب برای', dayNight(spec.occasions));
  push('ماندگاری', LONGEVITY_LABEL[spec.longevity]);
  push('پخش بو', SILLAGE_LABEL[spec.sillage]);

  if (!rows.length) return null;

  return (
    <section aria-label="مشخصات محصول" className="card p-5 md:p-7">
      <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-4 border-b border-brand-line py-3 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
          >
            <dt className="shrink-0 text-[12.5px] text-brand-muted">{row.label}</dt>
            <dd
              dir={row.ltr ? 'ltr' : undefined}
              className={`text-right text-[13px] font-semibold text-brand-ink ${row.ltr ? 'text-left' : ''}`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}