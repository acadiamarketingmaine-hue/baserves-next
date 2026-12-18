/**
 * Pure, generic search, filter, count, sort, URL and summary logic for every
 * searchable list on baserves.com (places, experiences, guides, rates, rest
 * areas, openings).
 *
 * PURE: zero React, zero Next (tests load this file directly).
 */

import {
  breaksPresetQuery,
  buildListingUrl,
  formatResultSummary as formatSummaryCore,
  isQueryModified,
  normalizeStateKey,
  parseListingQuery,
  stateCodeFromKey,
  stateNameFromKey,
  toStateSlug,
  type ResultSummaryOptions,
} from './listing-url.ts'

export {
  breaksPresetQuery,
  buildListingUrl,
  isQueryModified,
  normalizeStateKey,
  parseListingQuery,
  stateCodeFromKey,
  stateNameFromKey,
  toStateSlug,
  type ResultSummaryOptions,
}

export type ListingSort = 'featured' | 'az' | 'state' | 'nearest'

export interface ListingQuery {
  q: string
  /** '' for all states, a lowercase state slug ('michigan'), or 'region:<id>'. */
  state: string
  /** Feature / tag IDs (AND-combined). */
  has: string[]
  sort: ListingSort
}

export interface ListingStateRef {
  code: string
  name: string
  slug?: string
}

export interface ListingRegionOption {
  id: string
  label: string
  states: readonly string[]
}

export interface ListingFeatureOption {
  id: string
  label: string
  shortLabel?: string
  group?: string
}

export interface ListingStateOption {
  slug: string
  code: string
  name: string
  count: number
}

export interface ListingItem {
  id: string
  name: string
  subtitle?: string
  stateCode?: string
  stateName?: string
  stateSlug?: string
  states?: readonly ListingStateRef[]
  region?: string
  features: readonly string[]
  searchText: readonly string[]
  exactTerms?: readonly string[]
  order?: number
  driveTimeId?: string
}

export interface DriveTimeInfo {
  durationMinutes: number
  durationText: string
  distanceMiles: number
  distanceText: string
  estimated: boolean
}

export type DriveTimeMap = Record<string, DriveTimeInfo>

export const EMPTY_LISTING_QUERY: ListingQuery = {
  q: '',
  state: '',
  has: [],
  sort: 'featured',
}

export function normalizeSearchText(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
}

export function tokenizeSearch(raw: string): string[] {
  const norm = normalizeSearchText(raw)
  return norm ? norm.split(/[^a-z0-9]+/).filter(Boolean) : []
}

export function getItemStates(item: ListingItem): Array<{ code: string; name: string; slug: string }> {
  const out: Array<{ code: string; name: string; slug: string }> = []
  const seen = new Set<string>()
  const push = (codeRaw?: string, nameRaw?: string, slugRaw?: string) => {
    const name = nameRaw || (codeRaw ? stateNameFromKey(codeRaw) : '')
    const code = (codeRaw || stateCodeFromKey(name)).toUpperCase()
    const slug = slugRaw || (name ? toStateSlug(name) : code ? toStateSlug(stateNameFromKey(code)) : '')
    if (!slug || seen.has(slug)) return
    seen.add(slug)
    out.push({ code, name: name || slug, slug })
  }
  if (item.stateCode || item.stateName || item.stateSlug) {
    push(item.stateCode, item.stateName, item.stateSlug)
  }
  if (item.states) {
    for (const s of item.states) push(s.code, s.name, s.slug)
  }
  return out
}

function stripStateCodeSuffix(text: string, stateCodes: readonly string[]): string {
  if (!text || stateCodes.length === 0) return text
  const escaped = stateCodes.filter(Boolean).map((c) => c.toUpperCase()).join('|')
  if (!escaped) return text
  return text.replace(new RegExp(`(?:,\\s*|·\\s*|\\|\\s*)\\b(?:${escaped})\\b`, 'g'), ' ')
}

/**
 * Every typed word must match the start of a word in prefix fields OR match a
 * whole word in exactTerms (such as two-letter state codes).
 */
export function matchesSearch(item: ListingItem, query: string): boolean {
  const words = tokenizeSearch(query)
  if (words.length === 0) return true

  const states = getItemStates(item)
  const codes = states.map((s) => s.code).filter(Boolean)
  const prefixWords: string[] = [
    ...tokenizeSearch(item.name),
    ...(item.subtitle ? tokenizeSearch(stripStateCodeSuffix(item.subtitle, codes)) : []),
    ...states.flatMap((s) => tokenizeSearch(s.name)),
    ...item.searchText.flatMap((s) => tokenizeSearch(stripStateCodeSuffix(s, codes))),
  ]

  const exactWords = new Set<string>([
    ...states.flatMap((s) => (s.code ? tokenizeSearch(s.code) : [])),
    ...(item.exactTerms ? item.exactTerms.flatMap(tokenizeSearch) : []),
  ])

  return words.every((w) => prefixWords.some((pw) => pw.startsWith(w)) || exactWords.has(w))
}

export function matchesState(
  item: ListingItem,
  stateKey: string,
  regions?: readonly ListingRegionOption[],
): boolean {
  const key = normalizeStateKey(stateKey, regions)
  if (!key) return true
  const states = getItemStates(item)
  if (key.startsWith('region:')) {
    const regionId = key.slice('region:'.length)
    if (item.region && item.region.toLowerCase() === regionId) return true
    const region = regions?.find((r) => r.id.toLowerCase() === regionId)
    if (!region) return false
    const regionSlugs = new Set(region.states.map((s) => normalizeStateKey(s)))
    return states.some((s) => regionSlugs.has(s.slug))
  }
  return states.some((s) => s.slug === key)
}

export function matchesListingItem(
  item: ListingItem,
  query: ListingQuery,
  regions?: readonly ListingRegionOption[],
): boolean {
  if (!matchesState(item, query.state, regions)) return false
  if (query.has.length > 0 && !query.has.every((f) => item.features.includes(f))) return false
  return matchesSearch(item, query.q)
}

export function sortListing<T extends ListingItem>(
  items: readonly T[],
  sort: ListingSort,
  driveTimes?: DriveTimeMap,
): T[] {
  const indexed = items.map((item, idx) => ({ item, idx }))
  if (sort === 'az') {
    indexed.sort((a, b) => a.item.name.localeCompare(b.item.name) || a.idx - b.idx)
  } else if (sort === 'state') {
    indexed.sort((a, b) => {
      const sa = getItemStates(a.item)[0]?.name ?? ''
      const sb = getItemStates(b.item)[0]?.name ?? ''
      return sa.localeCompare(sb) || a.item.name.localeCompare(b.item.name) || a.idx - b.idx
    })
  } else if (sort === 'nearest' && driveTimes && Object.keys(driveTimes).length > 0) {
    indexed.sort((a, b) => {
      const da = driveTimes[a.item.driveTimeId ?? a.item.id]?.durationMinutes ?? Number.POSITIVE_INFINITY
      const db = driveTimes[b.item.driveTimeId ?? b.item.id]?.durationMinutes ?? Number.POSITIVE_INFINITY
      return da !== db ? da - db : a.item.name.localeCompare(b.item.name) || a.idx - b.idx
    })
  } else {
    indexed.sort((a, b) => (a.item.order ?? a.idx) - (b.item.order ?? b.idx))
  }
  return indexed.map((entry) => entry.item)
}

export function filterListing<T extends ListingItem>(
  items: readonly T[],
  query: ListingQuery,
  opts: { regions?: readonly ListingRegionOption[]; driveTimes?: DriveTimeMap } = {},
): T[] {
  const matched = items.filter((item) => matchesListingItem(item, query, opts.regions))
  return sortListing(matched, query.sort, opts.driveTimes)
}

export function offeredFeatures(items: readonly ListingItem[], featureIds: readonly string[]): string[] {
  if (items.length <= 1) return []
  return featureIds.filter((id) => {
    let count = 0
    for (const item of items) {
      if (item.features.includes(id)) count += 1
    }
    return count >= 1 && count < items.length
  })
}

export function countFeatures(
  items: readonly ListingItem[],
  query: ListingQuery,
  featureIds: readonly string[],
  regions?: readonly ListingRegionOption[],
): Record<string, number> {
  const out: Record<string, number> = {}
  for (const id of featureIds) {
    const nextHas = query.has.includes(id) ? query.has : [...query.has, id]
    let count = 0
    for (const item of items) {
      if (matchesListingItem(item, { ...query, has: nextHas }, regions)) count += 1
    }
    out[id] = count
  }
  return out
}

export function countStates(
  items: readonly ListingItem[],
  query: ListingQuery,
): { allCount: number; states: ListingStateOption[] } {
  const map = new Map<string, ListingStateOption>()
  for (const item of items) {
    for (const s of getItemStates(item)) {
      if (!map.has(s.slug)) {
        map.set(s.slug, { slug: s.slug, code: s.code, name: s.name, count: 0 })
      }
    }
  }
  const withoutState: ListingQuery = { ...query, state: '' }
  let allCount = 0
  for (const item of items) {
    if (!matchesListingItem(item, withoutState)) continue
    allCount += 1
    for (const s of getItemStates(item)) {
      const entry = map.get(s.slug)
      if (entry) entry.count += 1
    }
  }
  return { allCount, states: Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name)) }
}

export function countRegions(
  items: readonly ListingItem[],
  query: ListingQuery,
  regions: readonly ListingRegionOption[],
): Array<ListingRegionOption & { count: number }> {
  return regions.map((r) => {
    let count = 0
    for (const item of items) {
      if (matchesListingItem(item, { ...query, state: `region:${r.id}` }, regions)) count += 1
    }
    return { ...r, count }
  })
}

export function buildSuggestions<T extends ListingItem>(
  items: readonly T[],
  q: string,
  limit = 5,
): T[] {
  const words = tokenizeSearch(q)
  if (words.length === 0) return []
  const matches = items.filter((item) => matchesSearch(item, q))
  matches.sort((a, b) => {
    const aName = tokenizeSearch(a.name)
    const bName = tokenizeSearch(b.name)
    const aStarts = words.every((w) => aName.some((nw) => nw.startsWith(w))) ? 0 : 1
    const bStarts = words.every((w) => bName.some((nw) => nw.startsWith(w))) ? 0 : 1
    return aStarts !== bStarts ? aStarts - bStarts : (a.order ?? 0) - (b.order ?? 0)
  })
  return matches.slice(0, limit)
}

export function formatResultSummary(
  shown: readonly ListingItem[],
  query: ListingQuery,
  opts: ResultSummaryOptions = {},
): string {
  return formatSummaryCore(shown, query, getItemStates, opts)
}
