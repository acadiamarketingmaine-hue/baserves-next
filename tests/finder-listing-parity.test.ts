import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  FACETS,
  buildPlaces,
  filterPlaces,
  offeredFacets,
  stateNames,
} from '../src/lib/campsite-finder.ts'
import {
  AMENITY_OPTIONS,
  COMPATIBILITY_PARKS,
  REGION_OPTIONS,
  SETUP_OPTIONS,
  allStates,
  filterCompatibilityParks,
  setupCounts,
} from '../src/lib/rv-group-finder.ts'
import {
  CAMPSITE_FINDER_FEATURES,
  RV_AMENITY_TO_FEATURE,
  RV_FINDER_FEATURES,
  RV_FINDER_QUICK_FEATURES,
  RV_FINDER_REGIONS,
  RV_SETUP_TO_FEATURE,
  resolveExternalFilterQuery,
  toHomeFinderListingItems,
  toRvFinderListingItems,
} from '../src/lib/finder-listing-adapters.ts'
import {
  countFeatures,
  filterListing,
  offeredFeatures,
  toStateSlug,
} from '../src/lib/listing-filter.ts'
import { allLocations, statesData } from './home-data.ts'

const homePlaces = buildPlaces(statesData, allLocations)
const homeItems = toHomeFinderListingItems(homePlaces)
const rvItems = toRvFinderListingItems(COMPATIBILITY_PARKS)

test('home CampsiteFinder: every state x feature combination matches legacy filterPlaces exactly', () => {
  const states = ['all', ...stateNames(homePlaces)]
  const offered = offeredFacets(homePlaces)

  assert.deepEqual(
    offeredFeatures(homeItems, CAMPSITE_FINDER_FEATURES.map((f) => f.id)),
    offered,
    'offered features must match all 9 live campsite finder facets',
  )

  for (const state of states) {
    const stateSlug = state === 'all' ? '' : toStateSlug(state)
    const liveAll = filterPlaces(homePlaces, { state, facets: [] })
    const nextAll = filterListing(homeItems, { q: '', state: stateSlug, has: [], sort: 'featured' })
    assert.deepEqual(
      nextAll.map((x) => x.place.href),
      liveAll.map((p) => p.href),
      `state=${state} (no feature)`,
    )

    for (const facet of FACETS) {
      const live = filterPlaces(homePlaces, { state, facets: [facet.id] })
      const next = filterListing(homeItems, { q: '', state: stateSlug, has: [facet.id], sort: 'featured' })
      assert.deepEqual(
        next.map((x) => x.place.href),
        live.map((p) => p.href),
        `state=${state} x feature=${facet.id}`,
      )
    }
  }
})

test('home CampsiteFinder: externalFilter resolves hero state and experience facet pushes cleanly', () => {
  const states = stateNames(homePlaces)
  const offered = offeredFacets(homePlaces)

  assert.deepEqual(
    resolveExternalFilterQuery({ state: 'Michigan', facet: 'all' }, states, offered),
    { q: '', state: 'michigan', has: [], sort: 'featured' },
  )
  assert.deepEqual(
    resolveExternalFilterQuery({ state: 'Indiana', facet: 'swimming' }, states, offered),
    { q: '', state: 'indiana', has: ['swimming'], sort: 'featured' },
  )
  assert.deepEqual(
    resolveExternalFilterQuery({ state: 'all', facet: 'cabins' }, states, offered),
    { q: '', state: '', has: ['cabins'], sort: 'featured' },
  )
  assert.deepEqual(
    resolveExternalFilterQuery({ state: 'Unknown', facet: 'all' }, states, offered),
    { q: '', state: '', has: [], sort: 'featured' },
  )
})

test('RV finder: every state/region x setup and amenity combination matches legacy filterCompatibilityParks exactly', () => {
  const locations = [
    'all',
    ...REGION_OPTIONS.map((r) => `region:${r.id}`),
    ...allStates(COMPATIBILITY_PARKS),
  ]

  const rvOffered = offeredFeatures(rvItems, RV_FINDER_FEATURES.map((f) => f.id))
  for (const id of RV_FINDER_QUICK_FEATURES) {
    assert.ok(rvOffered.includes(id), `setup quick chip ${id} must be offered`)
  }
  assert.equal(rvOffered.length, 8, 'all 4 setups + 4 amenities must be offered')

  for (const loc of locations) {
    const stateKey = loc === 'all' ? '' : loc.startsWith('region:') ? loc : toStateSlug(loc)

    for (const setup of SETUP_OPTIONS) {
      const featureId = RV_SETUP_TO_FEATURE[setup.id]
      const live = filterCompatibilityParks(COMPATIBILITY_PARKS, {
        setup: setup.id,
        amenities: [],
        location: loc,
      })
      const next = filterListing(
        rvItems,
        { q: '', state: stateKey, has: [featureId], sort: 'featured' },
        { regions: RV_FINDER_REGIONS },
      )
      assert.deepEqual(
        next.map((x) => x.park.id),
        live.map((p) => p.id),
        `location=${loc} x setup=${setup.id}`,
      )
    }

    for (const amenity of AMENITY_OPTIONS) {
      const featureId = RV_AMENITY_TO_FEATURE[amenity.id]
      const live = filterCompatibilityParks(COMPATIBILITY_PARKS, {
        setup: 'all',
        amenities: [amenity.id],
        location: loc,
      })
      const next = filterListing(
        rvItems,
        { q: '', state: stateKey, has: [featureId], sort: 'featured' },
        { regions: RV_FINDER_REGIONS },
      )
      assert.deepEqual(
        next.map((x) => x.park.id),
        live.map((p) => p.id),
        `location=${loc} x amenity=${amenity.id}`,
      )
    }
  }
})

test('RV finder: Full-Size RV + Electric / Water + Midwest gives the exact same 3 parks as live', () => {
  const live = filterCompatibilityParks(COMPATIBILITY_PARKS, {
    setup: 'full-rv',
    amenities: ['electric-water'],
    location: 'region:midwest',
  })
  const next = filterListing(
    rvItems,
    { q: '', state: 'region:midwest', has: ['full-rv', 'electric-water'], sort: 'featured' },
    { regions: RV_FINDER_REGIONS },
  )
  assert.deepEqual(
    next.map((x) => x.park.name),
    live.map((p) => p.name),
  )
  assert.deepEqual(next.map((x) => x.park.id), ['hardin-ridge', 'tipsaw-lake', 'indian-celina'])
})

test('RV finder: setup chip counts match legacy setupCounts on initial and region-filtered views', () => {
  for (const loc of ['all', 'region:midwest', 'region:northeast', 'West Virginia']) {
    const stateKey = loc === 'all' ? '' : loc.startsWith('region:') ? loc : toStateSlug(loc)
    const legacy = setupCounts(COMPATIBILITY_PARKS, { setup: 'all', amenities: [], location: loc })
    const next = countFeatures(
      rvItems,
      { q: '', state: stateKey, has: [], sort: 'featured' },
      RV_FINDER_QUICK_FEATURES,
      RV_FINDER_REGIONS,
    )
    for (const opt of SETUP_OPTIONS) {
      assert.equal(next[RV_SETUP_TO_FEATURE[opt.id]], legacy[opt.id], `count mismatch for ${loc} / ${opt.id}`)
    }
  }
})

test('both finders attach driveTimeId to every place for drive-time sorting', () => {
  for (const item of homeItems) {
    assert.ok(item.driveTimeId, `missing driveTimeId on home finder place ${item.name}`)
  }
  for (const item of rvItems) {
    assert.ok(item.driveTimeId, `missing driveTimeId on RV finder park ${item.name}`)
  }
})

test('RV finder: card setup and amenity words are searchable in ListingBar search', () => {
  const waterfront = filterListing(
    rvItems,
    { q: 'waterfront', state: '', has: [], sort: 'featured' },
    { regions: RV_FINDER_REGIONS },
  )
  assert.equal(waterfront.length, 16)
  const campervan = filterListing(
    rvItems,
    { q: 'campervan', state: '', has: [], sort: 'featured' },
    { regions: RV_FINDER_REGIONS },
  )
  assert.equal(campervan.length, 12)
})
