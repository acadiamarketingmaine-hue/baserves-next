import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  AMENITY_OPTIONS,
  COMPATIBILITY_PARKS,
  SETUP_OPTIONS,
  amenityCounts,
  filterCompatibilityParks,
  setupCounts,
} from '../src/lib/rv-group-finder.ts'

test('every compatibility park has a real public image and non-gated href', () => {
  const publicDir = path.resolve(import.meta.dirname, '..', 'public')
  for (const park of COMPATIBILITY_PARKS) {
    assert.ok(park.href.startsWith('/'), `href must be root-relative: ${park.id}`)
    assert.ok(
      !park.href.includes('allegheny') && !park.href.includes('ozark') && !park.href.includes('rogueriver'),
      `gated forest must stay out: ${park.id}`,
    )
    const imgPath = path.join(publicDir, park.image.replace(/^\//, ''))
    assert.ok(fs.existsSync(imgPath), `missing public image for ${park.id}: ${park.image}`)
  }
})

test('filtering by setup type returns only matching parks', () => {
  const fullRv = filterCompatibilityParks(COMPATIBILITY_PARKS, {
    setup: 'full-rv',
    amenities: [],
    location: 'all',
  })
  assert.ok(fullRv.length >= 6)
  assert.ok(fullRv.every((p) => p.setups.includes('full-rv')))
  assert.ok(fullRv.some((p) => p.id === 'corinth'))
  assert.ok(fullRv.some((p) => p.id === 'burlingame'))
  assert.ok(!fullRv.some((p) => p.id === 'long-lake'))
})

test('electric/water filter excludes non-electric parks like Burlingame and Big Bend', () => {
  const electricRv = filterCompatibilityParks(COMPATIBILITY_PARKS, {
    setup: 'full-rv',
    amenities: ['electric-water'],
    location: 'all',
  })
  assert.ok(electricRv.some((p) => p.id === 'corinth'))
  assert.ok(electricRv.some((p) => p.id === 'clear-creek'))
  assert.ok(electricRv.some((p) => p.id === 'stuart'))
  assert.ok(!electricRv.some((p) => p.id === 'burlingame'))
  assert.ok(!electricRv.some((p) => p.id === 'big-bend'))
})

test('region and state filtering work accurately', () => {
  const northeast = filterCompatibilityParks(COMPATIBILITY_PARKS, {
    setup: 'all',
    amenities: [],
    location: 'region:northeast',
  })
  assert.deepEqual(
    northeast.map((p) => p.state).sort(),
    ['Maine', 'Rhode Island'],
  )

  const wvGroups = filterCompatibilityParks(COMPATIBILITY_PARKS, {
    setup: 'group',
    amenities: [],
    location: 'West Virginia',
  })
  assert.ok(wvGroups.some((p) => p.id === 'gatewood'))
  assert.ok(wvGroups.some((p) => p.id === 'jess-judy'))
  assert.ok(wvGroups.some((p) => p.id === 'stuart'))
})

test('setupCounts and amenityCounts match filtered lengths', () => {
  const q = { setup: 'all' as const, amenities: ['boating-waterfront' as const], location: 'Indiana' }
  const sCounts = setupCounts(COMPATIBILITY_PARKS, q)
  for (const s of SETUP_OPTIONS) {
    assert.equal(
      sCounts[s.id],
      filterCompatibilityParks(COMPATIBILITY_PARKS, { ...q, setup: s.id }).length,
    )
  }

  const aCounts = amenityCounts(COMPATIBILITY_PARKS, q)
  for (const a of AMENITY_OPTIONS) {
    const next = q.amenities.includes(a.id) ? q.amenities : [...q.amenities, a.id]
    assert.equal(
      aCounts[a.id],
      filterCompatibilityParks(COMPATIBILITY_PARKS, { ...q, amenities: next }).length,
    )
  }
})
