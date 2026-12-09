import type { PropertyContent } from '../types'

/**
 * Ozark-St. Francis National Forests hub, Arkansas.
 * Page: /ozark-st.francis-national-forest.
 *
 * Facts come only from FACTS.md (section B3 and the White Rock sources). BA
 * Services takes over the concession on January 1, 2027 (Andrew Dalton,
 * June 23 2026); nothing here says BA operates or manages anything today.
 *
 * Gated by src/data/new-forests.ts (NEW_FORESTS_PUBLIC).
 */
export const ozarkStFrancisNationalForest: PropertyContent = {
  slug: 'ozark-st-francis-national-forest',
  name: 'Ozark-St. Francis National Forests',
  tagline: 'National Forests',
  locationLine: 'Arkansas',
  summary:
    'The Ozark-St. Francis National Forests cover more than 1.2 million acres of Arkansas. BA Services takes over the concession at White Rock Mountain on January 1, 2027.',
  seo: {
    title: 'Ozark-St. Francis National Forests | Arkansas | BA Services',
    description:
      'The Ozark-St. Francis National Forests cover 1.2 million acres of Arkansas. BA Services begins operating the White Rock Mountain concession January 1, 2027.',
  },
  hero: {
    src: '/images/ozark-st-francis/blanchard-springs.jpg',
    alt: 'A spring-fed stream running over rocks below a mossy bluff at Blanchard Springs in the Ozark National Forest',
  },
  gallery: [],
  paragraphs: [
    'The Ozark-St. Francis National Forests cover more than 1.2 million acres across Arkansas. The Ozark National Forest, mostly in the northwest of the state, covers more than a million acres in the Boston Mountains and at the southern end of the Springfield Plateau. Its forest is mostly upland oak and hickory, with scattered pine.',
    'The St. Francis National Forest is a separate forest of more than 20,000 acres on the east central edge of the state. The Forest Service says it is the only place in the National Forest System where the public can experience the Mississippi River from the shoreline.',
    'On these forests most campgrounds are first come, first served. White Rock Mountain is one of the places where sites, cabins and a lodge are reserved on Recreation.gov, and it is where BA Services takes over the concession on January 1, 2027.',
  ],
  features: [
    'Boston Mountains',
    'Upland oak and hickory forest',
    'Ozark Highlands Trail',
    'Blanchard Springs Caverns',
    'Mississippi River shoreline at St. Francis',
    'Six ranger districts',
  ],
  stats: [
    { key: 'acres', value: '1.2 million+', label: 'Acres across Arkansas' },
    { key: 'districts', value: '6', label: 'Ranger districts' },
    { key: 'start', value: 'Jan 1, 2027', label: 'BA Services takes over' },
  ],
  season: { isSeasonal: false },
  notices: [],
  ctas: {
    hero: {
      label: 'See White Rock Recreation Area',
      url: '/ozark-st.francis-national-forest/white-rock-mountain',
      kind: 'internal',
    },
    shoresLakeLink: {
      label: 'See Shores Lake Recreation Area',
      url: '/ozark-st.francis-national-forest/shores-lake',
      kind: 'internal',
    },
    book: {
      label: 'Book on Recreation.gov',
      url: 'https://www.recreation.gov/camping/campgrounds/255177',
      kind: 'booking',
    },
    footerExperiences: {
      label: 'View All Experiences',
      url: '/experiences',
      kind: 'internal',
    },
    forestService: {
      label: 'Forest Service: Ozark-St. Francis',
      url: 'https://www.fs.usda.gov/r08/ozark-stfrancis',
      kind: 'external',
    },
  },
  sections: {
    about: {
      heading: 'About the Ozark-St. Francis National Forests',
    },
    forestFacts: {
      heading: 'Across the forests',
    },
    ourSite: {
      heading: 'White Rock Recreation Area',
      paragraphs: [
        'White Rock Recreation Area is in the Boston Mountain Ranger District of the Ozark National Forest, on White Rock Mountain, 2,309 feet above sea level. The CCC built its stone lodge and three cabins in the 1930s, and there are nine campsites, a rim trail with overlooks, day-use parking and overnight parking for hikers on the Ozark Highlands Trail.',
        'Weddings and photography at the overlook are arranged by email, and everything else is booked on Recreation.gov.',
      ],
      items: [
        {
          key: 'photo',
          photo: {
            src: '/images/ozark-st-francis/white-rock-overlook-sunset.jpg',
            alt: 'A stone shelter on the White Rock Mountain rim at sunset, with the Ozark hills beyond',
          },
        },
        {
          key: 'lodge',
          title: 'The Lodge',
          meta: 'Sleeps 16',
          body: 'A stone lodge with three bedrooms, a full kitchen, a living room with a wood stove and original CCC furnishings, and a patio with a grill and a fire pit.',
        },
        {
          key: 'cabins',
          title: 'The Cabins',
          meta: 'Three cabins, sleeping 4 to 6',
          body: 'Three stone cabins, each with a wood stove, a kitchen, a bathroom and its own patio. Cabin C is the cabin closest to the bluffs.',
        },
        {
          key: 'campground',
          title: 'The Campground',
          meta: 'Nine sites',
          body: 'Eight family sites and one group site, with tent pads, fire rings, grills and picnic tables. Sites have no electric or water hookups.',
        },
        {
          key: 'trails',
          title: 'Rim Trail and Day Use',
          meta: 'Sunrise to sunset',
          body: 'An easy rim trail of about 2 miles passes four CCC shelters, and the overlook is open to day visitors, with picnic sites and parking.',
        },
      ],
    },
    shoresLake: {
      heading: 'Shores Lake Recreation Area',
      paragraphs: [
        'Shores Lake Recreation Area is an 82-acre lake a few miles from White Rock, with a campground, a swim beach, fishing piers designed with wheelchair use in mind, a boat ramp and 28 family picnic units.',
        'Campsites at Shores Lake are first come, first served, and the pavilion is available for group picnics by reservation.',
      ],
      items: [
        {
          key: 'photo',
          photo: {
            src: '/images/ozark-st-francis/shores-lake-swim-beach.jpg',
            alt: 'The swim beach and day use area at Shores Lake in the Ozark National Forest',
          },
        },
        {
          key: 'campground',
          title: 'The Campground',
          meta: 'First come, first served',
          body: 'Single and double sites, some with electricity. Camping trailers are allowed, and there is no dump station.',
        },
        {
          key: 'lake',
          title: 'Swim Beach and Boat Ramp',
          meta: 'No wake',
          body: 'The beach is open from Memorial Day to Labor Day, and boating on the lake is under a no-wake restriction.',
        },
        {
          key: 'pavilion',
          title: 'Pavilion and Picnic Area',
          meta: 'By reservation',
          body: 'A fully accessible pavilion for group picnics, reserved in advance, and 28 family picnic units.',
        },
        {
          key: 'piers',
          title: 'Fishing Piers',
          meta: 'Accessible',
          body: 'Piers designed with wheelchair use in mind, with underwater structures built to attract fish.',
        },
      ],
    },
    around: {
      heading: 'Blanchard Springs Caverns',
      paragraphs: [
        'One more place to know about when planning a trip. The Forest Service office for the caverns is in Fifty-Six, Arkansas, and cavern tours are reserved on Recreation.gov.',
      ],
      items: [
        {
          key: 'photo',
          photo: {
            src: '/images/ozark-st-francis/mirror-lake.jpg',
            alt: 'Mirror Lake, a green pond between wooded hills at Blanchard Springs in the Ozark National Forest',
          },
        },
      ],
    },
    goodToKnow: {
      heading: 'Good to know',
      intro: 'Forest Service information for planning a visit.',
      items: [
        {
          key: 'reservations',
          title: 'Which campgrounds can be reserved?',
          items: [
            'Most campgrounds on the Ozark-St. Francis National Forests are first come, first served.',
            'The Forest Service lists Cove Lake and White Rock as the reservable campgrounds, with cabins at both, all through Recreation.gov.',
            'Campsites at Shores Lake are first come, first served.',
            'Blanchard Springs Caverns tour reservations are also made through Recreation.gov.',
          ],
        },
        {
          key: 'dogs',
          title: 'Are dogs allowed?',
          items: [
            'In campgrounds, picnic areas, parking areas and trailheads, dogs must be on a leash and under control.',
            'On trails, dogs must be under verbal or physical restraint.',
          ],
        },
        {
          key: 'offices',
          title: 'Where are the Forest Service offices?',
          items: [
            'Supervisor\'s Office: 605 W Main St, Russellville, AR 72801, (479) 964-7200.',
            'Big Piney Ranger District: 12000 AR-27, Hector, AR 72843, (479) 284-3150.',
            'Boston Mountain Ranger District: 1803 N 18th St, Ozark, AR 72949, (479) 667-2191. This district includes White Rock Mountain.',
            'Mt. Magazine Ranger District: 3001 E Walnut St, Paris, AR 72855, (479) 963-3076.',
            'Pleasant Hill Ranger District: 2591 AR-21, Clarksville, AR 72830, (479) 754-8864.',
            'St. Francis Ranger District: 2955 Great River Rd, Marianna, AR 72360, (870) 295-5278.',
            'Sylamore Ranger District: 1001 E Main St, Mountain View, AR 72560, (870) 269-3228.',
          ],
        },
      ],
    },
    closingCta: {
      heading: 'Plan your trip',
      intro:
        'White Rock and Shores Lake each have a page with lodging, camping, trails and practical details.',
    },
  },
}
