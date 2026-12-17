/**
 * Pure place directory: one record per published BA Services place keyed by
 * its page path, joined strictly from the five published sources on the site:
 *   1. Experience categories (src/data/experience-category-places.ts)
 *   2. Home finder tags (src/lib/campsite-finder.ts + home-states/home-locations)
 *   3. RV & group finder (src/lib/rv-group-finder.ts)
 *   4. National map catalog (src/data/national-map-places.ts: coords, highlights)
 *   5. State directory (src/content/state-directory.ts)
 *
 * Gated forest pages (src/data/new-forests.ts) stay excluded while their flags
 * are off. Every feature on every record is traceable to a published source.
 *
 * PURE: relative .ts imports only (tests load this file directly).
 */

import { EXPERIENCE_CATEGORY_DETAILS } from '../data/experience-category-places.ts'
import { EXPERIENCES_LOCATIONS } from '../data/experiences-locations.ts'
import { HOME_LOCATIONS } from '../data/home-locations.ts'
import { HOME_STATES } from '../data/home-states.ts'
import { RAW_RECREATION_LOCATIONS, RECREATION_DISPLAY } from '../data/national-map-places.ts'
import { isListed } from '../data/new-forests.ts'
import {
  CATEGORY_SLUG_TO_FEATURE,
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
  PLACE_FEATURE_LABELS,
  PLACE_FEATURE_ORDER,
  PLACE_REGIONS,
  type PlaceFeatureDef,
  type PlaceFeatureGroupDef,
  type PlaceFeatureGroupId,
  type PlaceFeatureId,
} from '../data/place-features.ts'
import { STATE_GROUPS } from '../content/state-directory.ts'
import { FACETS, isForestHub } from './campsite-finder.ts'
import { COMPATIBILITY_PARKS, REGION_OPTIONS, type RegionId } from './rv-group-finder.ts'
import { stateCodeFromKey, stateNameFromKey, toStateSlug, type ListingItem } from './listing-filter.ts'

export {
  CATEGORY_SLUG_TO_FEATURE,
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
  PLACE_FEATURE_LABELS,
  PLACE_FEATURE_ORDER,
  PLACE_REGIONS,
  type PlaceFeatureDef,
  type PlaceFeatureGroupDef,
  type PlaceFeatureGroupId,
  type PlaceFeatureId,
}

export interface PlaceRecord extends ListingItem {
  href: string
  name: string
  location: string
  description: string
  tagline: string
  image: string
  stateCode: string
  stateName: string
  stateSlug: string
  region?: RegionId
  lat?: number
  lng?: number
  highlights: string[]
  features: PlaceFeatureId[]
  featureSources: Partial<Record<PlaceFeatureId, string[]>>
  hookupDetail?: string
  season?: string
  isRestAreaContract?: boolean
  isForestHub?: boolean
  driveTimeId?: string
}

export function normalizePlaceHref(raw: string): string {
  const cleaned = raw.trim().split(/[?#]/)[0]
  const withSlash = cleaned.startsWith('/') ? cleaned : `/${cleaned}`
  return withSlash.replace(/\/+$/, '').toLowerCase()
}

const REGION_BY_STATE_NAME = new Map<string, RegionId>()
for (const r of REGION_OPTIONS) {
  for (const s of r.states) REGION_BY_STATE_NAME.set(s.toLowerCase(), r.id)
}

interface MutablePlace {
  href: string
  name: string
  location: string
  description: string
  tagline: string
  image: string
  stateCode: string
  stateName: string
  region?: RegionId
  lat?: number
  lng?: number
  highlights: string[]
  featureSources: Map<PlaceFeatureId, Set<string>>
  searchParts: Set<string>
  hookupDetail?: string
  season?: string
  isRestAreaContract?: boolean
  driveTimeId?: string
}

function buildPlaceDirectory(): PlaceRecord[] {
  const byHref = new Map<string, MutablePlace>()
  const mapByHref = new Map<string, (typeof RAW_RECREATION_LOCATIONS)[number]>()
  for (const loc of RAW_RECREATION_LOCATIONS) {
    if (isListed(loc.href)) mapByHref.set(normalizePlaceHref(loc.href), loc)
  }

  const ensure = (rawHref: string): MutablePlace | null => {
    const href = normalizePlaceHref(rawHref)
    if (!isListed(href)) return null
    let rec = byHref.get(href)
    if (!rec) {
      rec = {
        href,
        name: '',
        location: '',
        description: '',
        tagline: '',
        image: '',
        stateCode: '',
        stateName: '',
        highlights: [],
        featureSources: new Map(),
        searchParts: new Set(),
      }
      byHref.set(href, rec)
    }
    return rec
  }

  const addFeature = (rec: MutablePlace, id: PlaceFeatureId, source: string) => {
    let set = rec.featureSources.get(id)
    if (!set) {
      set = new Set()
      rec.featureSources.set(id, set)
    }
    set.add(source)
  }

  const addSearch = (rec: MutablePlace, ...values: Array<string | undefined>) => {
    for (const v of values) {
      if (v && v.trim()) rec.searchParts.add(v.trim())
    }
  }

  // 1. State directory
  for (const group of STATE_GROUPS) {
    for (const dest of group.destinations) {
      const rec = ensure(dest.href)
      if (!rec) continue
      rec.name ||= dest.name
      rec.location ||= dest.meta
      rec.description ||= dest.description
      rec.image ||= dest.image
      rec.stateCode ||= group.code
      rec.stateName ||= group.name
      if (group.code === 'UT' || group.code === 'IA') rec.isRestAreaContract = true
      addSearch(rec, dest.name, dest.meta, dest.description, group.summary)
    }
  }

  // 2. /experiences locations
  for (const exp of EXPERIENCES_LOCATIONS) {
    const rec = ensure(exp.slug)
    if (!rec) continue
    rec.name ||= exp.name
    rec.location ||= exp.location
    rec.description ||= exp.description
    rec.tagline ||= exp.tagline
    rec.image ||= exp.image
    addSearch(rec, exp.name, exp.tagline, exp.description, exp.location)
  }

  // 3. Home finder lists (HOME_STATES + HOME_LOCATIONS)
  const homeLocByHref = new Map(HOME_LOCATIONS.map((l) => [normalizePlaceHref(l.slug), l]))
  for (const state of HOME_STATES) {
    const code = stateCodeFromKey(state.name)
    for (const prop of state.properties) {
      const rec = ensure(prop.href)
      if (!rec) continue
      const locMatch = homeLocByHref.get(rec.href)
      rec.name ||= prop.name
      rec.location ||= prop.location
      rec.tagline ||= prop.tagline
      rec.description ||= locMatch?.description || prop.tagline
      rec.image ||= prop.image
      rec.stateCode ||= code
      rec.stateName ||= state.name

      const rawTags = [...prop.activities, ...(locMatch?.features ?? [])]
      const lowerTags = rawTags.map((t) => t.toLowerCase())
      for (const facet of FACETS) {
        if (facet.match(lowerTags, prop.stats, prop.tagline)) {
          addFeature(rec, facet.id as PlaceFeatureId, `campsite-finder:${facet.id}`)
        }
      }
      if (lowerTags.some((t) => /pavilion/.test(t))) addFeature(rec, 'pavilions', 'home-states:pavilion')
      if (lowerTags.some((t) => /picnic|day use/.test(t))) addFeature(rec, 'day-use', 'home-states:day-use')
      if (lowerTags.some((t) => /scenic drive/.test(t))) addFeature(rec, 'scenic-drives', 'home-states:scenic-drives')

      addSearch(
        rec,
        prop.name,
        prop.tagline,
        prop.location,
        locMatch?.description,
        locMatch?.location,
        ...rawTags,
        ...Object.values(prop.stats),
        ...(locMatch ? Object.values(locMatch.stats) : []),
      )
    }
  }

  // 4. RV & group finder's 18 parks
  for (const park of COMPATIBILITY_PARKS) {
    const rec = ensure(park.href)
    if (!rec) continue
    rec.name ||= park.name
    rec.location ||= park.location
    rec.description ||= park.siteSummary
    rec.image ||= park.image
    rec.stateName ||= park.state
    rec.stateCode ||= stateCodeFromKey(park.state)
    rec.region = park.region
    rec.hookupDetail = park.hookupDetail
    rec.season = park.season

    for (const s of park.setups) {
      addFeature(rec, s === 'group' ? 'group-site' : s, `rv-group-finder:setup:${s}`)
    }
    for (const a of park.amenities) {
      if (a === 'electric-water') addFeature(rec, 'electric-water', 'rv-group-finder:amenity:electric-water')
      else if (a === 'boating-waterfront') addFeature(rec, 'boating', 'rv-group-finder:amenity:boating-waterfront')
      else if (a === 'hiking-trails') addFeature(rec, 'hiking', 'rv-group-finder:amenity:hiking-trails')
      else if (a === 'day-use') addFeature(rec, 'day-use', 'rv-group-finder:amenity:day-use')
    }
    addSearch(rec, park.name, park.location, park.siteSummary, park.hookupDetail, park.season)
  }

  // 5. The 12 experience categories
  for (const [slug, cat] of Object.entries(EXPERIENCE_CATEGORY_DETAILS)) {
    const featureId = CATEGORY_SLUG_TO_FEATURE[slug]
    if (!featureId) continue
    for (const exp of cat.experiences) {
      const rec = ensure(exp.href)
      if (!rec) continue
      rec.name ||= exp.name
      rec.location ||= exp.location
      rec.image ||= exp.image
      addFeature(rec, featureId, `experience-category:${slug}`)
      addSearch(rec, exp.name, exp.location, exp.duration, exp.price)
    }
  }

  // 6. National map catalog (coordinates, highlights, drive-time ID)
  for (const loc of RAW_RECREATION_LOCATIONS) {
    const rec = ensure(loc.href)
    if (!rec) continue
    const disp = RECREATION_DISPLAY[loc.id]
    rec.name ||= loc.name
    rec.location ||= disp?.where || loc.regionLabel
    rec.description ||= loc.excerpt
    rec.image ||= loc.image
    rec.stateCode ||= loc.stateCode
    rec.stateName ||= loc.stateName
    rec.lat = loc.lat
    rec.lng = loc.lng
    rec.driveTimeId = loc.id
    if (rec.highlights.length === 0) rec.highlights = [...loc.highlights]
    addSearch(rec, loc.name, loc.regionLabel, disp?.where, loc.excerpt, ...loc.highlights)
  }

  const records: PlaceRecord[] = []
  let order = 0
  for (const rec of Array.from(byHref.values())) {
    const stateName = rec.stateName || stateNameFromKey(rec.stateCode)
    const stateCode = (rec.stateCode || stateCodeFromKey(stateName)).toUpperCase()
    const stateSlug = toStateSlug(stateName)

    let driveTimeId = rec.driveTimeId
    if (!driveTimeId) {
      const parentSegment = rec.href.split('/').filter(Boolean)[0]
      const parentMap = parentSegment ? mapByHref.get(`/${parentSegment}`) : undefined
      if (parentMap) {
        driveTimeId = parentMap.id
        if (rec.lat === undefined) rec.lat = parentMap.lat
        if (rec.lng === undefined) rec.lng = parentMap.lng
      }
    }

    const features = PLACE_FEATURE_ORDER.filter((id) => rec.featureSources.has(id))
    const featureSources: Partial<Record<PlaceFeatureId, string[]>> = {}
    for (const id of features) {
      featureSources[id] = Array.from(rec.featureSources.get(id) ?? [])
      addSearch(rec, PLACE_FEATURE_LABELS[id])
    }

    const region = rec.region ?? REGION_BY_STATE_NAME.get(stateName.toLowerCase())
    records.push({
      id: rec.href,
      href: rec.href,
      name: rec.name,
      subtitle: rec.location,
      location: rec.location,
      description: rec.description,
      tagline: rec.tagline || rec.description,
      image: rec.image,
      stateCode,
      stateName,
      stateSlug,
      ...(region ? { region } : {}),
      ...(rec.lat !== undefined ? { lat: rec.lat, lng: rec.lng } : {}),
      highlights: rec.highlights,
      features,
      featureSources,
      searchText: Array.from(rec.searchParts),
      exactTerms: stateCode ? [stateCode] : [],
      order: order++,
      ...(rec.hookupDetail ? { hookupDetail: rec.hookupDetail } : {}),
      ...(rec.season ? { season: rec.season } : {}),
      ...(rec.isRestAreaContract ? { isRestAreaContract: true } : {}),
      ...(isForestHub(rec.href) ? { isForestHub: true } : {}),
      ...(driveTimeId ? { driveTimeId } : {}),
    })
  }
  return records
}

export const PLACE_DIRECTORY: readonly PlaceRecord[] = buildPlaceDirectory()

export const PLACE_DIRECTORY_BY_HREF: ReadonlyMap<string, PlaceRecord> = new Map(
  PLACE_DIRECTORY.map((p) => [p.href, p]),
)

export function getPlaceByHref(href: string): PlaceRecord | undefined {
  return PLACE_DIRECTORY_BY_HREF.get(normalizePlaceHref(href))
}

export function getRecreationDirectoryPlaces(opts: { includeRestAreas?: boolean } = {}): PlaceRecord[] {
  return PLACE_DIRECTORY.filter((p) => opts.includeRestAreas || !p.isRestAreaContract)
}

export function tracePlaceFeature(href: string, feature: PlaceFeatureId): string[] {
  return getPlaceByHref(href)?.featureSources[feature] ?? []
}
