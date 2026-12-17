import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CATEGORY_SLUG_TO_FEATURE,
  PLACE_DIRECTORY,
  PLACE_FEATURES,
  getPlaceByHref,
  normalizePlaceHref,
  tracePlaceFeature,
} from '../src/lib/place-directory.ts'
import { EXPERIENCES_LOCATIONS } from '../src/data/experiences-locations.ts'
import { EXPERIENCE_CATEGORY_DETAILS } from '../src/data/experience-category-places.ts'
import { HOME_LOCATIONS } from '../src/data/home-locations.ts'
import { HOME_STATES } from '../src/data/home-states.ts'
import { RAW_RECREATION_LOCATIONS } from '../src/data/national-map-places.ts'
import { isListed, NEW_FOREST_PATHS } from '../src/data/new-forests.ts'
import { STATE_EXTRA_CAMPGROUNDS, STATE_GROUPS } from '../src/content/state-directory.ts'
import { COMPATIBILITY_PARKS } from '../src/lib/rv-group-finder.ts'

test('every place on every published list has a complete directory record', () => {
  const expectedHrefs = new Set<string>()
  for (const l of EXPERIENCES_LOCATIONS) expectedHrefs.add(normalizePlaceHref(l.slug))
  for (const l of HOME_LOCATIONS) expectedHrefs.add(normalizePlaceHref(l.slug))
  for (const s of HOME_STATES) {
    for (const p of s.properties) expectedHrefs.add(normalizePlaceHref(p.href))
  }
  for (const g of STATE_GROUPS) {
    for (const d of g.destinations) expectedHrefs.add(normalizePlaceHref(d.href))
  }
  for (const slug of STATE_EXTRA_CAMPGROUNDS.WV ?? []) {
    expectedHrefs.add(normalizePlaceHref(`/monongahela-national-forest/${slug}`))
  }
  for (const p of COMPATIBILITY_PARKS) expectedHrefs.add(normalizePlaceHref(p.href))
  for (const cat of Object.values(EXPERIENCE_CATEGORY_DETAILS)) {
    for (const e of cat.experiences) expectedHrefs.add(normalizePlaceHref(e.href))
  }
  for (const m of RAW_RECREATION_LOCATIONS) {
    if (isListed(m.href)) expectedHrefs.add(normalizePlaceHref(m.href))
  }

  for (const href of expectedHrefs) {
    const rec = getPlaceByHref(href)
    assert.ok(rec, `missing place-directory record for ${href}`)
    assert.ok(rec.name, `missing name for ${href}`)
    assert.ok(rec.stateCode && rec.stateName && rec.stateSlug, `missing state info for ${href}`)
    assert.ok(rec.image.startsWith('/'), `missing image for ${href}`)
  }
})

test('gated new forests stay out of the directory while flags are off', () => {
  for (const gated of NEW_FOREST_PATHS) {
    if (!isListed(gated)) {
      assert.equal(getPlaceByHref(gated), undefined, `gated path should stay excluded: ${gated}`)
    }
  }
})

test('every feature on every record traces directly to a published source', () => {
  const validPrefix = /^(experience-category:|campsite-finder:|home-states:|rv-group-finder:)/
  for (const rec of PLACE_DIRECTORY) {
    assert.ok(rec.features.length === Object.keys(rec.featureSources).length)
    for (const f of rec.features) {
      const sources = tracePlaceFeature(rec.href, f)
      assert.ok(sources.length > 0, `${rec.href} feature ${f} has no published source`)
      for (const s of sources) {
        assert.match(s, validPrefix, `unexpected source "${s}" for ${rec.href}:${f}`)
      }
    }
  }
})

test('experience categories map faithfully onto directory features', () => {
  for (const [slug, cat] of Object.entries(EXPERIENCE_CATEGORY_DETAILS)) {
    const fid = CATEGORY_SLUG_TO_FEATURE[slug]
    assert.ok(fid, `missing feature mapping for category ${slug}`)
    for (const exp of cat.experiences) {
      const rec = getPlaceByHref(exp.href)
      assert.ok(rec, `missing record for ${exp.href}`)
      assert.ok(rec.features.includes(fid), `${exp.href} should have feature ${fid} from ${slug}`)
    }
  }
})

test('campgrounds inside a forest inherit their forest driveTimeId when they lack their own map pin', () => {
  assert.equal(getPlaceByHref('/experiences/clear-creek-recreation-area')?.driveTimeId, 'clear-creek-recreation-area')
  assert.equal(
    getPlaceByHref('/monongahela-national-forest/spruce-knob-lake-campground')?.driveTimeId,
    'monongahela-national-forest',
  )
  assert.equal(
    getPlaceByHref('/monongahela-national-forest/seneca-shadows-campground')?.driveTimeId,
    'monongahela-national-forest',
  )
})

test('feature catalog follows the exact canonical spec order and names', () => {
  assert.deepEqual(
    PLACE_FEATURES.map((f) => f.label),
    [
      'Campsites',
      'RV & hookups',
      'Cabins',
      'Group camping',
      'Swimming',
      'Fishing',
      'Boating & boat ramps',
      'Kayak & watercraft',
      'Hiking',
      'Day use & picnicking',
      'Pavilions',
      'Scenic drives',
      'Conference centers',
      'Tent',
      'Small RV / Campervan',
      'Full-size RV / Trailer',
      'Group site',
      'Electric / water',
    ],
  )
})
