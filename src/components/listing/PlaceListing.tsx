'use client'

/**
 * Shared places list wrapper: pairs ListingBar + useListing with the page's
 * own card layout (LocationCard by default, or a custom card/list renderer),
 * phone swipe row reset, preset widening from place-directory, and v2-only
 * gating so ?v=1 stays untouched and every initial card stays in SSR HTML.
 */

import { useMemo, type ReactNode } from 'react'
import type { Cta, Photo } from '@/content'
import LocationCard from '@/components/pages/experiences/LocationCard'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import { useBaV2 } from '@/lib/ba-preview'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import type { ListingItem, ListingQuery, ListingRegionOption } from '@/lib/listing-filter'
import {
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
  getPlaceByHref,
  getRecreationDirectoryPlaces,
  normalizePlaceHref,
  type PlaceFeatureId,
  type PlaceRecord,
} from '@/lib/place-directory'
import ListingBar, { ListingEmptyState } from './ListingBar'
import { formatDriveLabel } from './listing-ui'
import { useListing } from './useListing'

export interface PlaceCardInput {
  /** Unique React key (defaults to href; set when multiple cards share one park href). */
  key?: string
  href: string
  title: string
  meta?: string
  body?: string
  photo: Photo
  book: Cta
  sizes?: string
  /** Optional extra search phrases specific to this card (e.g. category entry title/rates). */
  extraSearchText?: readonly string[]
}

export interface EnrichedPlaceItem extends ListingItem {
  card: PlaceCardInput
  record?: PlaceRecord
}

export interface PlaceListingProps {
  /** Initial cards shown on this page (exact order and wording preserved in SSR HTML). */
  items: readonly PlaceCardInput[]
  /** Preset filter state for state/category pages. Enables widening via place-directory. */
  preset?: {
    state?: string
    has?: PlaceFeatureId[]
  }
  /** Set true ONLY on the primary list on a page (at most one per page). */
  syncUrl?: boolean
  /** Enable drive times & "Use my location" (default true). */
  enableDriveTimes?: boolean
  /** Include DOT rest areas when widening on preset pages (default false). */
  includeRestAreas?: boolean
  /** Show BA corporate phone in the nothing-found state. MUST be false on park/forest pages. */
  showCompanyPhone?: boolean
  /** Phone swipe row accessible label (default "recreation areas"). */
  swipeLabel?: string
  /** Grid class for the default <ul> card list. */
  gridClassName?: string
  /** Optional override for quick chip feature IDs (up to 5). */
  quickFeatures?: readonly PlaceFeatureId[]
  /** Max quick chips beside "All" (default 4). */
  maxQuickChips?: number
  /** Optional regions for the State menu / Filters panel. */
  regions?: readonly ListingRegionOption[]
  /** Optional custom card renderer (replaces default LocationCard). */
  renderCard?: (item: EnrichedPlaceItem, driveTime: string | null) => ReactNode
  /** Optional full list renderer (e.g. grouped-by-state layout on /states). */
  renderList?: (shown: readonly EnrichedPlaceItem[], driveLabelFor: (item: EnrichedPlaceItem) => string | null) => ReactNode
}

const DEFAULT_SIZES = '(min-width: 1024px) 520px, (min-width: 768px) 60vw, 120vw'

export function enrichPlaceCard(card: PlaceCardInput, order: number): EnrichedPlaceItem {
  const normHref = normalizePlaceHref(card.href)
  const rec = getPlaceByHref(normHref)
  const searchParts: string[] = [
    card.title,
    ...(card.meta ? [card.meta] : []),
    ...(card.body ? [card.body] : []),
    ...(card.extraSearchText ?? []),
    ...(rec ? [rec.name, ...rec.searchText] : []),
  ]
  return {
    id: card.key ?? normHref,
    name: card.title,
    subtitle: card.meta ?? rec?.location,
    stateCode: rec?.stateCode,
    stateName: rec?.stateName,
    stateSlug: rec?.stateSlug,
    region: rec?.region,
    features: rec?.features ?? [],
    searchText: searchParts,
    exactTerms: rec?.exactTerms ?? [],
    order,
    driveTimeId: rec?.driveTimeId,
    card,
    record: rec,
  }
}

function directoryRecordToCard(rec: PlaceRecord): PlaceCardInput {
  const bookingUrl = resolvePropertyBookingUrl(rec.href)
  return {
    key: rec.href,
    href: rec.href,
    title: rec.name,
    meta: rec.location,
    body: rec.description,
    photo: { src: rec.image, alt: rec.name },
    book: bookingUrl
      ? { label: 'Book Now', url: bookingUrl, kind: 'booking' }
      : { label: 'Explore', url: rec.href, kind: 'internal' },
    sizes: DEFAULT_SIZES,
  }
}

export default function PlaceListing({
  items,
  preset,
  syncUrl = false,
  enableDriveTimes = true,
  includeRestAreas = false,
  showCompanyPhone = true,
  swipeLabel = 'recreation areas',
  gridClassName = 'grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3',
  quickFeatures = DEFAULT_PLACE_QUICK_FEATURES,
  maxQuickChips = 4,
  regions,
  renderCard,
  renderList,
}: PlaceListingProps) {
  const v2 = useBaV2()

  const enrichedInitial = useMemo<EnrichedPlaceItem[]>(
    () => items.map((card, i) => enrichPlaceCard(card, i)),
    [items],
  )

  const widenedPool = useMemo<EnrichedPlaceItem[] | undefined>(() => {
    if (!preset) return undefined
    const directory = getRecreationDirectoryPlaces({ includeRestAreas })
    if (!preset.state && (preset.has?.length ?? 0) > 0) {
      return directory.map((rec, i) => enrichPlaceCard(directoryRecordToCard(rec), i))
    }
    const seenHrefs = new Set(items.map((c) => normalizePlaceHref(c.href)))
    const extras = directory
      .filter((rec) => !seenHrefs.has(rec.href))
      .map((rec, i) => enrichPlaceCard(directoryRecordToCard(rec), items.length + i))
    return [...enrichedInitial, ...extras]
  }, [preset, items, enrichedInitial, includeRestAreas])

  const presetState = preset?.state
  const presetHasKey = (preset?.has ?? []).join(',')

  const defaults = useMemo<Partial<ListingQuery> | undefined>(() => {
    if (!presetState && !presetHasKey) return undefined
    return {
      ...(presetState ? { state: presetState } : {}),
      ...(presetHasKey ? { has: presetHasKey.split(',') } : {}),
    }
  }, [presetState, presetHasKey])

  const listing = useListing({
    items: enrichedInitial,
    allItems: widenedPool,
    features: PLACE_FEATURES,
    quickFeatureIds: quickFeatures,
    maxQuickChips,
    regions,
    defaults,
    syncUrl: v2 && syncUrl,
    enableDriveTimes,
    includeRestAreas,
    noun: ['place', 'places'],
  })

  const driveLabelFor = (item: EnrichedPlaceItem): string | null => {
    if (!listing.driveOrigin || !item.driveTimeId) return null
    return formatDriveLabel(listing.driveTimesById[item.driveTimeId])
  }

  const renderCards = (list: readonly EnrichedPlaceItem[]) => {
    if (renderList) return renderList(list, driveLabelFor)
    const ul = (
      <ul className={gridClassName}>
        {list.map((entry) => {
          const dt = driveLabelFor(entry)
          if (renderCard) return renderCard(entry, dt)
          return (
            <LocationCard
              key={entry.card.key ?? entry.card.href}
              photo={entry.card.photo}
              title={entry.card.title}
              meta={entry.card.meta}
              body={entry.card.body}
              exploreHref={entry.card.href}
              book={entry.card.book}
              sizes={entry.card.sizes ?? DEFAULT_SIZES}
              driveTime={dt}
            />
          )
        })}
      </ul>
    )
    return list.length >= 2 ? (
      <PhoneSwipe count={list.length} label={swipeLabel} resetKey={listing.filterResetKey}>
        {ul}
      </PhoneSwipe>
    ) : (
      ul
    )
  }

  // ?v=1 stays completely unchanged (no bar, exact initial list)
  if (!v2) {
    return <>{renderCards(enrichedInitial)}</>
  }

  return (
    <div data-ba-place-listing="">
      <div data-ba-v2-only="">
        <ListingBar
          listing={listing}
          featureGroups={PLACE_FEATURE_GROUPS}
          placeholder="Search a park, lake, city or ZIP"
          shortPlaceholder="Park, lake, city or ZIP"
          toolbarAriaLabel="Filter places"
          suggestionsHeading="Our places"
          noun={['place', 'places']}
          enableDriveTimes={enableDriveTimes}
        />
      </div>

      {listing.shown.length === 0 ? (
        <ListingEmptyState
          onClear={listing.clearAll}
          showCompanyPhone={showCompanyPhone}
          driveOriginSuggestion={
            enableDriveTimes && !listing.driveOrigin && listing.query.q.trim().length >= 2
              ? listing.query.q.trim()
              : null
          }
          onTryDriveTimes={() => void listing.submitDriveOrigin({ originText: listing.query.q.trim() })}
        />
      ) : (
        renderCards(listing.shown)
      )}
    </div>
  )
}
