import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  EXPERIENCE_CATEGORY_FEATURES,
  EXPERIENCE_CATEGORY_LISTING_ITEMS,
} from '../src/lib/experience-categories-listing.ts'
import { EXPERIENCE_CATEGORIES } from '../src/data/experience-categories.ts'
import { countStates, filterListing, matchesSearch, type ListingItem } from '../src/lib/listing-filter.ts'

test('experience categories listing covers all 12 categories in original order', () => {
  assert.equal(EXPERIENCE_CATEGORY_LISTING_ITEMS.length, 12)
  assert.deepEqual(
    EXPERIENCE_CATEGORY_LISTING_ITEMS.map((i) => i.slug),
    EXPERIENCE_CATEGORIES.map((c) => c.slug),
  )
  assert.equal(EXPERIENCE_CATEGORY_LISTING_ITEMS.filter((i) => i.section === 'activity').length, 4)
  assert.equal(EXPERIENCE_CATEGORY_LISTING_ITEMS.filter((i) => i.section === 'more').length, 8)
})

test('searching "float" and "burlingame" finds the exact matching experiences', () => {
  const floatMatches = filterListing(EXPERIENCE_CATEGORY_LISTING_ITEMS, {
    q: 'float',
    state: '',
    has: [],
    sort: 'featured',
  })
  assert.deepEqual(
    floatMatches.map((i) => i.slug),
    ['kayak-and-watercraft-rentals', 'fishing', 'swimming-and-beaches', 'boating-and-boat-launches'],
  )

  const burlingameMatches = filterListing(EXPERIENCE_CATEGORY_LISTING_ITEMS, {
    q: 'burlingame',
    state: '',
    has: [],
    sort: 'featured',
  })
  assert.equal(burlingameMatches.length, 9)
  assert.ok(!burlingameMatches.some((i) => i.slug === 'conference-center-rentals'))
  assert.ok(!burlingameMatches.some((i) => i.slug === 'lookout-pavillions'))
  assert.ok(!burlingameMatches.some((i) => i.slug === 'scenic-drives'))
})

test('filtering experiences by state keeps only experiences with a place in that state', () => {
  const mi = filterListing(EXPERIENCE_CATEGORY_LISTING_ITEMS, {
    q: '',
    state: 'michigan',
    has: [],
    sort: 'featured',
  })
  assert.equal(mi.length, 8)
  assert.ok(mi.some((i) => i.slug === 'cabin-rentals'))
  assert.ok(!mi.some((i) => i.slug === 'rv-camping'))

  const al = filterListing(EXPERIENCE_CATEGORY_LISTING_ITEMS, {
    q: '',
    state: 'alabama',
    has: [],
    sort: 'featured',
  })
  assert.equal(al.length, 10)
  assert.ok(!al.some((i) => i.slug === 'cabin-rentals'))
  assert.ok(!al.some((i) => i.slug === 'kayak-and-watercraft-rentals'))

  const { allCount, states } = countStates(EXPERIENCE_CATEGORY_LISTING_ITEMS, {
    q: '',
    state: '',
    has: [],
    sort: 'featured',
  })
  assert.equal(allCount, 12)
  assert.equal(states.length, 7)
  assert.equal(states.find((s) => s.slug === 'alabama')?.count, 10)
  assert.equal(states.find((s) => s.slug === 'michigan')?.count, 8)
})

test('filtering experiences by kind folds empty groups cleanly', () => {
  const stays = filterListing(EXPERIENCE_CATEGORY_LISTING_ITEMS, {
    q: '',
    state: '',
    has: ['stay'],
    sort: 'featured',
  })
  assert.deepEqual(
    stays.map((i) => i.slug),
    ['campground-rentals', 'rv-camping', 'cabin-rentals'],
  )
  assert.equal(stays.filter((i) => i.section === 'activity').length, 0)
  assert.equal(EXPERIENCE_CATEGORY_FEATURES.length, 4)
})

test('multiple category entries sharing one park href stay separate and match entry and park names', () => {
  const sharedParkEntries: ListingItem[] = [
    {
      id: '/experiences/meramec-state-park#0',
      name: 'Meramec River Float Trips',
      subtitle: 'Meramec State Park, Sullivan, MO',
      stateCode: 'MO',
      stateName: 'Missouri',
      features: ['paddling'],
      searchText: ['Meramec State Park', 'Half day - Full day', 'Canoe from $54'],
      exactTerms: ['MO'],
      order: 0,
    },
    {
      id: '/experiences/meramec-state-park#1',
      name: 'Meramec Overlook Pavilion',
      subtitle: 'Meramec State Park, Sullivan, MO',
      stateCode: 'MO',
      stateName: 'Missouri',
      features: ['pavilions'],
      searchText: ['Meramec State Park', 'Daily', 'Contact for rates'],
      exactTerms: ['MO'],
      order: 1,
    },
  ]
  const byPark = filterListing(sharedParkEntries, { q: 'meramec state park', state: '', has: [], sort: 'featured' })
  assert.equal(byPark.length, 2)
  assert.equal(matchesSearch(sharedParkEntries[0], 'float'), true)
  assert.equal(matchesSearch(sharedParkEntries[1], 'float'), false)
  assert.equal(matchesSearch(sharedParkEntries[1], 'overlook'), true)
})
