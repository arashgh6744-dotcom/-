import { LONGEVITY_SCORE, RADAR_LABELS, SILLAGE_SCORE } from '@/lib/labels';
import { faNumber } from '@/lib/persian';
import type { Longevity, Sillage } from '@prisma/client';

const SIZE = 380;
const CENTER = SIZE / 2;
const RADIUS = 118;
const N_AXES = 8;

function point(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

function polygonPoints(radius: number) {
  return Array.from({ length: N_AXES })
    .map((_, i) => {
      const p = point((360 / N_AXES) * i, radius);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Hand-rolled octagon radar — pure SVG so it renders server-side with no JS.
 * First two axes map the Longevity/Sillage enums to scores, the rest read
 * the stored 1..5 Int fields directly.
 */
export function RadarChart({
  longevity,
  sillage,
  sweetness,
  freshness,
  warmth,
  spiciness,
  versatility,
  formality,
}: {
  longevity: Longevity;
  sillage: Sillage;
  sweetness: number;
  freshness: number;
  warmth: number;
  spiciness: number;
  versatility: number;
  formality: number;
}) {
  const values = [
    LONGEVITY_SCORE[longevity],
    SILLAGE_SCORE[sillage],
    sweetness,
    freshness,
    warmth,
    spiciness,
    versatility,
    formality,
  ].map((v) => Math.max(0, Math.min(5, v)));

  const dataPoints = values.map((v, i) => point((360 / N_AXES) * i, (RADIUS * v) / 5));
  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,220px)]">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto w-full max-w-[340px]"
        role="img"
        aria-label={`نمودار ویژگی‌های رایحه: ${RADAR_LABELS.map((a, i) => `${a.label} ${faNumber(values[i])} از ۵`).join('، ')}`}
      >
        {/* grid rings 1..5 */}
        {[1, 2, 3, 4, 5].map((v) => (
          <polygon
            key={v}
            points={polygonPoints((RADIUS * v) / 5)}
            fill={v === 5 ? '#FDFBF7' : 'none'}
            stroke="#EDEAE3"
            strokeWidth={v === 5 ? 1.4 : 1}
          />
        ))}

        {/* spokes */}
        {Array.from({ length: N_AXES }).map((_, i) => {
          const p = point((360 / N_AXES) * i, RADIUS);
          return <line key={i} x1={CENTER} y1={CENTER} x2={p.x} y2={p.y} stroke="#EDEAE3" strokeWidth={1} />;
        })}

        {/* data polygon */}
        <polygon
          points={dataPolygon}
          fill="#F49A16"
          fillOpacity={0.22}
          stroke="#E77A16"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        {dataPoints.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3.6} fill="#F49A16" stroke="#fff" strokeWidth={1.4} />
        ))}

        {/* axis labels */}
        {RADAR_LABELS.map((axis, i) => {
          const p = point((360 / N_AXES) * i, RADIUS + 26);
          return (
            <text
              key={axis.key}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={12}
              fill="#888888"
            >
              {axis.label}
            </text>
          );
        })}
      </svg>

      {/* value legend */}
      <ul className="flex flex-col gap-2.5">
        {RADAR_LABELS.map((axis, i) => (
          <li key={axis.key} className="flex items-center gap-2.5">
            <span className="w-[86px] shrink-0 text-[12px] text-[#5c5c5c]">{axis.label}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-line">
              <span
                className="block h-full rounded-full bg-brand-orange"
                style={{ width: `${(values[i] / 5) * 100}%` }}
              />
            </span>
            <span className="w-6 text-end text-[12px] font-bold text-brand-ink num">
              {faNumber(values[i])}
            </span>
          </li>
        ))}
        <li className="mt-1 text-[10.5px] text-brand-muted">مقیاس ۱ تا ۵</li>
      </ul>
    </div>
  );
}