'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import '@/components/property/lakeside/hubs-phone.css'
import { useBaV2 } from '@/lib/ba-preview'
import { toStateSlug } from '@/lib/listing-filter'
import {
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
} from '@/lib/place-directory'
import {
  ListingBar,
  ListingEmptyState,
  enrichPlaceCard,
  formatDriveLabel,
  useListing,
} from '@/components/listing'
import {
  StateDirectoryCard,
  StateGroupSection,
  type StateDestination,
  type StateGroup,
  type StateListingEntry,
} from './StateDirectoryGroup'

export type { StateDestination, StateGroup }

export default function StatesDirectoryClient({ groups }: { groups: StateGroup[] }) {
  const v2 = useBaV2()
  const [legacySelected, setLegacySelected] = useState<string>('ALL')
  const appliedInitialHashRef = useRef(false)

  const allEntries = useMemo<StateListingEntry[]>(() => {
    const out: StateListingEntry[] = []
    let order = 0
    for (const group of groups) {
      for (const dest of group.destinations) {
        const enriched = enrichPlaceCard(
          {
            key: dest.href,
            href: dest.href,
            title: dest.name,
            meta: dest.meta,
            body: dest.description,
            photo: { src: dest.image, alt: dest.name },
            book: dest.book,
            extraSearchText: [group.name, group.summary, ...(dest.ctaLabel ? [dest.ctaLabel] : [])],
          },
          order++,
        )
        out.push({
          ...enriched,
          stateCode: enriched.stateCode || group.code,
          stateName: enriched.stateName || group.name,
          stateSlug: enriched.stateSlug || toStateSlug(group.name),
          groupCode: group.code,
          dest,
        })
      }
    }
    return out
  }, [groups])

  const listing = useListing({
    items: allEntries,
    features: PLACE_FEATURES,
    quickFeatureIds: DEFAULT_PLACE_QUICK_FEATURES,
    maxQuickChips: 4,
    syncUrl: v2,
    enableDriveTimes: true,
    includeRestAreas: true,
    noun: ['place', 'places'],
  })

  // Deep links such as /states#state-me open on that state (both v2 and ?v=1).
  useEffect(() => {
    const applyHash = (fromHashChange: boolean) => {
      const code = window.location.hash.match(/^#state-([a-z]{2})$/i)?.[1]?.toUpperCase()
      if (!code || !groups.some((g) => g.code === code)) return
      if (!v2) {
        setLegacySelected(code)
      } else {
        const params = new URLSearchParams(window.location.search)
        if (fromHashChange || !params.has('state')) {
          listing.setStateKey(code)
        }
      }
      requestAnimationFrame(() =>
        requestAnimationFrame(() => document.getElementById(`state-${code.toLowerCase()}`)?.scrollIntoView()),
      )
    }

    if (!appliedInitialHashRef.current) {
      appliedInitialHashRef.current = true
      applyHash(false)
    }
    const onHash = () => applyHash(true)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [groups, v2, listing.setStateKey])

  const driveLabelFor = (entry: StateListingEntry): string | null => {
    if (!listing.driveOrigin || !entry.driveTimeId) return null
    return formatDriveLabel(listing.driveTimesById[entry.driveTimeId])
  }

  const groupedMatches = useMemo(() => {
    const byCode = new Map<string, StateListingEntry[]>()
    for (const entry of listing.shown) {
      const arr = byCode.get(entry.groupCode) ?? []
      arr.push(entry)
      byCode.set(entry.groupCode, arr)
    }
    return groups
      .map((group) => ({ group, entries: byCode.get(group.code) ?? [] }))
      .filter((item) => item.entries.length > 0)
  }, [groups, listing.shown])

  // ?v=1 stays completely unchanged (original row of state chips).
  if (!v2) {
    const legacyGroups = legacySelected === 'ALL' ? groups : groups.filter((g) => g.code === legacySelected)
    const byCode = new Map<string, StateListingEntry[]>()
    for (const entry of allEntries) {
      const arr = byCode.get(entry.groupCode) ?? []
      arr.push(entry)
      byCode.set(entry.groupCode, arr)
    }
    return (
      <div data-ba-states-dir="">
        <div
          role="group"
          aria-label="Filter parks and facilities by state"
          data-ba-states-filters=""
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setLegacySelected('ALL')}
            aria-pressed={legacySelected === 'ALL'}
            data-ba-states-filter-btn=""
            className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce ${
              legacySelected === 'ALL'
                ? 'bg-lake-spruce text-lake-paper'
                : 'border border-lake-line bg-lake-paper text-lake-ink hover:border-lake-spruce hover:text-lake-spruce'
            }`}
          >
            All 9 States
          </button>
          {groups.map((g) => {
            const active = legacySelected === g.code
            return (
              <button
                key={g.code}
                type="button"
                onClick={() => setLegacySelected(g.code)}
                aria-pressed={active}
                data-ba-states-filter-btn=""
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce ${
                  active
                    ? 'bg-lake-spruce text-lake-paper'
                    : 'border border-lake-line bg-lake-paper text-lake-ink hover:border-lake-spruce hover:text-lake-spruce'
                }`}
              >
                <span>{g.name}</span>
                <span data-ba-states-count="" className={`text-[12px] ${active ? 'text-lake-paper/80' : 'text-lake-mute'}`}>
                  ({g.destinations.length})
                </span>
              </button>
            )
          })}
        </div>

        <ShowAllList key={legacySelected} total={legacyGroups.length} visible={4} noun="states">
          <div data-ba-state-groups="" className="mt-10 space-y-14">
            {legacyGroups.map((group) => (
              <StateGroupSection
                key={group.code}
                group={group}
                entries={byCode.get(group.code) ?? []}
                driveLabelFor={() => null}
              />
            ))}
          </div>
        </ShowAllList>
      </div>
    )
  }

  const useFlatOrder = listing.query.sort === 'az' || listing.query.sort === 'nearest'

  return (
    <div data-ba-states-dir="" data-ba-listing-root="">
      <div data-ba-v2-only="">
        <ListingBar
          listing={listing}
          featureGroups={PLACE_FEATURE_GROUPS}
          placeholder="Search a park, lake, city or ZIP"
          shortPlaceholder="Park, lake, city or ZIP"
          toolbarAriaLabel="Filter parks and facilities by state"
          suggestionsHeading="Our places"
          noun={['place', 'places']}
          enableDriveTimes
        />
      </div>

      {listing.shown.length === 0 ? (
        <ListingEmptyState
          onClear={listing.clearAll}
          showCompanyPhone
          driveOriginSuggestion={
            !listing.driveOrigin && listing.query.q.trim().length >= 2 ? listing.query.q.trim() : null
          }
          onTryDriveTimes={() => void listing.submitDriveOrigin({ originText: listing.query.q.trim() })}
        />
      ) : useFlatOrder ? (
        listing.shown.length > 1 ? (
          <PhoneSwipe count={listing.shown.length} label="parks" resetKey={listing.filterResetKey}>
            <ul data-ba-state-grid="" className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {listing.shown.map((entry) => (
                <StateDirectoryCard key={entry.dest.href} dest={entry.dest} driveTime={driveLabelFor(entry)} />
              ))}
            </ul>
          </PhoneSwipe>
        ) : (
          <ul data-ba-state-grid="" className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {listing.shown.map((entry) => (
              <StateDirectoryCard key={entry.dest.href} dest={entry.dest} driveTime={driveLabelFor(entry)} />
            ))}
          </ul>
        )
      ) : (
        <ShowAllList
          key={listing.isModified ? 'filtered' : 'all'}
          total={groupedMatches.length}
          visible={4}
          noun="states"
          expanded={listing.isModified}
        >
          <div data-ba-state-groups="" className="mt-10 space-y-14">
            {groupedMatches.map(({ group, entries }) => (
              <StateGroupSection
                key={group.code}
                group={group}
                entries={entries}
                driveLabelFor={driveLabelFor}
                resetKey={listing.filterResetKey}
              />
            ))}
          </div>
        </ShowAllList>
      )}
    </div>
  )
}
