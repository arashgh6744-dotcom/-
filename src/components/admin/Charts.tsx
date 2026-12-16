import { formatToman, toFaDigits } from '@/lib/persian';

type Point = { label: string; value: number };

/**
 * Hand-rolled SVG area/line chart (no chart library).
 * Expects RTL-safe labels; values in Toman.
 */
export function RevenueAreaChart({ data, id = 'rev' }: { data: Point[]; id?: string }) {
  const W = 640;
  const H = 250;
  const PAD_X = 14;
  const PAD_TOP = 26;
  const PAD_BOTTOM = 36;
  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_TOP - PAD_BOTTOM;
  const n = data.length;
  const max = Math.max(1, ...data.map((d) => d.value));

  const x = (i: number) => (n <= 1 ? PAD_X + innerW / 2 : PAD_X + (i * innerW) / (n - 1));
  const y = (v: number) => PAD_TOP + innerH - (v / max) * innerH;

  const line = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`)
    .join(' ');
  const area =
    n > 0
      ? `${line} L${x(n - 1).toFixed(1)},${(PAD_TOP + innerH).toFixed(1)} L${x(0).toFixed(
          1,
        )},${(PAD_TOP + innerH).toFixed(1)} Z`
      : '';

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="نمودار درآمد">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F49A16" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F49A16" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {gridSteps.map((s) => {
        const gy = PAD_TOP + innerH - s * innerH;
        return (
          <g key={s}>
            <line
              x1={PAD_X}
              x2={W - PAD_X}
              y1={gy}
              y2={gy}
              stroke="#EDEAE3"
              strokeWidth="1"
              strokeDasharray={s === 0 ? undefined : '4 4'}
            />
            <text x={W - PAD_X} y={gy - 4} textAnchor="end" fontSize="9" fill="#B3AEA6">
              {formatToman(Math.round(s * max))}
            </text>
          </g>
        );
      })}

      {area && <path d={area} fill={`url(#${id}-fill)`} />}
      {line && (
        <path d={line} fill="none" stroke="#E77A16" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      )}

      {data.map((d, i) => (
        <g key={`${d.label}-${i}`}>
          <circle cx={x(i)} cy={y(d.value)} r="3.5" fill="#fff" stroke="#E77A16" strokeWidth="2">
            <title>{`${d.label} — ${formatToman(d.value)} تومان`}</title>
          </circle>
          {(n <= 8 || i % 2 === 0) && (
            <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#888888">
              {d.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

/**
 * Hand-rolled horizontal SVG bar chart.
 * Rows read right-to-left: label at the right edge, bar extends leftwards.
 */
export function StatusBarChart({
  data,
}: {
  data: Array<{ label: string; value: number; color: string }>;
}) {
  const W = 640;
  const LABEL_W = 116;
  const VALUE_W = 52;
  const rowH = 30;
  const H = data.length * rowH + 10;
  const max = Math.max(1, ...data.map((d) => d.value));
  const barMaxW = W - LABEL_W - VALUE_W - 12;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="نمودار سفارش‌ها بر اساس وضعیت">
      {data.map((d, i) => {
        const cy = 6 + i * rowH;
        const bw = Math.max(2, (d.value / max) * barMaxW);
        const bx = W - LABEL_W - 6 - bw;
        return (
          <g key={d.label}>
            <text x={W - 4} y={cy + 15} textAnchor="end" fontSize="11" fill="#5C5C5C">
              {d.label}
            </text>
            <rect
              x={W - LABEL_W - 6}
              y={cy + 8}
              width={barMaxW}
              height="14"
              rx="7"
              fill="#F5F2EB"
            />
            <rect x={bx} y={cy + 8} width={bw} height="14" rx="7" fill={d.color}>
              <title>{`${d.label}: ${toFaDigits(d.value)} سفارش`}</title>
            </rect>
            <text x={VALUE_W - 26} y={cy + 15} textAnchor="start" fontSize="11" fill="#252525" fontWeight="600">
              {toFaDigits(d.value)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}