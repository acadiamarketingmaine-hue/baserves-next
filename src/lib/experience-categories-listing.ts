/**
 * Pure listing records for the 12 experience categories on /experiences and
 * /experiences/categories.
 *
 * Every park, state and group comes directly from published category data
 * (EXPERIENCE_CATEGORIES + EXPERIENCE_CATEGORY_DETAILS) joined with
 * PLACE_DIRECTORY. Nothing is invented.
 *
 * PURE: zero React, zero Next, relative .ts imports only.
 */

import { ACTIVITY_SLUGS, EXPERIENCE_CATEGORIES } from '../data/experience-categories.ts'
import { EXPERIENCE_CATEGORY_DETAILS } from '../data/experience-category-places.ts'
import { CATEGORY_SLUG_TO_FEATURE, PLACE_FEATURES } from '../data/place-features.ts'
import type { ListingFeatureOption, ListingItem, ListingStateRef } from './listing-filter.ts'
import { getPlaceByHref } from './place-directory.ts'

export type ExperienceCategoryKind = 'stay' | 'water' | 'land' | 'events'

export interface ExperienceCategoryListingItem extends ListingItem {
  slug: string
  blurb: string
  count: number
  image: string
  href: string
  /** Matches the two sections on /experiences/categories. */
  section: 'activity' | 'more'
}

export const EXPERIENCE_CATEGORY_FEATURES: readonly ListingFeatureOption[] = [
  { id: 'stay', label: 'Overnight stays', shortLabel: 'Stays' },
  { id: 'water', label: 'Water activities', shortLabel: 'Water' },
  { id: 'land', label: 'Trails & day use', shortLabel: 'Land' },
  { id: 'events', label: 'Events & retreats', shortLabel: 'Events' },
]

const ACTIVITY_SET = new Set<string>(ACTIVITY_SLUGS)
const GROUP_BY_FEATURE = new Map<string, ExperienceCategoryKind>(
  PLACE_FEATURES.map((f) => [f.id, f.group as ExperienceCategoryKind]),
)

function buildExperienceCategoryListingItems(): ExperienceCategoryListingItem[] {
  return EXPERIENCE_CATEGORIES.map((cat, idx) => {
    const detail = EXPERIENCE_CATEGORY_DETAILS[cat.slug]
    const featureId = CATEGORY_SLUG_TO_FEATURE[cat.slug]
    const kind = featureId ? GROUP_BY_FEATURE.get(featureId) : undefined

    const stateMap = new Map<string, ListingStateRef>()
    const searchParts = new Set<string>()
    const add = (val: string | undefined) => {
      if (val && val.trim()) searchParts.add(val.trim())
    }

    add(cat.name)
    add(cat.blurb)
    if (detail) {
      add(detail.name)
      add(detail.subhead)
      add(detail.description)
      for (const exp of detail.experiences) {
        add(exp.name)
        add(exp.location)
        add(exp.duration)
        add(exp.price)
        const rec = getPlaceByHref(exp.href)
        if (rec) {
          add(rec.name)
          add(rec.location)
          if (rec.stateCode && rec.stateName && !stateMap.has(rec.stateSlug)) {
            stateMap.set(rec.stateSlug, {
              code: rec.stateCode,
              name: rec.stateName,
              slug: rec.stateSlug,
            })
          }
        }
      }
    }

    const states = Array.from(stateMap.values()).sort((a, b) => a.name.localeCompare(b.name))
    const exactTerms = states.map((s) => s.code).filter(Boolean)

    return {
      id: cat.slug,
      slug: cat.slug,
      name: cat.name,
      subtitle: `${cat.count} locations`,
      blurb: cat.blurb,
      count: cat.count,
      image: cat.image,
      href: `/experiences/categories/${cat.slug}`,
      section: ACTIVITY_SET.has(cat.slug) ? 'activity' : 'more',
      states,
      features: kind ? [kind] : [],
      searchText: Array.from(searchParts),
      exactTerms,
      order: idx,
    }
  })
}

export const EXPERIENCE_CATEGORY_LISTING_ITEMS: readonly ExperienceCategoryListingItem[] =
  buildExperienceCategoryListingItems()
