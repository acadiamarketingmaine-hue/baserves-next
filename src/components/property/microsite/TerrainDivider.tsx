/**
 * Original BA Services outdoor terrain dividers and faint topographic contour
 * overlays for property destination microsites (v2 only — hidden on ?v=1).
 */

export type TerrainVariant = 'ozark-ridge' | 'big-river' | 'canyon-crest'

interface TerrainDividerProps {
  /** Silhouette profile matching the park landscape. */
  variant?: TerrainVariant
  /** Fill color of the incoming section below the curve (e.g. '#faf7f0', '#163822', '#ffffff'). */
  fill: string
  /** Optional background color behind the transparent sky side of the SVG. */
  bg?: string
  /** Flip vertically for a top-down hanging curve edge. */
  flipY?: boolean
  className?: string
}

const PATHS: Record<TerrainVariant, { d: string; accent: string }> = {
  'ozark-ridge': {
    d: 'M0,56 C180,18 330,44 510,24 C710,2 890,46 1110,16 C1250,-2 1360,22 1440,12 L1440,64 L0,64 Z',
    accent: 'M0,56 C180,18 330,44 510,24 C710,2 890,46 1110,16 C1250,-2 1360,22 1440,12',
  },
  'big-river': {
    d: 'M0,26 C260,62 520,2 780,32 C1040,62 1260,18 1440,36 L1440,64 L0,64 Z',
    accent: 'M0,26 C260,62 520,2 780,32 C1040,62 1260,18 1440,36',
  },
  'canyon-crest': {
    d: 'M0,48 L190,26 C320,12 430,36 590,22 L760,8 C910,32 1080,44 1260,18 L1440,30 L1440,64 L0,64 Z',
    accent: 'M0,48 L190,26 C320,12 430,36 590,22 L760,8 C910,32 1080,44 1260,18 L1440,30',
  },
}

export function TerrainDivider({
  variant = 'ozark-ridge',
  fill,
  bg = 'transparent',
  flipY = false,
  className = '',
}: TerrainDividerProps) {
  const { d, accent } = PATHS[variant]
  return (
    <div
      data-ba-v2-only=""
      aria-hidden="true"
      className={`pointer-events-none relative z-10 -my-px block w-full overflow-hidden leading-none ${className}`}
      style={{ backgroundColor: bg }}
    >
      <svg
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className={`block h-[28px] w-full sm:h-[38px] lg:h-[52px] ${flipY ? 'scale-y-[-1]' : ''}`}
      >
        <path d={d} fill={fill} />
        <path d={accent} fill="none" stroke="#c9a227" strokeOpacity="0.34" strokeWidth="1.5" />
      </svg>
    </div>
  )
}

export function TopographicOverlay({ className = '' }: { className?: string }) {
  return (
    <svg
      data-ba-v2-only=""
      aria-hidden="true"
      viewBox="0 0 1440 720"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full text-white opacity-[0.08] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
    >
      <path d="M-80 108 C170 42, 340 185, 600 120 C845 58, 1020 12, 1255 82 C1370 116, 1455 74, 1520 96" />
      <path d="M-80 198 C205 128, 395 278, 665 210 C920 145, 1088 94, 1320 165 C1415 194, 1472 158, 1520 176" />
      <path d="M-80 302 C235 232, 435 375, 720 306 C995 240, 1152 192, 1378 258 C1450 280, 1485 256, 1520 272" />
      <path d="M-80 416 C255 352, 475 486, 772 418 C1050 356, 1205 304, 1425 364 C1476 378, 1500 364, 1520 374" />
      <path d="M-80 532 C280 476, 520 598, 825 536 C1095 480, 1258 430, 1468 486" />
      <path d="M-80 644 C300 596, 555 696, 868 646 C1130 604, 1295 556, 1510 604" />
      <ellipse cx="265" cy="272" rx="145" ry="62" strokeDasharray="3 5" opacity="0.65" />
      <ellipse cx="265" cy="272" rx="92" ry="36" opacity="0.55" />
      <ellipse cx="1165" cy="468" rx="175" ry="74" strokeDasharray="3 5" opacity="0.65" />
      <ellipse cx="1165" cy="468" rx="108" ry="44" opacity="0.55" />
    </svg>
  )
}
