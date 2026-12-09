import type { Photo } from '../types'

/**
 * Real photographs of the Allegheny National Forest for the Allegheny pages.
 * Each is a U.S. Forest Service photo in the public domain, or a CC0 photo,
 * downloaded at its original size from Wikimedia Commons and cut to four widths
 * (up to 3200px for the full-bleed ones) in public/images/allegheny/photo.
 * PHOTO_CREDITS lists the source of each one; the pages print it.
 */
const BASE = '/images/allegheny/photo'

function sharp(name: string, widths: number[], mid: number, w: number, h: number, alt: string): Photo {
  return {
    src: `${BASE}/${name}-${mid}.jpg`,
    srcSet: widths.map((x) => `${BASE}/${name}-${x}.jpg ${x}w`).join(', '),
    width: w,
    height: h,
    alt,
  }
}

const FULL = [800, 1600, 2400, 3200]
const CARD = [640, 1200, 1800, 2400]

export const PHOTOS = {
  hero: sharp('rimrock-overlook-autumn', FULL, 1600, 1600, 1068, 'Autumn color on the hills above the Allegheny Reservoir, seen from Rimrock Overlook'),
  band: sharp('reservoir-kinzua-point', FULL, 1600, 1600, 1068, 'The blue water of the Allegheny Reservoir between wooded hills, seen from Kinzua Point'),
  full: sharp('river-valley-overlook', FULL, 1600, 1600, 1068, 'A river winding through forested hills, seen from an overlook in the Allegheny National Forest'),
  angle: sharp('woodland-trail-autumn', CARD, 1200, 1200, 900, 'A woodland trail in autumn in the Allegheny National Forest'),
  kiasutha: sharp('reservoir-shoreline', CARD, 1200, 1200, 799, 'A wooded shoreline on the Allegheny Reservoir'),
  tracy: sharp('rimrock-trail-woods', CARD, 1200, 1200, 801, 'Autumn woods along the trail at Rimrock Overlook'),
  loleta: sharp('loleta-pavilion-millpond', CARD, 1200, 1200, 900, 'Anglers beside a picnic pavilion on the mill pond at Loleta Recreation Area'),
  willow: sharp('reservoir-peninsula', CARD, 1200, 798, 798, 'A wooded peninsula on the Allegheny Reservoir'),
} as const

export interface PhotoCredit {
  what: string
  by: string
  license: string
  source: string
}

const USFS = 'U.S. Forest Service, Eastern Region'
const PD = 'public domain'

export const PHOTO_CREDITS: PhotoCredit[] = [
  { what: 'Rimrock Overlook in autumn', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:191015-FS-Allegheny-CJW-007_(48914968917).jpg' },
  { what: 'Allegheny Reservoir from Kinzua Point', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:191015-FS-Allegheny-CJW-031_(48914958992).jpg' },
  { what: 'River valley overlook', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:191005-FS-Allegheny-CJW-001_(48865134983).jpg' },
  { what: 'Woodland trail in autumn', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:092017-FS-Allegheny-AJL-003_(37156483916).jpg' },
  { what: 'Allegheny Reservoir shoreline', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:181003-FS-Allegheny-AL-007_(44165989455).jpg' },
  { what: 'Rimrock Overlook trail', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:191015-FS-Allegheny-CJW-003_(48914230938).jpg' },
  { what: 'Loleta Recreation Area pavilion', by: USFS, license: PD, source: 'https://commons.wikimedia.org/wiki/File:ANF_Loleta2_062717_(34725642524).jpg' },
  { what: 'Peninsula on the Allegheny Reservoir', by: 'DimiTalen', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Tiny_peninsula_on_Lake_Allegheny,_Warren_County,_2007.jpg' },
]
