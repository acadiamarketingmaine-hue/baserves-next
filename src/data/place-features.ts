/**
 * Canonical place feature groups, feature IDs, labels, short mobile labels,
 * and experience-category-to-feature mapping used across baserves.com.
 * PURE: zero React/Next imports.
 */

import type { ListingFeatureOption, ListingRegionOption } from '../lib/listing-filter.ts'
import { REGION_OPTIONS } from '../lib/rv-group-finder.ts'

export type PlaceFeatureGroupId = 'stay' | 'water' | 'land' | 'events' | 'setup' | 'hookups'

export type PlaceFeatureId =
  | 'camping'
  | 'rv'
  | 'cabins'
  | 'group'
  | 'swimming'
  | 'fishing'
  | 'boating'
  | 'paddling'
  | 'hiking'
  | 'day-use'
  | 'pavilions'
  | 'scenic-drives'
  | 'conference-centers'
  | 'tent'
  | 'small-rv'
  | 'full-rv'
  | 'group-site'
  | 'electric-water'

export interface PlaceFeatureGroupDef {
  id: PlaceFeatureGroupId
  label: string
}

export interface PlaceFeatureDef extends ListingFeatureOption {
  id: PlaceFeatureId
  label: string
  shortLabel: string
  group: PlaceFeatureGroupId
}

export const PLACE_FEATURE_GROUPS: readonly PlaceFeatureGroupDef[] = [
  { id: 'stay', label: 'Places to stay' },
  { id: 'water', label: 'On the water' },
  { id: 'land', label: 'On land' },
  { id: 'events', label: 'Events' },
  { id: 'setup', label: 'Setup' },
  { id: 'hookups', label: 'Hookups' },
]

/** Canonical feature names and order used on every page. */
export const PLACE_FEATURES: readonly PlaceFeatureDef[] = [
  { id: 'camping', label: 'Campsites', shortLabel: 'Camp', group: 'stay' },
  { id: 'rv', label: 'RV & hookups', shortLabel: 'RV', group: 'stay' },
  { id: 'cabins', label: 'Cabins', shortLabel: 'Cabins', group: 'stay' },
  { id: 'group', label: 'Group camping', shortLabel: 'Groups', group: 'stay' },

  { id: 'swimming', label: 'Swimming', shortLabel: 'Swim', group: 'water' },
  { id: 'fishing', label: 'Fishing', shortLabel: 'Fishing', group: 'water' },
  { id: 'boating', label: 'Boating & boat ramps', shortLabel: 'Boats', group: 'water' },
  { id: 'paddling', label: 'Kayak & watercraft', shortLabel: 'Kayak', group: 'water' },

  { id: 'hiking', label: 'Hiking', shortLabel: 'Hiking', group: 'land' },
  { id: 'day-use', label: 'Day use & picnicking', shortLabel: 'Day use', group: 'land' },
  { id: 'pavilions', label: 'Pavilions', shortLabel: 'Pavilions', group: 'land' },
  { id: 'scenic-drives', label: 'Scenic drives', shortLabel: 'Drives', group: 'land' },

  { id: 'conference-centers', label: 'Conference centers', shortLabel: 'Events', group: 'events' },

  { id: 'tent', label: 'Tent', shortLabel: 'Tent', group: 'setup' },
  { id: 'small-rv', label: 'Small RV / Campervan', shortLabel: 'Small RV', group: 'setup' },
  { id: 'full-rv', label: 'Full-size RV / Trailer', shortLabel: 'Full RV', group: 'setup' },
  { id: 'group-site', label: 'Group site', shortLabel: 'Group', group: 'setup' },

  { id: 'electric-water', label: 'Electric / water', shortLabel: 'Hookups', group: 'hookups' },
]

export const PLACE_FEATURE_ORDER: readonly PlaceFeatureId[] = PLACE_FEATURES.map((f) => f.id)

export const PLACE_FEATURE_LABELS: Record<PlaceFeatureId, string> = PLACE_FEATURES.reduce(
  (acc, f) => {
    acc[f.id] = f.label
    return acc
  },
  {} as Record<PlaceFeatureId, string>,
)

/** Default quick-chip preference order for place lists (filtered to offered features). */
export const DEFAULT_PLACE_QUICK_FEATURES: readonly PlaceFeatureId[] = [
  'camping',
  'cabins',
  'rv',
  'boating',
  'swimming',
  'fishing',
  'day-use',
  'group',
]

export const CATEGORY_SLUG_TO_FEATURE: Record<string, PlaceFeatureId> = {
  'campground-rentals': 'camping',
  'rv-camping': 'rv',
  'cabin-rentals': 'cabins',
  'swimming-and-beaches': 'swimming',
  fishing: 'fishing',
  'boating-and-boat-launches': 'boating',
  'kayak-and-watercraft-rentals': 'paddling',
  hiking: 'hiking',
  'day-use-and-picnicking': 'day-use',
  'lookout-pavillions': 'pavilions',
  'scenic-drives': 'scenic-drives',
  'conference-center-rentals': 'conference-centers',
}

export const PLACE_REGIONS: readonly ListingRegionOption[] = REGION_OPTIONS.map((r) => ({
  id: r.id,
  label: r.label,
  states: r.states,
}))
