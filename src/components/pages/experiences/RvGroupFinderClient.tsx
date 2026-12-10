'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { pillGhost, pillPrimary } from '@/components/property/lakeside'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import '@/components/property/lakeside/hubs-phone.css'
import {
  AMENITY_OPTIONS,
  REGION_OPTIONS,
  SETUP_OPTIONS,
  allStates,
  amenityCounts,
  amenityLabel,
  filterCompatibilityParks,
  setupCounts,
  setupLabel,
  type AmenityNeed,
  type CompatibilityPark,
  type SetupType,
} from '@/lib/rv-group-finder'

export interface ParkWithBooking extends CompatibilityPark {
  book: Cta
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'

function SetupIcon({ id, active }: { id: SetupType; active: boolean }) {
  const stroke = active ? 'currentColor' : 'currentColor'
  if (id === 'tent') {
    return (
      <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 20h18L12 4 3 20Z" />
        <path d="M12 4v16" />
        <path d="M9.5 20 12 14l2.5 6" />
      </svg>
    )
  }
  if (id === 'small-rv') {
    return (
      <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 16V9a2 2 0 0 1 2-2h9l4 4v5h-2" />
        <path d="M9 16h5" />
        <circle cx="7" cy="17" r="2" />
        <circle cx="16" cy="17" r="2" />
        <path d="M14 7v4h4" />
      </svg>
    )
  }
  if (id === 'full-rv') {
    return (
      <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="6" width="17" height="10" rx="2" />
        <path d="M19 13h3v3h-3" />
        <circle cx="7" cy="17.5" r="1.75" />
        <circle cx="14.5" cy="17.5" r="1.75" />
        <path d="M6 10h4" />
        <path d="M13 10h3" />
      </svg>
    )
  }
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <circle cx="16.5" cy="9" r="2.5" />
      <path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" />
      <path d="M15 14.3c2.1.3 3.9 1.9 4.5 4.7" />
    </svg>
  )
}

export default function RvGroupFinderClient({ parks }: { parks: ParkWithBooking[] }) {
  const [setup, setSetup] = useState<SetupType | 'all'>('all')
  const [amenities, setAmenities] = useState<AmenityNeed[]>([])
  const [location, setLocation] = useState<string>('all')

  const states = useMemo(() => allStates(parks), [parks])
  const query = useMemo(() => ({ setup, amenities, location }), [setup, amenities, location])

  const matches = useMemo(
    () => filterCompatibilityParks(parks, query) as ParkWithBooking[],
    [parks, query],
  )
  const sCounts = useMemo(() => setupCounts(parks, query), [parks, query])
  const aCounts = useMemo(() => amenityCounts(parks, query), [parks, query])

  const hasFilters = setup !== 'all' || amenities.length > 0 || location !== 'all'

  const toggleAmenity = (id: AmenityNeed) => {
    setAmenities((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }

  const resetAll = () => {
    setSetup('all')
    setAmenities([])
    setLocation('all')
  }

  const locationDisplay = useMemo(() => {
    if (location === 'all') return ''
    if (location.startsWith('region:')) {
      const r = REGION_OPTIONS.find((x) => x.id === location.slice('region:'.length))
      return r ? ` in the ${r.label}` : ''
    }
    return ` in ${location}`
  }, [location])

  return (
    <div data-ba-rv-finder="">
      {/* Filter Console */}
      <div data-ba-rv-console="" className="rounded-2xl border border-lake-line bg-white p-5 shadow-sm md:p-7">
        {/* Step 1: Setup Type */}
        <fieldset>
          <legend className="mb-3 block text-xs font-semibold uppercase tracking-[0.14em] text-lake-moss">
            1. Camping Setup
          </legend>
          <div data-ba-rv-setup-row="" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
            <button
              type="button"
              aria-pressed={setup === 'all'}
              onClick={() => setSetup('all')}
              className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-[15px] font-medium transition-colors ${focusRing} ${
                setup === 'all'
                  ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                  : 'border-lake-line bg-white text-lake-ink hover:border-lake-spruce hover:bg-lake-paper'
              }`}
            >
              <span>All Setups</span>
              <span
                data-ba-rv-count=""
                className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                  setup === 'all' ? 'bg-white/20 text-lake-paper' : 'bg-lake-paper text-lake-mute'
                }`}
              >
                {filterCompatibilityParks(parks, { setup: 'all', amenities, location }).length}
              </span>
            </button>

            {SETUP_OPTIONS.map((opt) => {
              const active = setup === opt.id
              const count = sCounts[opt.id]
              const disabled = !active && count === 0
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => setSetup(active ? 'all' : opt.id)}
                  className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-[15px] font-medium transition-colors ${focusRing} ${
                    active
                      ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                      : disabled
                        ? 'cursor-not-allowed border-lake-line bg-lake-paper text-lake-mute opacity-55'
                        : 'border-lake-line bg-white text-lake-ink hover:border-lake-spruce hover:bg-lake-paper'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <SetupIcon id={opt.id} active={active} />
                    <span className="leading-tight">{opt.label}</span>
                  </span>
                  <span
                    data-ba-rv-count=""
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                      active ? 'bg-white/20 text-lake-paper' : 'bg-lake-paper text-lake-mute'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div data-ba-rv-secondary-row="" className="mt-6 grid gap-6 border-t border-lake-line pt-6 lg:grid-cols-[1fr_290px] lg:items-start">
          {/* Step 2: Hookups & Amenities */}
          <fieldset>
            <legend className="mb-3 block text-xs font-semibold uppercase tracking-[0.14em] text-lake-moss">
              2. Hookup &amp; Amenity Needs
            </legend>
            <div data-ba-rv-amenity-row="" className="flex flex-wrap gap-2.5">
              {AMENITY_OPTIONS.map((opt) => {
                const active = amenities.includes(opt.id)
                const count = aCounts[opt.id]
                const disabled = !active && count === 0
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => toggleAmenity(opt.id)}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors ${focusRing} ${
                      active
                        ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                        : disabled
                          ? 'cursor-not-allowed border-lake-line bg-lake-paper text-lake-mute opacity-55'
                          : 'border-lake-line bg-white text-lake-ink hover:border-lake-spruce hover:bg-lake-paper'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      data-ba-rv-amenity-count=""
                      className={`text-xs tabular-nums ${
                        active ? 'text-lake-paper/85' : 'text-lake-mute'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {/* Step 3: State / Region */}
          <div>
            <label
              htmlFor="rv-finder-location"
              className="mb-3 block text-xs font-semibold uppercase tracking-[0.14em] text-lake-moss"
            >
              3. State or Region
            </label>
            <select
              id="rv-finder-location"
              data-ba-rv-select=""
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={`min-h-[48px] w-full rounded-xl border border-lake-line bg-white px-4 text-base text-lake-ink ${focusRing}`}
            >
              <option value="all">All 7 Camping States</option>
              <optgroup label="By Region">
                {REGION_OPTIONS.map((r) => (
                  <option key={r.id} value={`region:${r.id}`}>
                    {r.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="By State">
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* Live Match Summary Bar */}
      <div data-ba-rv-status="" className="mt-6 flex min-h-[44px] flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-[17px] font-medium text-lake-ink tabular-nums">
          {matches.length === 0
            ? `No BA Services properties match that exact combination${locationDisplay}`
            : `Showing ${matches.length} ${matches.length === 1 ? 'compatible property' : 'compatible properties'}${locationDisplay}`}
          {matches.length > 0 && (setup !== 'all' || amenities.length > 0) && (
            <span className="font-normal text-lake-mute">
              {' '}
              for{' '}
              {[
                setup !== 'all' ? setupLabel(setup) : null,
                ...amenities.map(amenityLabel),
              ]
                .filter(Boolean)
                .join(' + ')}
            </span>
          )}
        </p>

        {hasFilters && (
          <button
            type="button"
            data-ba-rv-reset=""
            onClick={resetAll}
            className={`inline-flex min-h-[44px] items-center px-2 text-[15px] font-medium text-lake-spruce underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-spruce ${focusRing}`}
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Results Grid or Empty State */}
      {matches.length === 0 ? (
        <div data-ba-rv-empty="" className="mt-4 rounded-2xl border border-dashed border-lake-line bg-white p-8 text-center">
          <p data-ba-rv-empty-eyebrow="" className="hidden">
            No Matching Properties
          </p>
          <p data-ba-rv-empty-title="" className="font-lake-serif text-[22px] text-lake-ink">
            No single park lists every selected filter together.
          </p>
          <p data-ba-rv-empty-copy="" className="mx-auto mt-2 max-w-xl text-[15px] leading-[1.6] text-lake-mute">
            Remove one filter to widen your search, or call our Bangor office and we will match your rig size or group headcount to the right loop.
          </p>
          <div data-ba-rv-empty-actions="" className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button type="button" data-ba-rv-empty-reset="" onClick={resetAll} className={pillPrimary}>
              Reset all filters
            </button>
            <a href="tel:+12073077903" data-ba-rv-empty-phone="" className={pillGhost}>
              Call +1 207 307-7903
            </a>
          </div>
        </div>
      ) : (
        <PhoneSwipe key={`${setup}|${amenities.join(',')}|${location}`} count={matches.length} label="Compatible parks">
        <ul className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((park) => {
            const hasRealBooking = park.book.kind === 'booking' && Boolean(park.book.url) && park.book.url !== park.href
            const isExternal = hasRealBooking && /^https?:\/\//.test(park.book.url)
            return (
              <li
                key={park.id}
                data-ba-rv-card=""
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-lake-line bg-white transition-shadow hover:shadow-md"
              >
                <Link
                  href={park.href}
                  data-ba-rv-media=""
                  className={`group relative block aspect-[16/10] w-full overflow-hidden bg-lake-paper ${focusRing}`}
                >
                  <Image
                    src={park.image}
                    alt={park.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 420px, (min-width: 768px) 46vw, 96vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-lake-ink/85 px-3 py-1 text-xs font-medium text-lake-paper backdrop-blur-sm">
                    {park.state}
                  </span>
                </Link>

                <div data-ba-rv-content="" className="relative flex flex-1 flex-col p-5">
                  <span data-ba-v2-only="" data-ba-rv-badge="" aria-hidden="true">
                    <ActionSymbol href={hasRealBooking ? park.book.url : park.href} className="h-4 w-4 shrink-0" />
                  </span>
                  <p data-ba-rv-meta="" className="text-xs font-semibold uppercase tracking-[0.12em] text-lake-moss">
                    {park.location}
                  </p>
                  <h3 data-ba-rv-title="" className="mt-1.5 font-lake-serif text-[21px] leading-snug text-lake-ink">
                    <Link
                      href={park.href}
                      className={`hover:text-lake-spruce transition-colors ${focusRing}`}
                    >
                      {park.name}
                    </Link>
                  </h3>

                  <p className="mt-2.5 text-[14.5px] leading-[1.6] text-lake-mute">
                    {park.siteSummary}
                  </p>

                  {/* Factual Hookup / Utility Box */}
                  <div data-ba-rv-hookups="" className="mt-4 rounded-xl border border-lake-line bg-lake-paper px-3.5 py-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lake-moss">
                      Hookups &amp; Utilities
                    </p>
                    <p className="mt-0.5 text-[13.5px] leading-[1.5] text-lake-ink">
                      {park.hookupDetail}
                    </p>
                  </div>

                  {/* Compatibility Pills */}
                  <div data-ba-rv-tags="" className="mt-4 flex flex-wrap gap-1.5" aria-label="Compatible setups and amenities">
                    {park.setups.map((s) => (
                      <span
                        key={s}
                        data-ba-rv-tag-active={setup === s ? 'true' : undefined}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          setup === s
                            ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                            : 'border-lake-line bg-white text-lake-ink'
                        }`}
                      >
                        {setupLabel(s)}
                      </span>
                    ))}
                    {park.amenities.map((a) => (
                      <span
                        key={a}
                        data-ba-rv-tag-active={amenities.includes(a) ? 'true' : undefined}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          amenities.includes(a)
                            ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                            : 'border-lake-line bg-lake-paper text-lake-mute'
                        }`}
                      >
                        {amenityLabel(a)}
                      </span>
                    ))}
                  </div>

                  {/* Card Actions */}
                  <div data-ba-rv-actions="" className="mt-5 flex flex-wrap items-center gap-3 border-t border-lake-line pt-4">
                    {isExternal ? (
                      <a
                        href={park.book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Book ${park.name}`}
                        data-ba-rv-book=""
                        className={`ba-cta-gravy inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-lake-spruce px-4 text-center text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark ${focusRing}`}
                      >
                        <ModalBookingLabel href={park.book.url} fallback={park.book.label} variant="book" />
                        <ActionSymbol href={park.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : hasRealBooking ? (
                      <Link
                        href={park.book.url}
                        data-ba-rv-book=""
                        className={`ba-cta-gravy inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-lake-spruce px-4 text-center text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark ${focusRing}`}
                      >
                        <ModalBookingLabel href={park.book.url} fallback={park.book.label} variant="book" />
                        <ActionSymbol href={park.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
                      </Link>
                    ) : null}
                    <Link
                      href={park.href}
                      data-ba-rv-explore=""
                      className={`ba-link-gravy inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-lake-line bg-white px-4 text-[14px] font-medium text-lake-ink transition-colors hover:border-lake-spruce hover:text-lake-spruce ${focusRing}`}
                    >
                      <span className="ba-link-text">Explore</span>
                      <ActionSymbol href={park.href} v2Only className="h-4 w-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        </PhoneSwipe>
      )}
    </div>
  )
}
