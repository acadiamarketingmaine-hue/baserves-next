/**
 * The twelve experience categories. One list so /experiences, /experiences/categories
 * and the footer cannot drift.
 *
 * Order matches the live /experiences grid: the six original categories stay in
 * their published positions and the four activity categories (fishing, swimming,
 * boating, day use) are appended, so nothing that already ranks moves.
 *
 * `count` is the number of destinations that category page lists for the
 * activity, and `image` is a photo already published elsewhere on the site.
 */
export type ExperienceCategory = {
  slug: string
  name: string
  /** Short line used on the category index cards. */
  blurb: string
  count: number
  image: string
}

export const EXPERIENCE_CATEGORIES: ExperienceCategory[] = [
  {
    slug: 'campground-rentals',
    name: 'Campground Rentals',
    blurb: 'Tent sites, full-hookup RV pads, and rustic cabins across national forests and state parks.',
    count: 12,
    image: '/images/indian-celina/campsite2.jpg',
  },
  {
    slug: 'conference-center-rentals',
    name: 'Conference Centers',
    blurb: 'Meeting halls, dining rooms, and retreat lodges for groups and weddings.',
    count: 3,
    image: '/images/long-lake/weddings/dining-hall.jpg',
  },
  {
    slug: 'hiking',
    name: 'Hiking Trails',
    blurb: 'Hundreds of miles of forest trails, lake loops, and wilderness routes.',
    count: 10,
    image: '/images/DSC_0103-2048x1365.jpg',
  },
  {
    slug: 'kayak-and-watercraft-rentals',
    name: 'Kayak & Watercraft',
    blurb: 'Kayaks, canoes, rafts, and paddleboards.',
    count: 3,
    image: '/images/burlingame-kayaks.png',
  },
  {
    slug: 'lookout-pavillions',
    name: 'Lookout Pavilions',
    blurb: 'Covered pavilions and overlooks with panoramic views of the water and ridges.',
    count: 4,
    image: '/images/meramec-state-park/overlook-pavilion.jpg',
  },
  {
    slug: 'scenic-drives',
    name: 'Scenic Drives',
    blurb: 'Highland highways and forest roads through the Appalachians and the Ozarks.',
    count: 3,
    image: '/images/monongahela/scenic-drive.jpg',
  },
  {
    slug: 'fishing',
    name: 'Fishing',
    blurb: 'Trout-stocked mountain lakes, bass reservoirs, river bends, and barrier-free piers.',
    count: 9,
    image: '/images/indian-celina/fishing-pier.jpg',
  },
  {
    slug: 'swimming-and-beaches',
    name: 'Swimming & Beaches',
    blurb: 'Sandy beaches, roped swim areas, bathhouses, and warm showers at the water\u2019s edge.',
    count: 10,
    image: '/images/tipsaw-lake/beach-swimming.jpg',
  },
  {
    slug: 'boating-and-boat-launches',
    name: 'Boating & Boat Launches',
    blurb: 'Double-lane ramps, accessible docks, electric-motor lakes, and paddlecraft rentals.',
    count: 10,
    image: '/images/clear-creek-boat-ramp.jpg',
  },
  {
    slug: 'day-use-and-picnicking',
    name: 'Day-Use & Picnicking',
    blurb: 'Reservable shelters and pavilions, beach day passes, grills, and shaded picnic areas.',
    count: 9,
    image: '/images/tipsaw-lake/twin-oaks.jpg',
  },
  {
    slug: 'rv-camping',
    name: 'RV Camping',
    blurb: 'Full-hookup pads, 30/50-amp service, pull-through sites, and dump stations.',
    count: 6,
    image: '/images/clear-creek-camping.jpg',
  },
  {
    slug: 'cabin-rentals',
    name: 'Cabin & Lodge Rentals',
    blurb: 'Rustic and historic CCC cabins, motel rooms, bunkhouses, and group lodges.',
    count: 5,
    image: '/images/meramec-state-park/cabin-2.jpg',
  },
]

/** The four water-and-day-use categories, shown first on the category index. */
export const ACTIVITY_SLUGS = [
  'fishing',
  'swimming-and-beaches',
  'boating-and-boat-launches',
  'day-use-and-picnicking',
] as const

/**
 * Words a property's own `features` list uses when it really offers one of the
 * four activity categories. A property page only links the categories its
 * features actually name, so no page sends a guest to a beach it does not have.
 */
const ACTIVITY_FEATURE_WORDS: Record<string, string[]> = {
  fishing: ['fishing', 'fish', 'angler', 'trout'],
  'swimming-and-beaches': ['swimming', 'swim', 'beach'],
  'boating-and-boat-launches': ['boating', 'boat ramp', 'boat launch', 'boats', 'paddling', 'canoe', 'kayak'],
  'day-use-and-picnicking': ['picnic', 'pavilion', 'shelter', 'day use', 'group gatherings'],
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/**
 * The activity categories a property's own features list supports, in card
 * order. Used by the one-line "More by activity" link on every area page.
 */
export function activityCategoriesFor(features: readonly string[]): ExperienceCategory[] {
  const haystack = features.map(normalize)
  return ACTIVITY_SLUGS.map((slug) => EXPERIENCE_CATEGORIES.find((c) => c.slug === slug)!).filter((c) => {
    const words = ACTIVITY_FEATURE_WORDS[c.slug] ?? []
    return words.some((w) => haystack.some((f) => f.includes(w)))
  })
}
