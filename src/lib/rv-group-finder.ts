/**
 * Pure data and filtering logic for the Interactive RV & Group Site
 * Compatibility Finder (/experiences/rv-and-group-finder).
 *
 * Every property, site count, hookup tier, dump station note, and season
 * below is taken directly from BA Services' published property pages.
 * Gated National Forest pages (NEW_FORESTS_PUBLIC === false) and DOT rest
 * areas are intentionally excluded.
 */

export type SetupType = 'tent' | 'small-rv' | 'full-rv' | 'group'

export type AmenityNeed =
  | 'electric-water'
  | 'boating-waterfront'
  | 'hiking-trails'
  | 'day-use'

export type RegionId = 'northeast' | 'midwest' | 'southeast-appalachian'

export interface SetupOption {
  id: SetupType
  label: string
  shortLabel: string
  hint: string
}

export interface AmenityOption {
  id: AmenityNeed
  label: string
}

export interface RegionOption {
  id: RegionId
  label: string
  states: string[]
}

export interface CompatibilityPark {
  id: string
  name: string
  location: string
  state: string
  region: RegionId
  href: string
  image: string
  imageAlt: string
  setups: SetupType[]
  amenities: AmenityNeed[]
  siteSummary: string
  hookupDetail: string
  season: string
}

export const SETUP_OPTIONS: readonly SetupOption[] = [
  {
    id: 'tent',
    label: 'Tent',
    shortLabel: 'Tent',
    hint: 'Walk-in, wooded, or lakeside tent pads',
  },
  {
    id: 'small-rv',
    label: 'Small RV / Campervan',
    shortLabel: 'Small RV / Van',
    hint: 'Vans, pop-ups, and compact trailers',
  },
  {
    id: 'full-rv',
    label: 'Full-Size RV / Trailer',
    shortLabel: 'Full-Size RV',
    hint: 'Full-length spurs, pull-throughs, or 30/50-amp pads',
  },
  {
    id: 'group',
    label: 'Group Site',
    shortLabel: 'Group Site',
    hint: 'Dedicated group loops, pavilions, or retreat lodges',
  },
]

export const AMENITY_OPTIONS: readonly AmenityOption[] = [
  { id: 'electric-water', label: 'Electric / Water' },
  { id: 'boating-waterfront', label: 'Boating / Waterfront' },
  { id: 'hiking-trails', label: 'Hiking / Trail Access' },
  { id: 'day-use', label: 'Day-Use' },
]

export const REGION_OPTIONS: readonly RegionOption[] = [
  { id: 'northeast', label: 'Northeast (ME, RI)', states: ['Maine', 'Rhode Island'] },
  { id: 'midwest', label: 'Midwest (IN, MI, MO)', states: ['Indiana', 'Michigan', 'Missouri'] },
  {
    id: 'southeast-appalachian',
    label: 'Southeast & Appalachian (AL, WV)',
    states: ['Alabama', 'West Virginia'],
  },
]

export const COMPATIBILITY_PARKS: readonly CompatibilityPark[] = [
  {
    id: 'corinth',
    name: 'Corinth Recreation Area',
    location: 'Bankhead National Forest, AL',
    state: 'Alabama',
    region: 'southeast-appalachian',
    href: '/experiences/corinth-recreation-area',
    image: '/images/Corinth-Camp-2048x1365.jpg',
    imageAlt: 'Shaded full-hookup RV sites at Corinth Recreation Area on Lewis Smith Lake in Alabama',
    setups: ['tent', 'small-rv', 'full-rv', 'group'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '52 full-hookup RV sites, 10 tent sites, and a 100-person reservable pavilion on Lewis Smith Lake.',
    hookupDetail: 'Water, sewer, and 30/50-amp electric; on-site trailer dump station',
    season: 'Seasonal operation (Bankhead NF)',
  },
  {
    id: 'clear-creek',
    name: 'Clear Creek Recreation Area',
    location: 'Bankhead National Forest, AL',
    state: 'Alabama',
    region: 'southeast-appalachian',
    href: '/experiences/clear-creek-recreation-area',
    image: '/images/clear-creek-camping.jpg',
    imageAlt: 'Paved lakeside RV and tent campsites at Clear Creek Recreation Area in Alabama',
    setups: ['tent', 'small-rv', 'full-rv', 'group'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '102 lakeside campsites across 4 loops (11 pull-through, 32 double) plus 2 tent group units for up to 25 people each.',
    hookupDetail: 'Water and 30/50-amp electric; paved spurs and group shelters',
    season: 'Seasonal operation (Bankhead NF)',
  },
  {
    id: 'hardin-ridge',
    name: 'Hardin Ridge Recreation Area',
    location: 'Monroe Lake, Hoosier National Forest, IN',
    state: 'Indiana',
    region: 'midwest',
    href: '/hardin-ridge-recreation-area',
    image: '/images/hardin-ridge-entrance-sign.jpg',
    imageAlt: 'Entrance to Hardin Ridge Recreation Area on Monroe Lake in southern Indiana',
    setups: ['tent', 'small-rv', 'full-rv', 'group'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '195 campsites across electric and primitive loops overlooking Monroe Lake, with cabins and reservable shelter houses.',
    hookupDetail: 'Electric and primitive loops; on-site sanitary dump station',
    season: 'Early April through late October',
  },
  {
    id: 'tipsaw-lake',
    name: 'Tipsaw Lake Recreation Area',
    location: 'Perry County, Hoosier National Forest, IN',
    state: 'Indiana',
    region: 'midwest',
    href: '/tipsaw-lake-recreation-area',
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    imageAlt: 'Sandy swimming beach and wooded shoreline at Tipsaw Lake Recreation Area in Indiana',
    setups: ['tent', 'small-rv', 'full-rv', 'group'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '49 campsites including the 11-site Catbrier RV loop plus Primrose and Goldenrod group areas (up to 65 people each).',
    hookupDetail: 'Water and 50-amp electric on RV pads; dump station outside campground',
    season: 'Early April through late October',
  },
  {
    id: 'indian-celina',
    name: 'Indian-Celina Lakes Recreation Area',
    location: 'Perry County, Hoosier National Forest, IN',
    state: 'Indiana',
    region: 'midwest',
    href: '/indian-celina-lakes-recreation-area',
    image: '/images/indian-celina/campsite2.jpg',
    imageAlt: 'Wooded campsite loop at Indian-Celina Lakes Recreation Area in Hoosier National Forest',
    setups: ['tent', 'small-rv', 'full-rv'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '59 campsites between two quiet forest lakes with electric-motor boat launch and Two Lakes Loop trail.',
    hookupDetail: 'Electric service at every South Slope site plus non-electric loops',
    season: 'Early April through late October',
  },
  {
    id: 'canal-bridge',
    name: 'Canal Bridge Campground',
    location: 'Fryeburg, Saco River Valley, ME',
    state: 'Maine',
    region: 'northeast',
    href: '/experiences/canal-bridge',
    image: '/images/canal-bridge/beach-1.jpg',
    imageAlt: 'Sandy Saco River beach at Canal Bridge Campground in Fryeburg, Maine',
    setups: ['tent', 'small-rv'],
    amenities: ['boating-waterfront', 'day-use'],
    siteSummary: '36 numbered riverside campsites along the Saco River with sandy beach, paddling access, and White Mountain views.',
    hookupDetail: 'Unserviced riverside sites; bathhouse, firewood, and ice on-site',
    season: 'Seasonal operation (Town of Fryeburg)',
  },
  {
    id: 'yankee-springs',
    name: 'Yankee Springs Recreation Area',
    location: 'Barry County, MI',
    state: 'Michigan',
    region: 'midwest',
    href: '/yankee-springs-recreation-area',
    image: '/images/yankee-springs/hill-cabins.jpg',
    imageAlt: 'Wooded hillside cabins and camp loops at Yankee Springs Recreation Area in Michigan',
    setups: ['tent', 'small-rv', 'group'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '5,200+ acres with 200+ campsites, 30+ miles of trails, Gun Lake access, historic cabins, and two group outdoor centers.',
    hookupDetail: 'Campground loops, cabins, and group facilities open in season',
    season: 'Year-round park; cabins and group camps in season',
  },
  {
    id: 'long-lake',
    name: 'Long Lake Outdoor Center',
    location: 'Yankee Springs, Middleville, MI',
    state: 'Michigan',
    region: 'midwest',
    href: '/long-lake-outdoor-center',
    image: '/images/long-lake/fall-aerial.jpg',
    imageAlt: 'Aerial autumn view of Long Lake Outdoor Center cabins and private lakefront in Michigan',
    setups: ['group'],
    amenities: ['boating-waterfront', 'hiking-trails'],
    siteSummary: 'Historic 1939 CCC group facility with 16 cabins, 4 bunkhouses, and a 120-seat dining lodge on a private lake.',
    hookupDetail: 'Group cabin and lodge facility (up to 120 guests); no RV pads',
    season: 'Spring through autumn (seasonal)',
  },
  {
    id: 'chief-noonday',
    name: 'Chief Noonday Outdoor Center',
    location: 'Yankee Springs, Barry County, MI',
    state: 'Michigan',
    region: 'midwest',
    href: '/chief-noonday-outdoor-center',
    image: '/images/yankee-springs/lake-cabins-picnic.jpg',
    imageAlt: 'Wooded group camp grounds at Chief Noonday Outdoor Center in Yankee Springs, Michigan',
    setups: ['group'],
    amenities: ['hiking-trails', 'day-use'],
    siteSummary: 'Four semi-rustic group cabins sleeping 26 guests, built for scout troops, church retreats, and family reunions.',
    hookupDetail: 'Group cabins and gathering hall; no RV hookup pads',
    season: 'Seasonal operation',
  },
  {
    id: 'meramec',
    name: 'Meramec State Park',
    location: 'Sullivan, MO',
    state: 'Missouri',
    region: 'midwest',
    href: '/experiences/meramec-state-park',
    image: '/images/meramec-state-park/cabin-2.jpg',
    imageAlt: 'CCC-built timber cabin surrounded by trees at Meramec State Park in Sullivan, Missouri',
    setups: ['tent', 'group'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '19 cabins, motel rooms, conference center, overlook pavilion, and Meramec River canoe and kayak float rentals.',
    hookupDetail: 'Lodging cabins, conference center, and river access; check park for camp loops',
    season: 'Seasonal lodging and river floats',
  },
  {
    id: 'washington',
    name: 'Washington State Park',
    location: 'De Soto, MO',
    state: 'Missouri',
    region: 'midwest',
    href: '/washington-state-park',
    image: '/images/washington-state-park/store.jpg',
    imageAlt: 'Historic stone camp store and grounds at Washington State Park in De Soto, Missouri',
    setups: ['tent'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '2,157 acres along the Big River with 11 CCC-era cabins, campsites, swimming pool, and 10+ miles of trails.',
    hookupDetail: 'Cabins and campsites; check-in at Thunderbird Lodge',
    season: 'Seasonal lodging and recreation',
  },
  {
    id: 'burlingame',
    name: 'Burlingame State Park',
    location: 'Charlestown, Watchaug Pond, RI',
    state: 'Rhode Island',
    region: 'northeast',
    href: '/experiences/burlingame-state-park',
    image: '/images/Burlingame2-1536x1152.jpg',
    imageAlt: 'Shaded wooded campsites at Burlingame State Park near Watchaug Pond in Rhode Island',
    setups: ['tent', 'small-rv', 'full-rv'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '755 campsites zoned for tents, small trailers, and large RVs/motorhomes plus 20 rustic cabins on Watchaug Pond.',
    hookupDetail: 'No water or electric at sites; free septic dump station for registered campers',
    season: 'Seasonal; 2-night minimum Memorial Day to Labor Day',
  },
  {
    id: 'stuart',
    name: 'Stuart Recreation Area',
    location: 'Monongahela National Forest, Elkins, WV',
    state: 'West Virginia',
    region: 'southeast-appalachian',
    href: '/monongahela-national-forest/stuart-recreation-area',
    image: '/images/monongahela/scenic-drive.jpg',
    imageAlt: 'Forested mountain corridor near Stuart Recreation Area in Monongahela National Forest, West Virginia',
    setups: ['tent', 'small-rv', 'full-rv', 'group'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '26 electric campsites with paved spurs, a 40-person group campground, river beach, and 3 reservable day-use pavilions.',
    hookupDetail: 'Electric at all 26 main sites; RV dump station adjacent to campground',
    season: 'Mid-April through late October',
  },
  {
    id: 'seneca-shadows',
    name: 'Seneca Shadows Campground',
    location: 'Monongahela National Forest, Seneca Rocks, WV',
    state: 'West Virginia',
    region: 'southeast-appalachian',
    href: '/monongahela-national-forest/seneca-shadows-campground',
    image: '/images/monongahela/seneca-rocks-sign.jpg',
    imageAlt: 'Seneca Rocks area near Seneca Shadows Campground in Monongahela National Forest, West Virginia',
    setups: ['tent', 'small-rv', 'full-rv', 'group'],
    amenities: ['electric-water', 'boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '13 electric sites (11 standard, 2 double), 25 non-electric RV/tent sites, 40 walk-in tent sites, and 3 group tent areas.',
    hookupDetail: 'Electric hookups on select paved spurs; drinking water and RV dump station on-site',
    season: 'Early April through late October',
  },
  {
    id: 'big-bend',
    name: 'Big Bend Campground',
    location: 'Monongahela National Forest, Petersburg, WV',
    state: 'West Virginia',
    region: 'southeast-appalachian',
    href: '/monongahela-national-forest/big-bend-campground',
    image: '/images/monongahela/entrance-sign.jpg',
    imageAlt: 'Monongahela National Forest entrance near Big Bend Campground on the South Branch Potomac River',
    setups: ['tent', 'small-rv', 'full-rv'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '46 riverside campsites in Smoke Hole Canyon with paved spurs for tents and RVs, 200 feet from the South Branch Potomac.',
    hookupDetail: 'Non-electric sites with paved spurs; flush restrooms, showers, and RV dump station',
    season: 'Early April through late October',
  },
  {
    id: 'spruce-knob',
    name: 'Spruce Knob Lake Campground',
    location: 'Monongahela National Forest, WV',
    state: 'West Virginia',
    region: 'southeast-appalachian',
    href: '/monongahela-national-forest/spruce-knob-lake-campground',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
    imageAlt: 'Mountain vista near Spruce Knob Lake Campground in Monongahela National Forest, West Virginia',
    setups: ['tent', 'small-rv'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: '42 high-elevation campsites (28 standard, 2 double, 12 walk-in tent) beside a 25-acre trout-stocked mountain lake.',
    hookupDetail: 'Non-electric paved spurs; vault restrooms; no RV dump station on-site',
    season: 'Mid-April through late October',
  },
  {
    id: 'gatewood',
    name: 'Gatewood Group Campground',
    location: 'Monongahela National Forest, WV',
    state: 'West Virginia',
    region: 'southeast-appalachian',
    href: '/monongahela-national-forest/gatewood-group-campground',
    image: '/images/monongahela/spruce-treetops.jpg',
    imageAlt: 'Highland forest canopy surrounding Gatewood Group Campground in West Virginia',
    setups: ['tent', 'group'],
    amenities: ['hiking-trails', 'day-use'],
    siteSummary: 'Dedicated group-only national forest campground with campfire rings, picnic areas, and nearby trail access.',
    hookupDetail: 'Group-only non-electric sites; no RV dump station on-site',
    season: 'Mid-April through late October',
  },
  {
    id: 'jess-judy',
    name: 'Jess Judy Group Campground',
    location: 'Monongahela National Forest, WV',
    state: 'West Virginia',
    region: 'southeast-appalachian',
    href: '/monongahela-national-forest/jess-judy-group-campground',
    image: '/images/monongahela/spruce-knob-sign.jpg',
    imageAlt: 'Allegheny Highlands forest setting at Jess Judy Group Campground in West Virginia',
    setups: ['tent', 'group'],
    amenities: ['boating-waterfront', 'hiking-trails', 'day-use'],
    siteSummary: 'Dedicated group-only campground in the Allegheny Highlands for scout troops, family reunions, and large clubs.',
    hookupDetail: 'Group-only non-electric sites with potable water and picnic pavilion',
    season: 'Mid-April through late October',
  },
]

export interface CompatibilityQuery {
  setup: SetupType | 'all'
  amenities: AmenityNeed[]
  /** 'all', a region id ('region:northeast'), or a state name ('Alabama'). */
  location: string
}

export function locationMatches(park: CompatibilityPark, location: string): boolean {
  if (location === 'all') return true
  if (location.startsWith('region:')) {
    return park.region === location.slice('region:'.length)
  }
  return park.state === location
}

export function filterCompatibilityParks(
  parks: readonly CompatibilityPark[],
  query: CompatibilityQuery,
): CompatibilityPark[] {
  return parks.filter((park) => {
    if (query.setup !== 'all' && !park.setups.includes(query.setup)) return false
    if (!locationMatches(park, query.location)) return false
    if (!query.amenities.every((a) => park.amenities.includes(a))) return false
    return true
  })
}

export function setupCounts(
  parks: readonly CompatibilityPark[],
  query: CompatibilityQuery,
): Record<SetupType, number> {
  const out = {} as Record<SetupType, number>
  for (const s of SETUP_OPTIONS) {
    out[s.id] = filterCompatibilityParks(parks, {
      setup: s.id,
      amenities: query.amenities,
      location: query.location,
    }).length
  }
  return out
}

export function amenityCounts(
  parks: readonly CompatibilityPark[],
  query: CompatibilityQuery,
): Record<AmenityNeed, number> {
  const out = {} as Record<AmenityNeed, number>
  for (const a of AMENITY_OPTIONS) {
    const nextAmenities = query.amenities.includes(a.id)
      ? query.amenities
      : [...query.amenities, a.id]
    out[a.id] = filterCompatibilityParks(parks, {
      setup: query.setup,
      amenities: nextAmenities,
      location: query.location,
    }).length
  }
  return out
}

export function allStates(parks: readonly CompatibilityPark[]): string[] {
  return Array.from(new Set(parks.map((p) => p.state))).sort()
}

export function setupLabel(id: SetupType): string {
  return SETUP_OPTIONS.find((s) => s.id === id)?.shortLabel ?? id
}

export function amenityLabel(id: AmenityNeed): string {
  return AMENITY_OPTIONS.find((a) => a.id === id)?.label ?? id
}
