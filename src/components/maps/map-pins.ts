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
  /** Short text inside the capsule (drive time like "2h 14m" or a short park name). */
  pillText?: string
}

export interface DotPinOptions {
  selected?: boolean
  hovered?: boolean
  regionColor?: string
  /** Highway shield text inside the capsule (e.g. I-15, SR-89). */
  routeLabel?: string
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

interface CapsuleSpec {
  text: string
  selected: boolean
  hovered: boolean
  borderColor: string
  fontSize: number
  baseHeight: number
}

/**
 * Airbnb-style white capsule text pill. Inverts to solid #222222 (hovered) or
 * #163822 (selected) with white text. No icons, pure vector (no SVG filters).
 * When `text` is empty a compact white circular dot is rendered instead.
 */
function buildCapsule(spec: CapsuleSpec): MapPinIconDescriptor {
  const { selected, hovered, fontSize } = spec
  const active = selected || hovered
  const pad = 4
  const h = spec.baseHeight + (selected ? 4 : hovered ? 2 : 0)
  const fill = selected ? '#163822' : hovered ? '#222222' : '#ffffff'
  const stroke = active ? '#ffffff' : spec.borderColor
  const strokeW = active ? 1.5 : 1.2
  const textColor = active ? '#ffffff' : '#222222'
  const raw = spec.text.trim()
  const text = raw.length > 18 ? `${raw.slice(0, 17).trimEnd()}…` : raw

  let w: number
  let content: string
  if (text) {
    w = Math.max(h + 8, Math.ceil(text.length * (fontSize * 0.62)) + 22)
    content = `<text x="${w / 2 + pad}" y="${h / 2 + pad}" dy="0.35em" text-anchor="middle" fill="${textColor}" font-family="${FONT_STACK}" font-size="${fontSize}" font-weight="700">${escapeXml(text)}</text>`
  } else {
    w = h
    content = `<circle cx="${w / 2 + pad}" cy="${h / 2 + pad}" r="${selected ? 5 : 4}" fill="${active ? '#ffffff' : '#163822'}"/>`
  }

  const totalW = w + pad * 2
  const totalH = h + pad * 2
  const r = h / 2
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" fill="none">
      <rect x="${pad - 1}" y="${pad + 0.5}" width="${w + 2}" height="${h + 2}" rx="${r + 1}" fill="#000000" fill-opacity="0.10"/>
      <rect x="${pad}" y="${pad}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>
      ${content}
    </svg>`

  return {
    url: encodeSvgDataUri(svg),
    scaledSize: { width: totalW, height: totalH },
    anchor: { x: Math.round(totalW / 2), y: Math.round(totalH / 2) },
  }
}

/**
 * Airbnb white capsule pill for recreation areas. `pillText` (drive time or a
 * short park name) is shown inside; without it a compact white dot is drawn.
 * Inverts to solid #222222 (hovered) / #163822 (selected) with white text.
 * `hasBookable` is accepted for backward compatibility and no longer draws a badge.
 */
export function buildRecreationPinSvg(
  options: RecreationPinOptions = {}
): MapPinIconDescriptor {
  const selected = Boolean(options.selected)
  const hovered = Boolean(options.hovered)
  const text = typeof options.pillText === 'string' ? options.pillText.trim() : ''
  const key = `rec:${selected ? 1 : 0}:${hovered ? 1 : 0}:${text}`
  return cacheGetOrBuild(key, () =>
    buildCapsule({
      text,
      selected,
      hovered,
      borderColor: 'rgba(0,0,0,0.18)',
      fontSize: 11.5,
      baseHeight: text ? 30 : 22,
    })
  )
}

/**
 * Airbnb white capsule pill for DOT rest areas showing the highway shield code
 * (`routeLabel`, e.g. I-15 / SR-89) with a thin regional-color border.
 * Inverts to solid #222222 (hovered) / #163822 (selected) with white text.
 */
export function buildDotPinSvg(options: DotPinOptions = {}): MapPinIconDescriptor {
  const selected = Boolean(options.selected)
  const hovered = Boolean(options.hovered)
  const fill = sanitizeHexColor(options.regionColor, '#1b4d7e')
  const text = typeof options.routeLabel === 'string' ? options.routeLabel.trim() : ''
  const key = `dot:${selected ? 1 : 0}:${hovered ? 1 : 0}:${fill.toLowerCase()}:${text}`
  return cacheGetOrBuild(key, () =>
    buildCapsule({
      text,
      selected,
      hovered,
      borderColor: fill,
      fontSize: 11,
      baseHeight: text ? 28 : 20,
    })
  )
}

/**
 * Airbnb circular numeric cluster badge: white disc, 2px ring (#163822 for
 * parks/mixed, #2b5b84 for DOT), bold count. 38px (<10), 42px (10-99), 46px (100+).
 * `label` is accepted for backward compatibility but never rendered (no wide banners).
 */
export function buildClusterBadgeSvg(
  options: ClusterBadgeOptions
): MapPinIconDescriptor {
  const count = Math.max(0, Math.round(Number.isFinite(options.count) ? options.count : 0))
  const kind = options.kind
  const key = `cluster:v2:${kind}:${count}`

  return cacheGetOrBuild(key, () => {
    const countStr = String(count)
    const ring = kind === 'dot' ? '#2b5b84' : '#163822'
    const size = count >= 100 ? 46 : count >= 10 ? 42 : 38
    const pad = 3
    const total = size + pad * 2
    const c = total / 2
    const r = size / 2 - 1
    const fontSize = count >= 100 ? 13 : 14

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}" fill="none">
      <circle cx="${c}" cy="${c + 0.8}" r="${r + 1.5}" fill="#000000" fill-opacity="0.12"/>
      <circle cx="${c}" cy="${c}" r="${r}" fill="#ffffff" stroke="${ring}" stroke-width="2"/>
      <text x="${c}" y="${c}" dy="0.35em" text-anchor="middle" fill="#222222" font-family="${FONT_STACK}" font-size="${fontSize}" font-weight="700">${countStr}</text>
    </svg>`

    return {
      url: encodeSvgDataUri(svg),
      scaledSize: { width: total, height: total },
      anchor: { x: Math.round(c), y: Math.round(c) },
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
