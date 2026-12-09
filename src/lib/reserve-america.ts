/**
 * Shared ReserveAmerica metadata, types, and verified pre-fill URL builders
 * for Burlingame State Campground (RI / 252711) inside BA Services' in-house
 * Whitewater booking modal.
 */

export type ReserveAmericaUnitCategory = 'all' | 'cabin' | 'standard' | 'tent' | 'shelter'

export interface ReserveAmericaFacilityMeta {
  id: string
  contractCode: string
  slug: string
  name: string
  shortName: string
  location: string
  parkPath: string
  fallbackPhoto: string
  phone: string
  phoneHref: string
  directOverviewUrl: string
}

export interface ReserveAmericaSite {
  siteId: string
  name: string
  loop: string
  siteType: string
  category: Exclude<ReserveAmericaUnitCategory, 'all'>
  available: boolean
  availStatus: string
  adaAccessible: boolean
  drivewayEntry: string | null
  maxVehicleLength: number | null
  photoUrl: string | null
  minRate: string | null
}

export interface ReserveAmericaSearchResponse {
  facilityId: string
  name: string
  location: string
  phone: string
  phoneHref: string
  heroPhoto: string
  checkIn: string
  checkOut: string
  nights: number
  seasonalClosed: boolean
  openPeriods: Array<{ startDate: string; endDate: string }>
  checkInTime: string
  checkOutTime: string
  loops: string[]
  counts: {
    total: number
    available: number
    cabins: number
    standard: number
    tent: number
    shelter: number
  }
  sites: ReserveAmericaSite[]
  prefillUrl: string
  fromFallback?: boolean
  fetchedAt: string
}

export const BURLINGAME_FACILITY: ReserveAmericaFacilityMeta = {
  id: '252711',
  contractCode: 'RI',
  slug: 'burlingame-state-park',
  name: 'Burlingame State Campground',
  shortName: 'Burlingame State Park',
  location: 'Charlestown, RI · Watchaug Pond',
  parkPath: '/experiences/burlingame-state-park',
  fallbackPhoto: '/images/Burlingame2-1536x1152.jpg',
  phone: '(401) 322-7337',
  phoneHref: 'tel:+14013227337',
  directOverviewUrl: 'https://www.reserveamerica.com/explore/burlingame-state-park/RI/252711/overview',
}

export function nightsBetweenRa(checkIn: string, checkOut: string): number {
  const a = Date.parse(`${checkIn}T12:00:00Z`)
  const b = Date.parse(`${checkOut}T12:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 2
  return Math.max(1, Math.min(14, Math.round((b - a) / 86_400_000)))
}

export function getDefaultReserveAmericaDates(): { checkIn: string; checkOut: string } {
  const now = new Date()
  const seasonTarget = new Date('2027-06-18T12:00:00Z')
  const start = now.getTime() > seasonTarget.getTime() ? new Date(now.getTime() + 14 * 86_400_000) : seasonTarget
  const end = new Date(start.getTime() + 2 * 86_400_000)
  return {
    checkIn: start.toISOString().slice(0, 10),
    checkOut: end.toISOString().slice(0, 10),
  }
}

export function buildReserveAmericaSearchUrl({
  checkIn,
  checkOut,
}: {
  checkIn?: string
  checkOut?: string
}): string {
  const base = 'https://www.reserveamerica.com/explore/burlingame-state-park/RI/252711/campsites'
  if (!checkIn) return base
  const nights = checkOut ? nightsBetweenRa(checkIn, checkOut) : 2
  const qs = new URLSearchParams({
    arrivalDate: checkIn,
    lengthOfStay: String(nights),
  })
  return `${base}?${qs.toString()}`
}

export function buildReserveAmericaSiteUrl({
  siteId,
  checkIn,
  checkOut,
}: {
  siteId: string
  checkIn?: string
  checkOut?: string
}): string {
  const cleanId = encodeURIComponent(siteId.trim())
  const base = `https://www.reserveamerica.com/explore/burlingame-state-park/RI/252711/campsite/${cleanId}`
  if (!checkIn) return base
  const nights = checkOut ? nightsBetweenRa(checkIn, checkOut) : 2
  const qs = new URLSearchParams({
    arrivalDate: checkIn,
    lengthOfStay: String(nights),
  })
  return `${base}?${qs.toString()}`
}
