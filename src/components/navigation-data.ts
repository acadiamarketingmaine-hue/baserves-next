import { listedNewForests, withNewForestStates } from '@/data/new-forests'

export const topNavLinks = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Careers', href: '/careers' },
  { name: 'Contact Us', href: '/contact' },
]

export const secondaryNavLinks = [
  { name: 'Book', href: '/experiences' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'My Reservations', href: 'https://escape.baserves.com/customer/login', external: true },
  { name: 'Campgrounds', href: '/experiences/categories/campground-rentals' },
  { name: 'Watercraft', href: '/experiences/categories/kayak-and-watercraft-rentals' },
]

export interface LocationItem {
  name: string
  href: string
  image: string
  /** One line under the name in the desktop Locations menu (same facts as the Services menu). */
  blurb?: string
  children?: LocationItem[]
}

const currentLocationsByState: { state: string; icon: string; locations: LocationItem[] }[] = [
  {
    state: 'Alabama',
    icon: '/images/states/alabama.png',
    locations: [
      { name: 'Bankhead National Forest', href: '/bankhead-national-forest', image: '/images/bankhead-bicycle-trail.jpg', blurb: '2 recreation areas', children: [
        { name: 'Clear Creek Recreation Area', href: '/experiences/clear-creek-recreation-area', image: '/images/clear-creek-swimming.jpg' },
        { name: 'Corinth Recreation Area', href: '/experiences/corinth-recreation-area', image: '/images/corinth-boat-ramp.jpg' },
      ]},
    ],
  },
  {
    state: 'Indiana',
    icon: '/images/states/indiana.png',
    locations: [
      { name: 'Hoosier National Forest', href: '/hoosier-national-forest', image: '/images/hardin-ridge/aerial.jpg', blurb: '3 recreation areas', children: [
        { name: 'Hardin Ridge Recreation Area', href: '/hardin-ridge-recreation-area', image: '/images/hardin-ridge/beach.jpg' },
        { name: 'Indian-Celina Lakes Recreation Area', href: '/indian-celina-lakes-recreation-area', image: '/images/indian-celina/lake-view.jpg' },
        { name: 'Tipsaw Lake Recreation Area', href: '/tipsaw-lake-recreation-area', image: '/images/tipsaw-lake/beach-swimming.jpg' },
      ]},
    ],
  },
  {
    state: 'Maine',
    icon: '/images/states/maine.png',
    locations: [
      { name: 'Canal Bridge Campground', href: '/experiences/canal-bridge', image: '/images/canal-bridge/beach-1.jpg', blurb: '36 sites on the Saco River' },
    ],
  },
  {
    state: 'Michigan',
    icon: '/images/states/michigan.png',
    locations: [
      { name: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area', image: '/images/yankee-springs/hill-cabins.jpg', blurb: '200+ sites, 30+ miles of trails', children: [
        { name: 'Chief Noonday Outdoor Center', href: '/chief-noonday-outdoor-center', image: '/images/chief-noonday/deer-lodge.jpg' },
        { name: 'Long Lake Outdoor Center', href: '/long-lake-outdoor-center', image: '/images/long-lake/fall-aerial.jpg' },
      ]},
    ],
  },
  {
    state: 'Missouri',
    icon: '/images/states/missouri.png',
    locations: [
      { name: 'Meramec State Park', href: '/experiences/meramec-state-park', image: '/images/meramec-state-park/cabin-2.jpg', blurb: 'Lodging, dining, watercraft' },
      { name: 'Washington State Park', href: '/washington-state-park', image: '/images/washington-thunderbird-lodge.png', blurb: 'Cabins, pool, trails' },
    ],
  },
  {
    state: 'Rhode Island',
    icon: '/images/states/rhode-island.png',
    locations: [
      { name: 'Burlingame State Park', href: '/experiences/burlingame-state-park', image: '/images/Burlingame2-1536x1152.jpg', blurb: '755 sites, 20 cabins' },
    ],
  },
  {
    state: 'West Virginia',
    icon: '/images/states/west-virginia.png',
    locations: [
      { name: 'Monongahela National Forest', href: '/monongahela-national-forest', image: '/images/monongahela/spruce-knob-panorama.jpg', blurb: '6 campgrounds', children: [
        { name: 'Big Bend Campground', href: '/monongahela-national-forest/big-bend-campground', image: '/images/monongahela/scenic-drive.jpg' },
        { name: 'Jess Judy Group Campground', href: '/monongahela-national-forest/jess-judy-group-campground', image: '/images/monongahela/spruce-treetops.jpg' },
        { name: 'Seneca Shadows Campground', href: '/monongahela-national-forest/seneca-shadows-campground', image: '/images/monongahela/seneca-rocks-sign.jpg' },
        { name: 'Spruce Knob Lake Campground', href: '/monongahela-national-forest/spruce-knob-lake-campground', image: '/images/monongahela/spruce-knob-sign.jpg' },
        { name: 'Gatewood Group Campground', href: '/monongahela-national-forest/gatewood-group-campground', image: '/images/monongahela/spruce-knob-panorama.jpg' },
        { name: 'Stuart Recreation Area', href: '/monongahela-national-forest/stuart-recreation-area', image: '/images/monongahela/entrance-sign.jpg' },
      ]},
    ],
  },
]

// The new forests join the menu when NEW_FORESTS_PUBLIC is switched on.
export const locationsByState = withNewForestStates(currentLocationsByState, (f) => ({
  state: f.state,
  icon: f.icon,
  locations: [{ name: f.name, href: f.href, image: f.image, blurb: f.blurb, children: f.children }],
}))

export interface SearchItem {
  title: string
  description: string
  href: string
  category: string
  keywords: string[]
}

export const searchIndex: SearchItem[] = [
  ...listedNewForests().map((f) => ({ title: f.name, description: f.description, href: f.href, category: 'Locations', keywords: [f.state.toLowerCase(), 'national forest', 'camping', ...(f.children?.map((c) => c.name.toLowerCase()) ?? [])] })),
  // Pages
  { title: 'Home', description: 'BA Services homepage — outdoor recreation management', href: '/', category: 'Pages', keywords: ['home', 'main', 'recreation', 'outdoor'] },
  { title: 'About Us', description: 'Our mission, values, and team', href: '/about', category: 'Pages', keywords: ['about', 'mission', 'team', 'values', 'company', 'who'] },
  { title: 'Contact', description: 'Get in touch with our team', href: '/contact', category: 'Pages', keywords: ['contact', 'email', 'phone', 'message', 'help', 'support'] },
  { title: 'Careers', description: 'Job openings and employment application', href: '/careers', category: 'Pages', keywords: ['careers', 'jobs', 'hiring', 'employment', 'apply', 'work', 'application'] },
  { title: 'Rewards', description: 'BA Services rewards program — coming soon', href: '/rewards', category: 'Pages', keywords: ['rewards', 'loyalty', 'points', 'perks', 'program'] },
  { title: 'Pricing & Rates', description: 'Published cabin, motel, watercraft, shelter, range, and wedding rates', href: '/pricing', category: 'Pages', keywords: ['pricing', 'price', 'rates', 'cost', 'how much', 'cabin rates', 'rental rates', 'wedding cost', 'refund'] },
  { title: 'Leave a Review', description: 'Share feedback about your visit', href: '/leave-a-review', category: 'Pages', keywords: ['review', 'feedback', 'rating', 'experience'] },
  { title: 'Privacy Policy', description: 'Our privacy and data practices', href: '/privacy', category: 'Pages', keywords: ['privacy', 'policy', 'data'] },

  // Services
  { title: 'Our Services', description: 'Recreation area management services', href: '/services', category: 'Services', keywords: ['services', 'management'] },
  { title: 'Campground & Park Maintenance', description: 'Comprehensive campground and park facility maintenance', href: '/services/campground-park-maintenance', category: 'Services', keywords: ['campground', 'park', 'maintenance', 'facility', 'grounds'] },
  { title: 'Landscaping & Groundskeeping', description: 'Professional landscaping for recreation areas', href: '/services/landscaping-and-groundskeeping', category: 'Services', keywords: ['landscaping', 'groundskeeping', 'lawn', 'mowing', 'trees'] },
  { title: 'Rest Area Cleaning & Upkeep', description: 'Rest area and restroom cleaning services', href: '/services/rest-area-cleaning-and-upkeep', category: 'Services', keywords: ['rest area', 'cleaning', 'restroom', 'bathroom', 'upkeep', 'janitorial'] },
  { title: 'Preventive Maintenance & Repairs', description: 'Equipment and infrastructure repair services', href: '/services/preventive-maintenance-and-repairs', category: 'Services', keywords: ['maintenance', 'repairs', 'preventive', 'equipment', 'infrastructure', 'plumbing', 'electrical'] },

  // Locations
  { title: 'Parks by State', description: 'Campgrounds, parks, and rest areas in nine states', href: '/states', category: 'Locations', keywords: ['states', 'state', 'alabama', 'indiana', 'iowa', 'maine', 'michigan', 'missouri', 'rhode island', 'utah', 'west virginia', 'near me'] },
  { title: 'All Locations', description: 'Explore all our recreation areas', href: '/experiences', category: 'Locations', keywords: ['locations', 'all', 'explore', 'recreation areas'] },
  { title: 'Hoosier National Forest', description: 'Southern Indiana — 200,000 acres with 3 recreation areas, trails, and camping', href: '/hoosier-national-forest', category: 'Locations', keywords: ['hoosier', 'indiana', 'national forest', 'southern indiana', 'hiking', 'camping'] },
  { title: 'Tipsaw Lake Recreation Area', description: 'Hoosier National Forest, Indiana — boating, fishing, swimming, camping', href: '/tipsaw-lake-recreation-area', category: 'Locations', keywords: ['tipsaw', 'lake', 'indiana', 'hoosier', 'boating', 'fishing', 'swimming', 'camping'] },
  { title: 'Indian-Celina Lakes Recreation Area', description: 'Hoosier National Forest, Indiana — twin lakes, fishing pier, camping', href: '/indian-celina-lakes-recreation-area', category: 'Locations', keywords: ['indian', 'celina', 'lakes', 'indiana', 'hoosier', 'fishing', 'camping', 'boating'] },
  { title: 'Yankee Springs Recreation Area', description: 'Gun Lake, Michigan — camping, hiking, mountain biking, horseback riding', href: '/yankee-springs-recreation-area', category: 'Locations', keywords: ['yankee springs', 'michigan', 'gun lake', 'camping', 'hiking', 'mountain biking', 'horseback'] },
  { title: 'Hardin Ridge Recreation Area', description: 'Monroe Lake, Indiana — hiking, swimming, boating, camping', href: '/hardin-ridge-recreation-area', category: 'Locations', keywords: ['hardin ridge', 'indiana', 'monroe lake', 'hiking', 'swimming', 'boating', 'camping'] },
  { title: 'Monongahela National Forest', description: 'West Virginia — hiking, fishing, wildlife, fall foliage', href: '/monongahela-national-forest', category: 'Locations', keywords: ['monongahela', 'west virginia', 'hiking', 'fishing', 'wildlife', 'forest', 'foliage'] },
  { title: 'Washington State Park', description: 'De Soto, Missouri — cabins, watercraft rentals, hiking', href: '/washington-state-park', category: 'Locations', keywords: ['washington', 'missouri', 'de soto', 'cabins', 'watercraft', 'kayak', 'canoe', 'hiking'] },
  { title: 'Long Lake Outdoor Center', description: 'Michigan — cabins, campgrounds, outdoor activities', href: '/long-lake-outdoor-center', category: 'Locations', keywords: ['long lake', 'michigan', 'cabins', 'campground', 'outdoor'] },
  { title: 'Chief Noonday Outdoor Center', description: 'Michigan — cabins, camping, outdoor recreation', href: '/chief-noonday-outdoor-center', category: 'Locations', keywords: ['chief noonday', 'michigan', 'cabins', 'camping', 'outdoor'] },
  { title: 'Bankhead National Forest', description: 'Alabama — Sipsey Wilderness, birding, waterfalls, shooting range', href: '/bankhead-national-forest', category: 'Locations', keywords: ['bankhead', 'alabama', 'sipsey', 'wilderness', 'hiking', 'waterfalls', 'canyons', 'birding', 'shooting range'] },

  // Experiences (detailed pages)
  { title: 'Clear Creek Recreation Area', description: '102 campsites on Lewis Smith Lake — swimming, trails, group camping', href: '/experiences/clear-creek-recreation-area', category: 'Experiences', keywords: ['clear creek', 'lewis smith', 'alabama', 'bankhead', 'swimming', 'camping', 'boat ramp', 'hiking'] },
  { title: 'Corinth Recreation Area', description: '52 full-hookup sites on Lewis Smith Lake — pavilion, Bobwhite Trail', href: '/experiences/corinth-recreation-area', category: 'Experiences', keywords: ['corinth', 'lewis smith', 'alabama', 'bankhead', 'full hookup', 'pavilion', 'bobwhite', 'tent camping'] },
  { title: 'Burlingame State Park', description: '755 campsites & 20 cabins on Watchaug Pond — Rhode Island since 1934', href: '/experiences/burlingame-state-park', category: 'Experiences', keywords: ['burlingame', 'rhode island', 'watchaug', 'cabins', 'camping', 'swimming', 'wildlife', 'history'] },
  { title: 'Canal Bridge Campground', description: '36 campsites on the Saco River — kayaking, fishing, pet friendly', href: '/experiences/canal-bridge', category: 'Experiences', keywords: ['canal bridge', 'maine', 'saco river', 'kayaking', 'fishing', 'tent', 'camping', 'fryeburg'] },
  { title: 'Meramec State Park', description: 'Cabins, motel, and watercraft on the Meramec River', href: '/experiences/meramec-state-park', category: 'Experiences', keywords: ['meramec', 'missouri', 'cabins', 'motel', 'watercraft', 'canoe', 'kayak'] },

  // Experience Categories
  { title: 'Campground Rentals', description: 'Browse campground and cabin rentals', href: '/experiences/categories/campground-rentals', category: 'Experiences', keywords: ['campground', 'camping', 'cabin', 'rentals', 'tent', 'rv'] },
  { title: 'Kayak & Watercraft Rentals', description: 'Kayak, canoe, and raft rentals', href: '/experiences/categories/kayak-and-watercraft-rentals', category: 'Experiences', keywords: ['kayak', 'watercraft', 'canoe', 'raft', 'boat', 'floating', 'paddle', 'river'] },
  { title: 'Hiking Trails', description: 'Explore scenic hiking trails', href: '/experiences/categories/hiking', category: 'Experiences', keywords: ['hiking', 'trails', 'walking', 'nature', 'scenic'] },
  { title: 'Scenic Drives', description: 'Discover beautiful scenic drives', href: '/experiences/categories/scenic-drives', category: 'Experiences', keywords: ['scenic', 'drives', 'driving', 'tour', 'views'] },
  { title: 'Conference Center Rentals', description: 'Event and meeting space rentals', href: '/experiences/categories/conference-center-rentals', category: 'Experiences', keywords: ['conference', 'center', 'meeting', 'event', 'rental', 'pavilion'] },
  { title: 'Lookout Pavilions', description: 'Scenic overlooks and covered pavilions', href: '/experiences/categories/lookout-pavillions', category: 'Experiences', keywords: ['lookout', 'pavilion', 'overlook', 'picnic', 'gathering'] },
  { title: 'Fishing', description: 'Trout lakes, bass reservoirs, and fishing piers', href: '/experiences/categories/fishing', category: 'Experiences', keywords: ['fishing', 'fish', 'angler', 'trout', 'bass', 'pier'] },
  { title: 'Swimming & Beaches', description: 'Sandy beaches, swim areas, and bathhouses', href: '/experiences/categories/swimming-and-beaches', category: 'Experiences', keywords: ['swimming', 'swim', 'beach', 'bathhouse', 'lake'] },
  { title: 'Boating & Boat Launches', description: 'Boat ramps, launches, docks, and rentals', href: '/experiences/categories/boating-and-boat-launches', category: 'Experiences', keywords: ['boating', 'boat', 'launch', 'ramp', 'dock', 'canoe', 'kayak'] },
  { title: 'Day-Use & Picnicking', description: 'Picnic shelters, pavilions, and day passes', href: '/experiences/categories/day-use-and-picnicking', category: 'Experiences', keywords: ['day use', 'picnic', 'shelter', 'pavilion', 'grill'] },

  // Booking
  { title: 'Book a Reservation', description: 'Book cabins, campsites, and watercraft', href: '/experiences', category: 'Booking', keywords: ['book', 'reserve', 'reservation', 'booking'] },
  { title: 'My Reservations', description: 'View and manage your reservations', href: 'https://escape.baserves.com/customer/login', category: 'Booking', keywords: ['reservations', 'my bookings', 'manage', 'login', 'account'] },
]
