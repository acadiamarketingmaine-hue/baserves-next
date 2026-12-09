'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import FareHarborEmbed from '@/components/FareHarborEmbed'
import { FAREHARBOR } from '@/data/fareharbor'
import { dispatchOpenUnifiedBooking } from '@/lib/unified-booking'
import './book-direct-showcase.css'

type DestinationTabId = 'michigan' | 'meramec' | 'washington' | 'canal-bridge'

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

interface RawEscapeEmbedPayload {
  property?: {
    id: string
    name: string
    slug: string
    units?: RawEscapeUnit[]
  }
}

interface PropertyCardConfig {
  widgetId: 'chief-noonday-widget' | 'long-lake-widget'
  parkSlug: 'chief-noonday-outdoor-center' | 'long-lake-outdoor-center'
  heading: string
  locationLabel: string
  propertyHref: string
  fallbackImage: string
  fallbackSummary: string
  fallbackPriceLabel: string
  fallbackStayCountLabel: string
}

const DESTINATION_TABS: readonly {
  id: DestinationTabId
  label: string
  subtitle: string
}[] = [
  {
    id: 'michigan',
    label: 'Michigan Outdoor Centers',
    subtitle: 'Chief Noonday & Long Lake · Direct',
  },
  {
    id: 'meramec',
    label: 'Meramec State Park, MO',
    subtitle: 'Cabins, Motel & River Floats',
  },
  {
    id: 'washington',
    label: 'Washington State Park, MO',
    subtitle: 'Historic Cabins & Big River',
  },
  {
    id: 'canal-bridge',
    label: 'Canal Bridge Campground, ME',
    subtitle: '36 Saco River Campsites',
  },
] as const

const MICHIGAN_PROPERTIES: readonly PropertyCardConfig[] = [
  {
    widgetId: 'chief-noonday-widget',
    parkSlug: 'chief-noonday-outdoor-center',
    heading: 'Chief Noonday Outdoor Center',
    locationLabel: 'Middleville, MI',
    propertyHref: '/chief-noonday-outdoor-center',
    fallbackImage: '/images/chief-noonday/deer-lodge.jpg',
    fallbackSummary: 'Lakefront cabins and group lodges tucked inside Yankee Springs Recreation Area.',
    fallbackPriceLabel: 'FROM $62 / NIGHT',
    fallbackStayCountLabel: '4 Lakefront Cabins',
  },
  {
    widgetId: 'long-lake-widget',
    parkSlug: 'long-lake-outdoor-center',
    heading: 'Long Lake',
    locationLabel: 'Middleville, MI',
    propertyHref: '/long-lake-outdoor-center',
    fallbackImage: '/images/long-lake/cabin-lake.jpg',
    fallbackSummary: 'Historic CCC lakeside cabins, group lodges, and private-lake retreats.',
    fallbackPriceLabel: 'FROM $65 / NIGHT',
    fallbackStayCountLabel: '32 Cabins, Lodges & Packages',
  },
] as const

/**
 * Prefer individual real cabins and lodges ahead of wedding/event packages so
 * Long Lake opens on authentic lakeside cabin photography rather than a wedding
 * veil photo, while keeping every single unit browsable in the carousel.
 */
function sortUnitsForShowcase(
  slug: 'chief-noonday-outdoor-center' | 'long-lake-outdoor-center',
  units: RawEscapeUnit[],
): RawEscapeUnit[] {
  if (slug === 'chief-noonday-outdoor-center') {
    // Keep Bear Den first, preserving all 4 real lakefront cabins
    return [...units].sort((a, b) => {
      if (a.slug === 'bear-den') return -1
      if (b.slug === 'bear-den') return 1
      return 0
    })
  }

  const rank = (u: RawEscapeUnit): number => {
    const type = (u.type || '').toUpperCase()
    const name = u.name.toLowerCase()
    const isIndividualCabin = type === 'CABIN' && !name.includes('group')
    if (isIndividualCabin && name.includes('lake side')) return 0
    if (isIndividualCabin && name.includes('hill side')) return 1
    if (isIndividualCabin) return 2
    if (type === 'LODGE') return 3
    if (type === 'CABIN') return 4
    if (type === 'BUNKHOUSE') return 5
    if (type === 'GROUP_PACKAGE') return 6
    return 7 // EVENT_VENUE / weddings remain browsable after real cabins & lodges
  }

  return [...units].sort((a, b) => {
    const diff = rank(a) - rank(b)
    if (diff !== 0) return diff
    return a.name.localeCompare(b.name, undefined, { numeric: true })
  })
}

function isPackageUnit(unit: RawEscapeUnit): boolean {
  const type = (unit.type || '').toUpperCase()
  const name = unit.name.toLowerCase()
  return (
    type === 'EVENT_VENUE' ||
    type === 'GROUP_PACKAGE' ||
    type === 'BUNKHOUSE' ||
    name.includes('wedding') ||
    name.includes('entire camp')
  )
}

function formatPriceBadge(unit: RawEscapeUnit): string {
  const price = Math.round(unit.basePrice)
  const formatted = price.toLocaleString('en-US')
  const suffix = isPackageUnit(unit) ? 'PACKAGE' : 'NIGHT'
  return `FROM $${formatted} / ${suffix}`
}

function formatUnitTypeBadge(unit: RawEscapeUnit): string {
  const type = (unit.type || '').toUpperCase()
  const name = unit.name.toLowerCase()
  if (type === 'EVENT_VENUE' || name.includes('wedding')) return 'Event Venue'
  if (type === 'GROUP_PACKAGE' || name.includes('group')) return 'Group Package'
  if (type === 'BUNKHOUSE') return 'Bunkhouse'
  if (type === 'LODGE') return 'Forest Lodge'
  if (name.includes('lake side')) return 'Lake Side Cabin'
  if (name.includes('hill side')) return 'Hill Side Cabin'
  return 'Lakefront Cabin'
}

function formatFeatureLine(unit: RawEscapeUnit): string {
  const preferred = [
    'Lake Access',
    'Beach Access',
    'Fireplace',
    'Fire Pit',
    'Private Bathroom',
    'Private Deck',
    'Boat Dock',
    'Hiking Trails',
    'Fishing',
  ]
  const amenities = unit.amenities ?? []
  const picked = preferred.filter((a) => amenities.includes(a)).slice(0, 3)
  if (picked.length >= 2) return picked.join(' · ')

  const lines = (unit.description || '')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.replace(/^[-*•]\s*/, '').trim())
    .filter((l) => l.length > 3 && l.length < 44 && !/^sleeps\s+\d+/i.test(l))
  if (lines.length > 0) return lines.slice(0, 3).join(' · ')
  return 'Yankee Springs Recreation Area · Direct Reservations'
}

function formatSecondarySpec(unit: RawEscapeUnit): string {
  if (unit.bedrooms > 0) {
    return `${unit.bedrooms} Bedroom${unit.bedrooms === 1 ? '' : 's'}`
  }
  if (unit.bathrooms > 0) {
    return `${unit.bathrooms} Private Bath`
  }
  return formatUnitTypeBadge(unit)
}

function MichiganPropertyCard({
  config,
  units,
  status,
}: {
  config: PropertyCardConfig
  units: RawEscapeUnit[]
  status: 'loading' | 'ready' | 'error'
}) {
  const [index, setIndex] = useState(0)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setIndex(0)
  }, [units.length])

  const total = units.length
  const current = total > 0 ? units[index % total] : null

  const goPrev = useCallback(() => {
    if (total <= 1) return
    setIndex((cur) => (cur - 1 + total) % total)
  }, [total])

  const goNext = useCallback(() => {
    if (total <= 1) return
    setIndex((cur) => (cur + 1) % total)
  }, [total])

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    }
  }

  // Geometry-matched loading skeleton (zero CLS)
  if (status === 'loading') {
    return (
      <article
        id={config.widgetId}
        className="ba-bd-card flex flex-col"
        aria-busy="true"
        aria-label={config.heading}
      >
        <div className="ba-bd-media relative aspect-[16/10] w-full animate-pulse bg-[#21472e]">
          <div className="absolute right-4 top-4 h-7 w-32 bg-[#c9a227]/65" />
        </div>
        <div className="ba-bd-topo flex flex-1 flex-col p-6 md:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#e8cb68]">
                {config.heading}
              </h3>
              <p className="mt-1.5 text-[11.5px] font-medium uppercase tracking-[0.14em] text-white/70 tabular-nums">
                Loading live stays...
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-11 w-11 border border-white/20 bg-white/5" />
              <span className="h-11 w-11 border border-white/20 bg-white/5" />
            </div>
          </div>
          <div className="h-8 w-2/3 animate-pulse bg-white/15" />
          <div className="mt-3 h-4 w-4/5 animate-pulse bg-white/10" />
          <div className="mt-5 h-11 w-full animate-pulse border-y border-white/15 bg-white/5" />
          <div className="mt-6 h-12 w-full animate-pulse bg-[#c9a227]/60" />
          <div className="mt-3 h-11 w-44 animate-pulse bg-white/10" />
        </div>
      </article>
    )
  }

  // Graceful fallback card if escape.baserves.com feed is temporarily unreachable
  if (!current || status === 'error') {
    const propertyDirectUrl = `https://escape.baserves.com/${config.parkSlug}`
    return (
      <article id={config.widgetId} className="ba-bd-card flex flex-col">
        <a
          href={propertyDirectUrl}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
            e.preventDefault()
            dispatchOpenUnifiedBooking({
              parkId: config.parkSlug,
              sourceUrl: propertyDirectUrl,
            })
          }}
          className="ba-bd-media relative block aspect-[16/10] w-full overflow-hidden bg-[#102919]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={config.fallbackImage}
            alt={config.heading}
            loading="eager"
            className="ba-bd-photo h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(16,42,25,0.9)_0%,rgba(16,42,25,0.28)_38%,transparent_70%)]"
          />
          <span className="absolute right-4 top-4 inline-flex items-center bg-[#c9a227] px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#132a1a] tabular-nums shadow-md">
            {config.fallbackPriceLabel}
          </span>
        </a>

        <div className="ba-bd-topo flex flex-1 flex-col p-6 md:p-7">
          <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#e8cb68]">
            {config.heading}
          </h3>
          <h3 className="mt-2 text-[24px] font-medium leading-[1.2] tracking-[-0.015em] text-white md:text-[26px]">
            {config.fallbackStayCountLabel}
          </h3>
          <p className="mt-2.5 text-[14.5px] leading-relaxed text-white/85">
            {config.fallbackSummary}
          </p>

          <div className="mt-auto pt-6">
            <a
              href={propertyDirectUrl}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                e.preventDefault()
                dispatchOpenUnifiedBooking({
                  parkId: config.parkSlug,
                  sourceUrl: propertyDirectUrl,
                })
              }}
              className="ba-bd-cta-gold inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap px-4 py-3 text-[12px] font-bold uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2.5 sm:px-5 sm:text-[13px] sm:tracking-[0.09em]"
            >
              <span>Check Availability &amp; Book</span>
              <svg
                className="ba-bd-arrow h-4 w-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <a
                href={propertyDirectUrl}
                className="ba-bd-secondary-link inline-flex min-h-[44px] items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-white/95 transition-colors hover:text-[#e8cb68] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8cb68]"
              >
                <span className="ba-bd-secondary-label">Browse All Stays</span>
                <svg
                  className="ba-bd-arrow h-3.5 w-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>

              <Link
                href={config.propertyHref}
                className="inline-flex min-h-[44px] items-center text-[12px] font-medium uppercase tracking-[0.08em] text-white/75 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Property Guide
              </Link>
            </div>
          </div>
        </div>
      </article>
    )
  }

  const primaryPhoto = current.images?.[0]
  const photoSrc =
    primaryPhoto && !failedImages[primaryPhoto] ? primaryPhoto : config.fallbackImage
  const unitUrl = `https://escape.baserves.com/${config.parkSlug}/units/${current.id}?unitId=${encodeURIComponent(current.id)}`
  const browseAllUrl = `https://escape.baserves.com/${config.parkSlug}`
  const counterFormatted = `${String((index % total) + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')} STAYS`
  const priceBadge = formatPriceBadge(current)
  const secondarySpec = formatSecondarySpec(current)
  const featureLine = formatFeatureLine(current)

  return (
    <article
      id={config.widgetId}
      onKeyDown={handleCardKeyDown}
      className="ba-bd-card flex flex-col"
      aria-label={`${config.heading} live reservations`}
    >
      {/* Full-bleed 16:10 high-res Tigris unit photo with Yosemite 24px top-right corner */}
      <a
        href={unitUrl}
        aria-label={`Check availability for ${current.name} at ${config.heading}`}
        className="ba-bd-media relative block aspect-[16/10] w-full overflow-hidden bg-[#102919] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt={`${current.name} at ${config.heading}`}
          loading="eager"
          onError={() => {
            if (primaryPhoto) {
              setFailedImages((prev) => ({ ...prev, [primaryPhoto]: true }))
            }
          }}
          className="ba-bd-photo h-full w-full object-cover"
        />

        {/* Smooth dark bottom scrim merging photo edge cleanly into the forest topo panel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(22,56,34,0.92)_0%,rgba(16,42,25,0.34)_34%,rgba(16,42,25,0.06)_68%,rgba(16,42,25,0.18)_100%)]"
        />

        {/* High-contrast warm-gold corner price badge (tabular numerals) */}
        <span className="pointer-events-none absolute right-4 top-4 inline-flex items-center bg-[#c9a227] px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.09em] text-[#132a1a] tabular-nums shadow-[0_6px_18px_rgba(0,0,0,0.28)] sm:text-[12px]">
          {priceBadge}
        </span>

        {/* Subtle bottom-left unit type indicator */}
        <span className="pointer-events-none absolute bottom-3.5 left-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/95">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-[#c9a227]" />
          <span>{formatUnitTypeBadge(current)}</span>
        </span>
      </a>

      {/* Deep-forest topographic lower panel */}
      <div className="ba-bd-topo flex flex-1 flex-col p-6 md:p-7">
        {/* Top row: Property H3 + tabular stay counter + crisp 44x44 square carousel arrows */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[12.5px] font-semibold uppercase leading-[1.35] tracking-[0.14em] text-[#e8cb68]">
              {config.heading}
            </h3>
            <p
              aria-live="polite"
              className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-white/80 tabular-nums"
            >
              {counterFormatted}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous"
              title={`Previous ${config.heading} stay`}
              className="ba-bd-nav-btn inline-flex h-11 w-11 items-center justify-center border border-white/35 bg-white/5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8cb68]"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="square" strokeLinejoin="miter" d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next"
              title={`Next ${config.heading} stay`}
              className="ba-bd-nav-btn inline-flex h-11 w-11 items-center justify-center border border-white/35 bg-white/5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8cb68]"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="square" strokeLinejoin="miter" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Crisp Montserrat white unit title (zero mid-word truncation) */}
        <h3 className="break-words text-[22px] font-medium leading-[1.22] tracking-[-0.015em] text-white sm:text-[25px]">
          {current.name}
        </h3>

        <p className="mt-2 text-[13.5px] leading-relaxed text-white/80">
          {featureLine}
        </p>

        {/* Clean SVG-icon metadata strip */}
        <ul className="ba-bd-meta mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/15 py-3 text-[13px] font-medium text-white/95">
          <li className="inline-flex items-center gap-1.5">
            <svg
              className="h-4 w-4 shrink-0 text-[#e8cb68]"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1113 0c0 5.4-6.5 11-6.5 11z" />
              <circle cx="12" cy="10" r="2.25" />
            </svg>
            <span>{config.locationLabel}</span>
          </li>

          <li className="inline-flex items-center gap-1.5 tabular-nums">
            <svg
              className="h-4 w-4 shrink-0 text-[#e8cb68]"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 19v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1" />
              <circle cx="9" cy="7" r="3.5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M22 19v-1a3.5 3.5 0 00-2.6-3.4M16.5 3.6a3.5 3.5 0 010 6.8" />
            </svg>
            <span>Sleeps {current.capacity}</span>
          </li>

          <li className="inline-flex items-center gap-1.5">
            <svg
              className="h-4 w-4 shrink-0 text-[#e8cb68]"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5M9.5 20v-5.5h5V20" />
            </svg>
            <span>{secondarySpec}</span>
          </li>
        </ul>

        {/* Tactile pressed-lip gold primary CTA + clean underlined secondary browse link */}
        <div className="mt-auto pt-6">
          <a
            href={unitUrl}
            className="ba-bd-cta-gold inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap px-4 py-3 text-[12px] font-bold uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2.5 sm:px-5 sm:text-[13px] sm:tracking-[0.09em]"
          >
            <span>Check Availability &amp; Book</span>
            <svg
              className="ba-bd-arrow h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </a>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <a
              href={browseAllUrl}
              className="ba-bd-secondary-link inline-flex min-h-[44px] items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-white/95 transition-colors hover:text-[#e8cb68] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8cb68]"
            >
              <span className="ba-bd-secondary-label">Browse All {total} Stays</span>
              <svg
                className="ba-bd-arrow h-3.5 w-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>

            <Link
              href={config.propertyHref}
              className="inline-flex min-h-[44px] items-center text-[12px] font-medium uppercase tracking-[0.09em] text-white/75 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Park Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function BookDirectShowcase() {
  const baseId = useId()
  const [activeTab, setActiveTab] = useState<DestinationTabId>('michigan')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const [cnUnits, setCnUnits] = useState<RawEscapeUnit[]>([])
  const [llUnits, setLlUnits] = useState<RawEscapeUnit[]>([])
  const [cnStatus, setCnStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [llStatus, setLlStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false

    async function loadProperty(
      slug: 'chief-noonday-outdoor-center' | 'long-lake-outdoor-center',
      setUnits: (u: RawEscapeUnit[]) => void,
      setStatus: (s: 'loading' | 'ready' | 'error') => void,
    ) {
      try {
        const res = await fetch(`https://escape.baserves.com/api/embed/${slug}`, {
          headers: { Accept: 'application/json' },
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const payload = (await res.json()) as RawEscapeEmbedPayload
        const rawUnits = payload.property?.units ?? []
        if (cancelled) return
        if (rawUnits.length > 0) {
          setUnits(sortUnitsForShowcase(slug, rawUnits))
          setStatus('ready')
        } else {
          setStatus('error')
        }
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    void loadProperty('chief-noonday-outdoor-center', setCnUnits, setCnStatus)
    void loadProperty('long-lake-outdoor-center', setLlUnits, setLlStatus)

    return () => {
      cancelled = true
    }
  }, [])

  const meramecTabs = useMemo(
    () => [
      { id: 'all', label: 'All Offerings', url: FAREHARBOR.meramecpark.all },
      { id: 'lodging', label: 'Lodging & Cabins', url: FAREHARBOR.meramecpark.lodging },
      { id: 'cabins', label: 'Cabins', url: FAREHARBOR.meramecpark.cabins },
      { id: 'motel', label: 'Hickory Ridge Motel', url: FAREHARBOR.meramecpark.motel },
      { id: 'river-floating', label: 'River Floating', url: FAREHARBOR.meramecpark.riverFloating },
    ],
    [],
  )

  const washingtonTabs = useMemo(
    () => [
      { id: 'all', label: 'All Offerings', url: FAREHARBOR.washingtonstateparkmo.all },
      { id: 'cabins', label: 'Cabins', url: FAREHARBOR.washingtonstateparkmo.cabins },
    ],
    [],
  )

  const canalBridgeTabs = useMemo(
    () => [
      {
        id: 'campsites',
        label: 'Campsites',
        url: FAREHARBOR.canalbridgeme.campsites,
        description: '36 numbered campsites on the Saco River in Fryeburg, Maine.',
      },
    ],
    [],
  )

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = -1
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % DESTINATION_TABS.length
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + DESTINATION_TABS.length) % DESTINATION_TABS.length
    else if (event.key === 'Home') nextIdx = 0
    else if (event.key === 'End') nextIdx = DESTINATION_TABS.length - 1
    if (nextIdx === -1) return
    event.preventDefault()
    const target = DESTINATION_TABS[nextIdx]
    if (target) {
      setActiveTab(target.id)
      tabRefs.current[nextIdx]?.focus()
    }
  }

  return (
    <section
      id="book-direct"
      data-ba-v2-section="book-direct"
      data-ba-book-direct=""
      aria-labelledby={`${baseId}-heading`}
      className="border-b border-[#d7ddd9] bg-white py-16 md:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        {/* Header block: Delaware North market-leadership typography + gold trail marker */}
        <div className="mb-8 md:mb-10">
          <div className="mb-3 flex items-center gap-4">
            <p className="inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase leading-[18px] tracking-[0.11em] text-[#163822] sm:shrink-0 sm:text-[13.5px] sm:tracking-[0.14em]">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-[#c9a227]" />
              <span>Book Direct — Official Reservations</span>
            </p>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-[#d7ddd9] sm:block" />
          </div>

          <h2
            id={`${baseId}-heading`}
            className="max-w-4xl font-lake-serif text-[36px] font-light leading-[40px] tracking-[-0.02em] text-[#163822] sm:text-[40px] sm:leading-[44px] md:text-[45px] md:leading-[50px]"
          >
            Reserve Cabins, Lodges, Float Trips &amp; Campsites Direct
          </h2>

          <p className="mt-4 max-w-3xl border-l-2 border-[#163822] pl-5 text-[16.5px] leading-[26px] text-[#323234] md:text-[18px] md:leading-[28px]">
            Browse live stays at our Michigan outdoor centers or reserve cabins, river floats, and Saco River campsites directly through BA Services with instant online confirmation.
          </p>
        </div>

        {/* Interactive Destination Tab Switcher */}
        <div
          role="tablist"
          aria-label="Book direct destinations"
          className="mb-8 grid grid-cols-2 gap-px border border-[#d7ddd9] bg-[#d7ddd9] lg:mb-10 lg:grid-cols-4"
        >
          {DESTINATION_TABS.map((tab, idx) => {
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`ba-bd-tab flex min-h-[58px] flex-col items-start justify-center px-4 py-3 text-left focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] sm:px-5 sm:py-3.5 ${
                  selected ? 'bg-[#163822] text-white' : 'bg-[#f8f9f8] text-[#1c2520]'
                }`}
              >
                <span className="text-[12.5px] font-semibold leading-snug tracking-[0.02em] sm:text-[13.5px]">
                  {tab.label}
                </span>
                <span
                  className={`mt-0.5 text-[11px] font-medium leading-tight ${
                    selected ? 'text-[#e8cb68]' : 'text-[#4a544e]'
                  }`}
                >
                  {tab.subtitle}
                </span>
              </button>
            )
          })}
        </div>

        {/* Tab 1: Michigan Outdoor Centers (Live escape.baserves.com Direct Feed) */}
        {activeTab === 'michigan' && (
          <div
            id={`${baseId}-panel-michigan`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-michigan`}
            className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8"
          >
            <MichiganPropertyCard
              config={MICHIGAN_PROPERTIES[0]}
              units={cnUnits}
              status={cnStatus}
            />
            <MichiganPropertyCard
              config={MICHIGAN_PROPERTIES[1]}
              units={llUnits}
              status={llStatus}
            />
          </div>
        )}

        {/* Tab 2: Meramec State Park, MO — Native BA FareHarbor Flow (iframe ONLY at final payment step) */}
        {activeTab === 'meramec' && (
          <div
            id={`${baseId}-panel-meramec`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-meramec`}
          >
            <FareHarborEmbed
              embedded
              parkName="Meramec State Park"
              heading="Book Meramec State Park Online"
              intro="Browse live availability, rates, and instant confirmation for cabins, Hickory Ridge Motel rooms, and Meramec River float trips."
              phone="(573) 468-6519"
              tabs={meramecTabs}
            />
          </div>
        )}

        {/* Tab 3: Washington State Park, MO — Native BA FareHarbor Flow */}
        {activeTab === 'washington' && (
          <div
            id={`${baseId}-panel-washington`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-washington`}
          >
            <FareHarborEmbed
              embedded
              parkName="Washington State Park"
              heading="Book Washington State Park Online"
              intro="Check live cabin availability and seasonal Big River float trips with instant confirmation."
              phone="(636) 586-2995"
              tabs={washingtonTabs}
            />
          </div>
        )}

        {/* Tab 4: Canal Bridge Campground, ME — Native BA FareHarbor Flow */}
        {activeTab === 'canal-bridge' && (
          <div
            id={`${baseId}-panel-canal-bridge`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-canal-bridge`}
          >
            <FareHarborEmbed
              embedded
              parkName="Canal Bridge Campground"
              heading="Book Canal Bridge Campground Online"
              intro="Select your Saco River campsite dates in Fryeburg, Maine and reserve directly online."
              phone="(207) 935-2286"
              tabs={canalBridgeTabs}
            />
          </div>
        )}
      </div>
    </section>
  )
}
