/**
 * Published recreation areas list for /experiences#all-recreation-areas.
 * PURE: imports only new-forests.ts (tests and place-directory load this directly).
 */

import { listedNewForests } from './new-forests.ts'

export interface ExperienceLocationEntry {
  name: string
  tagline: string
  description: string
  location: string
  image: string
  slug: string
}

export const EXPERIENCES_LOCATIONS: ExperienceLocationEntry[] = [
  {
    name: 'Bankhead National Forest',
    tagline: 'The Land of a Thousand Waterfalls',
    description: '180,000+ acres of canyons, waterfalls, old-growth forests, and exceptional birding',
    location: 'Lawrence, Winston & Franklin Counties, AL',
    image: '/images/bankhead-bicycle-trail.jpg',
    slug: 'bankhead-national-forest',
  },
  {
    name: 'Clear Creek Recreation Area',
    tagline: "Alabama's Premier Lakeside Campground",
    description: '102 campsites on Lewis Smith Lake with swimming, trails, and group camping',
    location: 'Bankhead National Forest, AL',
    image: '/images/clear-creek-swimming.jpg',
    slug: 'experiences/clear-creek-recreation-area',
  },
  {
    name: 'Corinth Recreation Area',
    tagline: 'Modern Full-Hookup Campground',
    description: '52 full-hookup sites and 10 tent sites on Lewis Smith Lake',
    location: 'Bankhead National Forest, AL',
    image: '/images/corinth-boat-ramp.jpg',
    slug: 'experiences/corinth-recreation-area',
  },
  {
    name: 'Tipsaw Lake Recreation Area',
    tagline: 'Lakeside Camping in Hoosier National Forest',
    description: '49 campsites on a 131-acre lake with beach, trails, and group camping',
    location: 'Perry County, IN',
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    slug: 'tipsaw-lake-recreation-area',
  },
  {
    name: 'Hardin Ridge Recreation Area',
    tagline: 'Lakeside Camping on Monroe Lake',
    description: "195 campsites on Indiana's largest lake with beach, boat ramp, and cabins",
    location: 'Monroe County, IN',
    image: '/images/hardin-ridge/overlook.jpg',
    slug: 'hardin-ridge-recreation-area',
  },
  {
    name: 'Canal Bridge Campground',
    tagline: 'Scenic Riverside Camping in Maine',
    description: '36 campsites on the Saco River with White Mountain views',
    location: 'Fryeburg, ME',
    image: '/images/canal-bridge/beach-1.jpg',
    slug: 'experiences/canal-bridge',
  },
  {
    name: 'Yankee Springs Recreation Area',
    tagline: "Michigan's Ultimate Outdoor Escape",
    description: '5,200+ acres with 200+ campsites, 30+ miles of trails, and year-round recreation',
    location: 'Barry County, MI',
    image: '/images/yankee-springs/hill-cabins.jpg',
    slug: 'yankee-springs-recreation-area',
  },
  {
    name: 'Long Lake Outdoor Center',
    tagline: 'Historic CCC Property Since 1939',
    description: '16 cabins, 4 bunkhouses, and a 120-seat lodge on the National Registry',
    location: 'Yankee Springs, MI',
    image: '/images/long-lake/fall-aerial.jpg',
    slug: 'long-lake-outdoor-center',
  },
  {
    name: 'Meramec State Park',
    tagline: "Missouri's Scenic CCC-Built State Park",
    description: '19 cabins, 40+ caves, motel, and river float rentals along the Meramec River',
    location: 'Sullivan, MO',
    image: '/images/meramec-state-park/cabin-2.jpg',
    slug: 'experiences/meramec-state-park',
  },
  {
    name: 'Washington State Park',
    tagline: 'Ancient Petroglyphs & Natural Beauty',
    description: '2,157 acres with 11 cabins, pool, 147 bird species, and Fish of the Big River series',
    location: 'De Soto, MO',
    image: '/images/washington-thunderbird-lodge.png',
    slug: 'washington-state-park',
  },
  {
    name: 'Burlingame State Park',
    tagline: "Rhode Island's Premier Campground Since 1934",
    description: '755 campsites, 20 cabins, and a rich history on Watchaug Pond',
    location: 'Charlestown, RI',
    image: '/images/Burlingame2-1536x1152.jpg',
    slug: 'experiences/burlingame-state-park',
  },
  {
    name: 'Monongahela National Forest',
    tagline: 'Wild & Wonderful West Virginia',
    description: '921,000 acres with 800+ miles of trails, 5 wilderness areas, and Spruce Knob',
    location: 'Eastern West Virginia',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
    slug: 'monongahela-national-forest',
  },
  // Listed once NEW_FORESTS_PUBLIC is switched on.
  ...listedNewForests().map((f) => ({
    name: f.name,
    tagline: f.tagline,
    description: f.description,
    location: f.state,
    image: f.image,
    slug: f.href.slice(1),
  })),
]
