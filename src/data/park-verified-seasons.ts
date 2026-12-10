import { FAREHARBOR } from '@/data/fareharbor'
import { PASS_CHECKOUT_URL, PASS_PATH } from '@/content/defaults/allegheny-day-use-pass'

/**
 * Public, client-safe park conditions & verified season metadata for allowlisted
 * baserves.com property microsites.
 *
 * HARD OWNER RULE (John Dec 10 04:27 & 04:36):
 * Coordinates are NEVER exposed in client components, DOM text, HTML attributes,
 * or API JSON payloads. They live strictly in `PARK_WEATHER_COORDS` below and
 * are read server-side only by `/api/park-weather`.
 *
 * Every `seasonLabel` is verified directly from BA Services' published
 * `src/content/defaults/*.ts` and property page copy — zero invented dates.
 */
export interface ParkConditionsInfo {
  /** Allowlisted slug queried against `/api/park-weather?slug=<slug>`. */
  slug: string
  /** Display name for accessibility labels. */
  name: string
  /** Exact allowlisted property microsite paths that display this strip. */
  paths: readonly string[]
  /** Verified published operating-season string (null when unpublished). */
  seasonLabel: string | null
  /** Live booking target (modal-intercepted URL or internal path). */
  bookHref: string
  /** Fallback CTA label when `bookHref` is not a live modal URL. */
  bookFallbackLabel: string
  /** Optional verified on-page anchor ID for quick jump (desktop). */
  anchorHref?: string
  anchorLabel?: string
}

export interface ParkWeatherCoords {
  lat: number
  lng: number
}

/**
 * Server-only coordinate allowlist strictly for `/api/park-weather` Open-Meteo
 * lookup. Cross-checked against each property page's `COORDS` and
 * `src/lib/national-map-catalog.ts`. Never rendered in the UI.
 */
const PARK_WEATHER_COORDS: Readonly<Record<string, ParkWeatherCoords>> = {
  'bankhead-national-forest': { lat: 34.2, lng: -87.35 },
  'clear-creek-recreation-area': { lat: 34.27, lng: -87.33 },
  'corinth-recreation-area': { lat: 34.15, lng: -87.15 },
  'long-lake-outdoor-center': { lat: 42.55, lng: -85.4 },
  'chief-noonday-outdoor-center': { lat: 42.62, lng: -85.32 },
  'yankee-springs-recreation-area': { lat: 42.62, lng: -85.32 },
  'washington-state-park': { lat: 38.09, lng: -90.68 },
  'meramec-state-park': { lat: 38.22, lng: -91.08 },
  'burlingame-state-park': { lat: 41.38, lng: -71.72 },
  'canal-bridge': { lat: 44.02, lng: -70.97 },
  'allegheny-national-forest': { lat: 41.8, lng: -78.95 },
  'hoosier-national-forest': { lat: 38.55, lng: -86.56 },
  'hardin-ridge-recreation-area': { lat: 39.07, lng: -86.47 },
  'indian-celina-lakes-recreation-area': { lat: 38.35, lng: -86.6 },
  'tipsaw-lake-recreation-area': { lat: 38.23, lng: -86.62 },
  'monongahela-national-forest': { lat: 38.7, lng: -79.8 },
  'seneca-shadows-campground': { lat: 38.83, lng: -79.38 },
  'spruce-knob-lake-campground': { lat: 38.7, lng: -79.59 },
  'big-bend-campground': { lat: 38.94, lng: -79.28 },
  'stuart-recreation-area': { lat: 38.92, lng: -79.77 },
  'gatewood-group-campground': { lat: 38.7, lng: -79.58 },
  'jess-judy-group-campground': { lat: 38.88, lng: -79.32 },
  'ozark-st-francis-national-forest': { lat: 35.69, lng: -93.96 },
  'white-rock-mountain': { lat: 35.69, lng: -93.96 },
  'shores-lake': { lat: 35.64, lng: -93.96 },
  'rogueriver-siskiyou-national-forest': { lat: 42.33, lng: -123.33 },
}

export const PARK_VERIFIED_SEASONS: readonly ParkConditionsInfo[] = [
  {
    slug: 'bankhead-national-forest',
    name: 'Bankhead National Forest',
    paths: ['/bankhead-national-forest'],
    seasonLabel: 'Peak Season: Mid-March – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/231990',
    bookFallbackLabel: 'Book Now',
    anchorHref: '#campgrounds',
    anchorLabel: 'Campgrounds',
  },
  {
    slug: 'clear-creek-recreation-area',
    name: 'Clear Creek Recreation Area',
    paths: ['/experiences/clear-creek-recreation-area'],
    seasonLabel: '2nd Friday of March – Oct 31',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/231990',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'corinth-recreation-area',
    name: 'Corinth Recreation Area',
    paths: ['/experiences/corinth-recreation-area'],
    seasonLabel: '2nd Friday of March – Oct 31',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232423',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'long-lake-outdoor-center',
    name: 'Long Lake Outdoor Center',
    paths: ['/long-lake-outdoor-center'],
    seasonLabel: 'Seasonal Facility · Spring – Fall',
    bookHref: 'https://escape.baserves.com/long-lake-outdoor-center',
    bookFallbackLabel: 'Book Now',
    anchorHref: '#lodging',
    anchorLabel: 'Cabins & Lodge',
  },
  {
    slug: 'chief-noonday-outdoor-center',
    name: 'Chief Noonday Outdoor Center',
    paths: ['/chief-noonday-outdoor-center'],
    seasonLabel: 'Seasonal Retreats · Spring – Fall',
    bookHref: 'https://escape.baserves.com/chief-noonday-outdoor-center',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'yankee-springs-recreation-area',
    name: 'Yankee Springs Recreation Area',
    paths: ['/yankee-springs-recreation-area'],
    seasonLabel: 'Year-Round Trails · Seasonal Cabins & Camps',
    bookHref: 'https://escape.baserves.com/long-lake-outdoor-center',
    bookFallbackLabel: 'Book Now',
    anchorHref: '#properties',
    anchorLabel: 'Outdoor Centers',
  },
  {
    slug: 'washington-state-park',
    name: 'Washington State Park',
    paths: ['/washington-state-park'],
    seasonLabel: 'Seasonal Cabins, Pool & Big River Access',
    bookHref: FAREHARBOR.washingtonstateparkmo.all,
    bookFallbackLabel: 'Book Now',
    anchorHref: '#faq-map',
    anchorLabel: 'FAQ & Map',
  },
  {
    slug: 'meramec-state-park',
    name: 'Meramec State Park',
    paths: ['/experiences/meramec-state-park'],
    seasonLabel: 'Seasonal Lodging & River Floating',
    bookHref: FAREHARBOR.meramecpark.all,
    bookFallbackLabel: 'Book Now',
    anchorHref: '#lodging',
    anchorLabel: 'Cabins & Motel',
  },
  {
    slug: 'burlingame-state-park',
    name: 'Burlingame State Park',
    paths: ['/experiences/burlingame-state-park'],
    seasonLabel: 'Peak Season: Memorial Day – Labor Day',
    bookHref: 'https://www.reserveamerica.com/explore/burlingame-state-park/RI/252711/overview',
    bookFallbackLabel: 'Book Now',
    anchorHref: '#cabins',
    anchorLabel: 'Cabins & Sites',
  },
  {
    slug: 'canal-bridge',
    name: 'Canal Bridge Campground',
    paths: ['/experiences/canal-bridge'],
    seasonLabel: 'Seasonal Saco River Campground',
    bookHref: FAREHARBOR.canalbridgeme.campsites,
    bookFallbackLabel: 'Book Now',
    anchorHref: '#book-online',
    anchorLabel: 'Book Online',
  },
  {
    slug: 'allegheny-national-forest',
    name: 'Allegheny National Forest',
    paths: ['/allegheny-national-forest'],
    seasonLabel: '2027 Day-Use Pass · Operations Begin Jan 1, 2027',
    bookHref: PASS_CHECKOUT_URL,
    bookFallbackLabel: 'Book Now',
    anchorHref: '#campgrounds',
    anchorLabel: 'Campgrounds',
  },
  {
    slug: 'allegheny-national-forest',
    name: 'Allegheny National Forest 2027 Day Use Pass',
    paths: [PASS_PATH],
    seasonLabel: '2027 Season Pass · $65 Per Pass',
    bookHref: PASS_CHECKOUT_URL,
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'hoosier-national-forest',
    name: 'Hoosier National Forest',
    paths: ['/hoosier-national-forest'],
    seasonLabel: 'Forest Year-Round · Campgrounds Apr – Oct',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232056',
    bookFallbackLabel: 'Book Now',
    anchorHref: '#recreation-areas',
    anchorLabel: 'Recreation Areas',
  },
  {
    slug: 'hardin-ridge-recreation-area',
    name: 'Hardin Ridge Recreation Area',
    paths: ['/hardin-ridge-recreation-area'],
    seasonLabel: 'Seasonal: Early April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232056',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'indian-celina-lakes-recreation-area',
    name: 'Indian-Celina Lakes Recreation Area',
    paths: ['/indian-celina-lakes-recreation-area', '/experiences/celina-lakes-recreation-area'],
    seasonLabel: 'Seasonal: Early April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232027',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'tipsaw-lake-recreation-area',
    name: 'Tipsaw Lake Recreation Area',
    paths: ['/tipsaw-lake-recreation-area'],
    seasonLabel: 'Seasonal: Early April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232114',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'monongahela-national-forest',
    name: 'Monongahela National Forest',
    paths: ['/monongahela-national-forest'],
    seasonLabel: 'Year-Round Forest · Peak Memorial Day – Labor Day',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232095',
    bookFallbackLabel: 'Book Now',
    anchorHref: '#campgrounds',
    anchorLabel: 'Campgrounds',
  },
  {
    slug: 'seneca-shadows-campground',
    name: 'Seneca Shadows Campground',
    paths: ['/monongahela-national-forest/seneca-shadows-campground'],
    seasonLabel: 'Seasonal: Early April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232095',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'spruce-knob-lake-campground',
    name: 'Spruce Knob Lake Campground',
    paths: ['/monongahela-national-forest/spruce-knob-lake-campground'],
    seasonLabel: 'Seasonal: Mid-April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/234132',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'big-bend-campground',
    name: 'Big Bend Campground',
    paths: ['/monongahela-national-forest/big-bend-campground'],
    seasonLabel: 'Seasonal: Early April – End of October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232019',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'stuart-recreation-area',
    name: 'Stuart Recreation Area',
    paths: ['/monongahela-national-forest/stuart-recreation-area'],
    seasonLabel: 'Seasonal: Mid-April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232007',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'gatewood-group-campground',
    name: 'Gatewood Group Campground',
    paths: ['/monongahela-national-forest/gatewood-group-campground'],
    seasonLabel: 'Seasonal: Mid-April – Late October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/233990',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'jess-judy-group-campground',
    name: 'Jess Judy Group Campground',
    paths: ['/monongahela-national-forest/jess-judy-group-campground'],
    seasonLabel: 'Seasonal: Early April – End of October',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/233725',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'ozark-st-francis-national-forest',
    name: 'Ozark-St. Francis National Forests',
    paths: ['/ozark-st.francis-national-forest'],
    seasonLabel: 'White Rock Concession Begins Jan 1, 2027',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/255177',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'white-rock-mountain',
    name: 'White Rock Recreation Area',
    paths: ['/ozark-st.francis-national-forest/white-rock-mountain'],
    seasonLabel: 'Grounds Open Year-Round · BA Services Jan 1, 2027',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/255177',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'shores-lake',
    name: 'Shores Lake Recreation Area',
    paths: ['/ozark-st.francis-national-forest/shores-lake'],
    seasonLabel: 'First-Come, First-Served Campground & Day Use',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/10158852',
    bookFallbackLabel: 'Book Now',
  },
  {
    slug: 'rogueriver-siskiyou-national-forest',
    name: 'Rogue River-Siskiyou National Forest',
    paths: ['/rogueriver-siskiyou-national-forest'],
    seasonLabel: null,
    bookHref: '/contact',
    bookFallbackLabel: 'Contact BA Services',
  },
]

const PATH_TO_ENTRY = new Map<string, ParkConditionsInfo>()
for (const entry of PARK_VERIFIED_SEASONS) {
  for (const p of entry.paths) {
    PATH_TO_ENTRY.set(p.toLowerCase(), entry)
  }
}

/**
 * Resolves the allowlisted property microsite entry for `pathname`.
 * Strictly returns `null` for `/`, `/about`, `/services`, `/pricing`,
 * `/careers`, `/contact`, `/states/*`, `/experiences`, DOT rest-area pages,
 * guides, blog posts, and non-property routes.
 */
export function getParkConditionsForPath(
  pathname: string | null | undefined,
): ParkConditionsInfo | null {
  if (!pathname) return null
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return PATH_TO_ENTRY.get(clean.toLowerCase()) ?? null
}

/**
 * Server-only coordinate lookup strictly for `/api/park-weather?slug=...`.
 */
export function getParkWeatherCoords(
  slug: string | null | undefined,
): ParkWeatherCoords | null {
  if (!slug) return null
  const clean = slug.trim().toLowerCase()
  return PARK_WEATHER_COORDS[clean] ?? null
}
