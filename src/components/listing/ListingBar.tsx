'use client'

/**
 * The one uniform search-and-filter bar for every searchable list on
 * baserves.com (places, experiences, guides, rates, rest areas, openings).
 *
 * Visual standard: the home National Explorer map bar (NationalExplorerMap.tsx).
 * Do not duplicate this markup anywhere else on the site.
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { FiltersIcon } from '@/components/maps/explorer-kit'
import { stateNameFromKey, type ListingItem, type ListingSort } from '@/lib/listing-filter'
import { buildFilterGroups } from './listing-derived'
import ListingFilters from './ListingFilters'
import ListingResultBar, { ListingEmptyState, type ListingEmptyStateProps } from './ListingResultBar'
import ListingSearchBox, { type SuggestEntry } from './ListingSearchBox'
import ListingStateMenu from './ListingStateMenu'
import type { UseListingReturn } from './useListing'
import {
  LISTING_BADGE_CLASS,
  LISTING_CHIP_DISABLED,
  LISTING_CHIP_OFF,
  LISTING_CHIP_ON,
  LISTING_PLAIN_BTN,
  useBarViewport,
} from './listing-ui'

export { ListingEmptyState, type ListingEmptyStateProps }

export interface ListingBarProps<T extends ListingItem> {
  listing: UseListingReturn<T>
  featureGroups?: ReadonlyArray<{ id: string; label: string }>
  defaultGroupLabel?: string
  placeholder?: string
  shortPlaceholder?: string
  searchAriaLabel?: string
  toolbarAriaLabel?: string
  suggestionsHeading?: string
  noun?: [string, string]
  enableDriveTimes?: boolean
  showSort?: boolean
  showChipCounts?: boolean
  onPickSuggestion?: (item: T) => void
  extraFilterSections?: ReactNode
  extraActiveCount?: number
  className?: string
}

export default function ListingBar<T extends ListingItem>({
  listing,
  featureGroups,
  defaultGroupLabel = 'Filter options',
  placeholder,
  shortPlaceholder,
  searchAriaLabel,
  toolbarAriaLabel = 'Filter list',
  suggestionsHeading = 'Our places',
  noun = ['place', 'places'],
  enableDriveTimes = false,
  showSort = true,
  showChipCounts = false,
  onPickSuggestion,
  extraFilterSections,
  extraActiveCount = 0,
  className = '',
}: ListingBarProps<T>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const { isDesktop, roomyBar } = useBarViewport()

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [stateMenuOpen, setStateMenuOpen] = useState(false)
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [activeSuggest, setActiveSuggest] = useState(-1)

  const searchWrapRef = useRef<HTMLDivElement | null>(null)
  const filtersWrapRef = useRef<HTMLDivElement | null>(null)
  const filtersDeskBtnRef = useRef<HTMLButtonElement | null>(null)
  const filtersPhoneBtnRef = useRef<HTMLButtonElement | null>(null)
  const stateWrapRef = useRef<HTMLDivElement | null>(null)
  const stateBtnRef = useRef<HTMLButtonElement | null>(null)

  const groups = useMemo(
    () => buildFilterGroups(listing.offeredFeatureOptions, featureGroups, defaultGroupLabel),
    [listing.offeredFeatureOptions, featureGroups, defaultGroupLabel],
  )

  const suggestEntries = useMemo<SuggestEntry<T>[]>(() => {
    const q = listing.query.q.trim()
    if (!q) return []
    const items: SuggestEntry<T>[] = listing.suggestions.map((item) => ({
      kind: 'item',
      key: `i-${item.id}`,
      item,
    }))
    if (enableDriveTimes && q.length >= 2) {
      items.push({ kind: 'drive', key: 'drive-typed', text: q })
    }
    return items
  }, [listing.query.q, listing.suggestions, enableDriveTimes])

  const closeFilters = useCallback(
    (returnFocus: boolean) => {
      setFiltersOpen(false)
      if (returnFocus) {
        window.requestAnimationFrame(() => {
          ;(isDesktop ? filtersDeskBtnRef.current : filtersPhoneBtnRef.current)?.focus({ preventScroll: true })
        })
      }
    },
    [isDesktop],
  )

  const closeStateMenu = useCallback((returnFocus: boolean) => {
    setStateMenuOpen(false)
    if (returnFocus) {
      window.requestAnimationFrame(() => stateBtnRef.current?.focus({ preventScroll: true }))
    }
  }, [])

  // Phones: step floating chat/a11y/cookie controls aside while suggestions are open so nothing is covered.
  const phoneSuggestVisible = !isDesktop && suggestOpen && suggestEntries.length > 0
  useEffect(() => {
    if (!phoneSuggestVisible || typeof document === 'undefined') return
    document.documentElement.setAttribute('data-ba-dest-open', '1')
    return () => {
      if (!filtersOpen) document.documentElement.removeAttribute('data-ba-dest-open')
    }
  }, [phoneSuggestVisible, filtersOpen])

  useEffect(() => {
    if (!filtersOpen && !stateMenuOpen && !suggestOpen) return
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (suggestOpen && searchWrapRef.current && !searchWrapRef.current.contains(t)) setSuggestOpen(false)
      if (stateMenuOpen && stateWrapRef.current && !stateWrapRef.current.contains(t)) setStateMenuOpen(false)
      if (filtersOpen && isDesktop && filtersWrapRef.current && !filtersWrapRef.current.contains(t)) {
        setFiltersOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (filtersOpen) {
        e.preventDefault()
        closeFilters(true)
      } else if (stateMenuOpen) {
        e.preventDefault()
        closeStateMenu(true)
      } else if (suggestOpen) {
        e.preventDefault()
        setSuggestOpen(false)
        setActiveSuggest(-1)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [filtersOpen, stateMenuOpen, suggestOpen, isDesktop, closeFilters, closeStateMenu])

  const pickSuggest = (entry: SuggestEntry<T>) => {
    setSuggestOpen(false)
    setActiveSuggest(-1)
    if (entry.kind === 'item') {
      if (onPickSuggestion) onPickSuggestion(entry.item)
      else listing.pickItemSuggestion(entry.item)
    } else {
      void listing.submitDriveOrigin({ originText: entry.text })
    }
  }

  const resolvedPlaceholder =
    placeholder ?? (enableDriveTimes ? 'Search a park, lake, city or ZIP' : `Search ${noun[1]}`)
  const resolvedShortPlaceholder =
    shortPlaceholder ?? (enableDriveTimes ? 'Park, lake, city or ZIP' : resolvedPlaceholder)

  const hasStateControl = listing.stateOptions.length > 1
  const hasPanelContent =
    groups.length > 0 || hasStateControl || enableDriveTimes || Boolean(extraFilterSections) || showSort
  const desktopBadge = listing.desktopFilterCount + extraActiveCount
  const phoneBadge = listing.activeFilterCount + extraActiveCount

  const selectedStateLabel = useMemo(() => {
    const st = listing.query.state
    if (!st) return 'State'
    if (st.startsWith('region:')) {
      const rid = st.slice('region:'.length)
      return listing.regionOptions.find((r) => r.id === rid)?.label ?? 'Region'
    }
    return listing.stateOptions.find((s) => s.slug === st)?.name ?? stateNameFromKey(st)
  }, [listing.query.state, listing.stateOptions, listing.regionOptions])

  const sortOptions: Array<{ id: ListingSort; label: string }> = [
    { id: 'featured', label: 'Featured' },
    { id: 'az', label: 'A to Z' },
    ...(hasStateControl ? [{ id: 'state' as const, label: 'State' }] : []),
    ...(listing.driveOrigin ? [{ id: 'nearest' as const, label: 'Nearest' }] : []),
  ]

  const filterPanelShared = {
    onClose: () => closeFilters(true),
    onClearAll: listing.clearAll,
    shownCount: listing.shown.length,
    noun,
    groups,
    selectedFeatures: listing.query.has,
    featureCounts: listing.featureCounts,
    onToggleFeature: listing.toggleFeature,
    selectedState: listing.query.state,
    stateOptions: listing.stateOptions,
    allStatesCount: listing.allStatesCount,
    regionOptions: listing.regionOptions,
    onSelectState: listing.setStateKey,
    sort: listing.query.sort,
    onSelectSort: listing.setSort,
    enableDriveTimes,
    driveOrigin: listing.driveOrigin,
    onLocateMe: listing.locateMe,
    onClearDriveTimes: listing.clearDriveTimes,
    extraSections: extraFilterSections,
  }

  return (
    <div data-ba-listing-bar="" className={`w-full text-[#1c2520] ${className}`}>
      <div className="flex items-center gap-2">
        <ListingSearchBox
          wrapRef={searchWrapRef}
          listId={`ba-list-suggest-${uid}`}
          inputText={listing.inputText}
          queryText={listing.query.q}
          placeholder={roomyBar ? resolvedPlaceholder : resolvedShortPlaceholder}
          ariaLabel={searchAriaLabel ?? resolvedPlaceholder}
          suggestionsHeading={suggestionsHeading}
          suggestEntries={suggestEntries}
          suggestOpen={suggestOpen}
          activeSuggest={activeSuggest}
          onSuggestOpenChange={setSuggestOpen}
          onActiveSuggestChange={setActiveSuggest}
          onInputChange={listing.setInputText}
          onClearSearch={listing.clearSearch}
          onPickSuggestion={pickSuggest}
          onSubmitDriveFallback={() => void listing.submitDriveOrigin({ originText: listing.query.q })}
          shownCount={listing.shown.length}
          enableDriveTimes={enableDriveTimes}
          hasDriveOrigin={Boolean(listing.driveOrigin)}
          driveLoading={listing.driveLoading}
          geoLoading={listing.geoLoading}
          onLocateMe={listing.locateMe}
        />

        {hasPanelContent ? (
          <button
            ref={filtersPhoneBtnRef}
            type="button"
            data-ba-listing-filters-phone=""
            onClick={() => {
              setFiltersOpen(true)
              setStateMenuOpen(false)
              setSuggestOpen(false)
            }}
            aria-label={`Filters${phoneBadge ? `, ${phoneBadge} on` : ''}`}
            aria-haspopup="dialog"
            aria-expanded={filtersOpen}
            className="relative inline-flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-[#cfd6d2] bg-white text-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1 lg:hidden"
          >
            <FiltersIcon className="h-5 w-5" />
            {phoneBadge > 0 ? (
              <span className={`absolute -right-1.5 -top-1.5 ${LISTING_BADGE_CLASS}`}>{phoneBadge}</span>
            ) : null}
          </button>
        ) : null}
      </div>

      <div className="relative mt-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label={toolbarAriaLabel} role="toolbar">
          {hasPanelContent ? (
            <div ref={filtersWrapRef} className="relative hidden lg:block">
              <button
                ref={filtersDeskBtnRef}
                type="button"
                data-ba-listing-filters-btn=""
                onClick={() => {
                  setFiltersOpen((v) => !v)
                  setStateMenuOpen(false)
                  setSuggestOpen(false)
                }}
                aria-haspopup="dialog"
                aria-expanded={filtersOpen}
                className={`${LISTING_PLAIN_BTN} h-9 px-3.5 text-[13.5px] ${filtersOpen ? 'border-[#1c2520]' : ''}`}
              >
                <FiltersIcon /> Filters
                {desktopBadge > 0 ? <span className={LISTING_BADGE_CLASS}>{desktopBadge}</span> : null}
              </button>
              <ListingFilters {...filterPanelShared} open={filtersOpen && isDesktop} isDesktop={true} />
            </div>
          ) : null}

          {hasPanelContent && listing.quickChips.length > 0 ? (
            <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-[#dfe4e1] lg:block" />
          ) : null}

          {listing.quickChips.length > 0 ? (
            <>
              <button
                type="button"
                data-ba-listing-chip="all"
                aria-pressed={listing.query.has.length === 0}
                onClick={listing.clearFeatures}
                className={listing.query.has.length === 0 ? LISTING_CHIP_ON : LISTING_CHIP_OFF}
              >
                All
              </button>
              {listing.quickChips.map((chip) => {
                const on = listing.query.has.includes(chip.id)
                const count = listing.featureCounts[chip.id] ?? 0
                const disabled = !on && count === 0
                return (
                  <button
                    key={chip.id}
                    type="button"
                    data-ba-listing-chip={chip.id}
                    aria-pressed={on}
                    disabled={disabled}
                    onClick={() => listing.toggleFeature(chip.id)}
                    className={on ? LISTING_CHIP_ON : disabled ? LISTING_CHIP_DISABLED : LISTING_CHIP_OFF}
                  >
                    <span>{isDesktop ? chip.label : (chip.shortLabel ?? chip.label)}</span>
                    {showChipCounts ? (
                      <span
                        data-ba-listing-chip-count=""
                        className={`tabular-nums text-[13px] ${on ? 'text-white/80' : 'text-[#5b6660]'}`}
                      >
                        {count}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </>
          ) : null}

          {hasStateControl ? (
            <ListingStateMenu
              wrapRef={stateWrapRef}
              btnRef={stateBtnRef}
              open={stateMenuOpen}
              selectedState={listing.query.state}
              selectedLabel={selectedStateLabel}
              allCount={listing.allStatesCount}
              stateOptions={listing.stateOptions}
              regionOptions={listing.regionOptions}
              onToggleOpen={() => {
                setStateMenuOpen((v) => !v)
                setFiltersOpen(false)
                setSuggestOpen(false)
              }}
              onSelect={(key) => {
                listing.setStateKey(key)
                closeStateMenu(true)
              }}
            />
          ) : null}
        </div>
      </div>

      {hasPanelContent ? (
        <ListingFilters {...filterPanelShared} open={filtersOpen && !isDesktop} isDesktop={false} />
      ) : null}

      {listing.driveError ? (
        <p role="status" data-ba-listing-drive-error="" className="mt-2.5 text-[13.5px] text-[#5b6660]">
          {listing.driveError}
        </p>
      ) : null}

      <ListingResultBar
        sortId={`ba-sort-${uid}`}
        summary={listing.summary}
        driveOrigin={listing.driveOrigin}
        showSort={showSort}
        sort={listing.query.sort}
        sortOptions={sortOptions}
        onSortChange={listing.setSort}
        activeTags={listing.activeTags}
        hasAnyFilter={listing.hasAnyFilter}
        isModified={listing.isModified}
        onRemoveTag={listing.removeTag}
        onClearAll={listing.clearAll}
      />
    </div>
  )
}
