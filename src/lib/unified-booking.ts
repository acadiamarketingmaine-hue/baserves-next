import { parseRecGovDateParam } from './recreation-gov.ts'

/**
 * Shared types, allowlisted park registry, and URL parsers for BA Services'
 * Unified Pre-Loaded Booking Modal (Whitewater.org/buy style) covering
 * escape.baserves.com, FareHarbor, and Recreation.gov properties.
 */

export type BookingEngine = 'escape' | 'escape-pass' | 'fareharbor' | 'recreation-gov'

export type UnifiedParkId =
  | 'chief-noonday-outdoor-center'
  | 'long-lake-outdoor-center'
  | 'day-use-passes'
  | 'meramecpark'
  | 'washingtonstateparkmo'
  | 'canalbridgeme'

export type FareHarborShortname = 'meramecpark' | 'washingtonstateparkmo' | 'canalbridgeme'

export interface ParkCategoryDef {
  id: string
  label: string
}

export interface UnifiedParkMeta {
  id: UnifiedParkId
  engine: BookingEngine
  name: string
  shortName: string
  location: string
  phone: string
  phoneHref: string
  hours: string
  parkPath: string
  directUrl: string
  defaultPhoto: string
  summary: string
  categories: ParkCategoryDef[]
}

export interface UnifiedCatalogItem {
  id: string
  parkId: UnifiedParkId
  engine: BookingEngine
  category: string
  title: string
  subtitle?: string
  badges: string[]
  price: number | null
  priceLabel: string
  priceUnit: 'night' | 'pass' | 'trip' | 'package' | 'checkout'
  /** Quantity stepper (passes, float trips) vs single stay selection with guest count */
  selectionMode: 'quantity' | 'stay'
  capacity: number
  bedrooms?: number
  bathrooms?: number
  images: string[]
  isPassArtwork?: boolean
  descriptionParagraphs: string[]
  cancellationSummary?: string
  /** FareHarbor-specific identifiers */
  shortname?: FareHarborShortname
  itemPk?: number
  /** Escape-specific identifiers */
  escapeSlug?: string
  unitId?: string
  unitSlug?: string
  activityId?: string
  /** Direct external URL fallback */
  directUrl: string
}

export interface FareHarborCatalogResponse {
  shortname: FareHarborShortname
  parkName: string
  items: UnifiedCatalogItem[]
  fetchedAt: string
}

export interface FareHarborCalendarDay {
  date: string
  dayNumber: number
  inMonth: boolean
  isBookable: boolean
  availabilityCount: number
}

export interface FareHarborCalendarResponse {
  shortname: FareHarborShortname
  itemPk: number
  year: number
  month: number
  days: FareHarborCalendarDay[]
}

export interface FareHarborSlot {
  id: number
  itemId: number
  startAt: string
  endAt: string
  timeLabel: string
  status: string
  remainingCapacity: number | null
}

export interface FareHarborSlotsResponse {
  shortname: FareHarborShortname
  itemPk: number
  date: string
  slots: FareHarborSlot[]
}

export interface EscapeCatalogResponse {
  properties: Record<
    'chief-noonday-outdoor-center' | 'long-lake-outdoor-center' | 'day-use-passes',
    UnifiedCatalogItem[]
  >
  fetchedAt: string
}

export interface EscapeQuoteResponse {
  unitId: string
  nights: number
  basePrice: number
  cleaningFee: number
  platformFee: number
  taxAmount: number
  depositAmount: number | null
  total: number
  isEstimate: boolean
}

export interface BookingModalLaunchDetail {
  parkId?: UnifiedParkId
  /** Numeric Recreation.gov campground facility ID (e.g. "231990" Clear Creek). */
  recFacilityId?: string
  /** ReserveAmerica facility ID (e.g. "252711" Burlingame State Park). */
  raFacilityId?: string
  category?: string
  itemId?: string
  unitSlug?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  sourceUrl?: string
}

export const OPEN_UNIFIED_BOOKING_EVENT = 'ba:open-booking-modal'

export const ALLEGHENY_PASS_ACTIVITY_ID = 'cmvdhlepa7p7mwlz1p0pctgdo'
export const BANKHEAD_PASS_ACTIVITY_ID = 'cmxggtluj0002vcciw6klqn7w'

export const UNIFIED_PARKS: Record<UnifiedParkId, UnifiedParkMeta> = {
  'chief-noonday-outdoor-center': {
    id: 'chief-noonday-outdoor-center',
    engine: 'escape',
    name: 'Chief Noonday Outdoor Center',
    shortName: 'Chief Noonday',
    location: 'Yankee Springs · Middleville, MI',
    phone: '(616) 644-9459',
    phoneHref: 'tel:+16166449459',
    hours: 'Seasonal May – October · Check-in 3:00 PM / Checkout 11:00 AM',
    parkPath: '/chief-noonday-outdoor-center',
    directUrl: 'https://escape.baserves.com/chief-noonday-outdoor-center',
    defaultPhoto: '/images/yankee-springs/hill-cabins.jpg',
    summary:
      'Four lakefront cabins and group lodges tucked along Chief Noonday Lake inside Yankee Springs Recreation Area, with fireplace, firepit, and canoe/kayak dock access.',
    categories: [{ id: 'cabins', label: 'Cabins & Lodges' }],
  },
  'long-lake-outdoor-center': {
    id: 'long-lake-outdoor-center',
    engine: 'escape',
    name: 'Long Lake Outdoor Center',
    shortName: 'Long Lake',
    location: 'Yankee Springs · Middleville, MI',
    phone: '(616) 644-9459',
    phoneHref: 'tel:+16166449459',
    hours: 'Seasonal May – October · Check-in 3:00 PM / Checkout 11:00 AM',
    parkPath: '/long-lake-outdoor-center',
    directUrl: 'https://escape.baserves.com/long-lake-outdoor-center',
    defaultPhoto: '/images/long-lake/cabin-lake.jpg',
    summary:
      'Private lakeside retreat in Yankee Springs featuring 16 rustic cabins, 4 group lodges, bunkhouses, and full-camp event and wedding packages for up to 120 guests.',
    categories: [
      { id: 'cabins', label: 'Cabins' },
      { id: 'lodges', label: 'Lodges' },
      { id: 'packages', label: 'Group Packages' },
      { id: 'weddings', label: 'Weddings & Events' },
    ],
  },
  'day-use-passes': {
    id: 'day-use-passes',
    engine: 'escape-pass',
    name: '2027 Day-Use Passes',
    shortName: 'Day-Use Passes',
    location: 'Allegheny NF (PA) & Bankhead NF (AL)',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    hours: 'Valid for one vehicle across the full 2027 recreation season · Emailed receipt',
    parkPath: '/allegheny-national-forest/day-use-pass',
    directUrl: `https://escape.baserves.com/allegheny-national-forest/activities?pass=${ALLEGHENY_PASS_ACTIVITY_ID}`,
    defaultPhoto: '/images/allegheny/allegheny-2027-day-use-pass.jpg',
    summary:
      'Annual one-vehicle day-use passes for the 2027 recreation season at Allegheny National Forest (Pennsylvania) and Bankhead National Forest (Alabama).',
    categories: [{ id: 'passes', label: '2027 Passes' }],
  },
  meramecpark: {
    id: 'meramecpark',
    engine: 'fareharbor',
    name: 'Meramec State Park',
    shortName: 'Meramec',
    location: 'Sullivan, MO',
    phone: '(573) 468-6519',
    phoneHref: 'tel:+15734686519',
    hours: 'Lodging check-in 4:00 PM / checkout 11:00 AM · Float check-ins 30 min prior at Riverstop Store',
    parkPath: '/experiences/meramec-state-park',
    directUrl: 'https://fareharbor.com/embeds/book/meramecpark/?full-items=yes',
    defaultPhoto: '/images/meramec-state-park/meramec-river.jpg',
    summary:
      'Book 5-mile Meramec River canoe, kayak, and raft float trips, historic 1-to-5 bedroom park cabins, Hickory Ridge Motel rooms, and group conference venues.',
    categories: [
      { id: 'river-floating', label: 'River Floating' },
      { id: 'cabins', label: 'Cabins' },
      { id: 'motel', label: 'Hickory Ridge Motel' },
      { id: 'venues', label: 'Conference & Pavilion' },
    ],
  },
  washingtonstateparkmo: {
    id: 'washingtonstateparkmo',
    engine: 'fareharbor',
    name: 'Washington State Park',
    shortName: 'Washington SP',
    location: 'De Soto, MO',
    phone: '(636) 586-2995',
    phoneHref: 'tel:+16365862995',
    hours: 'Cabin check-in 3:00 PM / checkout 11:00 AM · Seasonal Big River float trips',
    parkPath: '/washington-state-park',
    directUrl: 'https://fareharbor.com/embeds/book/washingtonstateparkmo/?full-items=yes&flow=924314',
    defaultPhoto: '/images/washington-thunderbird-lodge.png',
    summary:
      'Reserve historic CCC-era cabins and Big River 3-mile float trips in Missouri’s scenic Washington State Park near ancient petroglyphs and wooded trails.',
    categories: [
      { id: 'cabins', label: 'Cabins' },
      { id: 'river-floating', label: 'River Floating' },
    ],
  },
  canalbridgeme: {
    id: 'canalbridgeme',
    engine: 'fareharbor',
    name: 'Canal Bridge Campground',
    shortName: 'Canal Bridge',
    location: 'Fryeburg, ME',
    phone: '(207) 935-2286',
    phoneHref: 'tel:+12079352286',
    hours: 'Check-in 2:00 PM / Checkout 12:00 PM · 36 Saco River campsites with heated bathhouse',
    parkPath: '/experiences/canal-bridge',
    directUrl: 'https://fareharbor.com/embeds/book/canalbridgeme/?full-items=yes&flow=1064313',
    defaultPhoto: '/images/canal-bridge/beach-1.jpg',
    summary:
      '36 spacious non-electric tent campsites right on the sandy Saco River beach in Fryeburg, Maine — ideal for paddling, tubing, and White Mountain getaways.',
    categories: [{ id: 'campsites', label: 'Campsites' }],
  },
}

export const UNIFIED_PARK_ORDER: UnifiedParkId[] = [
  'chief-noonday-outdoor-center',
  'long-lake-outdoor-center',
  'day-use-passes',
  'meramecpark',
  'washingtonstateparkmo',
  'canalbridgeme',
]

export function dispatchOpenUnifiedBooking(detail: BookingModalLaunchDetail): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<BookingModalLaunchDetail>(OPEN_UNIFIED_BOOKING_EVENT, { detail }))
}

/**
 * Parses any baserves.com booking URL pointing at escape.baserves.com,
 * fareharbor.com/embeds/book/..., or recreation.gov/camping/campgrounds/<id>
 * into a structured modal launch target.
 * Returns null for non-booking or account-management URLs (/customer/login, /lookup, /admin).
 */
export function parseBookingTargetUrl(url: URL): BookingModalLaunchDetail | null {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.toLowerCase()
  const path = url.pathname.replace(/\/+$/, '')

  // 1. escape.baserves.com booking routes
  if (host === 'escape.baserves.com') {
    if (
      /^\/(customer|lookup|admin|waiver|booking|api|auth|login|sign-in)(\/|$)/i.test(path)
    ) {
      return null
    }

    const checkIn = url.searchParams.get('checkIn') || undefined
    const checkOut = url.searchParams.get('checkOut') || undefined
    const rawGuests = url.searchParams.get('guests')
    const guests = rawGuests && Number.isFinite(Number(rawGuests)) ? Number(rawGuests) : undefined
    const unitId = url.searchParams.get('unitId') || undefined
    const unitSlugMatch = path.match(/\/units\/([^/]+)$/i)
    const unitSlug = unitSlugMatch?.[1]

    if (/^\/chief-noonday-outdoor-center(\/|$)/i.test(path)) {
      return {
        parkId: 'chief-noonday-outdoor-center',
        category: 'cabins',
        itemId: unitId,
        unitSlug,
        checkIn,
        checkOut,
        guests,
        sourceUrl: url.toString(),
      }
    }

    if (/^\/long-lake-outdoor-center(\/|$)/i.test(path)) {
      let category: string | undefined = 'cabins'
      if (unitSlug && /wedding|lodge-kitchen-day-use/i.test(unitSlug)) category = 'weddings'
      else if (unitSlug && /entire-camp|group|bunkhouse/i.test(unitSlug)) category = 'packages'
      else if (unitSlug && /infirmary|road-house|stage-house|mansion/i.test(unitSlug)) category = 'lodges'
      return {
        parkId: 'long-lake-outdoor-center',
        category,
        itemId: unitId,
        unitSlug,
        checkIn,
        checkOut,
        guests,
        sourceUrl: url.toString(),
      }
    }

    if (/^\/allegheny-national-forest(\/|$)/i.test(path)) {
      return {
        parkId: 'day-use-passes',
        category: 'passes',
        itemId: 'allegheny-2027-day-use-pass',
        sourceUrl: url.toString(),
      }
    }

    if (/^\/bankhead-national-forest(\/|$)/i.test(path)) {
      return {
        parkId: 'day-use-passes',
        category: 'passes',
        itemId: 'bankhead-2027-day-use-pass',
        sourceUrl: url.toString(),
      }
    }

    if (path === '' || path === '/') {
      return {
        parkId: 'chief-noonday-outdoor-center',
        category: 'cabins',
        checkIn,
        checkOut,
        guests,
        sourceUrl: url.toString(),
      }
    }

    return null
  }

  // 2. fareharbor.com/embeds/book/<shortname>...
  if (/(^|\.)fareharbor\.com$/i.test(host) && /^\/embeds\/book\/[^/]+/i.test(path)) {
    const match = path.match(/^\/embeds\/book\/([^/]+)(?:\/items\/(\d+))?/i)
    const shortname = (match?.[1] || '').toLowerCase()
    const itemPk = match?.[2] ? Number(match[2]) : undefined
    const flow = url.searchParams.get('flow') || ''
    const checkIn = url.searchParams.get('start_date') || undefined
    const checkOut = url.searchParams.get('end_date') || undefined

    if (shortname === 'meramecpark') {
      let category = 'cabins'
      if (itemPk === 305135) category = 'river-floating'
      else if (flow === '891015') category = 'motel'
      else if (flow === '889002' || flow === '1196329') category = 'cabins'
      else if (!flow && !itemPk) category = 'river-floating'
      return {
        parkId: 'meramecpark',
        category,
        itemId: itemPk ? `fh-meramecpark-${itemPk}` : undefined,
        checkIn,
        checkOut,
        sourceUrl: url.toString(),
      }
    }

    if (shortname === 'washingtonstateparkmo') {
      const category = itemPk === 444880 ? 'river-floating' : 'cabins'
      return {
        parkId: 'washingtonstateparkmo',
        category,
        itemId: itemPk ? `fh-washingtonstateparkmo-${itemPk}` : undefined,
        checkIn,
        checkOut,
        sourceUrl: url.toString(),
      }
    }

    if (shortname === 'canalbridgeme') {
      return {
        parkId: 'canalbridgeme',
        category: 'campsites',
        itemId: itemPk ? `fh-canalbridgeme-${itemPk}` : undefined,
        checkIn,
        checkOut,
        sourceUrl: url.toString(),
      }
    }
  }

  // 3. recreation.gov/camping/campgrounds/<facilityId>... or /search?entity_id=... / ?q=Allegheny|Ozark
  if (/(^|\.)recreation\.gov$/i.test(host)) {
    const cgMatch = path.match(/^\/camping\/campgrounds\/(\d{4,12})(?:\/.*)?$/i)
    let recFacilityId: string | null = cgMatch ? cgMatch[1] : null

    if (!recFacilityId && /^\/search\/?$/i.test(path)) {
      const entityId = (url.searchParams.get('entity_id') || '').trim()
      if (/^\d{4,12}$/.test(entityId)) {
        recFacilityId = entityId
      } else {
        const q = (url.searchParams.get('q') || '').toLowerCase()
        if (q.includes('allegheny')) recFacilityId = '232003'
        else if (q.includes('ozark') || q.includes('white rock')) recFacilityId = '255177'
      }
    }

    if (recFacilityId) {
      const rawIn =
        url.searchParams.get('checkIn') ||
        url.searchParams.get('checkin') ||
        url.searchParams.get('arrivalDate')
      const rawOut =
        url.searchParams.get('checkOut') ||
        url.searchParams.get('checkout')
      const rawLength = Number(url.searchParams.get('lengthOfStay') || '')
      const rawGuests = url.searchParams.get('guests')
      const checkIn = parseRecGovDateParam(rawIn)
      let checkOut = parseRecGovDateParam(rawOut)
      if (!checkOut && checkIn && Number.isFinite(rawLength) && rawLength > 0 && rawLength <= 30) {
        const ms = Date.parse(`${checkIn}T12:00:00Z`)
        if (Number.isFinite(ms)) {
          checkOut = new Date(ms + rawLength * 86_400_000).toISOString().slice(0, 10)
        }
      }
      const guests = rawGuests && Number.isFinite(Number(rawGuests)) ? Number(rawGuests) : undefined
      return {
        recFacilityId,
        checkIn,
        checkOut,
        guests,
        sourceUrl: url.toString(),
      }
    }
  }

  // 4. reserveamerica.com (Burlingame State Park RI / 252711)
  if (/(^|\.)reserveamerica\.com$/i.test(host)) {
    const isBurlingame =
      /\/burlingame-state-park\/RI\/252711/i.test(path) ||
      (url.searchParams.get('contractCode')?.toUpperCase() === 'RI' &&
        /^(252711|254200)$/.test(url.searchParams.get('parkId') || ''))
    if (isBurlingame) {
      const rawIn = url.searchParams.get('arrivalDate') || url.searchParams.get('arv')
      const rawLen = Number(url.searchParams.get('lengthOfStay') || url.searchParams.get('lsy') || '')
      const checkIn = parseRecGovDateParam(rawIn)
      let checkOut: string | undefined
      if (checkIn && Number.isFinite(rawLen) && rawLen > 0 && rawLen <= 14) {
        const ms = Date.parse(`${checkIn}T12:00:00Z`)
        if (Number.isFinite(ms)) {
          checkOut = new Date(ms + rawLen * 86_400_000).toISOString().slice(0, 10)
        }
      }
      return {
        raFacilityId: '252711',
        checkIn,
        checkOut,
        sourceUrl: url.toString(),
      }
    }
  }

  return null
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function getDefaultSeasonDates(): { checkIn: string; checkOut: string } {
  // Always ensure valid future 2027 season dates (never past 2026 dates).
  const now = new Date()
  const seasonStart = new Date('2027-06-18T12:00:00Z')
  const base = now.getTime() > seasonStart.getTime() ? new Date(now.getTime() + 14 * 86400000) : seasonStart
  const out = new Date(base.getTime() + 2 * 86400000)
  return {
    checkIn: base.toISOString().slice(0, 10),
    checkOut: out.toISOString().slice(0, 10),
  }
}
