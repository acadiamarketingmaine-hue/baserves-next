import { NextRequest, NextResponse } from 'next/server'
import {
  ALLEGHENY_PASS_ACTIVITY_ID,
  BANKHEAD_PASS_ACTIVITY_ID,
  formatMoney,
  type EscapeCatalogResponse,
  type EscapeQuoteResponse,
  type UnifiedCatalogItem,
} from '@/lib/unified-booking'

interface RawEscapeUnit {
  id: string
  name: string
  slug: string
  type: string
  shortDesc?: string | null
  description?: string | null
  capacity: number
  bedrooms: number
  bathrooms: number
  basePrice: number
  images?: string[]
  amenities?: string[]
}

interface RawEscapeEmbedResponse {
  property?: {
    id: string
    name: string
    slug: string
    units?: RawEscapeUnit[]
  }
}

function cleanEscapeDescription(raw: string | null | undefined, amenities: string[], fallback: string): string[] {
  const bullets = (raw || '')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean)

  const paragraphs: string[] = []
  if (bullets.length > 0) {
    paragraphs.push(`Includes ${bullets.slice(0, 6).join(', ')}.`)
    if (bullets.length > 6) {
      paragraphs.push(`Also features ${bullets.slice(6, 12).join(', ')}.`)
    }
  } else {
    paragraphs.push(fallback)
  }
  if (amenities.length > 0) {
    paragraphs.push(`Amenities: ${amenities.slice(0, 8).join(' · ')}.`)
  }
  return paragraphs.slice(0, 3)
}

function categorizeLongLakeUnit(unit: RawEscapeUnit): {
  category: string
  priceUnit: 'night' | 'package'
} {
  const type = (unit.type || '').toUpperCase()
  const nameLower = unit.name.toLowerCase()
  if (type === 'EVENT_VENUE' || nameLower.includes('wedding')) {
    return { category: 'weddings', priceUnit: 'package' }
  }
  if (type === 'GROUP_PACKAGE' || type === 'BUNKHOUSE' || nameLower.includes('group cabin')) {
    return { category: 'packages', priceUnit: 'package' }
  }
  if (type === 'LODGE') {
    return { category: 'lodges', priceUnit: 'night' }
  }
  return { category: 'cabins', priceUnit: 'night' }
}

function mapEscapeUnit(
  slug: 'chief-noonday-outdoor-center' | 'long-lake-outdoor-center',
  unit: RawEscapeUnit,
): UnifiedCatalogItem {
  const isLongLake = slug === 'long-lake-outdoor-center'
  const { category, priceUnit } = isLongLake
    ? categorizeLongLakeUnit(unit)
    : { category: 'cabins', priceUnit: 'night' as const }

  const cleanTitle = unit.name.replace(/\s+/g, ' ').trim()
  const badges: string[] = []
  if (unit.capacity > 0) badges.push(`Sleeps ${unit.capacity}`)
  if (unit.bedrooms > 0) badges.push(`${unit.bedrooms} Bedroom${unit.bedrooms > 1 ? 's' : ''}`)
  if (unit.bathrooms > 0) badges.push(`${unit.bathrooms} Private Bath`)
  if (isLongLake && category === 'weddings') badges.push('Event Venue')
  else if (isLongLake && category === 'packages') badges.push('Group Package')
  else if (!isLongLake) badges.push('Lakefront Access')

  const suffix = priceUnit === 'package' ? ' / package' : ' / night'
  const fallbackPhoto = isLongLake
    ? '/images/long-lake/cabin-lake.jpg'
    : '/images/yankee-springs/hill-cabins.jpg'

  return {
    id: unit.id,
    parkId: slug,
    engine: 'escape',
    category,
    title: cleanTitle,
    subtitle: badges.join(' · '),
    badges,
    price: unit.basePrice,
    priceLabel: `${formatMoney(unit.basePrice)}${suffix}`,
    priceUnit,
    selectionMode: 'stay',
    capacity: Math.max(1, unit.capacity || 4),
    bedrooms: unit.bedrooms || undefined,
    bathrooms: unit.bathrooms || undefined,
    images: unit.images && unit.images.length > 0 ? unit.images.slice(0, 10) : [fallbackPhoto],
    descriptionParagraphs: cleanEscapeDescription(
      unit.description,
      unit.amenities ?? [],
      `${cleanTitle} at ${isLongLake ? 'Long Lake Outdoor Center' : 'Chief Noonday Outdoor Center'} inside Yankee Springs Recreation Area.`,
    ),
    escapeSlug: slug,
    unitId: unit.id,
    unitSlug: unit.slug,
    directUrl: `https://escape.baserves.com/${slug}?unitId=${encodeURIComponent(unit.id)}`,
  }
}

const DAY_USE_PASS_ITEMS: UnifiedCatalogItem[] = [
  {
    id: 'allegheny-2027-day-use-pass',
    parkId: 'day-use-passes',
    engine: 'escape-pass',
    category: 'passes',
    title: 'Allegheny National Forest — 2027 Day-Use Pass',
    subtitle: 'One vehicle · Valid all 2027 season · Pennsylvania',
    badges: ['2027 Season', 'One Vehicle', 'Allegheny NF (PA)'],
    price: 65,
    priceLabel: '$65.00',
    priceUnit: 'pass',
    selectionMode: 'quantity',
    capacity: 20,
    images: ['/images/allegheny/allegheny-2027-day-use-pass.jpg'],
    isPassArtwork: true,
    descriptionParagraphs: [
      'Annual one-vehicle day-use pass for Allegheny National Forest recreation areas operated by Allegheny Recreation Services for the 2027 season.',
      'At checkout, enter your vehicle license plate number and state, pay securely by card, and receive your emailed receipt immediately.',
    ],
    escapeSlug: 'allegheny-national-forest',
    activityId: ALLEGHENY_PASS_ACTIVITY_ID,
    directUrl: `https://escape.baserves.com/allegheny-national-forest/activities?pass=${ALLEGHENY_PASS_ACTIVITY_ID}`,
  },
  {
    id: 'bankhead-2027-day-use-pass',
    parkId: 'day-use-passes',
    engine: 'escape-pass',
    category: 'passes',
    title: 'Bankhead National Forest — 2027 Day-Use Pass',
    subtitle: 'One vehicle · Valid all 2027 season · Alabama',
    badges: ['2027 Season', 'One Vehicle', 'Bankhead NF (AL)'],
    price: 65,
    priceLabel: '$65.00',
    priceUnit: 'pass',
    selectionMode: 'quantity',
    capacity: 20,
    images: ['/images/clear-creek-swimming.jpg', '/images/bankhead-boat-ramp-summer.jpg'],
    isPassArtwork: false,
    descriptionParagraphs: [
      'Annual one-vehicle day-use pass for William B. Bankhead National Forest recreation areas operated by BA Services across Clear Creek, Corinth, and Lewis Smith Lake for the 2027 season.',
      'Enter your vehicle plate details and complete secure card payment on the next step for instant email confirmation.',
    ],
    escapeSlug: 'bankhead-national-forest',
    activityId: BANKHEAD_PASS_ACTIVITY_ID,
    directUrl: `https://escape.baserves.com/bankhead-national-forest/activities?pass=${BANKHEAD_PASS_ACTIVITY_ID}`,
  },
]

async function fetchEscapeProperty(
  slug: 'chief-noonday-outdoor-center' | 'long-lake-outdoor-center',
): Promise<UnifiedCatalogItem[]> {
  try {
    const res = await fetch(`https://escape.baserves.com/api/embed/${slug}`, {
      next: { revalidate: 300 },
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return []
    const data = (await res.json()) as RawEscapeEmbedResponse
    return (data.property?.units ?? []).map((u) => mapEscapeUnit(slug, u))
  } catch {
    return []
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action') || 'catalog'

  if (action === 'catalog') {
    const [chiefNoonday, longLake] = await Promise.all([
      fetchEscapeProperty('chief-noonday-outdoor-center'),
      fetchEscapeProperty('long-lake-outdoor-center'),
    ])
    const payload: EscapeCatalogResponse = {
      properties: {
        'chief-noonday-outdoor-center': chiefNoonday,
        'long-lake-outdoor-center': longLake,
        'day-use-passes': DAY_USE_PASS_ITEMS,
      },
      fetchedAt: new Date().toISOString(),
    }
    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  }

  if (action === 'blocked') {
    const unitId = searchParams.get('unitId') || ''
    if (!/^[a-z0-9_-]{8,40}$/i.test(unitId)) {
      return NextResponse.json({ error: 'Valid unitId required' }, { status: 400 })
    }
    try {
      const res = await fetch(
        `https://escape.baserves.com/api/units/${encodeURIComponent(unitId)}/blocked-dates`,
        {
          next: { revalidate: 60 },
          headers: { Accept: 'application/json' },
        },
      )
      if (!res.ok) {
        return NextResponse.json({ unitId, blockedDates: [] })
      }
      const data = (await res.json()) as { blockedDates?: string[] }
      return NextResponse.json(
        { unitId, blockedDates: Array.isArray(data.blockedDates) ? data.blockedDates : [] },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=180',
          },
        },
      )
    } catch {
      return NextResponse.json({ unitId, blockedDates: [] })
    }
  }

  if (action === 'quote') {
    const unitId = searchParams.get('unitId') || ''
    const checkIn = searchParams.get('checkIn') || ''
    const checkOut = searchParams.get('checkOut') || ''
    const guests = Math.max(1, Math.min(200, Number(searchParams.get('guests') || '2') || 2))
    const fallbackRate = Math.max(0, Number(searchParams.get('basePrice') || '0') || 0)

    if (
      !/^[a-z0-9_-]{8,40}$/i.test(unitId) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(checkIn) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)
    ) {
      return NextResponse.json({ error: 'Valid unitId, checkIn, and checkOut required' }, { status: 400 })
    }

    const msIn = Date.parse(`${checkIn}T12:00:00Z`)
    const msOut = Date.parse(`${checkOut}T12:00:00Z`)
    const nights = Math.max(1, Math.round((msOut - msIn) / 86400000))

    try {
      const res = await fetch('https://escape.baserves.com/api/bookings/calculate-price', {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ unitId, checkIn, checkOut, guests }),
      })
      if (res.ok) {
        const d = (await res.json()) as {
          basePrice?: number
          nights?: number
          cleaningFee?: number
          platformFee?: number
          taxAmount?: number
          depositAmount?: number
          total?: number
        }
        if (typeof d.total === 'number' && Number.isFinite(d.total)) {
          const quote: EscapeQuoteResponse = {
            unitId,
            nights: d.nights ?? nights,
            basePrice: d.basePrice ?? fallbackRate * nights,
            cleaningFee: d.cleaningFee ?? 0,
            platformFee: d.platformFee ?? 0,
            taxAmount: d.taxAmount ?? 0,
            depositAmount: typeof d.depositAmount === 'number' ? d.depositAmount : null,
            total: d.total,
            isEstimate: false,
          }
          return NextResponse.json(quote, { headers: { 'Cache-Control': 'no-store' } })
        }
      }
    } catch {
      // Graceful estimate fallback below
    }

    const base = fallbackRate * nights
    const fallbackQuote: EscapeQuoteResponse = {
      unitId,
      nights,
      basePrice: base,
      cleaningFee: 0,
      platformFee: 0,
      taxAmount: 0,
      depositAmount: null,
      total: base,
      isEstimate: true,
    }
    return NextResponse.json(fallbackQuote, { headers: { 'Cache-Control': 'no-store' } })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
