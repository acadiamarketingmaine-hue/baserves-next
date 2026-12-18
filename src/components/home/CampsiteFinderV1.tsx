'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Eyebrow, bandPaper, pillGhost } from '@/components/property/lakeside'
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
import type { CampsiteExternalFilter } from './CampsiteFinder'

const INITIAL_VISIBLE = 6
const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'

/** Untouched ?v=1 legacy home campsite finder. */
export default function CampsiteFinderV1({
  states,
  locations,
  externalFilter,
}: {
  states: FinderState[]
  locations: FinderLocation[]
  externalFilter?: CampsiteExternalFilter | null
}) {
  const places = useMemo(() => buildPlaces(states, locations), [states, locations])
  const offered = useMemo(() => offeredFacets(places), [places])
  const stateList = useMemo(() => stateNames(places), [places])

  const [state, setState] = useState('all')
  const [picked, setPicked] = useState<FacetId[]>([])
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (!externalFilter) return
    const nextState =
      externalFilter.state === 'all' || stateList.includes(externalFilter.state)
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

function PlaceCard({ place, picked }: { place: FinderPlace; picked: FacetId[] }) {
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
