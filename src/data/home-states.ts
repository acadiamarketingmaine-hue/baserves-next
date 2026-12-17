/**
 * Published home-page states and properties list (formerly inline in HomeClient.tsx).
 * PURE: no imports (tests and place-directory load this file directly).
 */

export interface HomeStateProperty {
  name: string
  tagline: string
  location: string
  stats: Record<string, string | undefined>
  activities: string[]
  href: string
  image: string
}

export interface HomeStateGroup {
  name: string
  icon: string
  logo?: string
  heading: string
  properties: HomeStateProperty[]
}

export const HOME_STATES: HomeStateGroup[] = [
  {
    name: 'Alabama',
    icon: '/images/states/alabama.png',
    heading: 'Camping, Birding & Waterfalls in Alabama',
    properties: [
      {
        name: 'Bankhead National Forest',
        tagline: 'The Land of a Thousand Waterfalls',
        location: 'Northwest Alabama',
        stats: { acres: '180,000+', birdSpecies: '84', wilderness: 'Sipsey' },
        activities: ['Birding', 'Waterfall Hikes', 'Sipsey Wilderness', 'Shooting Range', 'Scenic Drives'],
        href: '/bankhead-national-forest',
        image: '/images/bankhead-bicycle-trail.jpg',
      },
      {
        name: 'Clear Creek Recreation Area',
        tagline: '102 Campsites on Lewis Smith Lake',
        location: 'Bankhead National Forest, AL',
        stats: { campsites: '102', loops: '4', trails: '2' },
        activities: ['Camping', 'Swimming Beach', 'Boat Ramp', 'Hiking Trails', 'Group Camping'],
        href: '/experiences/clear-creek-recreation-area',
        image: '/images/clear-creek-swimming.jpg',
      },
      {
        name: 'Corinth Recreation Area',
        tagline: 'Modern Full-Hookup Campground',
        location: 'Bankhead National Forest, AL',
        stats: { sites: '52 + 10 tent', pavilion: '100-person', trail: '1.3 mi' },
        activities: ['Full Hookup Camping', 'Swimming', 'Boat Ramp', 'Bobwhite Trail', 'Pavilion'],
        href: '/experiences/corinth-recreation-area',
        image: '/images/corinth-boat-ramp.jpg',
      },
    ],
  },
  {
    name: 'Indiana',
    icon: '/images/states/indiana.png',
    heading: 'Lakeside Adventures in Indiana',
    properties: [
      {
        name: 'Hoosier National Forest',
        tagline: "Southern Indiana's Natural Treasure",
        location: 'Southern Indiana',
        stats: { acres: '200,000+', recAreas: '3', trails: '260+ miles' },
        activities: ['Camping', 'Hiking', 'Fishing', 'Swimming', 'Scenic Drives'],
        href: '/hoosier-national-forest',
        image: '/images/indian-celina/fall-road.jpg',
      },
      {
        name: 'Hardin Ridge Recreation Area',
        tagline: 'Scenic Lakeside Camping & Outdoor Fun in Indiana',
        location: 'Bloomington, IN | Hoosier National Forest',
        stats: { campsites: '195', trails: 'Multiple', lake: 'Monroe Lake' },
        activities: ['Hiking', 'Boating', 'Fishing', 'Swimming', 'RV & Tent Camping'],
        href: '/hardin-ridge-recreation-area',
        image: '/images/hardin-ridge/beach.jpg',
      },
      {
        name: 'Indian-Celina Lakes Recreation Area',
        tagline: 'Lakeside Adventure & Tranquil Camping in Indiana',
        location: 'Perry County, IN | Hoosier National Forest',
        stats: { campsites: '59', lakes: '2', trails: '10+ miles' },
        activities: ['Fishing', 'Kayaking', 'Hiking', 'Swimming', 'RV & Tent Camping'],
        href: '/indian-celina-lakes-recreation-area',
        image: '/images/indian-celina/lake-view.jpg',
      },
      {
        name: 'Tipsaw Lake Recreation Area',
        tagline: 'Scenic Lakeside Camping & Outdoor Adventure in Indiana',
        location: 'Perry County, IN | Hoosier National Forest',
        stats: { campsites: '49', lake: '131 acres', trails: '8+ miles' },
        activities: ['Boating', 'Fishing', 'Hiking', 'Swimming', 'RV & Tent Camping'],
        href: '/tipsaw-lake-recreation-area',
        image: '/images/tipsaw-lake/beach-swimming.jpg',
      },
    ],
  },
  {
    name: 'Maine',
    icon: '/images/states/maine.png',
    heading: 'Scenic Riverside Camping in Maine',
    properties: [
      {
        name: 'Canal Bridge Campground',
        tagline: '36 Campsites & 5 Tent Sites on the Saco River',
        location: 'Fryeburg, ME',
        stats: { campsites: '36', tentSites: '5', river: 'Saco River' },
        activities: ['Kayaking', 'Fishing', 'River Access', 'Pet Friendly', 'RV & Tent Camping'],
        href: '/experiences/canal-bridge',
        image: '/images/canal-bridge/beach-1.jpg',
      },
    ],
  },
  {
    name: 'Michigan',
    icon: '/images/states/michigan.png',
    logo: undefined,
    heading: "Michigan's Ultimate Outdoor Escape",
    properties: [
      {
        name: 'Yankee Springs Recreation Area',
        tagline: "Michigan's Ultimate Outdoor Escape",
        location: 'Barry County, MI',
        stats: { campsites: '200+', trails: '30+ miles', acres: '5,200+' },
        activities: ['Boating', 'Fishing', 'Hiking', 'Mountain Biking', 'RV & Tent Camping'],
        href: '/yankee-springs-recreation-area',
        image: '/images/yankee-springs/hill-cabins.jpg',
      },
      {
        name: 'Chief Noonday Outdoor Center',
        tagline: 'Rustic Group Camp & Retreat Center',
        location: 'Middleville, MI | Yankee Springs',
        stats: { cabins: '4', capacity: '26', built: '1938' },
        activities: ['Group Camping', 'Team Building', 'Nature Education', 'Retreats'],
        href: '/chief-noonday-outdoor-center',
        image: '/images/chief-noonday/deer-lodge.jpg',
      },
      {
        name: 'Long Lake Outdoor Center',
        tagline: 'Seasonal Outdoor Education & Recreation',
        location: 'Middleville, MI',
        stats: { capacity: '120', cabins: '16', lake: 'Private Lake' },
        activities: ['Group Camping', 'Outdoor Education', 'Team Building', 'Lake Activities'],
        href: '/long-lake-outdoor-center',
        image: '/images/long-lake/fall-foliage.jpg',
      },
    ],
  },
  {
    name: 'Missouri',
    icon: '/images/states/missouri.png',
    heading: 'Historic & Scenic Outdoor Escape in Missouri',
    properties: [
      {
        name: 'Meramec State Park',
        tagline: 'Premier Camping & Caving Destination on the Meramec River',
        location: 'Sullivan, MO',
        stats: { campsites: 'Multiple', river: 'Meramec River', acres: '6,800+' },
        activities: ['Watercraft Rentals', 'Camping', 'Hiking', 'Fishing', 'Swimming'],
        href: '/experiences/meramec-state-park',
        image: '/images/meramec-state-park/cabin-2.jpg',
      },
      {
        name: 'Washington State Park',
        tagline: 'Historic & Scenic Outdoor Escape in Missouri',
        location: 'De Soto, MO',
        stats: { campsites: '50+', trails: '10+ miles', acres: '2,157' },
        activities: ['Hiking', 'Camping', 'Swimming', 'Historic Sites', 'Watercraft Rentals'],
        href: '/washington-state-park',
        image: '/images/washington-thunderbird-lodge.png',
      },
    ],
  },
  {
    name: 'Rhode Island',
    icon: '/images/states/rhode-island.png',
    heading: "Rhode Island's Premier Campground Since 1934",
    properties: [
      {
        name: 'Burlingame State Park',
        tagline: '755 Campsites & 20 Cabins on Watchaug Pond',
        location: 'Charlestown, RI',
        stats: { campsites: '755', cabins: '20', acres: '3,100+' },
        activities: ['Swimming', 'Fishing', 'Boating', 'Hiking', 'Wildlife Viewing'],
        href: '/experiences/burlingame-state-park',
        image: '/images/Burlingame2-1536x1152.jpg',
      },
    ],
  },
  {
    name: 'West Virginia',
    icon: '/images/states/west-virginia.png',
    heading: 'Untamed Wilderness in West Virginia',
    properties: [
      {
        name: 'Monongahela National Forest',
        tagline: 'Untamed Wilderness in West Virginia',
        location: 'West Virginia',
        stats: { acres: '921,000+', trails: '800+ miles', elevation: '4,863 ft' },
        activities: ['Hiking', 'Scenic Drives', 'Fishing', 'Rock Climbing', 'Camping'],
        href: '/monongahela-national-forest',
        image: '/images/monongahela/spruce-knob-panorama.jpg',
      },
      {
        name: 'Big Bend Campground',
        tagline: 'Riverside Camping on the South Branch',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '46', river: 'South Branch', trails: 'Multiple' },
        activities: ['Camping', 'Fishing', 'Hiking', 'Swimming', 'Wildlife Viewing'],
        href: '/monongahela-national-forest/big-bend-campground',
        image: '/images/monongahela/entrance-sign.jpg',
      },
      {
        name: 'Jess Judy Group Campground',
        tagline: 'Group Camping in the Alleghenies',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '3 group', capacity: '120', setting: 'Forested' },
        activities: ['Group Camping', 'Hiking', 'Fishing', 'Nature Study'],
        href: '/monongahela-national-forest/jess-judy-group-campground',
        image: '/images/monongahela/entrance-sign.jpg',
      },
      {
        name: 'Seneca Shadows Campground',
        tagline: 'Camping Beneath Seneca Rocks',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '80+', landmark: 'Seneca Rocks', river: 'North Fork' },
        activities: ['Camping', 'Rock Climbing', 'Hiking', 'Fishing', 'Scenic Views'],
        href: '/monongahela-national-forest/seneca-shadows-campground',
        image: '/images/monongahela/seneca-rocks-sign.jpg',
      },
      {
        name: 'Spruce Knob Lake Campground',
        tagline: "Camping at West Virginia's Highest Point",
        location: 'Monongahela National Forest, WV',
        stats: { elevation: '4,863 ft', lake: 'Spruce Knob Lake', sites: '42' },
        activities: ['Camping', 'Fishing', 'Hiking', 'Stargazing', 'Nature Study'],
        href: '/monongahela-national-forest/spruce-knob-lake-campground',
        image: '/images/monongahela/spruce-knob-sign.jpg',
      },
      {
        name: 'Gatewood Group Campground',
        tagline: 'Group Retreat in the Forest',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '1 group', capacity: '30', setting: 'Secluded' },
        activities: ['Group Camping', 'Hiking', 'Fishing', 'Nature Study'],
        href: '/monongahela-national-forest/gatewood-group-campground',
        image: '/images/monongahela/entrance-sign.jpg',
      },
      {
        name: 'Stuart Recreation Area',
        tagline: 'Lakeside Day Use & Picnicking',
        location: 'Monongahela National Forest, WV',
        stats: { lake: 'Stuart Lake', activities: 'Day Use', setting: 'Scenic' },
        activities: ['Picnicking', 'Fishing', 'Swimming', 'Hiking', 'Nature Study'],
        href: '/monongahela-national-forest/stuart-recreation-area',
        image: '/images/monongahela/entrance-sign.jpg',
      },
    ],
  },
]
