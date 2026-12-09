import { NextResponse } from 'next/server'
import rawBurlingameUnits from '@/data/burlingame-units.json'
import {
  BURLINGAME_FACILITY,
  buildReserveAmericaSearchUrl,
  getDefaultReserveAmericaDates,
  nightsBetweenRa,
  type ReserveAmericaSearchResponse,
  type ReserveAmericaSite,
} from '@/lib/reserve-america'

export const dynamic = 'force-dynamic'

const CHROME_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
}

const CACHE_TTL_MS = 10 * 60 * 1000
const searchCache = new Map<string, { expiresAt: number; payload: ReserveAmericaSearchResponse }>()

interface CompactBurlingameUnit {
  id: string
  n: string
  l: string
  t: string
  c: 'cabin' | 'standard' | 'tent' | 'shelter'
  a: number
  d: string | null
  v: number | null
}

function localPhotoForCategory(category: ReserveAmericaSite['category']): string {
  if (category === 'cabin') return '/images/burlingame-cabin.png'
  if (category === 'shelter') return '/images/burlingame-picnic-area.png'
  if (category === 'tent') return '/images/burlingame-lakefront.png'
  return '/images/Burlingame1-2048x1365.jpg'
}

function classifyCategory(siteType: string, icon: string): ReserveAmericaSite['category'] {
  const s = `${siteType} ${icon}`.toLowerCase()
  if (s.includes('cabin')) return 'cabin'
  if (s.includes('shelter') || s.includes('picnic')) return 'shelter'
  if (s.includes('tent')) return 'tent'
  return 'standard'
}

function buildSnapshotPayload(checkIn: string, checkOut: string, nights: number): ReserveAmericaSearchResponse {
  const prefillUrl = buildReserveAmericaSearchUrl({ checkIn, checkOut })
  const units = rawBurlingameUnits as CompactBurlingameUnit[]
  const loopSet = new Set<string>()
  let cabins = 0
  let standard = 0
  let tent = 0
  let shelter = 0

  const sites: ReserveAmericaSite[] = units.map((u) => {
    loopSet.add(u.l)
    if (u.c === 'cabin') cabins++
    else if (u.c === 'tent') tent++
    else if (u.c === 'shelter') shelter++
    else standard++

    return {
      siteId: u.id,
      name: u.n,
      loop: u.l,
      siteType: u.t,
      category: u.c,
      available: false,
      availStatus: 'CHECK_RESERVEAMERICA',
      adaAccessible: u.a === 1,
      drivewayEntry: u.d,
      maxVehicleLength: u.v,
      photoUrl: localPhotoForCategory(u.c),
      minRate: u.c === 'cabin' ? '$60.00' : '$18.00',
    }
  })

  return {
    facilityId: BURLINGAME_FACILITY.id,
    name: BURLINGAME_FACILITY.name,
    location: BURLINGAME_FACILITY.location,
    phone: BURLINGAME_FACILITY.phone,
    phoneHref: BURLINGAME_FACILITY.phoneHref,
    heroPhoto: BURLINGAME_FACILITY.fallbackPhoto,
    checkIn,
    checkOut,
    nights,
    seasonalClosed: true,
    openPeriods: [
      { startDate: '2027-04-10', endDate: '2027-05-21' },
      { startDate: '2027-06-12', endDate: '2027-10-11' },
    ],
    checkInTime: '1:00 PM',
    checkOutTime: '11:00 AM',
    loops: Array.from(loopSet).sort((a, b) => a.localeCompare(b)),
    counts: {
      total: sites.length,
      available: 0,
      cabins,
      standard,
      tent,
      shelter,
    },
    sites,
    prefillUrl,
    fromFallback: true,
    fetchedAt: new Date().toISOString(),
  }
}

interface RawAssetAttr {
  key?: string
  label?: string
  value?: string
}

interface RawAssetCategory {
  category?: string
  attributes?: RawAssetAttr[]
}

interface RawMapItem {
  key?: string
  label?: string
  attributes?: RawAssetCategory[]
}

interface RawSearchRecord {
  id?: number | string
  details?: {
    ratesStartingFrom?: string | null
    categoriesAttributes?: Array<{
      attributes?: Array<{ name?: string; displayValue?: string[] }>
    }>
  }
}

function parseReserveAmericaHtml(
  html: string,
  checkIn: string,
  checkOut: string,
  nights: number,
): ReserveAmericaSearchResponse | null {
  const scriptRe = /<script[^>]*>([\s\S]*?)<\/script>/gi
  let payloadStr: string | null = null
  let match: RegExpExecArray | null
  while ((match = scriptRe.exec(html)) !== null) {
    const text = match[1]?.trim()
    if (text && text.startsWith('{"application":')) {
      payloadStr = text
      break
    }
  }
  if (!payloadStr) return null

  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(payloadStr) as Record<string, unknown>
  } catch {
    return null
  }

  const backend = parsed.backend as Record<string, unknown> | undefined
  const productSearch = backend?.productSearch as Record<string, unknown> | undefined
  const searchResults = productSearch?.searchResults as Record<string, unknown> | undefined
  const resultsMap = searchResults?.resultsMap as Record<string, unknown> | undefined
  const assets = Array.isArray(resultsMap?.assets) ? (resultsMap.assets as Array<{ items?: RawMapItem[] }>) : []
  const items = assets[0]?.items ?? []
  if (!items.length) return null

  const records = Array.isArray(searchResults?.records) ? (searchResults.records as RawSearchRecord[]) : []
  const rateById = new Map<string, string>()
  let defaultRate: string | null = '$18.00'
  let checkInTime = '1:00 PM'
  let checkOutTime = '11:00 AM'

  for (const rec of records) {
    if (rec?.id != null && rec.details?.ratesStartingFrom) {
      rateById.set(String(rec.id), rec.details.ratesStartingFrom)
      if (!defaultRate) defaultRate = rec.details.ratesStartingFrom
    }
    const cats = rec?.details?.categoriesAttributes ?? []
    for (const c of cats) {
      for (const a of c.attributes ?? []) {
        if (a.name === 'Checkin Time' && a.displayValue?.[0]) checkInTime = a.displayValue[0]
        if (a.name === 'Checkout Time' && a.displayValue?.[0]) checkOutTime = a.displayValue[0]
      }
    }
  }

  const campingInfo = productSearch?.productCampingInfo as Record<string, unknown> | undefined
  const seasons = campingInfo?.seasons as
    | { facStatus?: { statusCode?: string }; openPeriods?: Array<{ startDate: string; endDate: string }> }
    | undefined
  const seasonalClosed = seasons?.facStatus?.statusCode === 'CLOSED_UNTIL_FURTHER_NOTICE'
  const openPeriods = Array.isArray(seasons?.openPeriods) ? seasons.openPeriods : []

  const sites: ReserveAmericaSite[] = []
  const loopSet = new Set<string>()
  let availableCount = 0
  let cabinCount = 0
  let standardCount = 0
  let tentCount = 0
  let shelterCount = 0

  for (const item of items) {
    const siteId = String(item.key ?? '').trim()
    if (!siteId) continue
    const genMap = new Map<string, string>()
    const keyMap = new Map<string, string>()
    const availMap = new Map<string, string>()

    for (const group of item.attributes ?? []) {
      const target =
        group.category === 'KEY_SITE_ATTRIBUTES'
          ? keyMap
          : group.category === 'AVAILABCTA_ATTRIBUTES'
            ? availMap
            : genMap
      for (const a of group.attributes ?? []) {
        const k = (a.label || a.key || '').trim()
        if (k && a.value != null) target.set(k, String(a.value).trim())
        if (a.key && a.value != null) target.set(a.key, String(a.value).trim())
      }
    }

    const loop = (genMap.get('loopName') || 'Main Campground').replace(/\s+/g, ' ').trim()
    loopSet.add(loop)

    const siteType = genMap.get('siteType') || 'Standard'
    const icon = genMap.get('siteIcon') || ''
    const category = classifyCategory(siteType, icon)
    const available = genMap.get('available') === 'true'
    const availStatus = availMap.get('campsiteAvailabType') || (available ? 'AVAILABLE' : 'NOT_AVAILABLE')
    const rawLen = keyMap.get('Max Vehicle Length') || keyMap.get('109')
    const maxVehicleLength = rawLen && Number.isFinite(Number(rawLen)) ? Number(rawLen) : null
    const drivewayEntry = keyMap.get('Driveway Entry') || keyMap.get('13') || null

    if (available) availableCount++
    if (category === 'cabin') cabinCount++
    else if (category === 'tent') tentCount++
    else if (category === 'shelter') shelterCount++
    else standardCount++

    sites.push({
      siteId,
      name: String(item.label || siteId).trim(),
      loop,
      siteType,
      category,
      available,
      availStatus,
      adaAccessible: genMap.get('accessible') === 'true',
      drivewayEntry,
      maxVehicleLength,
      photoUrl: localPhotoForCategory(category),
      minRate: rateById.get(siteId) ?? (category === 'cabin' ? '$60.00' : defaultRate),
    })
  }

  sites.sort((a, b) => {
    if (a.available !== b.available) return a.available ? -1 : 1
    if (a.category === 'cabin' && b.category !== 'cabin') return -1
    if (b.category === 'cabin' && a.category !== 'cabin') return 1
    if (a.loop !== b.loop) return a.loop.localeCompare(b.loop)
    return a.name.localeCompare(b.name, undefined, { numeric: true })
  })

  return {
    facilityId: BURLINGAME_FACILITY.id,
    name: BURLINGAME_FACILITY.name,
    location: BURLINGAME_FACILITY.location,
    phone: BURLINGAME_FACILITY.phone,
    phoneHref: BURLINGAME_FACILITY.phoneHref,
    heroPhoto: BURLINGAME_FACILITY.fallbackPhoto,
    checkIn,
    checkOut,
    nights,
    seasonalClosed,
    openPeriods,
    checkInTime,
    checkOutTime,
    loops: Array.from(loopSet).sort((a, b) => a.localeCompare(b)),
    counts: {
      total: sites.length,
      available: availableCount,
      cabins: cabinCount,
      standard: standardCount,
      tent: tentCount,
      shelter: shelterCount,
    },
    sites,
    prefillUrl: buildReserveAmericaSearchUrl({ checkIn, checkOut }),
    fetchedAt: new Date().toISOString(),
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const defaults = getDefaultReserveAmericaDates()
  const rawIn = url.searchParams.get('checkIn') || defaults.checkIn
  const rawOut = url.searchParams.get('checkOut') || defaults.checkOut
  const checkIn = /^\d{4}-\d{2}-\d{2}$/.test(rawIn) ? rawIn : defaults.checkIn
  const checkOut = /^\d{4}-\d{2}-\d{2}$/.test(rawOut) && rawOut > checkIn ? rawOut : defaults.checkOut
  const nights = nightsBetweenRa(checkIn, checkOut)
  const cacheKey = `${BURLINGAME_FACILITY.id}:${checkIn}:${nights}`

  const cached = searchCache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.payload, {
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600' },
    })
  }

  try {
    const targetUrl = buildReserveAmericaSearchUrl({ checkIn, checkOut })
    const res = await fetch(targetUrl, {
      headers: CHROME_HEADERS,
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) {
      const html = await res.text()
      const parsed = parseReserveAmericaHtml(html, checkIn, checkOut, nights)
      if (parsed) {
        searchCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, payload: parsed })
        return NextResponse.json(parsed, {
          headers: { 'Cache-Control': 'public, max-age=300, s-maxage=600' },
        })
      }
    }
  } catch {
    // Fall back cleanly to complete 709-unit verified snapshot below
  }

  const fallback = buildSnapshotPayload(checkIn, checkOut, nights)
  return NextResponse.json(fallback, {
    headers: { 'Cache-Control': 'public, max-age=300' },
  })
}
