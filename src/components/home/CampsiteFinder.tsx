'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { Eyebrow, bandPaper, pillGhost } from '@/components/property/lakeside'
import { useBaV2 } from '@/lib/ba-preview'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import {
  FACETS,
  buildPlaces,
  facetCounts,
  facetLabel,
  filterPlaces,
  offeredFacets,
  resultsLabel,
  stateNames,
  type FacetId,
  type FinderLocation,
  type FinderPlace,
  type FinderState,
} from '@/lib/campsite-finder'

const INITIAL_VISIBLE = 6
const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'

/**
 * "Plan Your Stay": pick a state and what matters, and the places that list
 * all of it appear. Same job as the region search on Vista Recreation and the
 * amenity filters on campground booking sites, built from the park list this
 * page already publishes (see src/lib/campsite-finder.ts). Nothing here is
 * invented: a place matches only what its own page lists.
 */
export interface CampsiteExternalFilter {
  state: string
  facet: FacetId | 'all'
  nonce: number
}

export default function CampsiteFinder({
  states,
  locations,
  externalFilter,
}: {
  states: FinderState[]
  locations: FinderLocation[]
  externalFilter?: CampsiteExternalFilter | null
}) {
  const v2 = useBaV2()
  const places = useMemo(() => buildPlaces(states, locations), [states, locations])
  const offered = useMemo(() => offeredFacets(places), [places])
  const stateList = useMemo(() => stateNames(places), [places])

  const [state, setState] = useState('all')
  const [picked, setPicked] = useState<FacetId[]>([])
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (!externalFilter) return
    const nextState = externalFilter.state === 'all' || stateList.includes(externalFilter.state)
      ? externalFilter.state
      : 'all'
    const nextPicked: FacetId[] =
      externalFilter.facet !== 'all' && offered.includes(externalFilter.facet)
        ? [externalFilter.facet]
        : []
    setState(nextState)
    setPicked(nextPicked)
    setShowAll(false)
  }, [externalFilter, stateList, offered])

  const query = { state, facets: picked }
  const matches = useMemo(() => filterPlaces(places, { state, facets: picked }), [places, state, picked])
  const counts = useMemo(() => facetCounts(places, { state, facets: picked }), [places, state, picked])
  const visible = showAll ? matches : matches.slice(0, INITIAL_VISIBLE)
  const filtered = state !== 'all' || picked.length > 0

  const toggle = (id: FacetId) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  const clear = () => {
    setState('all')
    setPicked([])
  }

  if (v2) {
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

          <div data-ba-ph-plain="" className="rounded-[5px] border border-[#d6dfd9] bg-white/95 p-6 shadow-[0_12px_32px_rgba(12,26,18,0.06)] md:p-7">
            <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-8">
              <div className="lg:border-r lg:border-[#dce2de] lg:pr-8">
                <label
                  htmlFor="finder-state"
                  className="mb-2.5 block text-[12px] font-semibold uppercase tracking-[0.14em] text-[#163822]"
                >
                  State
                </label>
                <div className="relative">
                  <select
                    id="finder-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className={`min-h-[44px] w-full cursor-pointer appearance-none rounded-[5px] border pl-3.5 pr-10 text-[16px] font-medium sm:text-[15px] transition-colors ${focusRing} ${
                      state !== 'all'
                        ? 'border-[#163822] bg-[#163822] text-white'
                        : 'border-[#cbd5d1] bg-white text-[#1c2520] [@media(hover:hover)]:hover:border-[#163822]'
                    }`}
                  >
                    <option value="all" className="bg-white text-[#1c2520]">
                      All states
                    </option>
                    {stateList.map((s) => (
                      <option key={s} value={s} className="bg-white text-[#1c2520]">
                        {s}
                      </option>
                    ))}
                  </select>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="square"
                    className={`pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                      state !== 'all' ? 'text-white' : 'text-[#163822]'
                    }`}
                  >
                    <path d="M5 7.5L10 12.5L15 7.5" />
                  </svg>
                </div>
              </div>

              <fieldset>
                <legend className="mb-2.5 block text-[12px] font-semibold uppercase tracking-[0.14em] text-[#163822]">
                  What matters to you
                </legend>
                <div data-ba-ph-chips="" className="flex flex-wrap gap-2">
                  {FACETS.filter((f) => offered.includes(f.id)).map((f) => {
                    const on = picked.includes(f.id)
                    const empty = !on && counts[f.id] === 0
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={on}
                        disabled={empty}
                        onClick={() => toggle(f.id)}
                        className={`inline-flex min-h-[44px] items-center rounded-[5px] border px-4 text-[13px] font-medium uppercase tracking-[0.06em] transition-colors ${focusRing} ${
                          on
                            ? 'border-[#163822] bg-[#163822] text-white'
                            : empty
                              ? 'cursor-not-allowed border-[#e2e7e4] bg-[#f5f6f5] text-[#5a625b] opacity-55'
                              : 'border-[#d7ddd9] bg-white text-[#1c2520] [@media(hover:hover)]:hover:border-[#163822] [@media(hover:hover)]:hover:bg-[#f5f6f5] [@media(hover:hover)]:hover:text-[#163822]'
                        }`}
                      >
                        {f.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>
          </div>

          <div className="mt-6 flex min-h-[44px] flex-wrap items-center justify-between gap-3 border-b border-[#d7ddd9] pb-3">
            <p role="status" aria-live="polite" className="text-[15px] font-medium uppercase tracking-[0.06em] text-[#1c2520] tabular-nums">
              {resultsLabel(matches.length, query)}
              {picked.length > 0 && matches.length > 0 && (
                <span className="font-normal normal-case tracking-normal text-[#5a625b]">
                  {' '}
                  with {picked.map(facetLabel).join(' + ').toLowerCase()}
                </span>
              )}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={clear}
                className={`ba-link-gravy inline-flex min-h-[44px] items-center rounded-none text-[13px] font-medium uppercase tracking-[0.08em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] ${focusRing}`}
              >
                <span className="ba-link-text">Clear filters</span>
              </button>
            )}
          </div>

          {matches.length === 0 ? (
            <div
              data-ba-finder-empty=""
              className="mt-8 rounded-[6px] border border-[#dfe5e1] bg-[#f7f8f6] p-8 md:p-10"
            >
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#163822]">
                No Matching Locations
              </p>
              <p className="font-lake-serif text-[24px] font-medium leading-snug text-[#163822]">
                Nothing lists all of those yet.
              </p>
              <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-[#4a544e]">
                Remove a filter, or call us and we will point you to the right park.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={clear}
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-[5px] bg-[#163822] px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-white transition-colors [@media(hover:hover)]:hover:bg-[#1f4d30] ${focusRing}`}
                >
                  Clear filters
                </button>
                <a
                  href="tel:+12073077903"
                  className={`inline-flex min-h-[44px] items-center text-[14px] font-medium uppercase tracking-[0.08em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] ${focusRing}`}
                >
                  <span className="border-b-2 border-[#163822] pb-1">+1 207 307-7903</span>
                </a>
              </div>
            </div>
          ) : (
            <ul data-ba-ph-swipe="" aria-label="Matching places" className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {visible.map((p) => (
                <li key={p.id}>
                  <PlaceCardV2 place={p} picked={picked} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[#d7ddd9] pt-6 md:flex-row md:items-center">
            {matches.length > INITIAL_VISIBLE ? (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className={`ba-link-gravy group inline-flex min-h-[44px] shrink-0 items-center rounded-none text-[15px] font-medium uppercase tracking-[0.08em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] ${focusRing}`}
              >
                <span className="ba-link-text">
                  {showAll ? 'Show fewer places' : `Show all ${matches.length} places`}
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
      </section>
    )
  }

  return (
    <section id="plan-your-stay" className={`py-16 md:py-20 ${bandPaper}`} aria-labelledby="plan-your-stay-title">
      <div className="container-custom px-6">
        <div className="text-center mb-10">
          <Eyebrow label="Plan Your Stay" rule className="mb-4 flex flex-col items-center" />
          <h2 id="plan-your-stay-title" className="font-lake-serif headline-lg text-lake-ink mb-4">
            Find the Right <span className="italic">Campsite</span>
          </h2>
          <p className="subheadline max-w-2xl mx-auto">
            Choose a state and what matters to you. Places that list all of it appear below. You can also{' '}
            <Link href="/experiences" className="underline decoration-lake-line underline-offset-4 hover:decoration-lake-ink">
              browse all recreation areas
            </Link>
            .
          </p>
        </div>

        <div className="rounded-2xl border border-lake-line bg-white p-5 md:p-6">
          <div className="grid gap-5 lg:grid-cols-[260px_1fr] lg:gap-8">
            <div>
              <label htmlFor="finder-state" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-lake-moss">
                State
              </label>
              <select
                id="finder-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className={`min-h-[48px] w-full rounded-xl border border-lake-line bg-white px-4 text-base text-lake-ink ${focusRing}`}
              >
                <option value="all">All states</option>
                {stateList.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <fieldset>
              <legend className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-lake-moss">
                What matters to you
              </legend>
              <div className="flex flex-wrap gap-2">
                {FACETS.filter((f) => offered.includes(f.id)).map((f) => {
                  const on = picked.includes(f.id)
                  const empty = !on && counts[f.id] === 0
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={on}
                      disabled={empty}
                      onClick={() => toggle(f.id)}
                      className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-[15px] font-medium transition-colors ${focusRing} ${
                        on
                          ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                          : empty
                            ? 'cursor-not-allowed border-lake-line bg-lake-paper text-lake-mute opacity-60'
                            : 'border-lake-line bg-white text-lake-ink hover:border-lake-spruce hover:bg-lake-paper'
                      }`}
                    >
                      {f.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>
        </div>

        <div className="mt-6 flex min-h-[44px] flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-[17px] font-medium text-lake-ink">
            {resultsLabel(matches.length, query)}
            {picked.length > 0 && matches.length > 0 && (
              <span className="font-normal text-lake-mute"> with {picked.map(facetLabel).join(' + ').toLowerCase()}</span>
            )}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={clear}
              className={`inline-flex min-h-[44px] items-center px-2 text-[15px] font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink ${focusRing}`}
            >
              Clear filters
            </button>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-lake-line bg-white p-8 text-center">
            <p className="font-lake-serif text-xl text-lake-ink mb-2">Nothing lists all of those yet.</p>
            <p className="text-lake-mute mb-5">Remove a filter, or call us and we will point you to the right park.</p>
            <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <button type="button" onClick={clear} className={pillGhost}>
                Clear filters
              </button>
              <a href="tel:+12073077903" className={pillGhost}>
                +1 207 307-7903
              </a>
            </div>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => (
              <li key={p.id}>
                <PlaceCard place={p} picked={picked} />
              </li>
            ))}
          </ul>
        )}

        {matches.length > INITIAL_VISIBLE && (
          <div className="mt-8 text-center">
            <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className={pillGhost}>
              {showAll ? 'Show fewer places' : `Show all ${matches.length} places`}
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-sm text-lake-mute">
          Filters use the amenities each park lists on its own page. A park that does not list one may still offer it.
        </p>
      </div>
    </section>
  )
}

function PlaceCardV2({ place, picked }: { place: FinderPlace; picked: FacetId[] }) {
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

function PlaceCard({ place, picked }: { place: FinderPlace; picked: FacetId[] }) {
  // Chosen amenities first, then the rest; three chips is all that fits on a phone.
  const chips = [...place.facets].sort((a, b) => Number(picked.includes(b)) - Number(picked.includes(a))).slice(0, 3)
  return (
    <Link
      href={place.href}
      className={`group flex h-full gap-4 rounded-2xl border border-lake-line bg-white p-3 transition-shadow hover:shadow-lg md:flex-col md:gap-0 md:p-0 md:overflow-hidden ${focusRing}`}
    >
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl md:h-auto md:w-full md:aspect-[16/10] md:rounded-none">
        <Image
          src={place.image}
          alt={`${place.name}, ${place.location}`}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 768px) 46vw, 112px"
          className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="min-w-0 flex-1 md:p-5">
        <h3 className="font-lake-serif text-[19px] leading-snug text-lake-ink group-hover:text-lake-spruce transition-colors">
          {place.name}
        </h3>
        <p className="mt-1 text-sm text-lake-mute">{place.location}</p>
        <p className="mt-2 hidden text-sm text-lake-ink md:line-clamp-2 md:block">{place.tagline}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Listed amenities">
          {chips.map((id) => (
            <li
              key={id}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                picked.includes(id)
                  ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                  : 'border-lake-line bg-lake-paper text-lake-ink'
              }`}
            >
              {facetLabel(id)}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  )
}
