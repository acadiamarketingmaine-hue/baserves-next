import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  RECGOV_CAMPGROUNDS,
  buildRecreationGovCampsiteUrl,
  buildRecreationGovPrefillUrl,
  enumerateStayNights,
  formatLoopLabel,
  formatRecGovDateParam,
  formatSiteDisplayName,
  formatSiteHeading,
  matchesRecGovEquipment,
  parseRecGovDateParam,
  type RecGovCampsite,
} from '../src/lib/recreation-gov.ts'
import { bookingUrlFor } from '../src/lib/booking.ts'
import { parseBookingTargetUrl } from '../src/lib/unified-booking.ts'

test('buildRecreationGovPrefillUrl produces verified /search prefill format', () => {
  const url = buildRecreationGovPrefillUrl({
    facilityId: '231990',
    facilityName: 'Clear Creek Recreation Area',
    checkIn: '2027-05-10',
    checkOut: '2027-05-13',
  })
  assert.equal(
    url,
    'https://www.recreation.gov/search?q=Clear%20Creek%20Recreation%20Area&entity_id=231990&entity_type=campground&checkin=05%2F10%2F2027&checkout=05%2F13%2F2027',
  )
})

test('bookingUrlFor upgrades Recreation.gov campground URLs with dates to verified /search prefill URL', () => {
  const withDates = bookingUrlFor('https://www.recreation.gov/camping/campgrounds/231990', {
    checkIn: '2027-05-10',
    checkOut: '2027-05-13',
  })
  assert.ok(
    withDates.includes(
      'recreation.gov/search?q=Clear%20Creek%20Recreation%20Area&entity_id=231990&entity_type=campground&checkin=05%2F10%2F2027&checkout=05%2F13%2F2027',
    ),
  )
  assert.ok(!withDates.includes('arrivalDate'))

  // Without dates, keeps raw URL intact for DOM parity
  const withoutDates = bookingUrlFor('https://www.recreation.gov/camping/campgrounds/231990')
  assert.equal(withoutDates, 'https://www.recreation.gov/camping/campgrounds/231990')
})

test('parseBookingTargetUrl intercepts Recreation.gov campground links and preserves query dates', () => {
  const plain = parseBookingTargetUrl(
    new URL('https://www.recreation.gov/camping/campgrounds/231990'),
  )
  assert.deepEqual(plain, {
    recFacilityId: '231990',
    checkIn: undefined,
    checkOut: undefined,
    guests: undefined,
    sourceUrl: 'https://www.recreation.gov/camping/campgrounds/231990',
  })

  const withFormParams = parseBookingTargetUrl(
    new URL(
      'https://www.recreation.gov/camping/campgrounds/232056?arrivalDate=2027-06-10&lengthOfStay=3&guests=4',
    ),
  )
  assert.equal(withFormParams?.recFacilityId, '232056')
  assert.equal(withFormParams?.checkIn, '2027-06-10')
  assert.equal(withFormParams?.checkOut, '2027-06-13')
  assert.equal(withFormParams?.guests, 4)

  // Generic /search URLs stay external (not hijacked into campground modal)
  const genericSearch = parseBookingTargetUrl(
    new URL('https://www.recreation.gov/search?q=Allegheny%20National%20Forest'),
  )
  assert.equal(genericSearch, null)
})

test('enumerateStayNights enumerates occupied nights exclusive of checkout date', () => {
  assert.deepEqual(enumerateStayNights('2027-05-10', '2027-05-13'), [
    '2027-05-10',
    '2027-05-11',
    '2027-05-12',
  ])
  assert.deepEqual(enumerateStayNights('2027-05-30', '2027-06-02'), [
    '2027-05-30',
    '2027-05-31',
    '2027-06-01',
  ])
  assert.deepEqual(enumerateStayNights('2027-05-13', '2027-05-10'), [])
})

test('date formatters, loop labels, campsite URL, and equipment matchers work cleanly', () => {
  assert.equal(formatRecGovDateParam('2027-05-10'), '05/10/2027')
  assert.equal(parseRecGovDateParam('05/10/2027'), '2027-05-10')
  assert.equal(formatLoopLabel('Fox'), 'Fox Loop')
  assert.equal(formatLoopLabel('Acorn', true), 'Acorn Group')
  assert.equal(formatLoopLabel('Bent Twig Loop'), 'Bent Twig Loop')
  assert.equal(formatSiteDisplayName('01'), 'Site 01')
  assert.equal(formatSiteDisplayName('Acorn Camp'), 'Acorn Camp')
  assert.equal(formatSiteHeading({ site: '01', loop: 'Fox', loopLabel: 'Fox Loop' }), 'Site 01 · Fox Loop')
  assert.equal(formatSiteHeading({ site: 'Acorn Camp', loop: 'Acorn', loopLabel: 'Acorn Group' }), 'Acorn Camp')
  assert.equal(
    buildRecreationGovCampsiteUrl('10046171'),
    'https://www.recreation.gov/camping/campsites/10046171',
  )

  const rvSite: RecGovCampsite = {
    campsiteId: '10046171',
    site: '01',
    loop: 'Fox',
    loopLabel: 'Fox Loop',
    type: 'STANDARD ELECTRIC',
    typeOfUse: 'Overnight',
    reservable: true,
    status: 'Open',
    maxPeople: 6,
    maxVehicleLength: 48,
    drivewayEntry: 'Back-in',
    electricAmps: '50',
    waterHookup: true,
    sewerHookup: false,
    petsAllowed: true,
    adaAccessible: false,
    permittedEquipment: ['Tent', 'RV', 'Trailer'],
    photo: null,
    minFee: 38,
    feeUnit: 'night',
    checkInTime: '2:00 PM',
    checkOutTime: '12:00 PM',
  }

  assert.equal(matchesRecGovEquipment(rvSite, 'all'), true)
  assert.equal(matchesRecGovEquipment(rvSite, 'rv'), true)
  assert.equal(matchesRecGovEquipment(rvSite, 'electric'), true)
  assert.equal(matchesRecGovEquipment(rvSite, 'tent'), true)
  assert.equal(matchesRecGovEquipment(rvSite, 'group'), false)

  // All 22 BA National Forest campgrounds exist and none leak BA's Bangor corporate phone
  assert.equal(Object.keys(RECGOV_CAMPGROUNDS).length, 22)
  for (const meta of Object.values(RECGOV_CAMPGROUNDS)) {
    assert.ok(!meta.phone?.replace(/\D/g, '').endsWith('2073077903'))
  }
})
