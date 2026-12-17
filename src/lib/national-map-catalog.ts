import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import { getParkGalleryByPath, type GallerySlide } from '@/lib/park-galleries'
import { utahRestAreas, type RestArea } from '@/data/utah-rest-areas'
import { iowaRestAreas } from '@/data/iowa-rest-areas'
import {
  RAW_RECREATION_LOCATIONS,
  RECREATION_DISPLAY,
  type NationalMapFacet,
  type RawRecreationEntry,
} from '@/data/national-map-places'

export type { GallerySlide, NationalMapFacet }

export type NationalMapCategory = 'all' | 'recreation' | 'cabins' | 'rv' | 'water' | 'dot'

export interface NationalMapDotMeta {
  route: string
  direction?: string
  city: string
  region?: number
  location?: string
  googleMapsLink: string
}

export interface NationalMapLocation {
  id: string
  name: string
  /** Pin label: 16 characters or fewer, never cut. */
  shortName: string
  /** "Town, ST · forest" line for list rows and cards. */
  where: string
  kind: 'recreation' | 'dot'
  stateCode: string
  stateName: string
  regionLabel: string
  lat: number
  lng: number
  href: string
  bookingUrl: string | null
  image: string
  gallery: GallerySlide[]
  excerpt: string
  highlights: string[]
  facets: NationalMapFacet[]
  clusterGroup?: string
  dotMeta?: NationalMapDotMeta
}

export interface NationalMapStateSummary {
  code: string
  name: string
  count: number
  recreationCount: number
  dotCount: number
}

function slugifyId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const DOT_SHORT_OVERRIDES: Record<string, string> = {
  'Bear Lake Overlook': 'Bear Lk Overlook',
  'Crescent Junction': 'Crescent Jct',
}

function dotShortName(raw: string): string {
  if (DOT_SHORT_OVERRIDES[raw]) return DOT_SHORT_OVERRIDES[raw]
  const m = raw.match(/^(.*?)\s+(North|South|East|West)bound$/i)
  if (m) {
    const withDir = `${m[1]} ${m[2][0].toUpperCase()}B`
    if (withDir.length <= 16) return withDir
    if (m[1].length <= 16) return m[1]
  }
  if (raw.length <= 16) return raw
  const words = raw.split(/\s+/)
  let out = ''
  for (const w of words) {
    const next = out ? `${out} ${w}` : w
    if (next.length > 16) break
    out = next
  }
  return out || raw.slice(0, 16)
}

function buildRecreationLocation(entry: RawRecreationEntry): NationalMapLocation {
  const display = RECREATION_DISPLAY[entry.id]
  return {
    id: entry.id,
    name: entry.name,
    shortName: display?.shortName ?? entry.name.replace(/\s+(Recreation Area|Outdoor Center|Campground)$/i, ''),
    where: display?.where ?? entry.regionLabel,
    kind: 'recreation',
    stateCode: entry.stateCode,
    stateName: entry.stateName,
    regionLabel: entry.regionLabel,
    lat: entry.lat,
    lng: entry.lng,
    href: entry.href,
    bookingUrl: entry.bookingUrl !== undefined ? entry.bookingUrl : resolvePropertyBookingUrl(entry.href),
    image: entry.image,
    gallery: getParkGalleryByPath(entry.href, entry.image),
    excerpt: entry.excerpt,
    highlights: entry.highlights,
    facets: entry.facets,
    ...(entry.clusterGroup ? { clusterGroup: entry.clusterGroup } : {}),
  }
}

function buildDotLocation(
  ra: RestArea,
  opts: {
    idPrefix: string
    stateCode: string
    stateName: string
    href: string
    image: string
    clusterGroup: string
    regionLabel: string
    excerpt: string
    highlights: string[]
  },
): NationalMapLocation {
  const id = `${opts.idPrefix}-${slugifyId(ra.name)}`
  return {
    id,
    name: `${ra.name} Rest Area`,
    shortName: dotShortName(ra.name),
    where: `${ra.city}, ${opts.stateCode} · ${ra.route}`,
    kind: 'dot',
    stateCode: opts.stateCode,
    stateName: opts.stateName,
    regionLabel: opts.regionLabel,
    lat: ra.lat,
    lng: ra.lng,
    href: opts.href,
    bookingUrl: null,
    image: opts.image,
    gallery: getParkGalleryByPath(opts.href, opts.image),
    excerpt: opts.excerpt,
    highlights: opts.highlights,
    facets: [],
    clusterGroup: opts.clusterGroup,
    dotMeta: {
      route: ra.route,
      ...(ra.direction ? { direction: ra.direction } : {}),
      city: ra.city,
      region: ra.region,
      location: ra.location,
      googleMapsLink: ra.googleMapsLink,
    },
  }
}

const UTAH_DOT_LOCATIONS: NationalMapLocation[] = utahRestAreas.map((ra) => {
  const dirSuffix = ra.direction ? ` (${ra.direction})` : ''
  const highlights = [
    ra.route,
    ra.direction || ra.location,
    `Region ${ra.region}`,
    ra.city,
  ].filter(Boolean)

  return buildDotLocation(ra, {
    idPrefix: 'utah-dot',
    stateCode: 'UT',
    stateName: 'Utah',
    href: '/services/utah-dot',
    image: '/images/utah-welcome-sign-1600.jpg',
    clusterGroup: 'utah-dot',
    regionLabel: `Utah DOT · Region ${ra.region}`,
    excerpt: `${ra.location}${dirSuffix} near ${ra.city}, UT — managed for Utah Department of Transportation.`,
    highlights,
  })
})

const IOWA_DOT_LOCATIONS: NationalMapLocation[] = iowaRestAreas.map((ra) => {
  const dirSuffix = ra.direction ? ` ${ra.direction}` : ''
  const highlights = [
    ra.route,
    ra.direction || 'Interstate Corridor',
    ra.city,
    '24/7 Facility Care',
  ].filter(Boolean)

  return buildDotLocation(ra, {
    idPrefix: 'iowa-dot',
    stateCode: 'IA',
    stateName: 'Iowa',
    href: '/services/iowa-dot',
    image: '/images/iowa-dot-collage-web.jpg',
    clusterGroup: 'iowa-dot',
    regionLabel: 'Iowa DOT · I-29 Corridor',
    excerpt: `${ra.route}${dirSuffix} in ${ra.city}, IA — 24/7 rest area janitorial, grounds, and facility management.`,
    highlights,
  })
})

export const NATIONAL_MAP_LOCATIONS: NationalMapLocation[] = [
  ...RAW_RECREATION_LOCATIONS.map(buildRecreationLocation),
  ...UTAH_DOT_LOCATIONS,
  ...IOWA_DOT_LOCATIONS,
]

export function getNationalMapStates(
  locations: readonly NationalMapLocation[] = NATIONAL_MAP_LOCATIONS,
): NationalMapStateSummary[] {
  const map = new Map<string, NationalMapStateSummary>()
  for (const loc of locations) {
    const existing = map.get(loc.stateCode)
    if (existing) {
      existing.count += 1
      if (loc.kind === 'recreation') existing.recreationCount += 1
      else existing.dotCount += 1
    } else {
      map.set(loc.stateCode, {
        code: loc.stateCode,
        name: loc.stateName,
        count: 1,
        recreationCount: loc.kind === 'recreation' ? 1 : 0,
        dotCount: loc.kind === 'dot' ? 1 : 0,
      })
    }
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
}

export function getGoogleDirectionsUrl(
  lat: number,
  lng: number,
  name: string,
  origin?: string,
): string {
  const params = new URLSearchParams({ api: '1', travelmode: 'driving' })
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    params.set('destination', `${lat},${lng}`)
  } else if (name.trim()) {
    params.set('destination', name.trim())
  }
  if (origin && origin.trim()) {
    params.set('origin', origin.trim())
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function matchesNationalMapCategory(
  loc: NationalMapLocation,
  category: NationalMapCategory,
): boolean {
  if (category === 'all') return true
  if (category === 'recreation') return loc.kind === 'recreation'
  if (category === 'dot') return loc.kind === 'dot'
  if (loc.kind !== 'recreation') return false
  return loc.facets.includes(category)
}

export function findNationalMapLocation(idOrHref: string): NationalMapLocation | undefined {
  const raw = idOrHref.trim().toLowerCase()
  if (!raw) return undefined
  const normalizedPath = `/${raw.replace(/^\/+/, '').replace(/\/+$/, '')}`
  const lastSegment = normalizedPath.split('/').pop() || raw

  const exact = NATIONAL_MAP_LOCATIONS.find(
    (loc) =>
      loc.id.toLowerCase() === raw ||
      loc.href.toLowerCase() === normalizedPath ||
      loc.id.toLowerCase() === lastSegment,
  )
  if (exact) return exact
  return NATIONAL_MAP_LOCATIONS.find((loc) => loc.id.toLowerCase().startsWith(`${raw}-`))
}
