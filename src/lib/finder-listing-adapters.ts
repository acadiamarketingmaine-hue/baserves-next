/**
 * Pure adapters connecting the home "Find the Right Campsite" finder and the
 * "/experiences/rv-and-group-finder" page to the shared ListingBar / useListing
 * suite while preserving exact filter parity with each finder's published data.
 *
 * PURE: zero React, zero Next (unit tests import this file directly).
 */

import {
  DEFAULT_PLACE_QUICK_FEATURES,
  PLACE_FEATURES,
  PLACE_FEATURE_GROUPS,
  PLACE_REGIONS,
  type PlaceFeatureDef,
  type PlaceFeatureGroupDef,
  type PlaceFeatureId,
} from '../data/place-features.ts'
import {
  FACETS,
  facetLabel,
  type FacetId,
  type FinderPlace,
} from './campsite-finder.ts'
import {
  stateCodeFromKey,
  toStateSlug,
  type ListingItem,
  type ListingQuery,
  type ListingRegionOption,
} from './listing-filter.ts'
import { getPlaceByHref } from './place-directory.ts'
import {
  amenityLabel,
  setupLabel,
  type AmenityNeed,
  type CompatibilityPark,
  type SetupType,
} from './rv-group-finder.ts'

/* --------------------------------------------------------------------------
 * 1. Home page "Find the Right Campsite" (#plan-your-stay)
 * -------------------------------------------------------------------------- */

const FACET_ID_SET = new Set<string>(FACETS.map((f) => f.id))

export const CAMPSITE_FINDER_FEATURES: readonly PlaceFeatureDef[] = PLACE_FEATURES.filter((f) =>
  FACET_ID_SET.has(f.id),
)

export const CAMPSITE_FINDER_GROUPS: readonly PlaceFeatureGroupDef[] = PLACE_FEATURE_GROUPS.filter((g) =>
  g.id === 'stay' || g.id === 'water' || g.id === 'land',
)

export const CAMPSITE_FINDER_QUICK_FEATURES: readonly PlaceFeatureId[] = DEFAULT_PLACE_QUICK_FEATURES.filter((id) =>
  FACET_ID_SET.has(id),
)

export interface HomeFinderListingItem extends ListingItem {
  place: FinderPlace
}

export function toHomeFinderListingItems(places: readonly FinderPlace[]): HomeFinderListingItem[] {
  return places.map((place, order) => {
    const rec = getPlaceByHref(place.href)
    const stateCode = rec?.stateCode || stateCodeFromKey(place.state)
    const stateSlug = toStateSlug(place.state)
    const searchParts = Array.from(
      new Set<string>([
        place.name,
        place.location,
        place.tagline,
        ...place.facets.map(facetLabel),
        ...(rec?.searchText ?? []),
      ]),
    )
    return {
      id: place.id,
      name: place.name,
      subtitle: place.location,
      stateCode,
      stateName: place.state,
      stateSlug,
      features: [...place.facets],
      searchText: searchParts,
      exactTerms: stateCode ? [stateCode] : [],
      order,
      ...(rec?.driveTimeId ? { driveTimeId: rec.driveTimeId } : {}),
      place,
    }
  })
}

export interface ExternalFilterSpec {
  state: string
  facet: FacetId | 'all'
}

export function resolveExternalFilterQuery(
  externalFilter: ExternalFilterSpec,
  stateList: readonly string[],
  offered: readonly FacetId[],
): ListingQuery {
  const nextState =
    externalFilter.state !== 'all' && stateList.includes(externalFilter.state)
      ? toStateSlug(externalFilter.state)
      : ''
  const nextHas: FacetId[] =
    externalFilter.facet !== 'all' && offered.includes(externalFilter.facet)
      ? [externalFilter.facet]
      : []
  return {
    q: '',
    state: nextState,
    has: nextHas,
    sort: 'featured',
  }
}

/* --------------------------------------------------------------------------
 * 2. RV & Group Campsite Compatibility Finder (/experiences/rv-and-group-finder)
 * -------------------------------------------------------------------------- */

export const RV_SETUP_TO_FEATURE: Record<SetupType, PlaceFeatureId> = {
  tent: 'tent',
  'small-rv': 'small-rv',
  'full-rv': 'full-rv',
  group: 'group-site',
}

export const RV_AMENITY_TO_FEATURE: Record<AmenityNeed, PlaceFeatureId> = {
  'electric-water': 'electric-water',
  'boating-waterfront': 'boating',
  'hiking-trails': 'hiking',
  'day-use': 'day-use',
}

export const RV_FINDER_QUICK_FEATURES: readonly PlaceFeatureId[] = [
  'tent',
  'small-rv',
  'full-rv',
  'group-site',
]

const RV_FEATURE_IDS = new Set<PlaceFeatureId>([
  'tent',
  'small-rv',
  'full-rv',
  'group-site',
  'electric-water',
  'boating',
  'hiking',
  'day-use',
])

export const RV_FINDER_FEATURES: readonly PlaceFeatureDef[] = PLACE_FEATURES.filter((f) =>
  RV_FEATURE_IDS.has(f.id),
)

export const RV_FINDER_GROUPS: readonly PlaceFeatureGroupDef[] = [
  { id: 'setup', label: 'Setup' },
  { id: 'hookups', label: 'Hookups' },
  { id: 'water', label: 'On the water' },
  { id: 'land', label: 'On land' },
]

export const RV_FINDER_REGIONS: readonly ListingRegionOption[] = PLACE_REGIONS

export interface RvFinderListingItem<T extends CompatibilityPark = CompatibilityPark> extends ListingItem {
  park: T
}

export function toRvFinderListingItems<T extends CompatibilityPark>(
  parks: readonly T[],
): RvFinderListingItem<T>[] {
  return parks.map((park, order) => {
    const rec = getPlaceByHref(park.href)
    const stateCode = rec?.stateCode || stateCodeFromKey(park.state)
    const stateSlug = toStateSlug(park.state)
    const features: PlaceFeatureId[] = [
      ...park.setups.map((s) => RV_SETUP_TO_FEATURE[s]),
      ...park.amenities.map((a) => RV_AMENITY_TO_FEATURE[a]),
    ]
    const searchParts = Array.from(
      new Set<string>([
        park.name,
        park.location,
        park.siteSummary,
        park.hookupDetail,
        park.season,
        ...park.setups.map(setupLabel),
        ...park.amenities.map(amenityLabel),
        ...(rec?.searchText ?? []),
      ]),
    )
    return {
      id: park.id,
      name: park.name,
      subtitle: park.location,
      stateCode,
      stateName: park.state,
      stateSlug,
      region: park.region,
      features,
      searchText: searchParts,
      exactTerms: stateCode ? [stateCode] : [],
      order,
      ...(rec?.driveTimeId ? { driveTimeId: rec.driveTimeId } : {}),
      park,
    }
  })
}
