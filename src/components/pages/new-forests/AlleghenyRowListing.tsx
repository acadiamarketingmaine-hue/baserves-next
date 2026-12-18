'use client'

import { useMemo } from 'react'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { useBaV2 } from '@/lib/ba-preview'
import type { ListingItem } from '@/lib/listing-filter'
import {
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
  PLACE_FEATURE_LABELS,
  type PlaceFeatureId,
} from '@/lib/place-directory'
import {
  ListingBar,
  ListingEmptyState,
  formatDriveLabel,
  useListing,
} from '@/components/listing'
import { RowEntry, type Row } from './model-layout'

export interface SearchableRow extends Row {
  features: readonly PlaceFeatureId[]
}

export interface AlleghenyRowListingProps {
  heading: string
  rows: readonly SearchableRow[]
  phone: 'swipe' | { visible: number; noun: string }
  syncUrl?: boolean
  toolbarAriaLabel: string
  suggestionsHeading: string
}

interface EnrichedRowItem extends ListingItem {
  row: SearchableRow
}

export default function AlleghenyRowListing({
  heading,
  rows,
  phone,
  syncUrl = false,
  toolbarAriaLabel,
  suggestionsHeading,
}: AlleghenyRowListingProps) {
  const v2 = useBaV2()

  const enriched = useMemo<EnrichedRowItem[]>(
    () =>
      rows.map((row, order) => ({
        id: row.key,
        name: row.title,
        subtitle: row.meta,
        stateCode: 'PA',
        stateName: 'Pennsylvania',
        stateSlug: 'pennsylvania',
        features: row.features,
        searchText: [
          row.title,
          ...(row.meta ? [row.meta] : []),
          row.body,
          ...row.features.map((id) => PLACE_FEATURE_LABELS[id]),
        ],
        exactTerms: ['PA'],
        order,
        driveTimeId: 'allegheny-national-forest',
        row,
      })),
    [rows],
  )

  const listing = useListing({
    items: enriched,
    features: PLACE_FEATURES,
    quickFeatureIds: DEFAULT_PLACE_QUICK_FEATURES,
    maxQuickChips: 4,
    syncUrl: v2 && syncUrl,
    enableDriveTimes: true,
    includeRestAreas: false,
    noun: ['place', 'places'],
  })

  const renderRows = (items: readonly EnrichedRowItem[], withDrive: boolean, noReveal: boolean) => {
    const ul = (
      <ul role="list" data-ba-row-list="" className="space-y-10 md:space-y-14">
        {items.map((item) => {
          const dt =
            withDrive && listing.driveOrigin && item.driveTimeId
              ? formatDriveLabel(listing.driveTimesById[item.driveTimeId])
              : null
          return (
            <li key={item.row.key}>
              <RowEntry row={item.row} driveTime={dt} noReveal={noReveal} />
            </li>
          )
        })}
      </ul>
    )

    if (phone === 'swipe') {
      return items.length >= 2 ? (
        <PhoneSwipe count={items.length} label={heading} resetKey={listing.filterResetKey}>
          {ul}
        </PhoneSwipe>
      ) : (
        ul
      )
    }

    return (
      <ShowAllList
        total={items.length}
        visible={phone.visible}
        noun={phone.noun}
        expanded={listing.isModified}
      >
        {ul}
      </ShowAllList>
    )
  }

  // ?v=1 stays completely untouched (no bar, exact original rows).
  if (!v2) {
    return renderRows(enriched, false, false)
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
          noun={['place', 'places']}
          enableDriveTimes
        />
      </div>

      {listing.shown.length === 0 ? (
        <ListingEmptyState
          onClear={listing.clearAll}
          showCompanyPhone={false}
          driveOriginSuggestion={
            !listing.driveOrigin && listing.query.q.trim().length >= 2 ? listing.query.q.trim() : null
          }
          onTryDriveTimes={() => void listing.submitDriveOrigin({ originText: listing.query.q.trim() })}
        />
      ) : (
        renderRows(listing.shown, true, true)
      )}
    </div>
  )
}
