'use client'

import { useMemo } from 'react'
import type { Photo } from '@/content'
import CardRow, { type CardRowItem } from '@/components/property/lakeside/CardRow'
import { useBaV2 } from '@/lib/ba-preview'
import { toStateSlug, type ListingItem } from '@/lib/listing-filter'
import {
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
  PLACE_FEATURE_LABELS,
  getPlaceByHref,
  normalizePlaceHref,
  type PlaceFeatureId,
} from '@/lib/place-directory'
import {
  ListingBar,
  ListingEmptyState,
  formatDriveLabel,
  useListing,
} from '@/components/listing'

export interface ForestCardEntry {
  key: string
  title: string
  meta?: string
  body?: string
  photo?: Photo
  href?: string
  linkLabel?: string
  /** Optional explicit canonical feature IDs for entries without a place-directory record. */
  features?: readonly PlaceFeatureId[]
  /** Extra published search text from the campground's own page or forest copy. */
  extraSearchText?: readonly string[]
  stateCode?: string
  stateName?: string
  driveTimeId?: string
}

export interface ForestCardListingProps {
  items: readonly ForestCardEntry[]
  columns?: 2 | 3 | 4
  shape?: 'tall' | 'wide'
  phoneSwipe?: boolean
  showBridge?: boolean
  syncUrl?: boolean
  enableDriveTimes?: boolean
  toolbarAriaLabel?: string
  suggestionsHeading?: string
  noun?: [string, string]
}

interface EnrichedForestCard extends ListingItem {
  entry: ForestCardEntry
}

export default function ForestCardListing({
  items,
  columns = 3,
  shape = 'tall',
  phoneSwipe = false,
  showBridge = true,
  syncUrl = false,
  enableDriveTimes = true,
  toolbarAriaLabel = 'Filter campgrounds',
  suggestionsHeading = 'Campgrounds',
  noun = ['place', 'places'],
}: ForestCardListingProps) {
  const v2 = useBaV2()

  const enriched = useMemo<EnrichedForestCard[]>(
    () =>
      items.map((entry, order) => {
        const rec = entry.href ? getPlaceByHref(normalizePlaceHref(entry.href)) : undefined
        const features = entry.features ? [...entry.features] : (rec?.features ?? [])
        const stateCode = entry.stateCode ?? rec?.stateCode
        const stateName = entry.stateName ?? rec?.stateName
        const stateSlug = rec?.stateSlug ?? (stateName ? toStateSlug(stateName) : undefined)
        const searchText: string[] = [
          entry.title,
          ...(entry.meta ? [entry.meta] : []),
          ...(entry.body ? [entry.body] : []),
          ...(entry.extraSearchText ?? []),
          ...(rec?.searchText ?? []),
          ...features.map((id) => PLACE_FEATURE_LABELS[id]),
        ]
        return {
          id: entry.key,
          name: entry.title,
          subtitle: entry.meta ?? rec?.location,
          stateCode,
          stateName,
          stateSlug,
          features,
          searchText,
          exactTerms: stateCode ? [stateCode] : [],
          order,
          driveTimeId: entry.driveTimeId ?? rec?.driveTimeId,
          entry,
        }
      }),
    [items],
  )

  const listing = useListing({
    items: enriched,
    features: PLACE_FEATURES,
    quickFeatureIds: DEFAULT_PLACE_QUICK_FEATURES,
    maxQuickChips: 4,
    syncUrl: v2 && syncUrl,
    enableDriveTimes,
    includeRestAreas: false,
    noun,
  })

  const toCardRowItems = (list: readonly EnrichedForestCard[], withDrive: boolean): CardRowItem[] =>
    list.map((item) => ({
      key: item.entry.key,
      title: item.entry.title,
      meta: item.entry.meta,
      body: item.entry.body,
      photo: item.entry.photo,
      href: item.entry.href,
      linkLabel: item.entry.linkLabel,
      driveTime:
        withDrive && listing.driveOrigin && item.driveTimeId
          ? formatDriveLabel(listing.driveTimesById[item.driveTimeId])
          : null,
    }))

  // ?v=1 stays untouched (no bar, exact original CardRow).
  if (!v2) {
    return (
      <CardRow
        columns={columns}
        shape={shape}
        phoneSwipe={phoneSwipe}
        showBridge={showBridge}
        items={toCardRowItems(enriched, false)}
      />
    )
  }

  return (
    <div data-ba-listing-root="">
      <div data-ba-v2-only="">
        <ListingBar
          listing={listing}
          featureGroups={PLACE_FEATURE_GROUPS}
          placeholder="Search a park, lake, city or ZIP"
          shortPlaceholder="Park, lake, city or ZIP"
          toolbarAriaLabel={toolbarAriaLabel}
          suggestionsHeading={suggestionsHeading}
          noun={noun}
          enableDriveTimes={enableDriveTimes}
        />
      </div>

      {listing.shown.length === 0 ? (
        <ListingEmptyState
          onClear={listing.clearAll}
          showCompanyPhone={false}
          driveOriginSuggestion={
            enableDriveTimes && !listing.driveOrigin && listing.query.q.trim().length >= 2
              ? listing.query.q.trim()
              : null
          }
          onTryDriveTimes={() => void listing.submitDriveOrigin({ originText: listing.query.q.trim() })}
        />
      ) : (
        <CardRow
          columns={columns}
          shape={shape}
          phoneSwipe={phoneSwipe}
          showBridge={showBridge}
          noReveal
          resetKey={listing.filterResetKey}
          items={toCardRowItems(listing.shown, true)}
        />
      )}
    </div>
  )
}
