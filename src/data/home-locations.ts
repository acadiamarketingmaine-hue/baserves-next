/**
 * Published featured destinations list (formerly inline in HomeClient.tsx).
 * PURE: no imports (tests and place-directory load this file directly).
 */

export interface HomeFeaturedLocation {
  name: string
  tagline: string
  description: string
  location: string
  features: string[]
  stats: Record<string, string | undefined>
  image: string
  slug: string
}

// All featured destinations — 3 shown at a time, auto-advancing every 6
// seconds through the carousel (see HomeClient.tsx). The order rendered is
// this array reordered per calendar day by rotateFeatured() in HomeClient(),
// so a different destination leads on different days; this base array's own
// order (alphabetical by state, then by name) only matters as the tiebreak
// within rotateFeatured's state-interleaving.
export const HOME_LOCATIONS: HomeFeaturedLocation[] = [
  // Alabama
  {
    name: 'Clear Creek Recreation Area',
    tagline: '102 Campsites on Lewis Smith Lake',
    description: 'Swimming beach, boat ramps, and hiking trails in Bankhead NF',
    location: 'Bankhead National Forest, AL',
    features: ['Camping', 'Swimming', 'Boat Ramp', 'Hiking', 'Group Camping'],
    stats: { campsites: '102', loops: '4', trails: '2' },
    image: '/images/clear-creek-swimming.jpg',
    slug: 'experiences/clear-creek-recreation-area',
  },
  {
    name: 'Corinth Recreation Area',
    tagline: 'Modern Full-Hookup Campground',
    description: '52 full-hookup sites on Lewis Smith Lake with pavilion and beach',
    location: 'Bankhead National Forest, AL',
    features: ['Full Hookup Camping', 'Swimming', 'Boat Ramp', 'Pavilion'],
    stats: { sites: '52 + 10 tent', pavilion: '100-person', trail: '1.3 mi' },
    image: '/images/corinth-boat-ramp.jpg',
    slug: 'experiences/corinth-recreation-area',
  },
  // Indiana
  {
    name: 'Hardin Ridge Recreation Area',
    tagline: "Indiana's Largest Lake Campground",
    description: '195 campsites on Monroe Lake with beach, boat ramp, and hiking',
    location: 'Bloomington, IN | Hoosier National Forest',
    features: ['Boating', 'Fishing', 'Hiking', 'Swimming', 'RV & Tent Camping'],
    stats: { campsites: '195', lake: '10,750 ac', trails: '12+ mi' },
    image: '/images/hardin-ridge/beach.jpg',
    slug: 'hardin-ridge-recreation-area',
  },
  {
    name: 'Indian-Celina Lakes Recreation Area',
    tagline: 'Twin Lakes in the Heart of Hoosier National Forest',
    description: 'Accessible fishing pier, camping, boat launch, and hiking trails',
    location: 'Perry County, IN | Hoosier National Forest',
    features: ['Fishing', 'Kayaking', 'Hiking', 'Swimming', 'RV & Tent Camping'],
    stats: { lakes: '2', campsites: '59', trails: 'Multiple' },
    image: '/images/indian-celina/lake-view.jpg',
    slug: 'indian-celina-lakes-recreation-area',
  },
  {
    name: 'Tipsaw Lake Recreation Area',
    tagline: 'Scenic Lakeside Camping & Outdoor Adventure in Indiana',
    description: 'A perfect getaway for families, anglers, and outdoor enthusiasts',
    location: 'Perry County, IN | Hoosier National Forest',
    features: ['Boating', 'Fishing', 'Hiking', 'Swimming', 'RV & Tent Camping'],
    stats: { campsites: '49', lakeSize: '131 acres', trails: '8+ miles' },
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    slug: 'tipsaw-lake-recreation-area',
  },
  // Maine
  {
    name: 'Canal Bridge Campground',
    tagline: 'Scenic Riverside Camping in Maine',
    description: 'A peaceful retreat for paddlers, anglers, and nature lovers',
    location: 'Fryeburg, ME',
    features: ['Kayaking', 'Fishing', 'Hiking', 'Wildlife Viewing', 'RV & Tent Camping'],
    stats: { sites: '36', waterfront: 'Saco River', views: 'White Mtns' },
    image: '/images/canal-bridge/beach-1.jpg',
    slug: 'experiences/canal-bridge',
  },
  // Michigan
  {
    name: 'Chief Noonday Outdoor Center',
    tagline: 'Rustic Group Camp & Retreat Center',
    description: 'Lodge accommodations and group camping in Yankee Springs',
    location: 'Middleville, MI | Yankee Springs',
    features: ['Group Camping', 'Team Building', 'Nature Education', 'Retreats'],
    stats: { cabins: '4', capacity: '26', built: '1938' },
    image: '/images/chief-noonday/deer-lodge.jpg',
    slug: 'chief-noonday-outdoor-center',
  },
  {
    name: 'Long Lake Outdoor Center',
    tagline: 'Seasonal Outdoor Education & Recreation',
    description: 'CCC-built retreat center with cabins, a private lake, and lodge',
    location: 'Middleville, MI',
    features: ['Group Camping', 'Outdoor Education', 'Team Building', 'Lake Activities'],
    stats: { cabins: '16', capacity: '120', lake: 'Private' },
    image: '/images/long-lake/fall-foliage.jpg',
    slug: 'long-lake-outdoor-center',
  },
  {
    name: 'Yankee Springs Recreation Area',
    tagline: "Michigan's Ultimate Outdoor Escape",
    description: 'A haven for outdoor lovers, families, and adventure seekers',
    location: 'Barry County, MI',
    features: ['Boating', 'Fishing', 'Hiking', 'Mountain Biking', 'RV & Tent Camping'],
    stats: { campsites: '200+', trails: '30+ miles', acres: '5,200+' },
    image: '/images/yankee-springs/hill-cabins.jpg',
    slug: 'yankee-springs-recreation-area',
  },
  // Missouri
  {
    name: 'Meramec State Park',
    tagline: 'Premier Camping & Caving on the Meramec River',
    description: 'Cabins, camping, float trips, and cave tours in the Ozarks',
    location: 'Sullivan, MO',
    features: ['Cabins', 'Float Trips', 'Cave Tours', 'Fishing', 'Hiking'],
    stats: { acres: '6,896', cabins: '19', river: 'Meramec' },
    image: '/images/meramec-state-park/cabin-2.jpg',
    slug: 'experiences/meramec-state-park',
  },
  {
    name: 'Washington State Park',
    tagline: 'Ancient Petroglyphs & Ozark Trails',
    description: 'Historic petroglyphs, rustic cabins, and trails along the Big River',
    location: 'De Soto, MO',
    features: ['Hiking', 'Cabins', 'Swimming', 'Historic Sites', 'Watercraft'],
    stats: { campsites: '50+', trails: '10+ mi', acres: '2,157' },
    image: '/images/washington-thunderbird-lodge.png',
    slug: 'washington-state-park',
  },
  // Rhode Island
  {
    name: 'Burlingame State Park',
    tagline: "Rhode Island's Largest Campground Since 1934",
    description: '755 campsites and 20 rustic cabins on the shores of Watchaug Pond',
    location: 'Charlestown, RI',
    features: ['Swimming', 'Fishing', 'Boating', 'Hiking', 'Cabins'],
    stats: { campsites: '755', cabins: '20', acres: '3,100+' },
    image: '/images/Burlingame2-1536x1152.jpg',
    slug: 'experiences/burlingame-state-park',
  },
]
