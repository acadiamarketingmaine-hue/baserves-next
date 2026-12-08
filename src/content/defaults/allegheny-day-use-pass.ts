import type { Cta, Photo } from '../types'

/**
 * The 2027 Day Use Pass for the Allegheny National Forest.
 * Page: /allegheny-national-forest/day-use-pass, linked from the hub
 * /allegheny-national-forest.
 *
 * Facts come only from Andrew Dalton's email (the $65 price, the name "2027
 * Day Use Pass", the Allegheny Recreation Services logo and the pass art) and
 * from the pass's own record in the booking app, which describes it as a
 * one-vehicle day-use pass for the 2027 Allegheny National Forest season.
 * The checkout steps below are what the booking app does today: the buyer
 * enters the vehicle's license plate and state, pays by card (Authorize.net),
 * and a receipt is emailed. Nothing else is claimed about the pass.
 *
 * Gated by src/data/new-forests.ts (NEW_FORESTS_PUBLIC) like the hub page.
 */
export const PASS_PATH = '/allegheny-national-forest/day-use-pass'

/** The pass's activity id in the booking app (BA Services, Allegheny National Forest). */
export const PASS_ACTIVITY_ID = 'cmvdhlepa7p7mwlz1p0pctgdo'

/** Opens the booking app straight on the pass's date step. */
export const PASS_CHECKOUT_URL = `https://escape.baserves.com/allegheny-national-forest/activities?pass=${PASS_ACTIVITY_ID}`

type SizedPhoto = Photo & { width: number; height: number }

export const alleghenyDayUsePass: {
  name: string
  price: string
  priceNote: string
  seo: { title: string; description: string }
  hero: Photo
  art: SizedPhoto
  logo: SizedPhoto
  summary: string
  covers: { label: string; value: string }[]
  steps: string[]
  mosaic: Photo[]
  buy: Cta
} = {
  name: '2027 Day Use Pass',
  price: '$65',
  priceNote: 'per pass',
  seo: {
    title: '2027 Day Use Pass | Allegheny National Forest | BA Services',
    description:
      'Buy the 2027 Day Use Pass for the Allegheny National Forest online. $65 per pass, one vehicle, paid by card at checkout.',
  },
  hero: {
    src: '/images/allegheny/willow-bay-boats.jpg',
    alt: 'Fishing boats on the water at Willow Bay under a sky of scattered clouds',
  },
  art: {
    src: '/images/allegheny/allegheny-2027-day-use-pass.jpg',
    alt: 'The Allegheny Recreation Services 2027 Day Use Pass for the Allegheny National Forest',
    width: 480,
    height: 274,
  },
  logo: {
    src: '/images/allegheny/ars-logo.png',
    alt: 'Allegheny Recreation Services logo: a tent, pines and a kayak on the water',
    width: 628,
    height: 528,
  },
  summary: 'One vehicle day-use pass for the 2027 Allegheny National Forest season.',
  covers: [
    { label: 'Covers', value: 'One vehicle' },
    { label: 'Use', value: 'Day use' },
    { label: 'Season', value: '2027' },
    { label: 'Where', value: 'Allegheny National Forest' },
  ],
  steps: [
    'Enter the license plate number and state of the vehicle at checkout.',
    'Pay by card at checkout.',
    'A receipt is emailed to you after you pay.',
  ],
  mosaic: [
    { src: '/images/allegheny/hearts-content-campsite.jpg', alt: 'A campsite with a picnic table among tall trees at Hearts Content Recreation Area' },
    { src: '/images/allegheny/kiasutha-beach.jpg', alt: 'A stone-walled path under trees leading toward the beach at Kiasutha Recreation Area' },
    { src: '/images/allegheny/dewdrop-run.jpg', alt: 'Dewdrop Run flowing over rocks through woods at Dewdrop Recreation Area' },
    { src: '/images/allegheny/loleta-pavilion.jpg', alt: 'A shingled picnic pavilion with tables at Loleta Recreation Area' },
    { src: '/images/allegheny/tracy-ridge-entrance.jpg', alt: 'The Tracy Ridge Recreation Area entrance sign beside a forest road' },
    { src: '/images/allegheny/buckaloons-boat-launch.jpg', alt: 'A path leading down to the boat launch at Buckaloons Recreation Area' },
  ],
  buy: { label: 'Buy the 2027 Day Use Pass', url: PASS_CHECKOUT_URL, kind: 'external' },
}
