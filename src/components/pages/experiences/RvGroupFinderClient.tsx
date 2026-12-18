'use client'

import { useMemo } from 'react'
import type { Cta } from '@/content'
import { ListingBar, ListingEmptyState, formatDriveLabel, useListing } from '@/components/listing'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import '@/components/property/lakeside/hubs-phone.css'
import { useBaV2 } from '@/lib/ba-preview'
import type { CompatibilityPark } from '@/lib/rv-group-finder'
import {
  RV_AMENITY_TO_FEATURE,
  RV_FINDER_FEATURES,
  RV_FINDER_GROUPS,
  RV_FINDER_QUICK_FEATURES,
  RV_FINDER_REGIONS,
  RV_SETUP_TO_FEATURE,
  toRvFinderListingItems,
  type RvFinderListingItem,
} from '@/lib/finder-listing-adapters'
import RvGroupFinderV1 from './RvGroupFinderV1'
import RvParkCard from './RvParkCard'

export interface ParkWithBooking extends CompatibilityPark {
  book: Cta
}

export default function RvGroupFinderClient({ parks }: { parks: ParkWithBooking[] }) {
  const v2 = useBaV2()
  if (!v2) return <RvGroupFinderV1 parks={parks} />
  return <RvGroupFinderV2 parks={parks} />
}

function RvGroupFinderV2({ parks }: { parks: ParkWithBooking[] }) {
  const items = useMemo(() => toRvFinderListingItems(parks), [parks])

  const listing = useListing({
    items,
    features: RV_FINDER_FEATURES,
    quickFeatureIds: RV_FINDER_QUICK_FEATURES,
    maxQuickChips: 4,
    regions: RV_FINDER_REGIONS,
    syncUrl: true,
    enableDriveTimes: true,
    noun: ['place', 'places'],
  })

  const driveLabelFor = (entry: RvFinderListingItem<ParkWithBooking>): string | null => {
    if (!listing.driveOrigin || !entry.driveTimeId) return null
    return formatDriveLabel(listing.driveTimesById[entry.driveTimeId])
  }

  return (
    <div data-ba-rv-finder="" data-ba-listing-root="">
      <div data-ba-v2-only="">
        <ListingBar
          listing={listing}
          featureGroups={RV_FINDER_GROUPS}
          placeholder="Search a park, lake, city or ZIP"
          shortPlaceholder="Park, lake, city or ZIP"
          toolbarAriaLabel="Filter RV and group campgrounds"
          suggestionsHeading="Our places"
          noun={['place', 'places']}
          enableDriveTimes
          showChipCounts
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
        <PhoneSwipe count={listing.shown.length} label="Compatible parks" resetKey={listing.filterResetKey}>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listing.shown.map((entry) => (
              <RvParkCard
                key={entry.park.id}
                park={entry.park}
                isSetupActive={(s) => listing.query.has.includes(RV_SETUP_TO_FEATURE[s])}
                isAmenityActive={(a) => listing.query.has.includes(RV_AMENITY_TO_FEATURE[a])}
                driveTime={driveLabelFor(entry)}
              />
            ))}
          </ul>
        </PhoneSwipe>
      )}
    </div>
  )
}
