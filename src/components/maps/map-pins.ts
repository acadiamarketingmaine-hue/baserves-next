/**
 * Crisp SVG data-URI marker icon factories for BA Services' Google Maps
 * National Explorer and DOT Interstate Corridor Explorer.
 *
 * Uses pure vector shapes (zero SVG <filter> dependencies) for razor-sharp
 * rendering at 1x, 2x, and 3x DPR across Chromium, Safari, and Firefox.
 */

export interface MapPinIconDescriptor {
  url: string
  scaledSize: { width: number; height: number }
  anchor: { x: number; y: number }
}

export interface RecreationPinOptions {
  selected?: boolean
  hovered?: boolean
  hasBookable?: boolean
}

export interface DotPinOptions {
  selected?: boolean
  hovered?: boolean
  regionColor?: string
}

export interface ClusterBadgeOptions {
  count: number
  kind: 'recreation' | 'dot' | 'mixed'
  label?: string
}

const PIN_CACHE = new Map<string, MapPinIconDescriptor>()
const MAX_CACHE_ENTRIES = 256

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const FONT_STACK = "Montserrat, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

function cacheGetOrBuild(
  key: string,
  builder: () => MapPinIconDescriptor
): MapPinIconDescriptor {
  const hit = PIN_CACHE.get(key)
  if (hit) return hit
  const built = builder()
  if (PIN_CACHE.size >= MAX_CACHE_ENTRIES) {
    const firstKey = PIN_CACHE.keys().next().value
    if (firstKey !== undefined) PIN_CACHE.delete(firstKey)
  }
  PIN_CACHE.set(key, built)
  return built
}

function encodeSvgDataUri(svg: string): string {
  const compact = svg.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim()
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(compact)}`
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeHexColor(color: string | undefined, fallback: string): string {
  if (!color) return fallback
  const trimmed = color.trim()
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback
}

/**
 * Convenience helper to convert a `MapPinIconDescriptor` into a native
 * `google.maps.Icon` object with `Size` and `Point` instances.
 */
export function toGoogleMapsIcon(
  googleMaps: any,
  descriptor: MapPinIconDescriptor
): {
  url: string
  scaledSize: any
  anchor: any
} {
  const maps = googleMaps?.Size ? googleMaps : googleMaps?.maps
  return {
    url: descriptor.url,
    scaledSize: maps?.Size
      ? new maps.Size(descriptor.scaledSize.width, descriptor.scaledSize.height)
      : descriptor.scaledSize,
    anchor: maps?.Point
      ? new maps.Point(descriptor.anchor.x, descriptor.anchor.y)
      : descriptor.anchor,
  }
}

/**
 * Architectural deep-forest (#163822) teardrop crest pin with crisp white border,
 * inner National Park pine emblem, subtle bookable gold accent when `hasBookable`,
 * and glowing warm-gold (#c9a227) outer ring when selected or hovered.
 */
export function buildRecreationPinSvg(
  options: RecreationPinOptions = {}
): MapPinIconDescriptor {
  const selected = Boolean(options.selected)
  const hovered = Boolean(options.hovered)
  const hasBookable = Boolean(options.hasBookable)

  const key = `rec:${selected ? 1 : 0}:${hovered ? 1 : 0}:${hasBookable ? 1 : 0}`

  return cacheGetOrBuild(key, () => {
    const active = selected || hovered
    const width = selected ? 46 : hovered ? 42 : 36
    const height = selected ? 58 : hovered ? 52 : 46
    const anchorX = Math.round(width / 2)
    const anchorY = height - 3

    // Coordinate system normalized to 50 x 62 with generous 2.5px halo clearance
    const goldHalo = selected
      ? `<circle cx="25" cy="23" r="21" fill="#c9a227" fill-opacity="0.22"/>
         <circle cx="25" cy="23" r="18.2" fill="none" stroke="#c9a227" stroke-width="2.4"/>`
      : hovered
        ? `<circle cx="25" cy="23" r="19.5" fill="#c9a227" fill-opacity="0.18"/>
           <circle cx="25" cy="23" r="17.2" fill="none" stroke="#c9a227" stroke-width="1.8"/>`
        : ''

    const bookableBadge = hasBookable
      ? `<circle cx="36.5" cy="11.5" r="4.6" fill="#163822" stroke="#ffffff" stroke-width="1.4"/>
         <circle cx="36.5" cy="11.5" r="2.2" fill="#c9a227"/>`
      : ''

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 50 62" fill="none">
      <ellipse cx="25" cy="58" rx="${selected ? 9.5 : 7.5}" ry="2.6" fill="#0d2115" fill-opacity="0.28"/>
      ${goldHalo}
      <path d="M25 6.5C16.16 6.5 9 13.66 9 22.5c0 10.65 11.75 24.4 14.95 28.05a1.4 1.4 0 0 0 2.1 0C29.25 46.9 41 33.15 41 22.5 41 13.66 33.84 6.5 25 6.5Z" fill="#163822" stroke="${active ? '#c9a227' : '#ffffff'}" stroke-width="${active ? '2.6' : '2.4'}" stroke-linejoin="round"/>
      <path d="M25 9.2c-7.34 0-13.3 5.96-13.3 13.3 0 8.58 9.25 20.1 13.3 24.85 4.05-4.75 13.3-16.27 13.3-24.85 0-7.34-5.96-13.3-13.3-13.3Z" fill="none" stroke="#ffffff" stroke-opacity="${active ? '0.92' : '0.24'}" stroke-width="1.2"/>
      <circle cx="25" cy="22" r="10.2" fill="#102b1a" stroke="#c9a227" stroke-opacity="${active ? '0.85' : '0.45'}" stroke-width="1"/>
      <path d="M25 14.4l-4.2 5.4h2.15l-3.05 4.2h2.35l-2.65 3.6h10.8l-2.65-3.6h2.35l-3.05-4.2h2.15L25 14.4Z" fill="#ffffff"/>
      <rect x="23.9" y="27.2" width="2.2" height="2.7" rx="0.6" fill="#c9a227"/>
      ${bookableBadge}
    </svg>`

    return {
      url: encodeSvgDataUri(svg),
      scaledSize: { width, height },
      anchor: { x: anchorX, y: anchorY },
    }
  })
}

/**
 * Crisp slate-navy (#1b4d7e, or regional override) DOT highway-shield teardrop pin
 * with crisp white border, inner interstate shield emblem, and warm-gold (#c9a227)
 * active ring when selected or hovered.
 */
export function buildDotPinSvg(options: DotPinOptions = {}): MapPinIconDescriptor {
  const selected = Boolean(options.selected)
  const hovered = Boolean(options.hovered)
  const fill = sanitizeHexColor(options.regionColor, '#1b4d7e')

  const key = `dot:${selected ? 1 : 0}:${hovered ? 1 : 0}:${fill.toLowerCase()}`

  return cacheGetOrBuild(key, () => {
    const active = selected || hovered
    const width = selected ? 42 : hovered ? 38 : 32
    const height = selected ? 52 : hovered ? 47 : 40
    const anchorX = Math.round(width / 2)
    const anchorY = height - 3

    const goldHalo = selected
      ? `<circle cx="25" cy="23" r="20.5" fill="#c9a227" fill-opacity="0.24"/>
         <circle cx="25" cy="23" r="17.8" fill="none" stroke="#c9a227" stroke-width="2.4"/>`
      : hovered
        ? `<circle cx="25" cy="23" r="19" fill="#c9a227" fill-opacity="0.18"/>
           <circle cx="25" cy="23" r="16.8" fill="none" stroke="#c9a227" stroke-width="1.8"/>`
        : ''

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 50 62" fill="none">
      <ellipse cx="25" cy="58" rx="${selected ? 8.5 : 6.8}" ry="2.4" fill="#0d1b2a" fill-opacity="0.26"/>
      ${goldHalo}
      <path d="M25 7.5C16.72 7.5 10 14.22 10 22.5c0 10.1 11.15 23.4 13.98 26.8a1.34 1.34 0 0 0 2.04 0C28.85 45.9 40 32.6 40 22.5 40 14.22 33.28 7.5 25 7.5Z" fill="${fill}" stroke="${active ? '#c9a227' : '#ffffff'}" stroke-width="${active ? '2.6' : '2.4'}" stroke-linejoin="round"/>
      <path d="M25 10.1c-6.85 0-12.4 5.55-12.4 12.4 0 8.15 8.65 19.1 12.4 23.6 3.75-4.5 12.4-15.45 12.4-23.6 0-6.85-5.55-12.4-12.4-12.4Z" fill="none" stroke="#ffffff" stroke-opacity="${active ? '0.9' : '0.26'}" stroke-width="1.15"/>
      <path d="M17.6 16.6c2.25 1.15 5.05 1.15 7.4 0 2.35 1.15 5.15 1.15 7.4 0l.6 2.95c.45 4.85-2.05 9.15-8 11.45-5.95-2.3-8.45-6.6-8-11.45l.6-2.95Z" fill="#ffffff"/>
      <path d="M18.2 19.4h13.6" stroke="${fill}" stroke-width="1.5"/>
      <path d="M25 21.6v6.2" stroke="${fill}" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="2.1 2.1"/>
    </svg>`

    return {
      url: encodeSvgDataUri(svg),
      scaledSize: { width, height },
      anchor: { x: anchorX, y: anchorY },
    }
  })
}

/**
 * Tactile pill or circle cluster badge.
 * - Deep forest (#163822) with warm-gold (#c9a227) ring & bold white count for parks.
 * - Slate-navy (#1b4d7e) with crisp white border & bold white count for DOT rest areas.
 * - Renders a clean `[ count · label ]` pill whenever `label` is provided, or a
 *   balanced circular medallion badge when `label` is omitted.
 */
export function buildClusterBadgeSvg(
  options: ClusterBadgeOptions
): MapPinIconDescriptor {
  const count = Math.max(0, Math.round(Number.isFinite(options.count) ? options.count : 0))
  const kind = options.kind
  const rawLabel = typeof options.label === 'string' ? options.label.trim() : ''
  const trimmedLabel =
    rawLabel.length > 20 ? `${rawLabel.slice(0, 19).trimEnd()}…` : rawLabel

  const key = `cluster:${kind}:${count}:${trimmedLabel}`

  return cacheGetOrBuild(key, () => {
    const countStr = String(count)
    const isDot = kind === 'dot'
    const isMixed = kind === 'mixed'

    const bgColor = isDot ? '#1b4d7e' : isMixed ? '#183f3a' : '#163822'
    const innerCircleBg = isDot ? '#13385d' : isMixed ? '#112e2a' : '#0f2918'
    const accentStroke = isDot ? '#ffffff' : '#c9a227'
    const haloColor = isDot ? '#1b4d7e' : '#c9a227'

    if (trimmedLabel) {
      const countBoxWidth = countStr.length >= 3 ? 34 : 28
      const labelWidth = Math.max(48, Math.ceil(trimmedLabel.length * 6.55))
      const width = Math.min(220, Math.max(102, countBoxWidth + labelWidth + 24))
      const height = 40
      const pillX = 3
      const pillY = 4
      const pillW = width - 6
      const pillH = 32
      const pillR = pillH / 2
      const countCenterX = pillX + 4.5 + countBoxWidth / 2
      const labelX = pillX + 9.5 + countBoxWidth
      const safeLabel = escapeXml(trimmedLabel)

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
        <rect x="1.5" y="2.5" width="${width - 3}" height="${pillH + 3}" rx="${(pillH + 3) / 2}" fill="${haloColor}" fill-opacity="0.22"/>
        <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${pillR}" fill="${bgColor}" stroke="#ffffff" stroke-width="2"/>
        <rect x="${pillX + 1.5}" y="${pillY + 1.5}" width="${pillW - 3}" height="${pillH - 3}" rx="${pillR - 1.5}" fill="none" stroke="${accentStroke}" stroke-opacity="${isDot ? '0.42' : '0.88'}" stroke-width="1.15"/>
        <rect x="${pillX + 4.5}" y="${pillY + 4}" width="${countBoxWidth}" height="${pillH - 8}" rx="${(pillH - 8) / 2}" fill="${innerCircleBg}" stroke="${accentStroke}" stroke-width="${isDot ? '1.3' : '1.5'}"/>
        <text x="${countCenterX}" y="${pillY + pillH / 2}" dy="0.35em" text-anchor="middle" fill="#ffffff" font-family="${FONT_STACK}" font-size="${countStr.length >= 3 ? '11.5' : '12.5'}" font-weight="700" letter-spacing="0.01em">${countStr}</text>
        <text x="${labelX}" y="${pillY + pillH / 2}" dy="0.35em" text-anchor="start" fill="#ffffff" font-family="${FONT_STACK}" font-size="11.5" font-weight="600" letter-spacing="0.015em">${safeLabel}</text>
      </svg>`

      return {
        url: encodeSvgDataUri(svg),
        scaledSize: { width, height },
        anchor: { x: Math.round(width / 2), y: Math.round(height / 2) },
      }
    }

    // Pure circular medallion cluster badge
    const size = count >= 100 ? 54 : count >= 10 ? 48 : 44
    const half = size / 2
    const outerR = half - 2
    const mainR = half - 5.5
    const innerRingR = mainR - 3.2
    const fontSize = count >= 100 ? 13 : count >= 10 ? 14 : 15

    const mixedArc = isMixed
      ? `<path d="M ${half} ${half - innerRingR} A ${innerRingR} ${innerRingR} 0 0 1 ${half} ${half + innerRingR}" fill="none" stroke="#60a5fa" stroke-width="2.2"/>`
      : ''

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none">
      <circle cx="${half}" cy="${half}" r="${outerR}" fill="${haloColor}" fill-opacity="0.22"/>
      <circle cx="${half}" cy="${half}" r="${mainR}" fill="${bgColor}" stroke="#ffffff" stroke-width="2.2"/>
      <circle cx="${half}" cy="${half}" r="${innerRingR}" fill="none" stroke="${accentStroke}" stroke-opacity="${isDot ? '0.68' : '0.92'}" stroke-width="${isDot ? '1.3' : '1.9'}"/>
      ${mixedArc}
      <text x="${half}" y="${half}" dy="0.35em" text-anchor="middle" fill="#ffffff" font-family="${FONT_STACK}" font-size="${fontSize}" font-weight="700">${countStr}</text>
    </svg>`

    return {
      url: encodeSvgDataUri(svg),
      scaledSize: { width: size, height: size },
      anchor: { x: Math.round(half), y: Math.round(half) },
    }
  })
}

/**
 * Crisp gold (#c9a227) & deep charcoal (#16221b) origin start-point beacon
 * displayed when a visitor sets their "Drive Time From You" origin city.
 * Centered anchor aligns directly onto the driving route polyline start vertex.
 */
export function buildOriginPinSvg(): MapPinIconDescriptor {
  return cacheGetOrBuild('origin:v1', () => {
    const size = 38
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="18.5" fill="#c9a227" fill-opacity="0.22"/>
      <circle cx="20" cy="20" r="13.5" fill="#16221b" stroke="#ffffff" stroke-width="2.4"/>
      <circle cx="20" cy="20" r="9.4" fill="none" stroke="#c9a227" stroke-width="2.2"/>
      <path d="M20 7.2v2.4M20 30.4v2.4M7.2 20h2.4M30.4 20h2.4" stroke="#c9a227" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="20" cy="20" r="4.2" fill="#ffffff"/>
    </svg>`

    return {
      url: encodeSvgDataUri(svg),
      scaledSize: { width: size, height: size },
      anchor: { x: 19, y: 19 },
    }
  })
}
