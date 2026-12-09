import type { CSSProperties } from 'react'

export type TerrainDividerVariant = 'river-bend' | 'mountain-horizon' | 'canyon-arch'

export interface TerrainDividerProps {
  variant: TerrainDividerVariant
  /** Whether the divider crowns the top edge or exits the bottom edge of a band. */
  position?: 'top' | 'bottom'
  /** Optional fill override for the solid terrain mass (defaults to CSS custom property). */
  fill?: string
  /** Optional className for placement adjustments. */
  className?: string
}

/**
 * 100% original BA-authored organic topographic terrain & curvature SVG section
 * dividers (`viewBox="0 0 1440 56"`, `preserveAspectRatio="none"`).
 *
 * Hidden by default (`display: none` in `curvature.css`) so `?v=1` stays
 * pixel-identical, and revealed strictly under `html[data-ba-v2="1"]`.
 * Vertical `-1px` overlap eliminates browser subpixel hairline seams at 1x/2x/3x DPR.
 */
export default function TerrainDivider({
  variant,
  position = 'top',
  fill,
  className = '',
}: TerrainDividerProps) {
  return (
    <div
      aria-hidden="true"
      data-ba-terrain-divider={variant}
      data-ba-divider-pos={position}
      className={className ? `ba-terrain-divider ${className}` : 'ba-terrain-divider'}
      style={fill ? ({ '--ba-divider-fill': fill } as CSSProperties) : undefined}
    >
      {variant === 'mountain-horizon' && (
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden="true"
          className="ba-terrain-divider__svg"
        >
          {/* Distant rolling Appalachian / Ozark haze ridgeline */}
          <path
            d="M-4,58 L-4,35 C165,21 295,10 462,17 C628,24 748,7 932,14 C1112,21 1262,10 1444,23 L1444,58 Z"
            fill="var(--ba-divider-mid, rgba(22, 56, 34, 0.2))"
          />
          {/* Primary forested mountain horizon transitioning into deep forest band */}
          <path
            d="M-4,58 L-4,41 C158,28 302,17 476,26 C632,34 756,16 942,23 C1122,30 1280,18 1444,31 L1444,58 Z"
            fill="var(--ba-divider-fill, #163822)"
          />
          {/* Parallel gold topographic elevation contour line (6px offset) */}
          <path
            d="M-12,47 C158,34 302,23 476,32 C632,40 756,22 942,29 C1122,36 1280,24 1452,37"
            fill="none"
            stroke="var(--ba-divider-contour, #c9a227)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {variant === 'river-bend' && position === 'bottom' && (
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden="true"
          className="ba-terrain-divider__svg"
        >
          {/* Subtle river-terrace mist veil */}
          <path
            d="M-4,-2 L1444,-2 L1444,25 C1218,45 1018,47 754,31 C488,15 248,48 -4,35 Z"
            fill="var(--ba-divider-mid, rgba(22, 56, 34, 0.14))"
          />
          {/* Smooth sweeping S-curve river-valley horizon */}
          <path
            d="M-4,-2 L1444,-2 L1444,19 C1212,39 1012,41 750,25 C484,9 244,42 -4,29 Z"
            fill="var(--ba-divider-fill, #163822)"
          />
          {/* Secondary gold topographic contour running 6px parallel to the curve */}
          <path
            d="M-12,23 C244,36 484,3 750,19 C1012,35 1212,33 1452,13"
            fill="none"
            stroke="var(--ba-divider-contour, #c9a227)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {variant === 'river-bend' && position === 'top' && (
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden="true"
          className="ba-terrain-divider__svg"
        >
          <path
            d="M-4,58 L-4,21 C248,8 488,41 754,25 C1018,9 1218,11 1444,31 L1444,58 Z"
            fill="var(--ba-divider-mid, rgba(22, 56, 34, 0.14))"
          />
          <path
            d="M-4,58 L-4,27 C244,14 484,47 750,31 C1012,15 1212,17 1444,37 L1444,58 Z"
            fill="var(--ba-divider-fill, #163822)"
          />
          <path
            d="M-12,33 C244,20 484,53 750,37 C1012,21 1212,23 1452,43"
            fill="none"
            stroke="var(--ba-divider-contour, #c9a227)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {variant === 'canyon-arch' && (
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden="true"
          className="ba-terrain-divider__svg"
        >
          {/* Upper spandrels matching preceding canvas, arching cleanly over closing scenic banner */}
          <path
            d="M-4,-2 L1444,-2 L1444,37 C1184,13 962,5 712,7 C462,9 238,18 -4,41 Z"
            fill="var(--ba-divider-fill, #ffffff)"
          />
          {/* Subtle gold horizon contour tracing 6px inside the scenic arch */}
          <path
            d="M-12,47 C238,24 462,15 712,13 C962,11 1184,19 1452,43"
            fill="none"
            stroke="var(--ba-divider-contour, #c9a227)"
            strokeOpacity="0.48"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </div>
  )
}
