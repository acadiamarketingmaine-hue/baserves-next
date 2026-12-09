import { NextRequest, NextResponse } from 'next/server'
import {
  RECGOV_CAMPGROUNDS,
  formatLoopLabel,
  isValidRecGovFacilityId,
  type RecGovAvailabilityResponse,
  type RecGovCampgroundResponse,
  type RecGovCampsite,
} from '@/lib/recreation-gov'

const RECGOV_HEADERS = {
  Accept: 'application/json',
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
}

interface RawCampgroundRules {
  maxConsecutiveStay?: { value?: number }
  minConsecutiveStay?: { value?: number }
  reservationWindow?: { value?: number; units?: string }
}

interface RawCampgroundPayload {
  campground?: {
    facility_id?: string
    facility_name?: string
    city?: string
    state?: string
    facility_phone?: string
    facility_description_map?: Record<string, string>
    notices?: Array<{ notice_text?: string; active?: boolean }>
    facility_rules?: RawCampgroundRules
  }
}

interface RawSearchCampsite {
  campsite_id?: string | number
  name?: string
  loop?: string
  type?: string
  type_of_use?: string
  reservable?: boolean
  campsite_status?: string
  accessible?: string | boolean
  preview_image_url?: string
  price_range?: {
    amount_min?: number
    amount_max?: number
    per_unit?: string
  }
  rates?: Array<{
    prices?: Array<{ amount?: number; attribute?: string }>
    rate_map?: Record<string, { single_amount_fees?: { per_night?: number } }>
  }>
  permitted_equipment?: Array<{ equipment_name?: string; max_length?: number }>
  attributes?: Array<{
    attribute_category?: string
    attribute_name?: string
    attribute_value?: string
  }>
}

interface RawSearchResponse {
  campsites?: RawSearchCampsite[]
  total?: number
}

interface RawMonthAvailabilityResponse {
  campsites?: Record<
    string,
    {
      campsite_id?: string
      availabilities?: Record<string, string>
    }
  >
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code)
      return Number.isFinite(n) ? String.fromCharCode(n) : ''
    })
}

function stripHtml(html: string | undefined | null): string {
  if (!html) return ''
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|li|div|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

function titleCaseFacilityName(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim()
  if (!clean) return 'National Forest Campground'
  const upperCount = clean.replace(/[^A-Z]/g, '').length
  const letterCount = Math.max(1, clean.replace(/[^A-Za-z]/g, '').length)
  if (upperCount / letterCount < 0.7) return clean
  return clean
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\(([a-z]{2})\)/gi, (_, st: string) => `(${st.toUpperCase()})`)
}

function sanitizePhone(
  rawPhone: string | undefined | null,
  fallbackMeta?: { phone?: string; phoneHref?: string; preferLocalPhoneOnly?: boolean },
): { phone: string | null; phoneHref: string | null } {
  if (fallbackMeta?.preferLocalPhoneOnly && fallbackMeta.phone) {
    return { phone: fallbackMeta.phone, phoneHref: fallbackMeta.phoneHref ?? null }
  }
  const candidate = (fallbackMeta?.phone || rawPhone || '').trim()
  if (!candidate || /^n\/?a$/i.test(candidate)) return { phone: null, phoneHref: null }
  const digits = candidate.replace(/\D/g, '')
  // Never surface BA Services' Bangor corporate phone on park/campground modals.
  if (digits.endsWith('2073077903')) return { phone: null, phoneHref: null }
  const match = candidate.match(/(\d{3})[^\d]*(\d{3})[^\d]*(\d{4})/)
  if (!match) return { phone: null, phoneHref: null }
  const formatted = `(${match[1]}) ${match[2]}-${match[3]}`
  return { phone: formatted, phoneHref: `tel:+1${match[1]}${match[2]}${match[3]}` }
}

function parseBoolAttr(val: string | undefined | null): boolean | null {
  if (!val) return null
  const v = val.trim().toLowerCase()
  if (v === 'yes' || v === 'y' || v === 'true' || v === '1' || v === 'domestic') return true
  if (v === 'no' || v === 'n' || v === 'false' || v === '0') return false
  return null
}

function parsePositiveInt(val: string | number | undefined | null): number | null {
  if (val === undefined || val === null) return null
  const n = typeof val === 'number' ? val : Number(String(val).replace(/[^\d.]/g, ''))
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null
}

function parseElectricAmps(val: string | undefined | null): string | null {
  if (!val) return null
  const cleaned = val.trim()
  if (!cleaned || /^(none|no|n\/a|0|false)$/i.test(cleaned)) return null
  const nums = cleaned.match(/\d+/g)
  if (nums && nums.length > 0) {
    const valid = nums.filter((n) => Number(n) > 0)
    if (valid.length === 0) return null
    return Array.from(new Set(valid)).join('/')
  }
  return cleaned
}

function extractMinFee(raw: RawSearchCampsite): { minFee: number | null; feeUnit: 'night' | 'day' } {
  const unit: 'night' | 'day' =
    raw.price_range?.per_unit?.toLowerCase() === 'day' ||
    raw.type_of_use?.toLowerCase() === 'day'
      ? 'day'
      : 'night'

  if (
    typeof raw.price_range?.amount_min === 'number' &&
    Number.isFinite(raw.price_range.amount_min) &&
    raw.price_range.amount_min > 0
  ) {
    return { minFee: raw.price_range.amount_min, feeUnit: unit }
  }

  // Fallback: inspect latest rate season prices
  let lowest: number | null = null
  for (const r of raw.rates ?? []) {
    for (const p of r.prices ?? []) {
      if (typeof p.amount === 'number' && p.amount > 0) {
        lowest = lowest === null ? p.amount : Math.min(lowest, p.amount)
      }
    }
  }
  return { minFee: lowest, feeUnit: unit }
}

function normalizeCampsite(raw: RawSearchCampsite): RecGovCampsite | null {
  const campsiteId = raw.campsite_id !== undefined ? String(raw.campsite_id).trim() : ''
  if (!campsiteId) return null

  const attrMap = new Map<string, string>()
  const amenities = new Set<string>()
  for (const attr of raw.attributes ?? []) {
    const name = (attr.attribute_name || '').trim()
    const val = (attr.attribute_value || '').trim()
    if (!name) continue
    if (attr.attribute_category === 'amenities') {
      amenities.add(name.toLowerCase())
    } else if (val) {
      attrMap.set(name.toLowerCase(), val)
    }
  }

  const maxPeople = parsePositiveInt(attrMap.get('max num of people'))
  const maxVehAttr = parsePositiveInt(attrMap.get('max vehicle length'))
  const drivewayLen = parsePositiveInt(attrMap.get('driveway length'))
  const maxEquipLen = (raw.permitted_equipment ?? []).reduce<number | null>((acc, eq) => {
    const len = parsePositiveInt(eq.max_length)
    if (len === null) return acc
    return acc === null ? len : Math.max(acc, len)
  }, null)
  const maxVehicleLength = maxVehAttr ?? maxEquipLen ?? drivewayLen

  const electricAmps = parseElectricAmps(attrMap.get('electric hookup'))
  const waterHookup =
    parseBoolAttr(attrMap.get('water hookup')) === true ||
    amenities.has('water hookups') ||
    amenities.has('water hookup')
  const sewerHookup =
    parseBoolAttr(attrMap.get('sewer hookup')) === true ||
    amenities.has('sewer hookups') ||
    amenities.has('sewer hookup')
  const petsAllowed = parseBoolAttr(attrMap.get('pets allowed'))
  const adaAccessible = raw.accessible === true || String(raw.accessible).toLowerCase() === 'true'

  const permittedEquipment = Array.from(
    new Set(
      (raw.permitted_equipment ?? [])
        .map((e) => (e.equipment_name || '').trim())
        .filter(Boolean),
    ),
  )

  const photo =
    raw.preview_image_url && /^https?:\/\//i.test(raw.preview_image_url)
      ? raw.preview_image_url.replace(/^http:\/\//i, 'https://')
      : null

  const { minFee, feeUnit } = extractMinFee(raw)
  const rawType = (raw.type || 'Standard Campsite').replace(/\s+/g, ' ').trim()
  const isGroupType = rawType.toUpperCase().includes('GROUP')
  const rawLoop = (raw.loop || '').replace(/\s+/g, ' ').trim() || 'Main Area'
  const loopLabel = formatLoopLabel(rawLoop, isGroupType)

  return {
    campsiteId,
    site: (raw.name || campsiteId).trim(),
    loop: rawLoop,
    loopLabel,
    type: rawType,
    typeOfUse: (raw.type_of_use || 'Overnight').trim(),
    reservable: raw.reservable !== false,
    status: (raw.campsite_status || 'Open').trim(),
    maxPeople,
    maxVehicleLength,
    drivewayEntry: attrMap.get('driveway entry') || null,
    electricAmps,
    waterHookup,
    sewerHookup,
    petsAllowed,
    adaAccessible,
    permittedEquipment,
    photo,
    minFee,
    feeUnit,
    checkInTime: attrMap.get('checkin time') || null,
    checkOutTime: attrMap.get('checkout time') || null,
  }
}

function buildDescriptionParagraphs(
  descMap: Record<string, string> | undefined,
  fallbackName: string,
  location: string,
): { description: string; descriptionParagraphs: string[] } {
  const overview = stripHtml(descMap?.Overview)

  const normalizeCopy = (s: string) =>
    s
      .replace(/\bALlabama\b/g, 'Alabama')
      .replace(/\s+/g, ' ')
      .trim()

  const paragraphs: string[] = []
  if (overview) {
    const firstBlock = overview
      .split('\n')
      .map(normalizeCopy)
      .find(
        (p) =>
          p.length >= 35 &&
          !/dontmovefirewood|dropbox\.com|know before you go|check-?out time|check-?in time/i.test(p),
      )

    if (firstBlock) {
      const sentences = firstBlock
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 20)

      let summary = ''
      for (const sentence of sentences) {
        const next = summary ? `${summary} ${sentence}` : sentence
        if (next.length <= 220) {
          summary = next
        } else if (!summary) {
          // Single very long sentence: stop cleanly before trailing conjunctions
          summary = `${sentence
            .slice(0, 210)
            .replace(/\s+\S*$/, '')
            .replace(/\s+\b(and|or|but|with|for|of|in|to|at|the|a|an)\b$/i, '')
            .replace(/[,;:\s]+$/, '')}.`
          break
        } else {
          break
        }
      }
      if (summary) paragraphs.push(summary)
    }
  }

  if (paragraphs.length === 0) {
    paragraphs.push(
      `Check live Recreation.gov availability and campsite hookup details for ${fallbackName}${location ? ` in ${location}` : ''}, then complete your reservation with your dates pre-filled.`,
    )
  }

  return {
    description: paragraphs[0],
    descriptionParagraphs: paragraphs.slice(0, 1),
  }
}

function extractOperationalNotices(
  rules: RawCampgroundRules | undefined,
  checkInTime: string | null,
  checkOutTime: string | null,
): string[] {
  const notes: string[] = []
  if (checkInTime && checkOutTime) {
    notes.push(`Check-in ${checkInTime} · Check-out ${checkOutTime}`)
  }
  const maxStay = rules?.maxConsecutiveStay?.value
  if (typeof maxStay === 'number' && maxStay > 0) {
    notes.push(`Up to ${maxStay} consecutive nights per stay`)
  }
  const windowVal = rules?.reservationWindow?.value
  const windowUnits = rules?.reservationWindow?.units
  if (typeof windowVal === 'number' && windowVal > 0 && windowUnits) {
    notes.push(`Booking window: ${windowVal} ${windowUnits.toLowerCase()} ahead`)
  }
  return notes
}

function enumerateMonths(startMonth: string, endMonth: string): string[] {
  const sm = startMonth.match(/^(\d{4})-(\d{2})$/)
  const em = endMonth.match(/^(\d{4})-(\d{2})$/)
  if (!sm || !em) return []
  let y = Number(sm[1])
  let m = Number(sm[2])
  const endY = Number(em[1])
  const endM = Number(em[2])
  if (y < 2026 || y > 2031 || m < 1 || m > 12 || endM < 1 || endM > 12) return []

  const months: string[] = []
  while ((y < endY || (y === endY && m <= endM)) && months.length < 3) {
    months.push(`${y}-${String(m).padStart(2, '0')}`)
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
  return months
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const facilityId = (searchParams.get('facilityId') || '').trim()
  const action = (searchParams.get('action') || 'campground').trim()

  if (!isValidRecGovFacilityId(facilityId)) {
    return NextResponse.json(
      { error: 'Valid numeric Recreation.gov facilityId required' },
      { status: 400 },
    )
  }

  try {
    if (action === 'campground') {
      const [cgRes, sitesRes] = await Promise.all([
        fetch(`https://www.recreation.gov/api/camps/campgrounds/${facilityId}`, {
          next: { revalidate: 300 },
          headers: RECGOV_HEADERS,
        }),
        fetch(
          `https://www.recreation.gov/api/search/campsites?fq=asset_id%3A${facilityId}&size=250`,
          {
            next: { revalidate: 300 },
            headers: RECGOV_HEADERS,
          },
        ),
      ])

      if (!cgRes.ok && !sitesRes.ok) {
        return NextResponse.json(
          { error: `Recreation.gov returned ${cgRes.status}` },
          { status: 502 },
        )
      }

      const cgJson = cgRes.ok ? ((await cgRes.json()) as RawCampgroundPayload) : {}
      const sitesJson = sitesRes.ok ? ((await sitesRes.json()) as RawSearchResponse) : {}
      const cg = cgJson.campground
      const known = RECGOV_CAMPGROUNDS[facilityId]

      const rawFacilityName = (cg?.facility_name || known?.searchName || `Campground ${facilityId}`).trim()
      const displayName = known?.name || titleCaseFacilityName(rawFacilityName)
      const searchName = known?.searchName || rawFacilityName
      const cityState = [cg?.city, cg?.state].filter(Boolean).join(', ')
      const location = known?.location || cityState || 'U.S. Forest Service · Recreation.gov'

      const { phone, phoneHref } = sanitizePhone(cg?.facility_phone, known)

      const normalizedSites = (sitesJson.campsites ?? [])
        .map(normalizeCampsite)
        .filter((s): s is RecGovCampsite => Boolean(s))
        .filter((s) => s.status.toLowerCase() !== 'not available')

      // Collect unique overnight loops first (so picnic-shelter-only loops don't clutter camping loop pills)
      const overnightSites = normalizedSites.filter(
        (s) => s.typeOfUse.toLowerCase() !== 'day' && !s.type.toUpperCase().includes('PICNIC'),
      )
      const loopSource = overnightSites.length > 0 ? overnightSites : normalizedSites
      const loopCountMap = new Map<string, number>()
      for (const s of loopSource) {
        loopCountMap.set(s.loopLabel, (loopCountMap.get(s.loopLabel) ?? 0) + 1)
      }
      const loops = Array.from(loopCountMap.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([label]) => label)

      // Sort standard individual overnight campsites first (Site 01, 02D, ...) ahead of group & day-use areas
      const loopRank = new Map(loops.map((l, idx) => [l, idx]))
      const campsites = [...normalizedSites].sort((a, b) => {
        const tierOf = (s: RecGovCampsite) => {
          const t = s.type.toUpperCase()
          if (s.typeOfUse.toLowerCase() === 'day' || t.includes('PICNIC')) return 2
          if (t.includes('GROUP')) return 1
          return 0
        }
        const tierDiff = tierOf(a) - tierOf(b)
        if (tierDiff !== 0) return tierDiff
        const siteCmp = a.site.localeCompare(b.site, undefined, { numeric: true })
        if (siteCmp !== 0) return siteCmp
        return (loopRank.get(a.loopLabel) ?? 99) - (loopRank.get(b.loopLabel) ?? 99)
      })

      const firstOvernight = overnightSites[0] ?? campsites[0]
      const checkInTime = firstOvernight?.checkInTime ?? null
      const checkOutTime = firstOvernight?.checkOutTime ?? null

      const firstPhoto = campsites.find((s) => Boolean(s.photo))?.photo ?? null
      const heroPhoto = known?.fallbackPhoto || firstPhoto || '/images/clear-creek-swimming.jpg'

      const { description, descriptionParagraphs } = buildDescriptionParagraphs(
        cg?.facility_description_map,
        displayName,
        location,
      )
      const notices = extractOperationalNotices(cg?.facility_rules, checkInTime, checkOutTime)

      const payload: RecGovCampgroundResponse = {
        id: facilityId,
        name: displayName,
        rawFacilityName,
        searchName,
        location,
        phone,
        phoneHref,
        description,
        descriptionParagraphs,
        checkInTime,
        checkOutTime,
        notices,
        heroPhoto,
        parkPath: known?.parkPath ?? null,
        directUrl: `https://www.recreation.gov/camping/campgrounds/${facilityId}`,
        loops,
        campsites,
        fetchedAt: new Date().toISOString(),
      }

      return NextResponse.json(payload, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      })
    }

    if (action === 'availability') {
      const startMonth = (searchParams.get('startMonth') || '').trim()
      const endMonth = (searchParams.get('endMonth') || startMonth).trim()
      const months = enumerateMonths(startMonth, endMonth)
      if (months.length === 0) {
        return NextResponse.json(
          { error: 'Valid startMonth (YYYY-MM) required' },
          { status: 400 },
        )
      }

      const responses = await Promise.all(
        months.map(async (ym) => {
          const url = `https://www.recreation.gov/api/camps/availability/campground/${facilityId}/month?start_date=${ym}-01T00%3A00%3A00.000Z`
          const res = await fetch(url, {
            next: { revalidate: 90 },
            headers: RECGOV_HEADERS,
          })
          if (!res.ok) return null
          return (await res.json()) as RawMonthAvailabilityResponse
        }),
      )

      const merged = new Map<string, Set<string>>()
      for (const data of responses) {
        if (!data?.campsites) continue
        for (const [cid, info] of Object.entries(data.campsites)) {
          const av = info?.availabilities
          if (!av) continue
          let set = merged.get(cid)
          for (const [isoTs, status] of Object.entries(av)) {
            if (status !== 'Available') continue
            const day = isoTs.slice(0, 10)
            if (!set) {
              set = new Set<string>()
              merged.set(cid, set)
            }
            set.add(day)
          }
        }
      }

      const availableByCampsiteId: Record<string, string[]> = {}
      merged.forEach((dates, cid) => {
        availableByCampsiteId[cid] = Array.from(dates).sort()
      })

      const payload: RecGovAvailabilityResponse = {
        facilityId,
        months,
        availableByCampsiteId,
        fetchedAt: new Date().toISOString(),
      }

      return NextResponse.json(payload, {
        headers: {
          'Cache-Control': 'public, s-maxage=90, stale-while-revalidate=180',
        },
      })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch {
    return NextResponse.json(
      { error: 'Unable to reach Recreation.gov right now' },
      { status: 502 },
    )
  }
}
