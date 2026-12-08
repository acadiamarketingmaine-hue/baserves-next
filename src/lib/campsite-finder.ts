/**
 * Logic for the home page "Plan Your Stay" finder (src/components/home/CampsiteFinder.tsx).
 *
 * PURE: no imports (tests load this file directly).
 *
 * Every place and every amenity tag comes from the two lists BA Services
 * already publishes on the home page (`statesData` and `allLocations` in
 * HomeClient.tsx). Nothing is invented: a place only matches an amenity when
 * its own published list says so, and an amenity that fewer than two places
 * list is not offered as a filter, because "no match" would then say more about
 * the tagging than about the park.
 */

export interface FinderProperty {
  name: string
  tagline: string
  location: string
  stats: Record<string, string | undefined>
  activities: string[]
  href: string
  image: string
}

export interface FinderState {
  name: string
  properties: FinderProperty[]
}

export interface FinderLocation {
  /** `experiences/clear-creek-recreation-area` (no leading slash). */
  slug: string
  features: string[]
}

export type FacetId =
  | 'camping'
  | 'rv'
  | 'cabins'
  | 'group'
  | 'swimming'
  | 'fishing'
  | 'boating'
  | 'paddling'
  | 'hiking'

interface FacetDef {
  id: FacetId
  label: string
  /** Receives the place's lower-cased published tags (activities + features), its stats and its tagline. */
  match: (tags: string[], stats: Record<string, string | undefined>, tagline: string) => boolean
}

const has = (tags: string[], re: RegExp) => tags.some((t) => re.test(t))

/** Fixed display order. */
export const FACETS: readonly FacetDef[] = [
  // "Group camping" is its own filter so a retreat centre does not answer a
  // "Camping" (campsites) search.
  // Burlingame lists no "Camping" tag but its own tagline and stats say 755 campsites.
  {
    id: 'camping',
    label: 'Campsites',
    match: (t, s, line) =>
      t.some((x) => /camping/.test(x) && x !== 'group camping') || 'campsites' in s || /campsites/i.test(line),
  },
  { id: 'rv', label: 'RV & hookups', match: (t) => has(t, /\brv\b|hookup/) },
  { id: 'cabins', label: 'Cabins', match: (t, s) => has(t, /cabin/) || 'cabins' in s },
  { id: 'group', label: 'Group camping', match: (t) => t.includes('group camping') },
  { id: 'swimming', label: 'Swimming', match: (t) => has(t, /swimming/) },
  { id: 'fishing', label: 'Fishing', match: (t) => has(t, /fishing/) },
  { id: 'boating', label: 'Boating & boat ramps', match: (t) => has(t, /boating|boat ramp/) },
  { id: 'paddling', label: 'Kayak & watercraft', match: (t) => has(t, /kayak|watercraft|float trip/) },
  { id: 'hiking', label: 'Hiking', match: (t) => has(t, /hik|trail/) },
]

export interface FinderPlace {
  id: string
  name: string
  tagline: string
  location: string
  state: string
  href: string
  image: string
  facets: FacetId[]
}

/** National-forest hub pages (`/bankhead-national-forest`): not campsites themselves. */
export function isForestHub(href: string): boolean {
  return /^\/[a-z-]+-national-forest$/.test(href)
}

export function buildPlaces(states: FinderState[], locations: FinderLocation[]): FinderPlace[] {
  const featuresByHref = new Map<string, string[]>()
  for (const l of locations) featuresByHref.set('/' + l.slug.replace(/^\//, ''), l.features)

  const out: FinderPlace[] = []
  for (const state of states) {
    for (const p of state.properties) {
      if (isForestHub(p.href)) continue
      const tags = [...p.activities, ...(featuresByHref.get(p.href) ?? [])].map((t) => t.toLowerCase())
      out.push({
        id: p.href,
        name: p.name,
        tagline: p.tagline,
        location: p.location,
        state: state.name,
        href: p.href,
        image: p.image,
        facets: FACETS.filter((f) => f.match(tags, p.stats, p.tagline)).map((f) => f.id),
      })
    }
  }
  return out
}

/** Facets listed by at least two places: the only ones offered as filters. */
export function offeredFacets(places: FinderPlace[]): FacetId[] {
  return FACETS.filter((f) => places.filter((p) => p.facets.includes(f.id)).length >= 2).map((f) => f.id)
}

export interface FinderQuery {
  /** A state name, or 'all'. */
  state: string
  facets: FacetId[]
}

export function filterPlaces(places: FinderPlace[], q: FinderQuery): FinderPlace[] {
  return places.filter(
    (p) => (q.state === 'all' || p.state === q.state) && q.facets.every((f) => p.facets.includes(f)),
  )
}

/**
 * How many places each facet chip would leave if toggled on right now. A chip
 * that would leave none is shown disabled, so the visitor is steered away from
 * an empty result instead of being dropped into one.
 */
export function facetCounts(places: FinderPlace[], q: FinderQuery): Record<FacetId, number> {
  const counts = {} as Record<FacetId, number>
  for (const f of FACETS) {
    const next = q.facets.includes(f.id) ? q.facets : [...q.facets, f.id]
    counts[f.id] = filterPlaces(places, { state: q.state, facets: next }).length
  }
  return counts
}

export function stateNames(places: FinderPlace[]): string[] {
  return Array.from(new Set(places.map((p) => p.state)))
}

export function facetLabel(id: FacetId): string {
  return FACETS.find((f) => f.id === id)?.label ?? id
}

export function resultsLabel(n: number, q: FinderQuery): string {
  const where = q.state === 'all' ? '' : ` in ${q.state}`
  if (n === 0) return `No places${where} list all of those`
  return `${n} ${n === 1 ? 'place' : 'places'}${where}`
}
