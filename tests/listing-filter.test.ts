import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  breaksPresetQuery,
  buildListingUrl,
  buildSuggestions,
  countFeatures,
  countRegions,
  countStates,
  filterListing,
  formatResultSummary,
  isQueryModified,
  matchesSearch,
  offeredFeatures,
  parseListingQuery,
  type ListingItem,
  type ListingQuery,
  type ListingRegionOption,
} from '../src/lib/listing-filter.ts'

const ITEMS: ListingItem[] = [
  {
    id: '/experiences/clear-creek-recreation-area',
    name: 'Clear Creek Recreation Area',
    subtitle: 'Bankhead National Forest, AL',
    stateCode: 'AL',
    stateName: 'Alabama',
    region: 'southeast-appalachian',
    features: ['camping', 'rv', 'group', 'swimming', 'boating', 'hiking', 'day-use', 'pavilions', 'electric-water'],
    searchText: ['Bankhead National Forest', 'Lewis Smith Lake', '102 campsites', 'swimming beach', 'boat ramp'],
    exactTerms: ['AL'],
    order: 0,
    driveTimeId: 'clear-creek-recreation-area',
  },
  {
    id: '/tipsaw-lake-recreation-area',
    name: 'Tipsaw Lake Recreation Area',
    subtitle: 'Perry County, IN',
    stateCode: 'IN',
    stateName: 'Indiana',
    region: 'midwest',
    features: ['camping', 'rv', 'group', 'swimming', 'fishing', 'boating', 'hiking', 'day-use', 'pavilions', 'electric-water'],
    searchText: ['Hoosier National Forest', 'Perry County', '131-acre lake', 'beach'],
    exactTerms: ['IN'],
    order: 1,
    driveTimeId: 'tipsaw-lake-recreation-area',
  },
  {
    id: '/long-lake-outdoor-center',
    name: 'Long Lake Outdoor Center',
    subtitle: 'Yankee Springs, MI',
    stateCode: 'MI',
    stateName: 'Michigan',
    region: 'midwest',
    features: ['cabins', 'group', 'swimming', 'fishing', 'boating', 'conference-centers'],
    searchText: ['Middleville', 'Yankee Springs', '16 cabins', '4 bunkhouses', '120-seat lodge', 'private lake'],
    exactTerms: ['MI'],
    order: 2,
    driveTimeId: 'long-lake-outdoor-center',
  },
  {
    id: '/yankee-springs-recreation-area',
    name: 'Yankee Springs Recreation Area',
    subtitle: 'Barry County, MI',
    stateCode: 'MI',
    stateName: 'Michigan',
    region: 'midwest',
    features: ['camping', 'cabins', 'group', 'swimming', 'fishing', 'boating', 'hiking', 'day-use'],
    searchText: ['Barry County', 'Gun Lake', 'Deep Lake', 'cabins', '200+ campsites'],
    exactTerms: ['MI'],
    order: 3,
    driveTimeId: 'yankee-springs-recreation-area',
  },
  {
    id: '/experiences/canal-bridge',
    name: 'Canal Bridge Campground',
    subtitle: 'Fryeburg, ME',
    stateCode: 'ME',
    stateName: 'Maine',
    region: 'northeast',
    features: ['camping', 'swimming', 'fishing', 'boating', 'paddling', 'day-use'],
    searchText: ['Fryeburg', 'Saco River', 'White Mountains', '36 campsites'],
    exactTerms: ['ME'],
    order: 4,
    driveTimeId: 'canal-bridge',
  },
]

const REGIONS: ListingRegionOption[] = [
  { id: 'northeast', label: 'Northeast (ME, RI)', states: ['Maine', 'Rhode Island'] },
  { id: 'midwest', label: 'Midwest (IN, MI, MO)', states: ['Indiana', 'Michigan', 'Missouri'] },
  { id: 'southeast-appalachian', label: 'Southeast & Appalachian (AL, WV)', states: ['Alabama', 'West Virginia'] },
]

test('word-prefix search ignores case, accents and punctuation and requires every word', () => {
  const accentItem: ListingItem = {
    id: 'cafe',
    name: 'Café-au-Lac Lodge',
    stateCode: 'ME',
    stateName: 'Maine',
    features: [],
    searchText: ["Owner's pier"],
    exactTerms: ['ME'],
  }
  assert.equal(matchesSearch(accentItem, 'cafe lac'), true)
  assert.equal(matchesSearch(accentItem, 'owners'), true)
  assert.equal(matchesSearch(accentItem, 'lac zz'), false)
  // Word-start only, not arbitrary substring inside a word
  assert.equal(matchesSearch(accentItem, 'afe'), false)
  // Multi-word AND across state + feature/description
  assert.equal(matchesSearch(ITEMS[2], 'michigan cabins'), true)
  assert.equal(matchesSearch(ITEMS[4], 'michigan cabins'), false)
  assert.equal(matchesSearch(ITEMS[0], 'lewis lake'), true)
})

test('state code matches whole word only, not prefix', () => {
  const pineOnly: ListingItem = {
    id: 'pine',
    name: 'Pine Point',
    stateCode: 'WV',
    stateName: 'Highlands',
    features: [],
    searchText: ['Spruce ridge'],
    exactTerms: ['WV'],
  }
  assert.equal(matchesSearch(pineOnly, 'wv'), true)
  assert.equal(matchesSearch(pineOnly, 'WV'), true)
  assert.equal(matchesSearch(pineOnly, 'w'), false)
})

test('filterListing combines search, state, features (AND) and sorts cleanly', () => {
  const q: ListingQuery = { q: '', state: 'michigan', has: ['cabins'], sort: 'az' }
  const out = filterListing(ITEMS, q)
  assert.deepEqual(
    out.map((i) => i.name),
    ['Long Lake Outdoor Center', 'Yankee Springs Recreation Area'],
  )

  const nearest = filterListing(ITEMS, { q: '', state: '', has: [], sort: 'nearest' }, {
    driveTimes: {
      'canal-bridge': { durationMinutes: 30, durationText: '30 min', distanceMiles: 25, distanceText: '25 mi', estimated: false },
      'long-lake-outdoor-center': { durationMinutes: 90, durationText: '1 hr 30 min', distanceMiles: 85, distanceText: '85 mi', estimated: false },
    },
  })
  assert.equal(nearest[0].id, '/experiences/canal-bridge')
  assert.equal(nearest[1].id, '/long-lake-outdoor-center')
})

test('offeredFeatures only includes choices that strictly narrow the base list', () => {
  // 'swimming' is on all 5 items -> does NOT narrow -> excluded
  // 'scenic-drives' is on 0 items -> excluded
  // 'cabins' is on 2 of 5 -> included
  const offered = offeredFeatures(ITEMS, ['swimming', 'cabins', 'scenic-drives', 'rv'])
  assert.deepEqual(offered, ['cabins', 'rv'])
})

test('countFeatures and countStates update accurately at every step', () => {
  const miOnly: ListingQuery = { q: '', state: 'michigan', has: [], sort: 'featured' }
  const fc = countFeatures(ITEMS, miOnly, ['cabins', 'rv', 'hiking'])
  assert.equal(fc.cabins, 2)
  assert.equal(fc.rv, 0)
  assert.equal(fc.hiking, 1)

  // State counts respect q and has, ignoring current state selection
  const cabinsQ: ListingQuery = { q: '', state: 'michigan', has: ['cabins'], sort: 'featured' }
  const sc = countStates(ITEMS, cabinsQ)
  assert.equal(sc.allCount, 2)
  assert.equal(sc.states.find((s) => s.slug === 'michigan')?.count, 2)
  assert.equal(sc.states.find((s) => s.slug === 'maine')?.count, 0)
  // Zero-count states stay in the list so UI can show them disabled, never hidden
  assert.equal(sc.states.length, 4)

  const rc = countRegions(ITEMS, { q: '', state: '', has: ['camping'], sort: 'featured' }, REGIONS)
  assert.equal(rc.find((r) => r.id === 'midwest')?.count, 2)
  assert.equal(rc.find((r) => r.id === 'northeast')?.count, 1)
})

test('suggestions prioritize name matches and cap at limit', () => {
  const sug = buildSuggestions(ITEMS, 'lake', 5)
  assert.equal(sug[0].name, 'Tipsaw Lake Recreation Area')
  assert.equal(sug[1].name, 'Long Lake Outdoor Center')
  assert.ok(sug.length <= 5)
})

test('URL read and write preserves hash and unrelated params and handles preset defaults', () => {
  const parsed = parseListingQuery('?q=lake&state=michigan&has=cabins,boating&sort=az')
  assert.deepEqual(parsed, { q: 'lake', state: 'michigan', has: ['cabins', 'boating'], sort: 'az' })

  // Accepts state code or title case
  assert.equal(parseListingQuery('?state=MI').state, 'michigan')
  assert.equal(parseListingQuery('?state=West%20Virginia').state, 'west-virginia')

  // Keeps hash and unrelated query params
  const url = buildListingUrl(
    '/experiences?v=2#all-recreation-areas',
    { q: 'lake', state: 'michigan', has: ['cabins', 'boating'], sort: 'az' },
  )
  assert.equal(url, '/experiences?v=2&q=lake&state=michigan&has=cabins,boating&sort=az#all-recreation-areas')

  // Preset page: untouched writes clean URL; widening writes state=all / has=none
  const preset = { state: 'michigan', has: ['cabins'] }
  assert.equal(
    buildListingUrl('/states/michigan#state-parks', { q: '', state: 'michigan', has: ['cabins'], sort: 'featured' }, preset),
    '/states/michigan#state-parks',
  )
  assert.equal(
    buildListingUrl('/states/michigan#state-parks', { q: '', state: '', has: [], sort: 'featured' }, preset),
    '/states/michigan?state=all&has=none#state-parks',
  )
  assert.deepEqual(
    parseListingQuery('?state=all&has=none', preset),
    { q: '', state: '', has: [], sort: 'featured' },
  )
  assert.equal(isQueryModified({ q: '', state: 'michigan', has: ['cabins'], sort: 'featured' }, preset), false)
  assert.equal(isQueryModified({ q: '', state: '', has: ['cabins'], sort: 'featured' }, preset), true)
})

test('formatResultSummary produces plain-English lines without em dashes', () => {
  const labels = { cabins: 'Cabins', boating: 'Boating & boat ramps' }
  assert.equal(formatResultSummary(ITEMS, { q: '', state: '', has: [], sort: 'featured' }), '5 places in 4 states')
  assert.equal(
    formatResultSummary(ITEMS.slice(2, 4), { q: '', state: 'michigan', has: ['cabins'], sort: 'featured' }, { featureLabels: labels }),
    '2 places in Michigan with cabins',
  )
  assert.equal(
    formatResultSummary(ITEMS.slice(0, 4), { q: 'lake', state: '', has: [], sort: 'featured' }),
    '4 places match "lake"',
  )
  assert.equal(
    formatResultSummary([], { q: 'zzz', state: '', has: [], sort: 'featured' }),
    'No places match "zzz"',
  )
  // Non-place noun (e.g. guides)
  const guides: ListingItem[] = [
    { id: 'g1', name: 'Winter Guide', features: ['winter'], searchText: [] },
    { id: 'g2', name: 'RV Guide', features: ['rv'], searchText: [] },
  ]
  assert.equal(formatResultSummary(guides, { q: '', state: '', has: [], sort: 'featured' }, { noun: ['guide', 'guides'] }), '2 guides')
})

test('breaksPresetQuery distinguishes preset narrowing from preset exit', () => {
  const catPreset = { has: ['cabins'] }
  assert.equal(breaksPresetQuery({ q: '', state: '', has: ['cabins'], sort: 'featured' }, catPreset), false)
  assert.equal(breaksPresetQuery({ q: '', state: 'michigan', has: ['cabins'], sort: 'featured' }, catPreset), false)
  assert.equal(breaksPresetQuery({ q: 'lake', state: '', has: ['cabins', 'swimming'], sort: 'az' }, catPreset), false)
  assert.equal(breaksPresetQuery({ q: '', state: 'michigan', has: ['swimming'], sort: 'featured' }, catPreset), true)
  assert.equal(breaksPresetQuery({ q: '', state: '', has: [], sort: 'featured' }, catPreset), true)

  const statePreset = { state: 'michigan' }
  assert.equal(breaksPresetQuery({ q: '', state: 'michigan', has: ['cabins'], sort: 'featured' }, statePreset), false)
  assert.equal(breaksPresetQuery({ q: '', state: 'maine', has: [], sort: 'featured' }, statePreset), true)
  assert.equal(breaksPresetQuery({ q: '', state: '', has: [], sort: 'featured' }, statePreset), true)
})
