/**
 * Verified BA Services recreation destinations for the National Explorer map
 * and the shared place directory.
 * PURE: no imports (tests and place-directory load this file directly).
 */

export type NationalMapFacet = 'cabins' | 'rv' | 'water' | 'hiking' | 'camping'

export interface RawRecreationEntry {
  id: string
  name: string
  stateCode: string
  stateName: string
  regionLabel: string
  lat: number
  lng: number
  href: string
  image: string
  excerpt: string
  highlights: string[]
  facets: NationalMapFacet[]
  clusterGroup?: string
  /** When set, used instead of resolvePropertyBookingUrl(href). */
  bookingUrl?: string | null
}

/**
 * Verified BA Services recreation destinations (coordinates cross-checked
 * against src/components/PropertyMap.tsx and each property page's COORDS;
 * Chief Noonday Outdoor Center sits inside Yankee Springs Recreation Area
 * and uses Yankee Springs' verified repo coordinates).
 */
export const RAW_RECREATION_LOCATIONS: readonly RawRecreationEntry[] = [
  // Alabama — Bankhead National Forest
  {
    id: 'bankhead-national-forest',
    name: 'Bankhead National Forest',
    stateCode: 'AL',
    stateName: 'Alabama',
    regionLabel: 'Northwest Alabama · USFS',
    lat: 34.2,
    lng: -87.35,
    href: '/bankhead-national-forest',
    image: '/images/bankhead-bicycle-trail.jpg',
    excerpt:
      "180,000 acres of canyons, waterfalls, and the Sipsey Wilderness — Alabama's birding paradise.",
    highlights: ['180,000+ Acres', 'Sipsey Wilderness', 'Waterfalls & Birding', 'Lake Campgrounds'],
    facets: ['camping', 'water', 'hiking'],
    clusterGroup: 'bankhead-nf',
  },
  {
    id: 'clear-creek-recreation-area',
    name: 'Clear Creek Recreation Area',
    stateCode: 'AL',
    stateName: 'Alabama',
    regionLabel: 'Bankhead National Forest, AL',
    lat: 34.27,
    lng: -87.33,
    href: '/experiences/clear-creek-recreation-area',
    image: '/images/clear-creek-swimming.jpg',
    excerpt:
      '102 campsites on Lewis Smith Lake with swimming beach, boat ramps, and hiking trails.',
    highlights: ['102 Sites', '30/50A Hookups', 'Boat Ramp', 'Swimming Beach'],
    facets: ['camping', 'rv', 'water', 'hiking'],
    clusterGroup: 'bankhead-nf',
  },
  {
    id: 'corinth-recreation-area',
    name: 'Corinth Recreation Area',
    stateCode: 'AL',
    stateName: 'Alabama',
    regionLabel: 'Bankhead National Forest, AL',
    lat: 34.15,
    lng: -87.15,
    href: '/experiences/corinth-recreation-area',
    image: '/images/corinth-boat-ramp.jpg',
    excerpt:
      '52 full-hookup sites on Lewis Smith Lake with swimming beach, pavilion, and Bobwhite Trail.',
    highlights: ['52 Full-Hookup Sites', '100-Person Pavilion', 'Boat Ramp', 'Swimming Beach'],
    facets: ['camping', 'rv', 'water', 'hiking'],
    clusterGroup: 'bankhead-nf',
  },

  // Indiana — Hoosier National Forest
  {
    id: 'hardin-ridge-recreation-area',
    name: 'Hardin Ridge Recreation Area',
    stateCode: 'IN',
    stateName: 'Indiana',
    regionLabel: 'Hoosier National Forest, IN',
    lat: 39.07,
    lng: -86.47,
    href: '/hardin-ridge-recreation-area',
    image: '/images/hardin-ridge/beach.jpg',
    excerpt:
      "195 campsites on Monroe Lake — Indiana's largest — with beach, boat ramp, and hiking.",
    highlights: ['195 Sites', 'Monroe Lake', 'Boat Dock & Beach', '12+ Mi Trails'],
    facets: ['camping', 'rv', 'cabins', 'water', 'hiking'],
    clusterGroup: 'hoosier-nf',
  },
  {
    id: 'indian-celina-lakes-recreation-area',
    name: 'Indian-Celina Lakes Recreation Area',
    stateCode: 'IN',
    stateName: 'Indiana',
    regionLabel: 'Hoosier National Forest, IN',
    lat: 38.35,
    lng: -86.6,
    href: '/indian-celina-lakes-recreation-area',
    image: '/images/indian-celina/lake-view.jpg',
    excerpt:
      'Twin lakes with accessible fishing pier, camping, boat launch, and hiking in Hoosier National Forest.',
    highlights: ['59 Sites', 'Electric Hookups', 'Accessible Fishing Pier', 'Boat Launch'],
    facets: ['camping', 'rv', 'water', 'hiking'],
    clusterGroup: 'hoosier-nf',
  },
  {
    id: 'tipsaw-lake-recreation-area',
    name: 'Tipsaw Lake Recreation Area',
    stateCode: 'IN',
    stateName: 'Indiana',
    regionLabel: 'Hoosier National Forest, IN',
    lat: 38.23,
    lng: -86.62,
    href: '/tipsaw-lake-recreation-area',
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    excerpt:
      'Scenic 131-acre lake in Hoosier National Forest with camping, fishing, and 8+ miles of trails.',
    highlights: ['49 Sites', '50A RV Loop', '131-Acre Lake', '8+ Mi Trails'],
    facets: ['camping', 'rv', 'water', 'hiking'],
    clusterGroup: 'hoosier-nf',
  },

  // Maine
  {
    id: 'canal-bridge',
    name: 'Canal Bridge Campground',
    stateCode: 'ME',
    stateName: 'Maine',
    regionLabel: 'Fryeburg, ME · Saco River',
    lat: 44.02,
    lng: -70.97,
    href: '/experiences/canal-bridge',
    image: '/images/canal-bridge/beach-1.jpg',
    excerpt:
      'Family campground on the Saco River with 36 sites, river access, and White Mountain views.',
    highlights: ['36 Sites', 'Saco River Beach', 'Kayak & Paddling', 'White Mtn Views'],
    facets: ['camping', 'rv', 'water', 'hiking'],
  },

  // Michigan — Yankee Springs
  {
    id: 'yankee-springs-recreation-area',
    name: 'Yankee Springs Recreation Area',
    stateCode: 'MI',
    stateName: 'Michigan',
    regionLabel: 'Barry County, MI',
    lat: 42.62,
    lng: -85.32,
    href: '/yankee-springs-recreation-area',
    image: '/images/yankee-springs/hill-cabins.jpg',
    excerpt:
      '5,200 acres with 200+ campsites, 30+ miles of trails, and year-round outdoor adventure.',
    highlights: ['200+ Sites', '5,200+ Acres', '30+ Mi Trails', 'Gun Lake Access'],
    facets: ['camping', 'rv', 'cabins', 'water', 'hiking'],
    clusterGroup: 'yankee-springs',
  },
  {
    id: 'chief-noonday-outdoor-center',
    name: 'Chief Noonday Outdoor Center',
    stateCode: 'MI',
    stateName: 'Michigan',
    regionLabel: 'Yankee Springs, MI',
    lat: 42.62,
    lng: -85.32,
    href: '/chief-noonday-outdoor-center',
    image: '/images/chief-noonday/deer-lodge.jpg',
    excerpt:
      'Historic 1938 group camp and lakeside cabin retreat inside Yankee Springs Recreation Area sleeping up to 26 guests.',
    highlights: ['4 Historic Cabins', 'Sleeps 26', 'Built 1938', 'Lakefront Access'],
    facets: ['cabins', 'camping', 'water', 'hiking'],
    clusterGroup: 'yankee-springs',
  },
  {
    id: 'long-lake-outdoor-center',
    name: 'Long Lake Outdoor Center',
    stateCode: 'MI',
    stateName: 'Michigan',
    regionLabel: 'Yankee Springs, MI',
    lat: 42.55,
    lng: -85.4,
    href: '/long-lake-outdoor-center',
    image: '/images/long-lake/fall-aerial.jpg',
    excerpt:
      'CCC-built retreat center with 16 cabins, a private lake, lodge, and wedding venue.',
    highlights: ['16 CCC Cabins', '120-Seat Lodge', 'Private Lake', 'Wedding Venue'],
    facets: ['cabins', 'camping', 'water', 'hiking'],
    clusterGroup: 'yankee-springs',
  },

  // Missouri State Parks
  {
    id: 'meramec-state-park',
    name: 'Meramec State Park',
    stateCode: 'MO',
    stateName: 'Missouri',
    regionLabel: 'Sullivan, MO · Meramec River',
    lat: 38.22,
    lng: -91.08,
    href: '/experiences/meramec-state-park',
    image: '/images/meramec-state-park/cabin-2.jpg',
    excerpt:
      '6,896 acres along the Meramec River with 19 cabins, motel, float trips, and Fisher Cave.',
    highlights: ['19 Cabins & Motel', 'River Float Trips', 'Fisher Cave', '6,896 Acres'],
    facets: ['cabins', 'camping', 'water', 'hiking'],
    clusterGroup: 'missouri-parks',
  },
  {
    id: 'washington-state-park',
    name: 'Washington State Park',
    stateCode: 'MO',
    stateName: 'Missouri',
    regionLabel: 'De Soto, MO · Big River',
    lat: 38.09,
    lng: -90.68,
    href: '/washington-state-park',
    image: '/images/washington-thunderbird-lodge.png',
    excerpt:
      'Ancient petroglyphs, cabins, and 10+ miles of trails along the Big River in the Ozarks.',
    highlights: ['11 CCC Cabins', 'Ancient Petroglyphs', 'Big River', '10+ Mi Trails'],
    facets: ['cabins', 'camping', 'water', 'hiking'],
    clusterGroup: 'missouri-parks',
  },

  // Rhode Island
  {
    id: 'burlingame-state-park',
    name: 'Burlingame State Park',
    stateCode: 'RI',
    stateName: 'Rhode Island',
    regionLabel: 'Charlestown, RI · Watchaug Pond',
    lat: 41.38,
    lng: -71.72,
    href: '/experiences/burlingame-state-park',
    image: '/images/Burlingame2-1536x1152.jpg',
    excerpt:
      "Rhode Island's largest campground since 1934 — 755 sites, 20 cabins on Watchaug Pond.",
    highlights: ['755 Campsites', '20 Rustic Cabins', 'Watchaug Pond', 'Swimming Beach'],
    facets: ['camping', 'rv', 'cabins', 'water', 'hiking'],
  },

  // West Virginia
  {
    id: 'monongahela-national-forest',
    name: 'Monongahela National Forest',
    stateCode: 'WV',
    stateName: 'West Virginia',
    regionLabel: 'Allegheny Highlands, WV',
    lat: 38.7,
    lng: -79.8,
    href: '/monongahela-national-forest',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
    excerpt:
      '900,000+ acres across the Alleghenies with 800+ miles of trails and 5 wilderness areas.',
    highlights: ['921,000+ Acres', '800+ Mi Trails', '5 Wilderness Areas', '4,863 ft Peak'],
    facets: ['camping', 'rv', 'water', 'hiking'],
    clusterGroup: 'monongahela-nf',
  },

  // Pennsylvania — Allegheny National Forest
  {
    id: 'allegheny-national-forest',
    name: 'Allegheny National Forest',
    stateCode: 'PA',
    stateName: 'Pennsylvania',
    regionLabel: 'Northwestern Pennsylvania',
    lat: 41.9069611,
    lng: -79.1516454,
    href: '/allegheny-national-forest',
    bookingUrl: '/allegheny-national-forest/day-use-pass',
    image: '/images/allegheny/kiasutha-beach.jpg',
    excerpt:
      'Established in 1923, more than half a million acres with campgrounds, cabins, and boat launches. BA Services begins the concession January 1, 2027.',
    highlights: ['Established 1923', '500,000+ Acres', 'Campgrounds & Cabins', 'Boat Launches'],
    facets: ['camping', 'cabins', 'water'],
    clusterGroup: 'allegheny-nf',
  },
]

// Pin labels and "where" lines (towns only where the site already names them).
export const RECREATION_DISPLAY: Record<string, { shortName: string; where: string }> = {
  'bankhead-national-forest': { shortName: 'Bankhead NF', where: 'Northwest AL · National Forest' },
  'clear-creek-recreation-area': { shortName: 'Clear Creek', where: 'Near Jasper, AL · Bankhead NF' },
  'corinth-recreation-area': { shortName: 'Corinth', where: 'Bankhead NF, AL' },
  'hardin-ridge-recreation-area': { shortName: 'Hardin Ridge', where: 'Hoosier NF, IN · Monroe Lake' },
  'indian-celina-lakes-recreation-area': { shortName: 'Indian-Celina', where: 'Hoosier NF, IN' },
  'tipsaw-lake-recreation-area': { shortName: 'Tipsaw Lake', where: 'Hoosier NF, IN' },
  'canal-bridge': { shortName: 'Canal Bridge', where: 'Fryeburg, ME · Saco River' },
  'yankee-springs-recreation-area': { shortName: 'Yankee Springs', where: 'Middleville, MI · Barry County' },
  'chief-noonday-outdoor-center': { shortName: 'Chief Noonday', where: 'Middleville, MI · Yankee Springs' },
  'long-lake-outdoor-center': { shortName: 'Long Lake', where: 'Middleville, MI · Yankee Springs' },
  'meramec-state-park': { shortName: 'Meramec SP', where: 'Sullivan, MO · Meramec River' },
  'washington-state-park': { shortName: 'Washington SP', where: 'De Soto, MO · Big River' },
  'burlingame-state-park': { shortName: 'Burlingame SP', where: 'Charlestown, RI · Watchaug Pond' },
  'monongahela-national-forest': { shortName: 'Monongahela NF', where: 'Allegheny Highlands, WV' },
  'allegheny-national-forest': { shortName: 'Allegheny NF', where: 'Warren, PA · National Forest' },
}
