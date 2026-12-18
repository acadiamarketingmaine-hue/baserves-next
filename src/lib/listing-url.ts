/**
 * Pure state-key normalization, URL read/write, and plain-English result
 * wording for listing-filter.ts.
 * PURE: zero React, zero Next, relative .ts imports only.
 */

import type {
  ListingItem,
  ListingQuery,
  ListingRegionOption,
  ListingSort,
} from './listing-filter.ts'

const US_STATES_BY_CODE: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia',
  FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana',
  ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada',
  NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
}

const US_CODE_BY_SLUG: Record<string, string> = {}
const US_NAME_BY_SLUG: Record<string, string> = {}
for (const [code, name] of Object.entries(US_STATES_BY_CODE)) {
  const slug = toStateSlug(name)
  US_CODE_BY_SLUG[slug] = code
  US_NAME_BY_SLUG[slug] = name
}

export function toStateSlug(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function stateNameFromKey(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  const upper = trimmed.toUpperCase()
  if (US_STATES_BY_CODE[upper]) return US_STATES_BY_CODE[upper]
  return US_NAME_BY_SLUG[toStateSlug(trimmed)] ?? trimmed
}

export function stateCodeFromKey(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  const upper = trimmed.toUpperCase()
  if (US_STATES_BY_CODE[upper]) return upper
  return US_CODE_BY_SLUG[toStateSlug(trimmed)] ?? ''
}

export function normalizeStateKey(
  raw: string | null | undefined,
  regions?: readonly ListingRegionOption[],
): string {
  const trimmed = (raw ?? '').trim()
  if (!trimmed) return ''
  const lower = trimmed.toLowerCase()
  if (lower === 'all') return ''
  if (lower.startsWith('region:')) {
    const id = lower.slice('region:'.length)
    return !regions || regions.some((r) => r.id.toLowerCase() === id) ? `region:${id}` : ''
  }
  const upper = trimmed.toUpperCase()
  if (US_STATES_BY_CODE[upper]) return toStateSlug(US_STATES_BY_CODE[upper])
  return toStateSlug(trimmed)
}

export function normalizeHasList(list: readonly string[] | undefined): string[] {
  if (!list || list.length === 0) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of list) {
    const id = raw.trim().toLowerCase()
    if (!id || id === 'none' || seen.has(id)) continue
    seen.add(id)
    out.push(id)
  }
  return out
}

const VALID_SORTS = new Set<ListingSort>(['featured', 'az', 'state', 'nearest'])

export function parseListingQuery(
  search: string,
  defaults: Partial<ListingQuery> = {},
  regions?: readonly ListingRegionOption[],
): ListingQuery {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const defaultState = normalizeStateKey(defaults.state ?? '', regions)
  const defaultHas = normalizeHasList(defaults.has)
  const defaultSort: ListingSort =
    defaults.sort && VALID_SORTS.has(defaults.sort) ? defaults.sort : 'featured'

  const q = params.has('q') ? (params.get('q') ?? '').trim() : (defaults.q ?? '').trim()
  const state = params.has('state') ? normalizeStateKey(params.get('state'), regions) : defaultState

  let has = defaultHas
  if (params.has('has')) {
    const rawHas = (params.get('has') ?? '').trim()
    has = rawHas === '' || rawHas.toLowerCase() === 'none' ? [] : normalizeHasList(rawHas.split(','))
  }

  let sort: ListingSort = defaultSort
  if (params.has('sort')) {
    const rawSort = (params.get('sort') ?? '').trim().toLowerCase() as ListingSort
    if (VALID_SORTS.has(rawSort)) sort = rawSort
  }

  return { q, state, has, sort }
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  const sb = new Set(b)
  return a.every((v) => sb.has(v))
}

export function buildListingUrl(
  currentUrl: string,
  query: ListingQuery,
  defaults: Partial<ListingQuery> = {},
): string {
  const hashIdx = currentUrl.indexOf('#')
  const hash = hashIdx >= 0 ? currentUrl.slice(hashIdx) : ''
  const withoutHash = hashIdx >= 0 ? currentUrl.slice(0, hashIdx) : currentUrl
  const qIdx = withoutHash.indexOf('?')
  const pathname = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash
  const params = new URLSearchParams(qIdx >= 0 ? withoutHash.slice(qIdx + 1) : '')

  const defaultQ = (defaults.q ?? '').trim()
  const defaultState = normalizeStateKey(defaults.state ?? '')
  const defaultHas = normalizeHasList(defaults.has)
  const defaultSort: ListingSort = defaults.sort ?? 'featured'

  const q = query.q.trim()
  if (q !== defaultQ && q) params.set('q', q)
  else params.delete('q')

  const state = normalizeStateKey(query.state)
  if (state !== defaultState) params.set('state', state || 'all')
  else params.delete('state')

  const has = normalizeHasList(query.has)
  if (!sameStringSet(has, defaultHas)) params.set('has', has.length > 0 ? has.join(',') : 'none')
  else params.delete('has')

  const sort = query.sort === 'nearest' ? defaultSort : query.sort
  if (sort !== defaultSort) params.set('sort', sort)
  else params.delete('sort')

  const qs = params
    .toString()
    .replace(/(^|&)has=([^&]*)/, (_, pre: string, val: string) => `${pre}has=${val.replace(/%2C/gi, ',')}`)
  return `${pathname}${qs ? `?${qs}` : ''}${hash}`
}

export function isQueryModified(
  query: ListingQuery,
  defaults: Partial<ListingQuery> = {},
): boolean {
  const dq = (defaults.q ?? '').trim()
  const ds = normalizeStateKey(defaults.state ?? '')
  const dh = normalizeHasList(defaults.has)
  const dsort = defaults.sort ?? 'featured'
  return (
    query.q.trim() !== dq ||
    normalizeStateKey(query.state) !== ds ||
    !sameStringSet(normalizeHasList(query.has), dh) ||
    query.sort !== dsort
  )
}

/**
 * True when the visitor has stepped outside a preset page's starting slice
 * (changed away from a preset state, or turned off a preset feature).
 */
export function breaksPresetQuery(
  query: ListingQuery,
  defaults: Partial<ListingQuery> = {},
): boolean {
  const ds = normalizeStateKey(defaults.state ?? '')
  if (ds && normalizeStateKey(query.state) !== ds) return true
  const dh = normalizeHasList(defaults.has)
  if (dh.length > 0) {
    const active = new Set(normalizeHasList(query.has))
    if (!dh.every((f) => active.has(f))) return true
  }
  return false
}

function joinFeatureLabels(labels: readonly string[]): string {
  const lower = labels.map((l) => l.toLowerCase())
  if (lower.length === 0) return ''
  if (lower.length === 1) return lower[0]
  if (lower.length === 2) return `${lower[0]} and ${lower[1]}`
  return `${lower.slice(0, -1).join(', ')}, and ${lower[lower.length - 1]}`
}

export interface ResultSummaryOptions {
  noun?: [string, string]
  featureLabels?: Record<string, string>
  regions?: readonly ListingRegionOption[]
  stateNames?: Record<string, string>
}

export function formatResultSummary(
  shown: readonly ListingItem[],
  query: ListingQuery,
  getStates: (item: ListingItem) => Array<{ slug: string }>,
  opts: ResultSummaryOptions = {},
): string {
  const [singular, plural] = opts.noun ?? ['place', 'places']
  const n = shown.length
  const unit = n === 1 ? singular : plural
  const q = query.q.trim()

  let where = ''
  if (query.state) {
    if (query.state.startsWith('region:')) {
      const id = query.state.slice('region:'.length)
      const region = opts.regions?.find((r) => r.id === id)
      where = region ? ` in ${region.label}` : ''
    } else {
      const label = opts.stateNames?.[query.state] ?? stateNameFromKey(query.state)
      where = label ? ` in ${label}` : ''
    }
  }

  const featureText =
    query.has.length > 0
      ? ` with ${joinFeatureLabels(query.has.map((id) => opts.featureLabels?.[id] ?? id))}`
      : ''

  if (q) {
    return n === 0
      ? `No ${plural}${where}${featureText} match "${q}"`
      : `${n} ${unit}${where}${featureText} match "${q}"`
  }
  if (n === 0) return `No ${plural}${where}${featureText}`
  if (where || featureText) return `${n} ${unit}${where}${featureText}`

  const distinctStates = new Set<string>()
  for (const item of shown) {
    for (const s of getStates(item)) distinctStates.add(s.slug)
  }
  if (distinctStates.size > 1) return `${n} ${unit} in ${distinctStates.size} states`
  if (distinctStates.size === 1) {
    const onlySlug = Array.from(distinctStates)[0]
    const label = opts.stateNames?.[onlySlug] ?? stateNameFromKey(onlySlug)
    if (label) return `${n} ${unit} in ${label}`
  }
  return `${n} ${unit}`
}
