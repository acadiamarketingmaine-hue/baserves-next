'use client'

/**
 * Shared state, filtering, dynamic counts, suggestions, drive-times and URL
 * synchronization hook for ListingBar and PlaceListing.
 *
 * Uses window.location.search + history.replaceState + popstate so server
 * pages stay statically renderable.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  EMPTY_LISTING_QUERY,
  breaksPresetQuery,
  buildListingUrl,
  buildSuggestions,
  countFeatures,
  countRegions,
  filterListing,
  formatResultSummary,
  isQueryModified,
  normalizeStateKey,
  parseListingQuery,
  type DriveTimeMap,
  type ListingFeatureOption,
  type ListingItem,
  type ListingQuery,
  type ListingRegionOption,
  type ListingSort,
  type ListingStateOption,
} from '@/lib/listing-filter'
import {
  deriveActiveTags,
  deriveOfferedFeatureIds,
  deriveQuickChips,
  deriveStateCounts,
  type ActiveFilterTag,
} from './listing-derived'
import { useDriveTimes, type DriveOriginState } from './useDriveTimes'

export type { ActiveFilterTag }

export interface UseListingOptions<T extends ListingItem> {
  items: readonly T[]
  allItems?: readonly T[]
  features: readonly ListingFeatureOption[]
  quickFeatureIds?: readonly string[]
  maxQuickChips?: number
  regions?: readonly ListingRegionOption[]
  defaults?: Partial<ListingQuery>
  syncUrl?: boolean
  enableDriveTimes?: boolean
  includeRestAreas?: boolean
  noun?: [string, string]
}

export interface UseListingReturn<T extends ListingItem> {
  query: ListingQuery
  defaults: ListingQuery
  inputText: string
  setInputText: (next: string) => void
  shown: T[]
  totalBaseCount: number
  isModified: boolean
  hasAnyFilter: boolean
  offeredFeatureOptions: ListingFeatureOption[]
  quickChips: ListingFeatureOption[]
  featureCounts: Record<string, number>
  stateOptions: ListingStateOption[]
  allStatesCount: number
  regionOptions: Array<ListingRegionOption & { count: number }>
  suggestions: T[]
  activeTags: ActiveFilterTag[]
  activeFilterCount: number
  desktopFilterCount: number
  summary: string
  filterResetKey: string
  driveOrigin: DriveOriginState | null
  driveTimesById: DriveTimeMap
  driveLoading: boolean
  geoLoading: boolean
  driveError: string | null
  toggleFeature: (id: string) => void
  clearFeatures: () => void
  setStateKey: (stateKey: string) => void
  setSort: (sort: ListingSort) => void
  setQuery: (next: Partial<ListingQuery>) => void
  pickItemSuggestion: (item: T) => void
  submitDriveOrigin: (params: { originText?: string; originLat?: number; originLng?: number }) => Promise<boolean>
  locateMe: () => void
  clearSearch: () => void
  clearDriveTimes: () => void
  removeTag: (tag: ActiveFilterTag) => void
  clearAll: () => void
}

export function useListing<T extends ListingItem>(opts: UseListingOptions<T>): UseListingReturn<T> {
  const {
    items,
    allItems,
    features,
    quickFeatureIds,
    maxQuickChips = 4,
    regions,
    defaults: rawDefaults,
    syncUrl = false,
    enableDriveTimes = false,
    includeRestAreas = false,
    noun = ['place', 'places'],
  } = opts

  const defaultHasKey = (rawDefaults?.has ?? []).join(',')
  const defaults = useMemo<ListingQuery>(
    () => ({
      q: (rawDefaults?.q ?? '').trim(),
      state: normalizeStateKey(rawDefaults?.state ?? '', regions),
      has: defaultHasKey ? defaultHasKey.split(',') : [],
      sort: rawDefaults?.sort ?? 'featured',
    }),
    [rawDefaults?.q, rawDefaults?.state, defaultHasKey, rawDefaults?.sort, regions],
  )

  const [query, setQueryState] = useState<ListingQuery>(defaults)
  const [inputText, setInputTextState] = useState<string>(defaults.q)
  const [urlHydrated, setUrlHydrated] = useState<boolean>(!syncUrl)

  const drive = useDriveTimes({
    includeRestAreas,
    onSuccess: (origin) => {
      setInputTextState(origin.shortLabel)
      setQueryState((prev) => ({ ...prev, q: '', sort: 'nearest' }))
    },
  })

  // Sync from URL once after load + keep in sync on Back / Forward.
  useEffect(() => {
    if (!syncUrl || typeof window === 'undefined') {
      setUrlHydrated(true)
      return
    }
    const readFromLocation = () => {
      const search = window.location.search
      const params = new URLSearchParams(search)
      const hasManaged = params.has('q') || params.has('state') || params.has('has') || params.has('sort')
      if (!hasManaged) {
        setQueryState(defaults)
        setInputTextState(defaults.q)
        return
      }
      const parsed = parseListingQuery(search, defaults, regions)
      if (parsed.sort === 'nearest' && !drive.origin) parsed.sort = defaults.sort
      setQueryState(parsed)
      setInputTextState(parsed.q)
    }

    readFromLocation()
    setUrlHydrated(true)

    const onPop = () => readFromLocation()
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncUrl, defaults, regions])

  // Write URL via history.replaceState preserving unrelated params and #hash.
  useEffect(() => {
    if (!syncUrl || !urlHydrated || typeof window === 'undefined') return
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    const next = buildListingUrl(current, query, defaults)
    if (next !== current) {
      window.history.replaceState(window.history.state, '', next)
    }
  }, [syncUrl, urlHydrated, query, defaults])

  const basePool = allItems ?? items
  const isWidened = Boolean(allItems) && breaksPresetQuery(query, defaults)
  const activePool = isWidened && allItems ? allItems : items
  const isModified = useMemo(
    () => isQueryModified(query, defaults) || Boolean(drive.origin),
    [query, defaults, drive.origin],
  )

  const shown = useMemo(
    () => (!isModified && allItems ? [...items] : filterListing(activePool, query, { regions, driveTimes: drive.byId })),
    [isModified, allItems, items, activePool, query, regions, drive.byId],
  )

  const featureIds = useMemo(() => features.map((f) => f.id), [features])
  const offeredIds = useMemo(
    () => deriveOfferedFeatureIds(basePool, featureIds, defaults.has),
    [basePool, featureIds, defaults.has],
  )
  const offeredFeatureOptions = useMemo(
    () => features.filter((f) => offeredIds.includes(f.id)),
    [features, offeredIds],
  )
  const quickChips = useMemo(
    () => deriveQuickChips(offeredFeatureOptions, defaults.has, quickFeatureIds, maxQuickChips),
    [offeredFeatureOptions, defaults.has, quickFeatureIds, maxQuickChips],
  )
  const featureCounts = useMemo(
    () => countFeatures(activePool, query, offeredIds, regions),
    [activePool, query, offeredIds, regions],
  )
  const { allCount: allStatesCount, states: stateOptions } = useMemo(
    () => deriveStateCounts(items, allItems, activePool, query, defaults.state, isWidened),
    [items, allItems, activePool, query, defaults.state, isWidened],
  )
  const regionOptions = useMemo(() => {
    if (!regions || regions.length === 0) return []
    const pool = allItems && !isWidened && defaults.state ? allItems : activePool
    return countRegions(pool, query, regions)
  }, [allItems, isWidened, defaults.state, activePool, query, regions])

  const featureLabels = useMemo(() => {
    const map: Record<string, string> = {}
    for (const f of features) map[f.id] = f.label
    return map
  }, [features])

  const stateNames = useMemo(() => {
    const map: Record<string, string> = {}
    for (const s of stateOptions) map[s.slug] = s.name
    return map
  }, [stateOptions])

  const suggestions = useMemo(
    () => (query.q ? buildSuggestions(activePool, query.q, 5) : []),
    [activePool, query.q],
  )
  const summary = useMemo(
    () => formatResultSummary(shown, query, { noun, featureLabels, regions, stateNames }),
    [shown, query, noun, featureLabels, regions, stateNames],
  )
  const activeTags = useMemo(
    () => deriveActiveTags(query, drive.origin, stateOptions, regions, featureLabels),
    [query, drive.origin, stateOptions, regions, featureLabels],
  )

  const activeFilterCount = (query.state ? 1 : 0) + query.has.length + (drive.origin ? 1 : 0)
  const desktopFilterCount = (query.state ? 1 : 0) + query.has.length
  const hasAnyFilter = activeTags.length > 0 || isModified

  const setInputText = useCallback(
    (next: string) => {
      setInputTextState(next)
      drive.clearError()
      if (drive.origin && next !== drive.origin.shortLabel) {
        drive.clear()
        setQueryState((prev) => ({
          ...prev,
          q: next.trim(),
          sort: prev.sort === 'nearest' ? defaults.sort : prev.sort,
        }))
        return
      }
      setQueryState((prev) => ({ ...prev, q: next.trim() }))
    },
    [drive, defaults.sort],
  )

  const toggleFeature = useCallback((id: string) => {
    setQueryState((prev) => ({
      ...prev,
      has: prev.has.includes(id) ? prev.has.filter((f) => f !== id) : [...prev.has, id],
    }))
  }, [])

  const clearFeatures = useCallback(() => {
    setQueryState((prev) => ({ ...prev, has: [] }))
  }, [])

  const setStateKey = useCallback(
    (stateKey: string) => {
      setQueryState((prev) => ({ ...prev, state: normalizeStateKey(stateKey, regions) }))
    },
    [regions],
  )

  const setSort = useCallback((sort: ListingSort) => {
    setQueryState((prev) => ({ ...prev, sort }))
  }, [])

  const setQuery = useCallback(
    (patch: Partial<ListingQuery>) => {
      if (patch.q !== undefined) setInputTextState(patch.q)
      setQueryState((prev) => ({
        ...prev,
        ...patch,
        ...(patch.state !== undefined ? { state: normalizeStateKey(patch.state, regions) } : {}),
      }))
    },
    [regions],
  )

  const pickItemSuggestion = useCallback(
    (item: T) => {
      if (drive.origin) drive.clear()
      setInputTextState(item.name)
      setQueryState((prev) => ({
        ...prev,
        q: item.name,
        sort: prev.sort === 'nearest' ? defaults.sort : prev.sort,
      }))
    },
    [drive, defaults.sort],
  )

  const clearDriveTimes = useCallback(() => {
    const wasOrigin = drive.origin?.shortLabel
    drive.clear()
    if (wasOrigin && inputText === wasOrigin) setInputTextState('')
    setQueryState((prev) => ({
      ...prev,
      sort: prev.sort === 'nearest' ? defaults.sort : prev.sort,
    }))
  }, [drive, inputText, defaults.sort])

  const clearSearch = useCallback(() => {
    setInputTextState('')
    drive.clearError()
    if (drive.origin) {
      drive.clear()
      setQueryState((prev) => ({
        ...prev,
        q: '',
        sort: prev.sort === 'nearest' ? defaults.sort : prev.sort,
      }))
    } else {
      setQueryState((prev) => ({ ...prev, q: '' }))
    }
  }, [drive, defaults.sort])

  const removeTag = useCallback(
    (tag: ActiveFilterTag) => {
      if (tag.kind === 'q') clearSearch()
      else if (tag.kind === 'drive') clearDriveTimes()
      else if (tag.kind === 'state') setStateKey('')
      else if (tag.kind === 'feature') toggleFeature(tag.value)
    },
    [clearSearch, clearDriveTimes, setStateKey, toggleFeature],
  )

  const clearAll = useCallback(() => {
    drive.clear()
    setInputTextState(defaults.q)
    setQueryState({ ...EMPTY_LISTING_QUERY, ...defaults, has: [...defaults.has] })
  }, [drive, defaults])

  const filterResetKey = `${query.q}|${query.state}|${query.has.join(',')}|${query.sort}|${drive.origin?.shortLabel ?? ''}`

  return {
    query,
    defaults,
    inputText,
    setInputText,
    shown,
    totalBaseCount: activePool.length,
    isModified,
    hasAnyFilter,
    offeredFeatureOptions,
    quickChips,
    featureCounts,
    stateOptions,
    allStatesCount,
    regionOptions,
    suggestions,
    activeTags,
    activeFilterCount,
    desktopFilterCount,
    summary,
    filterResetKey,
    driveOrigin: drive.origin,
    driveTimesById: drive.byId,
    driveLoading: enableDriveTimes ? drive.loading : false,
    geoLoading: enableDriveTimes ? drive.geoLoading : false,
    driveError: enableDriveTimes ? drive.error : null,
    toggleFeature,
    clearFeatures,
    setStateKey,
    setSort,
    setQuery,
    pickItemSuggestion,
    submitDriveOrigin: drive.submitOrigin,
    locateMe: drive.locateMe,
    clearSearch,
    clearDriveTimes,
    removeTag,
    clearAll,
  }
}
