type BottleArtProps = {
  seed: string;
  className?: string;
  compact?: boolean;
  bare?: boolean;
};

const PALETTES: Array<{ bg: [string, string]; glass: [string, string]; liquid: string }> = [
  { bg: ['#FDF1E3', '#FBE3C8'], glass: ['#FFFFFF', '#EFE4D3'], liquid: '#E39A2B' },
  { bg: ['#FCE7EE', '#F8DDE7'], glass: ['#FFFFFF', '#F3DCE6'], liquid: '#D46A8A' },
  { bg: ['#EFEDE6', '#E4E0D4'], glass: ['#FFFFFF', '#E9E4D8'], liquid: '#B98A2E' },
  { bg: ['#EAF2EF', '#DCE9E3'], glass: ['#FFFFFF', '#DCE9E3'], liquid: '#4E8F76' },
  { bg: ['#F2EEE9', '#E7DFD4'], glass: ['#FFFFFF', '#EFE8DD'], liquid: '#8C6A46' },
  { bg: ['#F6EFF6', '#EDE2F0'], glass: ['#FFFFFF', '#EDE2F0'], liquid: '#8A5E9C' },
];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 100000;
  return h;
}

/**
 * Deterministic, editorial SVG rendering of a fragrance bottle.
 * Used whenever a product has no photography yet, so every card in a grid
 * keeps the exact same visual weight and dimensions.
 */
export function BottleArt({ seed, className = '', compact = false, bare = false }: BottleArtProps) {
  const h = hash(seed);
  const palette = PALETTES[h % PALETTES.length];
  const shape = h % 4;
  const gid = `g-${(h % 9973).toString(36)}`;
  const rotation = (h % 7) - 3;

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="تصویر محصول"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${gid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.bg[0]} />
          <stop offset="100%" stopColor={palette.bg[1]} />
        </linearGradient>
        <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.glass[0]} stopOpacity="0.95" />
          <stop offset="55%" stopColor={palette.glass[1]} stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${gid}-liquid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.liquid} stopOpacity="0.95" />
          <stop offset="100%" stopColor={palette.liquid} stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`${gid}-glow`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {!bare && <rect width="200" height="200" fill={`url(#${gid}-bg)`} />}
      {!bare && <circle cx="150" cy="42" r="46" fill={`url(#${gid}-glow)`} opacity="0.7" />}

      <g transform={`rotate(${rotation} 100 110)`}>
        <ellipse cx="100" cy="168" rx="46" ry="8" fill="#252525" opacity="0.1" />

        {shape === 0 && (
          <>
            <rect x="86" y="52" width="28" height="14" rx="4" fill={palette.liquid} opacity="0.35" />
            <rect x="90" y="30" width="20" height="24" rx="4" fill="#3B342B" />
            <path
              d="M68 66 h64 a10 10 0 0 1 10 10 v62 a12 12 0 0 1 -12 12 H70 a12 12 0 0 1 -12 -12 V76 a10 10 0 0 1 10 -10 z"
              fill={`url(#${gid}-glass)`}
              stroke="#ffffff"
              strokeOpacity="0.8"
            />
            <path
              d="M62 108 h76 v30 a12 12 0 0 1 -12 12 H74 a12 12 0 0 1 -12 -12 z"
              fill={`url(#${gid}-liquid)`}
              opacity="0.8"
            />
            <rect x="74" y="84" width="52" height="18" rx="3" fill="#fff" opacity="0.9" />
            <rect x="80" y="90" width="40" height="2" rx="1" fill="#C9BFAE" />
            <rect x="84" y="95" width="32" height="2" rx="1" fill="#DDD4C4" />
            <ellipse cx="78" cy="86" rx="4" ry="20" fill="#fff" opacity="0.35" />
          </>
        )}

        {shape === 1 && (
          <>
            <rect x="92" y="44" width="16" height="16" rx="3" fill={palette.liquid} opacity="0.4" />
            <rect x="93" y="26" width="14" height="20" rx="6" fill="#2F2A24" />
            <path
              d="M76 58 h48 v54 a16 16 0 0 1 -16 16 h-16 a16 16 0 0 1 -16 -16 z"
              fill={`url(#${gid}-glass)`}
              stroke="#fff"
              strokeOpacity="0.75"
            />
            <path
              d="M76 96 h48 v16 a16 16 0 0 1 -16 16 h-16 a16 16 0 0 1 -16 -16 z"
              fill={`url(#${gid}-liquid)`}
              opacity="0.75"
            />
            <rect x="86" y="72" width="28" height="14" rx="2" fill="#fff" opacity="0.85" />
            <ellipse cx="84" cy="76" rx="3" ry="14" fill="#fff" opacity="0.3" />
            <circle cx="100" cy="128" r="0" />
          </>
        )}

        {shape === 2 && (
          <>
            <rect x="88" y="50" width="24" height="12" rx="3" fill={palette.liquid} opacity="0.3" />
            <path d="M84 26 h32 l6 20 h-44 z" fill="#3B342B" />
            <path
              d="M72 52 h56 a14 14 0 0 1 14 14 v46 a14 14 0 0 1 -14 14 H72 a14 14 0 0 1 -14 -14 V66 a14 14 0 0 1 14 -14 z"
              fill={`url(#${gid}-glass)`}
              stroke="#fff"
              strokeOpacity="0.8"
            />
            <path
              d="M58 104 h84 v8 a14 14 0 0 1 -14 14 H72 a14 14 0 0 1 -14 -14 z"
              fill={`url(#${gid}-liquid)`}
              opacity="0.7"
            />
            <circle cx="100" cy="84" r="14" fill="#fff" opacity="0.9" />
            <circle cx="100" cy="84" r="9" fill="none" stroke="#C9BFAE" strokeWidth="1.4" />
            <ellipse cx="74" cy="70" rx="3" ry="16" fill="#fff" opacity="0.35" />
          </>
        )}

        {shape === 3 && (
          <>
            <rect x="94" y="40" width="12" height="20" rx="3" fill={palette.liquid} opacity="0.35" />
            <rect x="86" y="22" width="28" height="18" rx="8" fill="#2F2A24" />
            <path
              d="M80 58 h40 v60 a20 20 0 0 1 -20 20 a20 20 0 0 1 -20 -20 z"
              fill={`url(#${gid}-glass)`}
              stroke="#fff"
              strokeOpacity="0.75"
            />
            <path
              d="M80 100 h40 v18 a20 20 0 0 1 -20 20 a20 20 0 0 1 -20 -20 z"
              fill={`url(#${gid}-liquid)`}
              opacity="0.8"
            />
            <rect x="88" y="74" width="24" height="16" rx="2" fill="#fff" opacity="0.9" />
            <ellipse cx="86" cy="76" rx="2.5" ry="14" fill="#fff" opacity="0.3" />
          </>
        )}
      </g>

      {!compact && !bare && (
        <g opacity="0.55">
          <circle cx="34" cy="160" r="9" fill="#fff" opacity="0.55" />
          <circle cx="166" cy="150" r="5" fill="#fff" opacity="0.5" />
          <path d="M24 40 q10 -12 20 0 q-10 12 -20 0 z" fill="#fff" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}

export function ProductImage({
  src,
  seed,
  alt,
  className = '',
  imageClassName = '',
}: {
  src?: string | null;
  seed: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-contain ${imageClassName}`}
      />
    );
  }
  return <BottleArt seed={seed} className={`h-full w-full object-cover ${className}`} />;
}
