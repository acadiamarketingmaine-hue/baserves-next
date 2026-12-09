import {
  buildRecreationGovPrefillUrl,
  formatRecGovDateParam,
} from './recreation-gov.ts'

/**
 * Booking deep links.
 *
 * BA Services' own platform (escape.baserves.com) reads `checkIn`, `checkOut`,
 * `guests` and `category` from the property page's query string and seeds its
 * availability filters with them (see the booking system's
 * app/[slug]/page.tsx -> initialFilters). Its path segment is the location, so
 * the location prefill is the path the page already links to.
 *
 * Recreation.gov prefill uses the verified /search?q=...&entity_id=<id>&entity_type=campground&checkin=MM/DD/YYYY&checkout=MM/DD/YYYY
 * endpoint when dates are supplied (arrivalDate on /camping/campgrounds/<id>
 * is ignored by Recreation.gov's React app).
 */

export const BOOKING_ORIGIN = 'https://escape.baserves.com'

/** The E.164 company line used in the availability fallback. */
export const COMPANY_PHONE_DISPLAY = '207-307-7903'
export const COMPANY_PHONE_E164 = '+12073077903'

export interface StayQuery {
  checkIn?: string
  checkOut?: string
  guests?: number
}

function isAbsolute(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

/** Whole nights between two ISO dates; 0 when either is missing or they are reversed. */
export function nightsBetween(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 0
  const a = Date.parse(`${checkIn}T00:00:00Z`)
  const b = Date.parse(`${checkOut}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0
  return Math.round((b - a) / 86_400_000)
}

/**
 * The booking URL for this stay. Absolute escape.baserves.com links get the
 * platform's own filter parameters; page anchors and partner links are
 * returned untouched.
 */
export function bookingUrlFor(url: string, stay: StayQuery = {}): string {
  const { checkIn, checkOut } = stay
  const guests = Number.isFinite(stay.guests) && (stay.guests ?? 0) > 0 ? stay.guests : undefined
  const nights = nightsBetween(checkIn, checkOut)

  if (!isAbsolute(url)) return url

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return url
  }

  if (parsed.hostname === 'escape.baserves.com') {
    if (checkIn) parsed.searchParams.set('checkIn', checkIn)
    if (nights > 0 && checkOut) parsed.searchParams.set('checkOut', checkOut)
    if (guests) parsed.searchParams.set('guests', String(guests))
    return parsed.toString()
  }

  // Recreation.gov's /search endpoint pre-populates Check-In and Check-Out
  // dates in #recApp when given entity_id, entity_type=campground, and
  // checkin/checkout as MM/DD/YYYY (arrivalDate on /camping/campgrounds/<id>
  // is ignored). Keep the raw campground URL untouched when dates are absent.
  if (/(^|\.)recreation\.gov$/i.test(parsed.hostname)) {
    const cgMatch = parsed.pathname.match(/\/camping\/campgrounds\/(\d{4,12})(?:\/|$)/i)
    if (cgMatch && checkIn && checkOut && nights > 0) {
      return buildRecreationGovPrefillUrl({
        facilityId: cgMatch[1],
        checkIn,
        checkOut,
      })
    }
    if (/^\/search\/?$/i.test(parsed.pathname) && checkIn && checkOut && nights > 0) {
      const ci = formatRecGovDateParam(checkIn)
      const co = formatRecGovDateParam(checkOut)
      if (ci) parsed.searchParams.set('checkin', ci)
      if (co) parsed.searchParams.set('checkout', co)
      return parsed.toString()
    }
    return url
  }

  // FareHarbor's booking links accept the start date they open the calendar on.
  if (/(^|\.)fareharbor\.com$/i.test(parsed.hostname)) {
    if (checkIn) parsed.searchParams.set('start_date', checkIn)
    if (nights > 0 && checkOut) parsed.searchParams.set('end_date', checkOut)
    return parsed.toString()
  }

  return url
}

/** Today plus a day offset, as YYYY-MM-DD in the visitor's own timezone. */
export function todayISO(offsetDays = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export interface BookingFormTarget {
  /** Where the form submits (the platform page, no query string). */
  action: string
  /** Field name the platform reads the arrival date from. */
  checkInName: string
  /** Field name the platform reads the departure date from. */
  checkOutName?: string
  /** Field name the platform reads the party size from. */
  guestsName?: string
}

/**
 * The GET-form version of a booking link: the platform page plus the exact
 * field names that platform reads. Undefined when the destination is not a
 * booking platform that accepts these parameters (an internal page or an
 * anchor), so callers fall back to a plain link.
 */
export function bookingFormTarget(url: string): BookingFormTarget | undefined {
  if (!isAbsolute(url)) return undefined
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return undefined
  }
  const action = `${parsed.origin}${parsed.pathname}`
  if (parsed.hostname === 'escape.baserves.com') {
    return { action, checkInName: 'checkIn', checkOutName: 'checkOut', guestsName: 'guests' }
  }
  if (/(^|\.)recreation\.gov$/i.test(parsed.hostname)) {
    return { action, checkInName: 'arrivalDate', checkOutName: 'checkOut', guestsName: 'guests' }
  }
  if (/(^|\.)fareharbor\.com$/i.test(parsed.hostname)) {
    return { action, checkInName: 'start_date', checkOutName: 'end_date' }
  }
  return undefined
}
