/**
 * Shared Recreation.gov metadata, types, prefill URL builders, and site filters
 * for BA Services' in-house Whitewater booking modal and booking link helpers.
 *
 * Verified live Recreation.gov prefill URL format (Chromium-tested Dec 10 2026):
 *   https://www.recreation.gov/search?q=<FacilityName>&entity_id=<facilityId>&entity_type=campground&checkin=MM%2FDD%2FYYYY&checkout=MM%2FDD%2FYYYY
 * Direct campsite deep-link:
 *   https://www.recreation.gov/camping/campsites/<campsiteId>
 */

export type RecGovEquipmentFilter = 'all' | 'rv' | 'tent' | 'electric' | 'group'

export interface RecGovFacilityMeta {
  id: string
  name: string
  shortName: string
  /** Official name passed as `q=` in Recreation.gov's /search pre-fill URL. */
  searchName: string
  forest: string
  state: string
  location: string
  parkPath: string
  fallbackPhoto: string
  /** Verified property-specific local phone only (never BA corporate Bangor line). */
  phone?: string
  phoneHref?: string
  /** When true, ignore Recreation.gov's outgoing concessionaire phone string. */
  preferLocalPhoneOnly?: boolean
}

export interface RecGovCampsite {
  campsiteId: string
  site: string
  loop: string
  loopLabel: string
  type: string
  typeOfUse: string
  reservable: boolean
  status: string
  maxPeople: number | null
  maxVehicleLength: number | null
  drivewayEntry: string | null
  electricAmps: string | null
  waterHookup: boolean
  sewerHookup: boolean
  petsAllowed: boolean | null
  adaAccessible: boolean
  permittedEquipment: string[]
  photo: string | null
  minFee: number | null
  feeUnit: 'night' | 'day'
  checkInTime: string | null
  checkOutTime: string | null
}

export interface RecGovCampgroundResponse {
  id: string
  name: string
  rawFacilityName: string
  searchName: string
  location: string
  phone: string | null
  phoneHref: string | null
  description: string
  descriptionParagraphs: string[]
  checkInTime: string | null
  checkOutTime: string | null
  notices: string[]
  heroPhoto: string
  parkPath: string | null
  directUrl: string
  loops: string[]
  campsites: RecGovCampsite[]
  fetchedAt: string
}

export interface RecGovAvailabilityResponse {
  facilityId: string
  months: string[]
  /** Map of campsiteId -> sorted YYYY-MM-DD dates with status === "Available". */
  availableByCampsiteId: Record<string, string[]>
  fetchedAt: string
}

export const RECGOV_CAMPGROUNDS: Record<string, RecGovFacilityMeta> = {
  // Bankhead National Forest (Alabama)
  '231990': {
    id: '231990',
    name: 'Clear Creek Recreation Area',
    shortName: 'Clear Creek',
    searchName: 'Clear Creek Recreation Area',
    forest: 'Bankhead National Forest',
    state: 'AL',
    location: 'Bankhead National Forest · Winston County, AL',
    parkPath: '/experiences/clear-creek-recreation-area',
    fallbackPhoto: '/images/clear-creek-swimming.jpg',
    phone: '(205) 300-1463',
    phoneHref: 'tel:+12053001463',
  },
  '232423': {
    id: '232423',
    name: 'Corinth Recreation Area',
    shortName: 'Corinth',
    searchName: 'Corinth Recreation Area',
    forest: 'Bankhead National Forest',
    state: 'AL',
    location: 'Bankhead National Forest · Lewis Smith Lake, AL',
    parkPath: '/experiences/corinth-recreation-area',
    fallbackPhoto: '/images/Corinth-Camp-2048x1365.jpg',
    phone: '(205) 300-1513',
    phoneHref: 'tel:+12053001513',
  },

  // Hoosier National Forest (Indiana)
  '232056': {
    id: '232056',
    name: 'Hardin Ridge Recreation Area',
    shortName: 'Hardin Ridge',
    searchName: 'Hardin Ridge',
    forest: 'Hoosier National Forest',
    state: 'IN',
    location: 'Hoosier National Forest · Monroe Lake, IN',
    parkPath: '/hardin-ridge-recreation-area',
    fallbackPhoto: '/images/indian-celina/fishing-pier.jpg',
    phone: '(812) 837-9453',
    phoneHref: 'tel:+18128379453',
  },
  '232027': {
    id: '232027',
    name: 'Indian-Celina Lakes Recreation Area',
    shortName: 'Indian-Celina',
    searchName: 'Indian Celina Lake',
    forest: 'Hoosier National Forest',
    state: 'IN',
    location: 'Hoosier National Forest · Perry County, IN',
    parkPath: '/indian-celina-lakes-recreation-area',
    fallbackPhoto: '/images/indian-celina/boat-launch.jpg',
    phone: '(812) 843-4880',
    phoneHref: 'tel:+18128434880',
  },
  '232114': {
    id: '232114',
    name: 'Tipsaw Lake Recreation Area',
    shortName: 'Tipsaw Lake',
    searchName: 'Tipsaw Lake',
    forest: 'Hoosier National Forest',
    state: 'IN',
    location: 'Hoosier National Forest · Perry County, IN',
    parkPath: '/tipsaw-lake-recreation-area',
    fallbackPhoto: '/images/tipsaw-lake/beach-swimming.jpg',
    phone: '(812) 843-4891',
    phoneHref: 'tel:+18128434891',
  },

  // Monongahela National Forest (West Virginia)
  '232019': {
    id: '232019',
    name: 'Big Bend Campground',
    shortName: 'Big Bend',
    searchName: 'Big Bend (WV)',
    forest: 'Monongahela National Forest',
    state: 'WV',
    location: 'Monongahela National Forest · West Virginia',
    parkPath: '/monongahela-national-forest/big-bend-campground',
    fallbackPhoto: '/images/monongahela/scenic-drive.jpg',
    phone: '(304) 358-3253',
    phoneHref: 'tel:+13043583253',
  },
  '232007': {
    id: '232007',
    name: 'Stuart Recreation Area',
    shortName: 'Stuart Rec Area',
    searchName: 'Stuart Recreation Area',
    forest: 'Monongahela National Forest',
    state: 'WV',
    location: 'Monongahela National Forest · Near Elkins, WV',
    parkPath: '/monongahela-national-forest/stuart-recreation-area',
    fallbackPhoto: '/images/monongahela/entrance-sign.jpg',
    phone: '(304) 636-5070',
    phoneHref: 'tel:+13046365070',
  },
  '232095': {
    id: '232095',
    name: 'Seneca Shadows Campground',
    shortName: 'Seneca Shadows',
    searchName: 'Seneca Shadows',
    forest: 'Monongahela National Forest',
    state: 'WV',
    location: 'Monongahela National Forest · Seneca Rocks, WV',
    parkPath: '/monongahela-national-forest/seneca-shadows-campground',
    fallbackPhoto: '/images/monongahela/seneca-rocks-sign.jpg',
    phone: '(304) 567-3082',
    phoneHref: 'tel:+13045673082',
  },
  '234132': {
    id: '234132',
    name: 'Spruce Knob Lake Campground',
    shortName: 'Spruce Knob',
    searchName: 'Spruce Knob Lake',
    forest: 'Monongahela National Forest',
    state: 'WV',
    location: 'Monongahela National Forest · Pendleton County, WV',
    parkPath: '/monongahela-national-forest/spruce-knob-lake-campground',
    fallbackPhoto: '/images/monongahela/spruce-knob-panorama.jpg',
    phone: '(304) 567-3082',
    phoneHref: 'tel:+13045673082',
  },
  '233990': {
    id: '233990',
    name: 'Gatewood Group Campground',
    shortName: 'Gatewood Group',
    searchName: 'Gatewood Group',
    forest: 'Monongahela National Forest',
    state: 'WV',
    location: 'Monongahela National Forest · West Virginia',
    parkPath: '/monongahela-national-forest/gatewood-group-campground',
    fallbackPhoto: '/images/monongahela/spruce-treetops.jpg',
    phone: '(304) 567-3082',
    phoneHref: 'tel:+13045673082',
  },
  '233725': {
    id: '233725',
    name: 'Jess Judy Group Campground',
    shortName: 'Jess Judy',
    searchName: 'Jess Judy',
    forest: 'Monongahela National Forest',
    state: 'WV',
    location: 'Monongahela National Forest · West Virginia',
    parkPath: '/monongahela-national-forest/jess-judy-group-campground',
    fallbackPhoto: '/images/monongahela/spruce-knob-sign.jpg',
    phone: '(304) 358-3253',
    phoneHref: 'tel:+13043583253',
  },

  // Ozark-St. Francis National Forests (Arkansas)
  '255177': {
    id: '255177',
    name: 'White Rock Recreation Area',
    shortName: 'White Rock',
    searchName: 'White Rock Mountain Recreation Area',
    forest: 'Ozark-St. Francis National Forests',
    state: 'AR',
    location: 'Ozark-St. Francis National Forests · Boston Mountains, AR',
    parkPath: '/ozark-st.francis-national-forest/white-rock-mountain',
    fallbackPhoto: '/images/ozark-st-francis/white-rock-overlook-sunset.jpg',
    phone: '(479) 369-4128',
    phoneHref: 'tel:+14793694128',
  },
  '10158852': {
    id: '10158852',
    name: 'Shores Lake Recreation Area',
    shortName: 'Shores Lake',
    searchName: 'Shores Lake Recreation Area',
    forest: 'Ozark-St. Francis National Forests',
    state: 'AR',
    location: 'Ozark-St. Francis National Forests · Boston Mountains, AR',
    parkPath: '/ozark-st.francis-national-forest/shores-lake',
    fallbackPhoto: '/images/ozark-st-francis/shores-lake-swim-beach.jpg',
  },

  // Allegheny National Forest (Pennsylvania — BA Services 2027 concession)
  '232003': {
    id: '232003',
    name: 'Buckaloons Recreation Area',
    shortName: 'Buckaloons',
    searchName: 'Buckaloons',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Allegheny River, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/buckaloons-boat-launch.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '232036': {
    id: '232036',
    name: 'Dewdrop Recreation Area',
    shortName: 'Dewdrop',
    searchName: 'Dewdrop',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Kinzua Bay, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/dewdrop-run.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '251943': {
    id: '251943',
    name: 'Hearts Content Recreation Area',
    shortName: 'Hearts Content',
    searchName: 'Hearts Content Recreation Area',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Warren County, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/hearts-content-campsite.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '232065': {
    id: '232065',
    name: 'Kiasutha Recreation Area',
    shortName: 'Kiasutha',
    searchName: 'Kiasutha',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Kinzua Bay, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/photo/reservoir-shoreline-1200.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '232005': {
    id: '232005',
    name: 'Loleta Recreation Area',
    shortName: 'Loleta',
    searchName: 'Loleta Recreation',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Near Marienville, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/photo/loleta-pavilion-millpond-1200.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '232088': {
    id: '232088',
    name: 'Red Bridge Recreation Area',
    shortName: 'Red Bridge',
    searchName: 'Red Bridge (PA)',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Kinzua Bay, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/red-bridge-fall.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '232126': {
    id: '232126',
    name: 'Tracy Ridge Recreation Area',
    shortName: 'Tracy Ridge',
    searchName: 'Tracy Ridge',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Allegheny Reservoir, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/photo/rimrock-trail-woods-1200.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '232127': {
    id: '232127',
    name: 'Willow Bay Recreation Area',
    shortName: 'Willow Bay',
    searchName: 'Willow Bay',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Allegheny Reservoir, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/photo/reservoir-peninsula-1200.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
  '234681': {
    id: '234681',
    name: 'Farnsworth Cabin',
    shortName: 'Farnsworth Cabin',
    searchName: 'Farnsworth Cabin',
    forest: 'Allegheny National Forest',
    state: 'PA',
    location: 'Allegheny National Forest · Clarendon, PA',
    parkPath: '/allegheny-national-forest',
    fallbackPhoto: '/images/allegheny/photo/woodland-trail-autumn-1200.jpg',
    phone: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    preferLocalPhoneOnly: true,
  },
}

export const RECGOV_CAMPGROUND_ORDER: string[] = [
  '231990',
  '232423',
  '232056',
  '232027',
  '232114',
  '232095',
  '234132',
  '232019',
  '232007',
  '233990',
  '233725',
  '255177',
  '10158852',
  '232003',
  '232036',
  '251943',
  '232065',
  '232005',
  '232088',
  '232126',
  '232127',
  '234681',
]

export function isValidRecGovFacilityId(value: string | null | undefined): value is string {
  return Boolean(value && /^\d{4,12}$/.test(value.trim()))
}

/** Converts ISO YYYY-MM-DD to MM/DD/YYYY (the exact format Recreation.gov /search reads). */
export function formatRecGovDateParam(iso: string | null | undefined): string | null {
  if (!iso) return null
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  return `${m[2]}/${m[3]}/${m[1]}`
}

/** Parses either YYYY-MM-DD or MM/DD/YYYY into YYYY-MM-DD. */
export function parseRecGovDateParam(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const s = raw.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
  const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (slash) {
    const mm = slash[1].padStart(2, '0')
    const dd = slash[2].padStart(2, '0')
    return `${slash[3]}-${mm}-${dd}`
  }
  return undefined
}

/**
 * Builds the verified live Recreation.gov pre-fill search URL that populates
 * Check-In and Check-Out dates in Recreation.gov's React app (`#recApp`).
 */
export function buildRecreationGovPrefillUrl(opts: {
  facilityId: string
  facilityName?: string
  checkIn?: string
  checkOut?: string
}): string {
  const id = opts.facilityId.trim()
  const meta = RECGOV_CAMPGROUNDS[id]
  const qName = (opts.facilityName || meta?.searchName || meta?.name || '').trim()
  const checkin = formatRecGovDateParam(opts.checkIn)
  const checkout = formatRecGovDateParam(opts.checkOut)

  const parts: string[] = []
  if (qName) parts.push(`q=${encodeURIComponent(qName)}`)
  parts.push(`entity_id=${encodeURIComponent(id)}`)
  parts.push('entity_type=campground')
  if (checkin) parts.push(`checkin=${encodeURIComponent(checkin)}`)
  if (checkout) parts.push(`checkout=${encodeURIComponent(checkout)}`)

  return `https://www.recreation.gov/search?${parts.join('&')}`
}

/** Direct deep-link for a specific campsite on Recreation.gov. */
export function buildRecreationGovCampsiteUrl(campsiteId: string): string {
  return `https://www.recreation.gov/camping/campsites/${encodeURIComponent(campsiteId.trim())}`
}

/**
 * Enumerates every occupied night YYYY-MM-DD between checkIn (inclusive) and
 * checkOut (exclusive). Capped at 31 nights for safety.
 */
export function enumerateStayNights(checkIn: string, checkOut: string): string[] {
  const msIn = Date.parse(`${checkIn}T12:00:00Z`)
  const msOut = Date.parse(`${checkOut}T12:00:00Z`)
  if (!Number.isFinite(msIn) || !Number.isFinite(msOut) || msOut <= msIn) return []
  const nights: string[] = []
  const total = Math.min(31, Math.round((msOut - msIn) / 86_400_000))
  for (let i = 0; i < total; i++) {
    nights.push(new Date(msIn + i * 86_400_000).toISOString().slice(0, 10))
  }
  return nights
}

/** Formats a raw Recreation.gov loop string into a crisp pill label (e.g. "Fox" -> "Fox Loop"). */
export function formatLoopLabel(rawLoop: string, isGroupOnly = false): string {
  const trimmed = rawLoop.replace(/\s+/g, ' ').trim()
  if (!trimmed) return 'Main Area'
  if (/\b(loop|area|camp|cabin|cabins|section|shelter|group|hill|ridge|point|bay|shore|north|south|east|west)\b/i.test(trimmed)) {
    return trimmed
  }
  if (isGroupOnly) return `${trimmed} Group`
  // Keep compact title-cased loop suffix for named camping loops (Fox -> Fox Loop, Fawn -> Fawn Loop)
  return `${trimmed} Loop`
}

/** Formats a campsite number/name cleanly ("01" -> "Site 01", "Acorn Camp" -> "Acorn Camp"). */
export function formatSiteDisplayName(rawSite: string): string {
  const clean = rawSite.replace(/\s+/g, ' ').trim()
  if (!clean) return 'Campsite'
  if (/\b(site|camp|cabin|shelter|pavilion|group|area|lodge|cottage|yurt|bunkhouse)\b/i.test(clean)) {
    return clean
  }
  return `Site ${clean}`
}

/** Formats the combined card/header label without echoing loop names on named group camps. */
export function formatSiteHeading(site: Pick<RecGovCampsite, 'site' | 'loop' | 'loopLabel'>): string {
  const name = formatSiteDisplayName(site.site)
  const loopClean = site.loopLabel.trim()
  if (!loopClean) return name
  const nameLower = name.toLowerCase()
  const rawLoopLower = site.loop.trim().toLowerCase()
  if (nameLower === loopClean.toLowerCase() || (rawLoopLower.length >= 3 && nameLower.startsWith(rawLoopLower))) {
    return name
  }
  return `${name} · ${loopClean}`
}

/** Matches a campsite against BA's 5 Whitewater equipment/site-type filters. */
export function matchesRecGovEquipment(site: RecGovCampsite, filter: RecGovEquipmentFilter): boolean {
  const typeUpper = site.type.toUpperCase()
  const equipJoined = site.permittedEquipment.join(' ').toUpperCase()
  const isDayPicnic = site.typeOfUse.toLowerCase() === 'day' || typeUpper.includes('PICNIC')
  const isGroup = typeUpper.includes('GROUP') || (site.maxPeople !== null && site.maxPeople >= 10)
  const isElectric = Boolean(site.electricAmps) || (typeUpper.includes('ELECTRIC') && !typeUpper.includes('NONELECTRIC'))
  const isTentOnly = typeUpper.includes('TENT ONLY')

  if (filter === 'all') {
    return !isDayPicnic
  }
  if (filter === 'group') {
    return isGroup
  }
  if (filter === 'electric') {
    return !isDayPicnic && isElectric
  }
  if (filter === 'rv') {
    if (isDayPicnic || isTentOnly) return false
    return (
      /\b(RV|TRAILER|MOTORHOME|CAMPER|FIFTH WHEEL)\b/.test(equipJoined) ||
      (site.maxVehicleLength !== null && site.maxVehicleLength > 0) ||
      typeUpper.includes('RV') ||
      typeUpper.includes('STANDARD')
    )
  }
  if (filter === 'tent') {
    if (isDayPicnic) return false
    return (
      equipJoined.includes('TENT') ||
      typeUpper.includes('TENT') ||
      typeUpper.includes('STANDARD') ||
      typeUpper.includes('PRIMITIVE')
    )
  }
  return true
}

/** Returns clean future 2027 open-season default dates for Recreation.gov camping. */
export function getDefaultRecGovDates(): { checkIn: string; checkOut: string } {
  const now = new Date()
  const seasonTarget = new Date('2027-05-14T12:00:00Z')
  const base =
    now.getTime() > seasonTarget.getTime()
      ? new Date(now.getTime() + 14 * 86_400_000)
      : seasonTarget
  const out = new Date(base.getTime() + 3 * 86_400_000)
  return {
    checkIn: base.toISOString().slice(0, 10),
    checkOut: out.toISOString().slice(0, 10),
  }
}
