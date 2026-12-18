'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { ListingBar, ListingEmptyState, formatDriveLabel, useListing } from '@/components/listing'
import { useBaV2 } from '@/lib/ba-preview'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import {
  buildPlaces,
  facetLabel,
  offeredFacets,
  stateNames,
  type FacetId,
  type FinderLocation,
  type FinderPlace,
  type FinderState,
} from '@/lib/campsite-finder'
import {
  CAMPSITE_FINDER_FEATURES,
  CAMPSITE_FINDER_GROUPS,
  CAMPSITE_FINDER_QUICK_FEATURES,
  resolveExternalFilterQuery,
  toHomeFinderListingItems,
  type HomeFinderListingItem,
} from '@/lib/finder-listing-adapters'
import CampsiteFinderV1 from './CampsiteFinderV1'

const INITIAL_VISIBLE = 6
const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'

/**
 * "Plan Your Stay": pick a state and what matters, and the places that list
 * all of it appear. Uses the uniform site-wide ListingBar in v2 while keeping
 * ?v=1 untouched in CampsiteFinderV1.
 */
export interface CampsiteExternalFilter {
  state: string
  facet: FacetId | 'all'
  nonce: number
}

export interface CampsiteFinderProps {
  states: FinderState[]
  locations: FinderLocation[]
  externalFilter?: CampsiteExternalFilter | null
}

export default function CampsiteFinder(props: CampsiteFinderProps) {
  const v2 = useBaV2()
  if (!v2) return <CampsiteFinderV1 {...props} />
  return <CampsiteFinderV2 {...props} />
}

function CampsiteFinderV2({ states, locations, externalFilter }: CampsiteFinderProps) {
  const places = useMemo(() => buildPlaces(states, locations), [states, locations])
  const offered = useMemo(() => offeredFacets(places), [places])
  const stateList = useMemo(() => stateNames(places), [places])
  const items = useMemo(() => toHomeFinderListingItems(places), [places])

  const [showAll, setShowAll] = useState(false)
  const listRef = useRef<HTMLUListElement | null>(null)
  const lastExternalNonce = useRef<number | null>(null)

  const listing = useListing({
    items,
    features: CAMPSITE_FINDER_FEATURES,
    quickFeatureIds: CAMPSITE_FINDER_QUICK_FEATURES,
    maxQuickChips: 4,
    syncUrl: true,
    enableDriveTimes: true,
    noun: ['place', 'places'],
  })

  const { clearDriveTimes, setQuery, filterResetKey } = listing

  useEffect(() => {
    if (!externalFilter || externalFilter.nonce === lastExternalNonce.current) return
    lastExternalNonce.current = externalFilter.nonce
    clearDriveTimes()
    setQuery(resolveExternalFilterQuery(externalFilter, stateList, offered))
    setShowAll(false)
  }, [externalFilter, stateList, offered, clearDriveTimes, setQuery])

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ left: 0, behavior: 'auto' })
    }
  }, [filterResetKey])

  const picked = listing.query.has as FacetId[]
  const visible = showAll ? listing.shown : listing.shown.slice(0, INITIAL_VISIBLE)

  const driveLabelFor = (entry: HomeFinderListingItem): string | null => {
    if (!listing.driveOrigin || !entry.driveTimeId) return null
    return formatDriveLabel(listing.driveTimesById[entry.driveTimeId])
  }

  return (
    <section
      id="plan-your-stay"
      data-ba-v2-section="plan-your-stay"
      className="scroll-mt-[120px] py-20 md:py-24 lg:py-28"
      aria-labelledby="plan-your-stay-title"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
            Plan Your Stay
          </p>
          <h2
            id="plan-your-stay-title"
            className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]"
          >
            Find the Right Campsite
          </h2>
          <p className="mt-4 text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
            Choose a state and what matters to you. Places that list all of it appear below. You can also{' '}
            <Link
              href="/experiences"
              className="font-semibold text-[#163822] underline decoration-[#163822]/45 decoration-1 underline-offset-4 transition-colors [@media(hover:hover)]:hover:decoration-[#163822]"
            >
              browse all recreation areas
            </Link>
            .
          </p>
        </div>

        <div data-ba-listing-root="">
          <div data-ba-v2-only="">
            <ListingBar
              listing={listing}
              featureGroups={CAMPSITE_FINDER_GROUPS}
              placeholder="Search a park, lake, city or ZIP"
              shortPlaceholder="Park, lake, city or ZIP"
              toolbarAriaLabel="Filter campsites"
              suggestionsHeading="Our places"
              noun={['place', 'places']}
              enableDriveTimes
            />
          </div>

          {listing.shown.length === 0 ? (
            <ListingEmptyState
              onClear={listing.clearAll}
              showCompanyPhone={true}
              driveOriginSuggestion={
                !listing.driveOrigin && listing.query.q.trim().length >= 2
                  ? listing.query.q.trim()
                  : null
              }
              onTryDriveTimes={() => void listing.submitDriveOrigin({ originText: listing.query.q.trim() })}
            />
          ) : (
            <ul
              ref={listRef}
              data-ba-ph-swipe=""
              aria-label="Matching places"
              className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
            >
              {visible.map((entry) => (
                <li key={entry.place.id}>
                  <PlaceCardV2
                    place={entry.place}
                    picked={picked}
                    driveTime={driveLabelFor(entry)}
                  />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#d7ddd9] pt-6 md:flex-row md:items-center">
            {listing.shown.length > INITIAL_VISIBLE ? (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className={`ba-link-gravy group inline-flex min-h-[44px] shrink-0 items-center rounded-none text-[15px] font-medium uppercase tracking-[0.08em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] ${focusRing}`}
              >
                <span className="ba-link-text">
                  {showAll ? 'Show fewer places' : `Show all ${listing.shown.length} places`}
                </span>
              </button>
            ) : (
              <span />
            )}

            <p className="text-[13px] leading-relaxed text-[#5a625b]">
              Filters use the amenities each park lists on its own page. A park that does not list one may still offer it.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function PlaceCardV2({
  place,
  picked,
  driveTime,
}: {
  place: FinderPlace
  picked: FacetId[]
  driveTime?: string | null
}) {
  const chips = [...place.facets].sort((a, b) => Number(picked.includes(b)) - Number(picked.includes(a))).slice(0, 3)
  const bookingUrl = resolvePropertyBookingUrl(place.href)
  return (
    <article
      data-ba-kinetic-card="finder"
      className="ba-dark-topo ba-topo-surface ba-kinetic-card ba-kinetic-card--finder group flex h-full flex-col overflow-hidden rounded-[6px] border border-white/15 border-t-[3px] border-t-[#c9a227] text-white shadow-[0_14px_34px_rgba(10,24,15,0.18)]"
    >
      <Link
        href={place.href}
        tabIndex={-1}
        aria-hidden="true"
        className="ba-kinetic-media relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#132218]"
      >
        <Image
          src={place.image}
          alt={`${place.name}, ${place.location}`}
          fill
          sizes="(min-width: 1024px) 560px, (min-width: 768px) 52vw, 96vw"
          className="object-cover"
        />
      </Link>
      <div className="ba-kinetic-body relative flex min-w-0 flex-1 flex-col p-6">
        <span aria-hidden="true" className="ba-kinetic-badge ba-kinetic-badge--gold">
          <ActionSymbol href={bookingUrl ?? place.href} className="h-4 w-4 shrink-0" />
        </span>
        <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#e2c25a]">{place.location}</p>
        <h3 className="ba-poster-display mt-2 text-[21px] leading-[1.18] text-white md:text-[23px]">
          <Link
            href={place.href}
            className="text-white no-underline transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {place.name}
          </Link>
        </h3>
        {driveTime ? (
          <p data-ba-finder-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#e2c25a]">
            {driveTime}
          </p>
        ) : null}
        <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Listed amenities">
          {chips.map((id) => (
            <li
              key={id}
              className={`rounded-[4px] border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                picked.includes(id)
                  ? 'border-[#c9a227] bg-[#c9a227] text-[#132218]'
                  : 'border-white/20 bg-white/10 text-white/90'
              }`}
            >
              {facetLabel(id)}
            </li>
          ))}
        </ul>
        <div className="ba-kinetic-reveal">
          <div className="ba-kinetic-reveal-inner">
            <p className="mt-3.5 line-clamp-2 text-[15px] leading-[24px] text-white/88">{place.tagline}</p>
            <div className="flex flex-wrap items-center gap-3 pt-4">
              {bookingUrl && (
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Book ${place.name}`}
                  className="ba-cta-gravy inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-5 text-[12.5px] font-bold uppercase tracking-[0.1em] text-[#132218] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ModalBookingLabel href={bookingUrl} fallback="Book" variant="book" />
                  <ActionSymbol href={bookingUrl} className="h-3.5 w-3.5 shrink-0" />
                </a>
              )}
              <Link
                href={place.href}
                className="ba-link-gravy inline-flex min-h-[42px] items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.09em] text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="ba-link-text">Explore Area</span>
                <ActionSymbol href={place.href} className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
