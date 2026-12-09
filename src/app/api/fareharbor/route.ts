import { NextRequest, NextResponse } from 'next/server'
import {
  UNIFIED_PARKS,
  type FareHarborCalendarDay,
  type FareHarborShortname,
  type FareHarborSlot,
  type UnifiedCatalogItem,
} from '@/lib/unified-booking'

const ALLOWED_SHORTNAMES = new Set<FareHarborShortname>([
  'meramecpark',
  'washingtonstateparkmo',
  'canalbridgeme',
])

const WORD_NUMBERS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
}

interface RawFhImage {
  image_cdn_url?: string
  image_url?: string
  cropped_cdn_url?: string
  is_low_resolution?: boolean
}

interface RawFhItem {
  pk: number
  name?: string
  headline?: string | null
  description?: string | null
  short_description?: string | null
  cancellation_notes?: string | null
  is_archived?: boolean
  is_private?: boolean
  is_unlisted?: boolean
  image_cdn_url?: string | null
  images?: RawFhImage[]
  minimum_initial_party_size?: number | null
  maximum_initial_party_size?: number | null
}

function isAllowedShortname(value: string | null): value is FareHarborShortname {
  return Boolean(value && ALLOWED_SHORTNAMES.has(value as FareHarborShortname))
}

function resizeFilestackUrl(url: string): string {
  const m = url.match(/^https:\/\/cdn\.filestackcontent\.com\/([A-Za-z0-9_-]+)$/)
  if (!m) return url
  return `https://cdn.filestackcontent.com/resize=width:900/auto_image/${m[1]}`
}

function cleanDescriptionToParagraphs(raw: string | null | undefined, fallback: string[]): string[] {
  if (!raw || !raw.trim()) return fallback
  // If FareHarbor structured the text with ##About, prefer the editorial About section
  // over generic "1-30 Night Stay / Check-in: 3pm" duration bullets.
  const aboutSplit = raw.match(/##\s*About\s*([\s\S]*)/i)
  const source = aboutSplit ? aboutSplit[1] : raw
  const lines = source
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  const out: string[] = []
  let buffer = ''

  const flush = () => {
    const cleaned = buffer
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\bALL FLOATS OFF THE RIVER BEFORE 6PM\b/gi, 'All floats must be off the river before 6:00 PM')
      .replace(/\s+/g, ' ')
      .trim()
    if (cleaned.length >= 28 && !/^1\s*-\s*\d+\s*night\s*stay\s*available/i.test(cleaned)) {
      out.push(cleaned)
    }
    buffer = ''
  }

  for (const line of lines) {
    if (/^#{1,3}\s*/.test(line)) {
      flush()
      if (/what to bring|cancel/i.test(line)) break
      continue
    }
    if (/^#\d+\s/.test(line)) continue
    if (/^(ARRIVE 30 MIN|ALL ELECTRONIC WAIVERS|YOU ACCEPT AND ACKNOWLEDGE|IF YOUR FLOATS ARE CANCELED|check[-\s]?in\s*:)/i.test(line)) {
      continue
    }
    const stripped = line.replace(/^[-*•]\s*/, '').trim()
    if (!stripped) continue
    const upperRatio =
      stripped.replace(/[^A-Z]/g, '').length / Math.max(1, stripped.replace(/[^A-Za-z]/g, '').length)
    if (stripped.length > 40 && upperRatio > 0.72) continue

    buffer = buffer ? `${buffer} ${stripped}` : stripped
    if (buffer.length >= 200) flush()
    if (out.length >= 3) break
  }
  flush()

  return out.length > 0 ? out.slice(0, 3) : fallback
}

function parseCapacity(text: string, fallback: number): number {
  const numMatch = text.match(/(?:up to|max(?:imum)?|includes?)\s+(\d+)\s*(?:occupants?|guests?|people)/i)
  if (numMatch) return Number(numMatch[1])
  const rangeMatch = text.match(/occupancy of\s+\d+\s*[–-]\s*(\d+)/i)
  if (rangeMatch) return Number(rangeMatch[1])
  const wordMatch = text.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+occupants?\b/i)
  if (wordMatch) return WORD_NUMBERS[wordMatch[1].toLowerCase()] ?? fallback
  return fallback
}

function parseBedrooms(text: string): number | undefined {
  const m = text.match(/\b(\d+)\s*bedroom/i)
  if (m) return Number(m[1])
  const w = text.match(/\b(one|two|three|four|five)\s*bedroom/i)
  if (w) return WORD_NUMBERS[w[1].toLowerCase()]
  return undefined
}

function collectImages(
  item: RawFhItem,
  preferredLocalPhotos: string[],
  leadWithLocal = false,
): string[] {
  const highRes: string[] = []
  const seen = new Set<string>()

  const pushUrl = (url: string | null | undefined, isLow?: boolean) => {
    if (!url || !/^https?:\/\//i.test(url)) return
    if (isLow) return
    const resized = resizeFilestackUrl(url)
    if (seen.has(resized)) return
    seen.add(resized)
    highRes.push(resized)
  }

  for (const img of item.images ?? []) {
    pushUrl(img.cropped_cdn_url || img.image_cdn_url || img.image_url, img.is_low_resolution)
  }
  pushUrl(item.image_cdn_url, false)

  if (leadWithLocal) {
    return [...preferredLocalPhotos, ...highRes].slice(0, 8)
  }
  if (highRes.length > 0) return highRes.slice(0, 8)
  return preferredLocalPhotos.slice(0, 6)
}

function meramecCabinLocalPhoto(cabinNum: string): string {
  const n = parseInt(cabinNum, 10)
  if (n >= 1 && n <= 8) return `/images/meramec-state-park/cabin-${n}.jpg`
  if (n === 10) return '/images/meramec-state-park/cabin-10.jpg'
  if (n === 11) return '/images/meramec-state-park/cabin-11.jpg'
  if (n === 12 || n === 13) return '/images/meramec-state-park/cabin-12-13.jpg'
  if (n === 14 || n === 15) return '/images/meramec-state-park/cabin-14-15.jpg'
  if (n === 16 || n === 17) return '/images/meramec-state-park/cabin-16-17.jpg'
  if (n === 19) return '/images/meramec-state-park/cabin-19.jpg'
  return '/images/meramec-state-park/cabin-2.jpg'
}

const CANAL_BRIDGE_LOCAL_SITES = [
  '/images/canal-bridge/site-1.jpg',
  '/images/canal-bridge/site-6.jpg',
  '/images/canal-bridge/site-12.jpg',
  '/images/canal-bridge/site-18.jpg',
  '/images/canal-bridge/site-24.jpg',
  '/images/canal-bridge/site-30.jpg',
  '/images/canal-bridge/site-36.jpg',
  '/images/canal-bridge/beach-1.jpg',
  '/images/canal-bridge/beach-2.jpg',
]

function canalBridgeSiteLocalPhoto(rawName: string): string {
  const m = rawName.match(/(\d+)/)
  const n = m ? Number(m[1]) : 1
  return CANAL_BRIDGE_LOCAL_SITES[(Math.max(1, n) - 1) % CANAL_BRIDGE_LOCAL_SITES.length]
}

function normalizeFareHarborItem(shortname: FareHarborShortname, item: RawFhItem): UnifiedCatalogItem {
  const rawName = (item.name || '').replace(/\s+/g, ' ').trim()
  const rawHeadline = (item.headline || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  const combined = `${rawName} ${rawHeadline} ${item.description || ''}`
  const directUrl = `https://fareharbor.com/embeds/book/${shortname}/items/${item.pk}/calendar/?full-items=no`

  // 1. Meramec State Park
  if (shortname === 'meramecpark') {
    if (item.pk === 305135 || /floating season|float/i.test(rawName)) {
      return {
        id: `fh-meramecpark-${item.pk}`,
        parkId: 'meramecpark',
        engine: 'fareharbor',
        category: 'river-floating',
        title: 'Meramec River Float Trips (Canoes, Kayaks & Rafts)',
        subtitle: '5-mile scenic river float · Shuttle included from Riverstop Store',
        badges: [
          '2027 Season Open',
          'Electronic Waiver Required',
          '2–5 Hours · 5 Miles',
        ],
        price: null,
        priceLabel: 'Canoes, Kayaks & 6–10 Person Rafts',
        priceUnit: 'trip',
        selectionMode: 'quantity',
        capacity: 10,
        images: collectImages(
          item,
          [
            '/images/meramec-state-park/meramec-river.jpg',
            '/images/meramec-state-park/float-takeout.jpg',
            '/images/meramec-state-park/riverstop-store.jpg',
          ],
          true,
        ),
        descriptionParagraphs: [
          'Paddle a scenic 5-mile stretch of the gentle Meramec River by canoe (includes 2 people), single sit-on-top kayak, or 6-, 8-, or 10-person raft. Expect 2 to 5 relaxing hours on the water.',
          'Check in 30 minutes before departure at the Riverstop Store to collect life jackets and board our shuttle to Sappington Bridge, then float straight back to the Meramec State Park takeout.',
          'All float reservations are booked online and every guest must complete an electronic waiver prior to arrival.',
        ],
        cancellationSummary:
          'Weather or river-level cancellations receive a 1-year rain check. Cancellations 7+ days ahead incur $15/canoe or kayak, $50/raft.',
        shortname,
        itemPk: item.pk,
        directUrl,
      }
    }

    if (/^cabin\s*#?/i.test(rawName)) {
      const numMatch = rawName.match(/^cabin\s*#?\s*([0-9]+[a-z]?)/i)
      const cabinNum = numMatch ? numMatch[1].toUpperCase() : ''
      const title = cabinNum ? `Cabin #${cabinNum}` : rawName
      const bedrooms = parseBedrooms(combined)
      const capacity = parseCapacity(combined, 4)
      const isDuplex = /duplex/i.test(combined)
      const isAda = /\bada\b/i.test(combined)
      const noPets = /\bno\s+pets?\b/i.test(rawName) || !/pets?\s+permitted|pet\s+\$20/i.test(combined)
      const badges: string[] = []
      if (bedrooms) badges.push(`${bedrooms} Bedroom${bedrooms > 1 ? 's' : ''}${isDuplex ? ' Duplex' : ''}`)
      badges.push(`Up to ${capacity} Guests`)
      if (isAda) badges.push('ADA Accessible')
      if (!noPets) badges.push('Pet-Friendly ($20/night)')
      else badges.push('No Pets')

      return {
        id: `fh-meramecpark-${item.pk}`,
        parkId: 'meramecpark',
        engine: 'fareharbor',
        category: 'cabins',
        title,
        subtitle: badges.join(' · '),
        badges,
        price: null,
        priceLabel: '1–7 Night Stays · Live Rates at Checkout',
        priceUnit: 'night',
        selectionMode: 'stay',
        capacity,
        bedrooms,
        images: collectImages(item, [meramecCabinLocalPhoto(cabinNum)], true),
        descriptionParagraphs: cleanDescriptionToParagraphs(item.description, [
          `${title} at Meramec State Park accommodates up to ${capacity} guests with ${bedrooms ? `${bedrooms} bedroom${bedrooms > 1 ? 's' : ''}` : 'private park lodging'} and 1–7 night online stays.`,
          'Check-in begins at 4:00 PM and checkout is 11:00 AM. Located near the Meramec River, Fisher Cave, and wooded park trails.',
        ]),
        cancellationSummary: 'Online 1–7 night stays; call (573) 468-6519 for stays over 7 nights.',
        shortname,
        itemPk: item.pk,
        directUrl,
      }
    }

    if (/^room\s*#?/i.test(rawName)) {
      const numMatch = rawName.match(/^room\s*#?\s*([0-9]+[a-z]?)/i)
      const roomNum = numMatch ? numMatch[1].toUpperCase() : ''
      const title = roomNum ? `Hickory Ridge Room #${roomNum}` : rawName
      const capacity = parseCapacity(combined, 4)
      const hasLoft = /\bloft\b/i.test(combined)
      const petsAllowed = /pets?\s+permitted/i.test(combined)
      const badges: string[] = [
        hasLoft ? 'Motel Room with Loft' : 'Standard Motel Room',
        `Up to ${capacity} Guests`,
        petsAllowed ? 'Pet-Friendly' : 'No Pets',
      ]

      return {
        id: `fh-meramecpark-${item.pk}`,
        parkId: 'meramecpark',
        engine: 'fareharbor',
        category: 'motel',
        title,
        subtitle: badges.join(' · '),
        badges,
        price: null,
        priceLabel: '1–7 Night Stays · Live Rates at Checkout',
        priceUnit: 'night',
        selectionMode: 'stay',
        capacity,
        images: collectImages(item, ['/images/meramec-state-park/hickory-ridge-motel.jpg'], true),
        descriptionParagraphs: cleanDescriptionToParagraphs(item.description, [
          `${title} in the Hickory Ridge Motel at Meramec State Park sleeps up to ${capacity} guests with convenient access to park trails, Fisher Cave, and the river.`,
        ]),
        shortname,
        itemPk: item.pk,
        directUrl,
      }
    }

    // Conference Center / Overlook Pavilion
    const capacity = parseCapacity(combined, 125)
    const isConference = /conference/i.test(rawName)
    return {
      id: `fh-meramecpark-${item.pk}`,
      parkId: 'meramecpark',
      engine: 'fareharbor',
      category: 'venues',
      title: rawName,
      subtitle: rawHeadline || (isConference ? 'Conference Center · Up to 125 Guests' : 'Overlook Pavilion Rental'),
      badges: isConference ? ['1–7 Day Rental', 'Up to 125 Guests'] : ['1–30 Day Rental', 'Group Pavilion'],
      price: null,
      priceLabel: 'Group Venue · Live Rates at Checkout',
      priceUnit: 'package',
      selectionMode: 'stay',
      capacity,
      images: collectImages(
        item,
        [
          isConference
            ? '/images/meramec-state-park/conference-center.jpg'
            : '/images/meramec-state-park/overlook-pavilion.jpg',
        ],
        true,
      ),
      descriptionParagraphs: cleanDescriptionToParagraphs(item.description, [
        `${rawName} at Meramec State Park provides dedicated indoor/outdoor event space for conferences, reunions, and park gatherings.`,
      ]),
      shortname,
      itemPk: item.pk,
      directUrl,
    }
  }

  // 2. Washington State Park
  if (shortname === 'washingtonstateparkmo') {
    if (item.pk === 444880 || /float/i.test(rawName)) {
      return {
        id: `fh-washingtonstateparkmo-${item.pk}`,
        parkId: 'washingtonstateparkmo',
        engine: 'fareharbor',
        category: 'river-floating',
        title: 'Big River 3-Mile Float Trip',
        subtitle: 'Scenic 3-mile float on the Big River · Shuttle included',
        badges: ['3-Mile Float', 'Canoes, Kayaks & Rafts', 'Shuttle Included'],
        price: null,
        priceLabel: 'Watercraft Rentals · Live Rates at Checkout',
        priceUnit: 'trip',
        selectionMode: 'quantity',
        capacity: 8,
        images: collectImages(item, ['/images/Washington-State-Park-1.png'], true),
        descriptionParagraphs: [
          'Enjoy a scenic 3-mile float trip down the Big River at Washington State Park. Shuttle transport runs from 9:00 AM to 1:00 PM from park concession check-in.',
          'All floaters must return off the river before 6:00 PM sharp. No pets are permitted in rafts.',
        ],
        shortname,
        itemPk: item.pk,
        directUrl,
      }
    }

    const bedrooms = parseBedrooms(combined)
    const capacity = parseCapacity(combined, 4)
    const petsAllowed = /dogs are permitted|pets?\s+permitted/i.test(combined)
    const badges: string[] = []
    if (bedrooms) badges.push(`${bedrooms} Bedroom${bedrooms > 1 ? 's' : ''}`)
    badges.push(`Up to ${capacity} Guests`)
    badges.push('1–7 Nights')
    if (petsAllowed) badges.push('Dog-Friendly ($20/night)')

    return {
      id: `fh-washingtonstateparkmo-${item.pk}`,
      parkId: 'washingtonstateparkmo',
      engine: 'fareharbor',
      category: 'cabins',
      title: rawName,
      subtitle: badges.join(' · '),
      badges,
      price: null,
      priceLabel: '1–7 Night Stays · Live Rates at Checkout',
      priceUnit: 'night',
      selectionMode: 'stay',
      capacity,
      bedrooms,
      images: collectImages(item, ['/images/washington-thunderbird-lodge.png']),
      descriptionParagraphs: cleanDescriptionToParagraphs(item.description, [
        `${rawName} at Washington State Park sleeps up to ${capacity} guests. Check-in is 3:00 PM and checkout is 11:00 AM; smoke-free cabins near Big River trails and petroglyphs.`,
      ]),
      cancellationSummary: 'Minimum $25 per cabin cancellation fee applies.',
      shortname,
      itemPk: item.pk,
      directUrl,
    }
  }

  // 3. Canal Bridge Campground (Fryeburg, ME)
  const capacity = parseCapacity(combined, 8)
  const badges = ['Non-Electric Tent Site', `Up to ${capacity} Guests`, '1–7 Nights', 'Pet-Friendly']
  return {
    id: `fh-canalbridgeme-${item.pk}`,
    parkId: 'canalbridgeme',
    engine: 'fareharbor',
    category: 'campsites',
    title: rawName,
    subtitle: 'Saco River Campground · Fire pit & picnic table · Free heated showers',
    badges,
    price: null,
    priceLabel: '1–7 Night Stays · Live Rates at Checkout',
    priceUnit: 'night',
    selectionMode: 'stay',
    capacity,
    images: collectImages(item, [canalBridgeSiteLocalPhoto(rawName), '/images/canal-bridge/beach-1.jpg'], true),
    descriptionParagraphs: cleanDescriptionToParagraphs(item.description, [
      `${rawName} at Canal Bridge Campground in Fryeburg, Maine is a spacious non-electric tent site with a fire pit and picnic table steps from the sandy Saco River beach.`,
      'Includes access to the central bathhouse with free heated showers. Check-in 2:00 PM, checkout 12:00 PM.',
    ]),
    shortname,
    itemPk: item.pk,
    directUrl,
  }
}

function formatSlotTime(startAt: string): string {
  const m = startAt.match(/T(\d{2}):(\d{2})/)
  if (!m) return startAt
  let hour = Number(m[1])
  const min = m[2]
  const ampm = hour >= 12 ? 'PM' : 'AM'
  if (hour === 0) hour = 12
  else if (hour > 12) hour -= 12
  return `${hour}:${min} ${ampm}`
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const shortname = searchParams.get('shortname')
  const action = searchParams.get('action') || 'catalog'

  if (!isAllowedShortname(shortname)) {
    return NextResponse.json(
      { error: 'Unsupported FareHarbor company shortname' },
      { status: 400 },
    )
  }

  try {
    if (action === 'catalog') {
      const res = await fetch(`https://fareharbor.com/api/v1/companies/${shortname}/items/`, {
        next: { revalidate: 300 },
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) {
        return NextResponse.json({ error: `FareHarbor catalog error (${res.status})` }, { status: 502 })
      }
      const data = (await res.json()) as { items?: RawFhItem[] }
      const visible = (data.items ?? []).filter(
        (it) => !it.is_archived && !it.is_private && !it.is_unlisted,
      )
      const items = visible.map((it) => normalizeFareHarborItem(shortname, it))
      return NextResponse.json(
        {
          shortname,
          parkName: UNIFIED_PARKS[shortname].name,
          items,
          fetchedAt: new Date().toISOString(),
        },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          },
        },
      )
    }

    if (action === 'next') {
      const itemPk = Number(searchParams.get('itemPk'))
      if (!Number.isInteger(itemPk) || itemPk <= 0) {
        return NextResponse.json({ error: 'Valid itemPk required' }, { status: 400 })
      }
      const dateParam = searchParams.get('date') || new Date().toISOString().slice(0, 10)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
        return NextResponse.json({ error: 'Invalid date' }, { status: 400 })
      }
      const res = await fetch(
        `https://fareharbor.com/api/embed/${shortname}/next-bookable-availability/v1/?date=${dateParam}&item_pks=${itemPk}`,
        {
          next: { revalidate: 120 },
          headers: { Accept: 'application/json' },
        },
      )
      if (!res.ok) {
        return NextResponse.json({ shortname, itemPk, nextAvailableDate: null })
      }
      const data = (await res.json()) as { next_available_date?: string | null }
      return NextResponse.json(
        {
          shortname,
          itemPk,
          nextAvailableDate: data.next_available_date ?? null,
        },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
          },
        },
      )
    }

    if (action === 'calendar') {
      const itemPk = Number(searchParams.get('itemPk'))
      const year = Number(searchParams.get('year'))
      const month = Number(searchParams.get('month'))
      if (
        !Number.isInteger(itemPk) ||
        itemPk <= 0 ||
        !Number.isInteger(year) ||
        year < 2025 ||
        year > 2032 ||
        !Number.isInteger(month) ||
        month < 1 ||
        month > 12
      ) {
        return NextResponse.json({ error: 'Valid itemPk, year, and month required' }, { status: 400 })
      }
      const mm = String(month).padStart(2, '0')
      const res = await fetch(
        `https://fareharbor.com/api/v1/companies/${shortname}/items/${itemPk}/calendar/${year}/${mm}/`,
        {
          next: { revalidate: 60 },
          headers: { Accept: 'application/json' },
        },
      )
      if (!res.ok) {
        return NextResponse.json({ shortname, itemPk, year, month, days: [] })
      }
      const data = (await res.json()) as {
        calendar?: {
          weeks?: Array<{
            days?: Array<{
              month?: string
              number?: number
              formatted_date?: string
              at?: string
              is_bookable?: boolean
              count?: number
            }>
          }>
        }
      }
      const days: FareHarborCalendarDay[] = []
      for (const week of data.calendar?.weeks ?? []) {
        for (const day of week.days ?? []) {
          days.push({
            date: day.formatted_date || day.at || '',
            dayNumber: day.number ?? 0,
            inMonth: day.month !== 'other',
            isBookable: Boolean(day.is_bookable),
            availabilityCount: day.count ?? 0,
          })
        }
      }
      return NextResponse.json(
        { shortname, itemPk, year, month, days },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=180',
          },
        },
      )
    }

    if (action === 'slots') {
      const itemPk = Number(searchParams.get('itemPk'))
      const date = searchParams.get('date') || ''
      if (!Number.isInteger(itemPk) || itemPk <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json({ error: 'Valid itemPk and YYYY-MM-DD date required' }, { status: 400 })
      }
      const res = await fetch(
        `https://fareharbor.com/api/embed/${shortname}/availabilities-at-date/v1/?date=${date}&item_pks=${itemPk}`,
        {
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        },
      )
      if (!res.ok) {
        return NextResponse.json({ shortname, itemPk, date, slots: [] })
      }
      const data = (await res.json()) as {
        availabilities?: Array<{
          id: number
          item_id: number
          start_at: string
          end_at: string
          status: string
          remaining_capacity?: number | null
        }>
      }
      const slots: FareHarborSlot[] = (data.availabilities ?? [])
        .filter((a) => a.status === 'bookable')
        .map((a) => ({
          id: a.id,
          itemId: a.item_id,
          startAt: a.start_at,
          endAt: a.end_at,
          timeLabel: formatSlotTime(a.start_at),
          status: a.status,
          remainingCapacity: a.remaining_capacity ?? null,
        }))

      return NextResponse.json(
        { shortname, itemPk, date, slots },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Unable to reach FareHarbor right now' }, { status: 502 })
  }
}
