import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPlaces,
  facetCounts,
  filterPlaces,
  isForestHub,
  offeredFacets,
  resultsLabel,
  stateNames,
} from '../src/lib/campsite-finder.ts'
import { allLocations, statesData } from './home-data.ts'

const places = buildPlaces(statesData, allLocations)
const byName = (n: string) => places.find((p) => p.name === n)!

test('national forest hub pages are not listed as places', () => {
  assert.ok(isForestHub('/bankhead-national-forest'))
  assert.ok(!isForestHub('/hardin-ridge-recreation-area'))
  assert.ok(!isForestHub('/monongahela-national-forest/big-bend-campground'))
  assert.equal(places.filter((p) => isForestHub(p.href)).length, 0)
})

test('every property in statesData that is not a forest hub becomes one place with a real link and image', () => {
  const expected = statesData.flatMap((s) => s.properties).filter((p) => !isForestHub(p.href))
  assert.equal(places.length, expected.length)
  for (const p of places) {
    assert.match(p.href, /^\//)
    assert.match(p.image, /^\//)
    assert.ok(p.name && p.tagline && p.location)
  }
})

test('amenity tags come only from the place own published lists', () => {
  assert.ok(byName('Corinth Recreation Area').facets.includes('rv'), 'Full Hookup Camping is an RV hookup')
  assert.ok(byName('Corinth Recreation Area').facets.includes('boating'))
  assert.ok(byName('Burlingame State Park').facets.includes('cabins'), 'stats list 20 cabins')
  assert.ok(byName('Meramec State Park').facets.includes('cabins'), 'allLocations features list Cabins')
  assert.ok(byName('Meramec State Park').facets.includes('paddling'))
  assert.ok(byName('Burlingame State Park').facets.includes('camping'), 'tagline and stats say 755 campsites')
  // A retreat centre is group lodging, not a campsite search hit.
  const noonday = byName('Chief Noonday Outdoor Center')
  assert.ok(noonday.facets.includes('group'))
  assert.ok(!noonday.facets.includes('camping'))
  // Nothing is tagged swimming unless its list says so.
  assert.ok(!byName('Spruce Knob Lake Campground').facets.includes('swimming'))
})

test('only amenities that at least two places list are offered as filters', () => {
  const offered = offeredFacets(places)
  for (const f of offered) assert.ok(places.filter((p) => p.facets.includes(f)).length >= 2)
  assert.ok(offered.includes('camping') && offered.includes('fishing') && offered.includes('hiking'))
})

test('state filter and amenity filters combine with AND', () => {
  const swimIn = filterPlaces(places, { state: 'Indiana', facets: ['swimming'] })
  assert.deepEqual(
    swimIn.map((p) => p.name).sort(),
    ['Hardin Ridge Recreation Area', 'Indian-Celina Lakes Recreation Area', 'Tipsaw Lake Recreation Area'].sort(),
  )
  assert.ok(swimIn.every((p) => p.state === 'Indiana' && p.facets.includes('swimming')))
  assert.equal(filterPlaces(places, { state: 'all', facets: [] }).length, places.length)
  assert.deepEqual(filterPlaces(places, { state: 'Maine', facets: ['cabins'] }), [])
})

test('facet counts steer away from empty results', () => {
  const counts = facetCounts(places, { state: 'Maine', facets: [] })
  assert.equal(counts.cabins, 0)
  assert.ok(counts.camping >= 1)
  // A facet already on keeps the current result size.
  const on = facetCounts(places, { state: 'Indiana', facets: ['swimming'] })
  assert.equal(on.swimming, filterPlaces(places, { state: 'Indiana', facets: ['swimming'] }).length)
})

test('states list matches the home page state picker', () => {
  assert.deepEqual(stateNames(places), statesData.map((s) => s.name))
})

test('results label', () => {
  assert.equal(resultsLabel(1, { state: 'all', facets: [] }), '1 place')
  assert.equal(resultsLabel(4, { state: 'Indiana', facets: [] }), '4 places in Indiana')
  assert.match(resultsLabel(0, { state: 'Maine', facets: ['cabins'] }), /No places in Maine list all of those/)
})
