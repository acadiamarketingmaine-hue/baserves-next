/**
 * Pure derived-view helpers for useListing and ListingBar (quick chips,
 * filter groups, and active removable tags).
 */

import {
  countStates,
  offeredFeatures,
  stateNameFromKey,
  type ListingFeatureOption,
  type ListingItem,
  type ListingQuery,
  type ListingRegionOption,
  type ListingStateOption,
} from '@/lib/listing-filter'
import type { DriveOriginState } from './useDriveTimes'

export interface ActiveFilterTag {
  key: string
  kind: 'q' | 'state' | 'feature' | 'drive'
  value: string
  label: string
  ariaRemove: string
}

export interface FilterGroupSection {
  id: string
  label: string
  options: readonly ListingFeatureOption[]
}

export function deriveStateCounts(
  items: readonly ListingItem[],
  allItems: readonly ListingItem[] | undefined,
  activePool: readonly ListingItem[],
  query: ListingQuery,
  defaultsState: string,
  isWidened: boolean,
): { allCount: number; states: ListingStateOption[] } {
  if (!allItems || isWidened) return countStates(activePool, query)
  const baseCounts = countStates(allItems, query)
  const itemCounts = countStates(items, query)
  const itemCountBySlug = new Map(itemCounts.states.map((s) => [s.slug, s.count]))
  if (defaultsState) {
    const states = baseCounts.states.map((s) =>
      s.slug === defaultsState ? { ...s, count: itemCountBySlug.get(s.slug) ?? s.count } : s,
    )
    return { allCount: baseCounts.allCount, states }
  }
  const states = baseCounts.states.map((s) => ({ ...s, count: itemCountBySlug.get(s.slug) ?? 0 }))
  return { allCount: itemCounts.allCount, states }
}

export function deriveOfferedFeatureIds(
  basePool: readonly ListingItem[],
  featureIds: readonly string[],
  defaultHas: readonly string[],
): string[] {
  const narrowed = offeredFeatures(basePool, featureIds)
  const set = new Set(narrowed)
  for (const id of defaultHas) {
    if (featureIds.includes(id)) set.add(id)
  }
  return featureIds.filter((id) => set.has(id))
}

export function deriveQuickChips(
  offeredOptions: readonly ListingFeatureOption[],
  defaultHas: readonly string[],
  quickFeatureIds: readonly string[] | undefined,
  maxQuickChips: number,
): ListingFeatureOption[] {
  const cap = Math.max(1, Math.min(5, maxQuickChips))
  const byId = new Map(offeredOptions.map((f) => [f.id, f]))
  const picked: ListingFeatureOption[] = []
  const seen = new Set<string>()
  const add = (id: string) => {
    const opt = byId.get(id)
    if (opt && !seen.has(id)) {
      seen.add(id)
      picked.push(opt)
    }
  }
  for (const id of defaultHas) add(id)
  for (const id of quickFeatureIds ?? []) {
    if (picked.length >= cap) break
    add(id)
  }
  for (const opt of offeredOptions) {
    if (picked.length >= cap) break
    add(opt.id)
  }
  return picked.slice(0, cap)
}

export function buildFilterGroups(
  offered: readonly ListingFeatureOption[],
  featureGroups: ReadonlyArray<{ id: string; label: string }> | undefined,
  defaultGroupLabel: string,
): FilterGroupSection[] {
  if (offered.length === 0) return []
  if (!featureGroups || featureGroups.length === 0) {
    return [{ id: 'all', label: defaultGroupLabel, options: offered }]
  }
  const result: FilterGroupSection[] = []
  for (const g of featureGroups) {
    const opts = offered.filter((f) => f.group === g.id)
    if (opts.length > 0) result.push({ id: g.id, label: g.label, options: opts })
  }
  const groupedIds = new Set(result.flatMap((g) => g.options.map((o) => o.id)))
  const ungrouped = offered.filter((f) => !groupedIds.has(f.id))
  if (ungrouped.length > 0) {
    result.push({ id: 'other', label: defaultGroupLabel, options: ungrouped })
  }
  return result
}

export function deriveActiveTags(
  query: ListingQuery,
  driveOrigin: DriveOriginState | null,
  stateOptions: readonly ListingStateOption[],
  regions: readonly ListingRegionOption[] | undefined,
  featureLabels: Record<string, string>,
): ActiveFilterTag[] {
  const tags: ActiveFilterTag[] = []
  const trimmedQ = query.q.trim()
  if (trimmedQ) {
    tags.push({
      key: 'q',
      kind: 'q',
      value: trimmedQ,
      label: `"${trimmedQ}"`,
      ariaRemove: `Remove search "${trimmedQ}"`,
    })
  }
  if (driveOrigin) {
    tags.push({
      key: 'drive',
      kind: 'drive',
      value: driveOrigin.shortLabel,
      label: `Near ${driveOrigin.shortLabel}`,
      ariaRemove: `Clear drive times from ${driveOrigin.shortLabel}`,
    })
  }
  if (query.state) {
    let label = stateOptions.find((s) => s.slug === query.state)?.name ?? stateNameFromKey(query.state)
    if (query.state.startsWith('region:')) {
      const rid = query.state.slice('region:'.length)
      label = regions?.find((r) => r.id === rid)?.label ?? label
    }
    tags.push({
      key: `state:${query.state}`,
      kind: 'state',
      value: query.state,
      label,
      ariaRemove: `Remove ${label} filter`,
    })
  }
  for (const id of query.has) {
    const label = featureLabels[id] ?? id
    tags.push({
      key: `has:${id}`,
      kind: 'feature',
      value: id,
      label,
      ariaRemove: `Remove ${label} filter`,
    })
  }
  return tags
}
