/**
 * Stay experience category details (RV camping, cabin & lodge rentals).
 * Every hookup, count, and season below is copied from the park page it links
 * to. Nothing here is inferred from an outside source.
 * PURE: relative .ts type import only.
 */

import type { ExperienceCategoryDetail } from './experience-category-types.ts'

export const STAY_CATEGORY_DETAILS: Record<string, ExperienceCategoryDetail> = {
  'rv-camping': {
    eyebrow: 'Hookups & Pull-Throughs',
    h1: 'RV Camping Across BA Services Parks & Campgrounds',
    closingHeading: 'Ready to Pull In?',
    closingText: 'Pick a campground below, check available dates, and reserve your RV site online.',
    faqEyebrow: 'RV Camping Questions',
    detailLabel: 'Hookups',
    priceLabel: 'Sites',
    name: 'RV Camping',
    subhead: 'Full-Hookup Pads, 30/50-Amp Service & Pull-Through Sites',
    description:
      'Reserve RV sites with water and electric service at BA Services campgrounds in Alabama, Indiana and Rhode Island, from full-hookup pads on Lewis Smith Lake to pull-through sites.',
    introLead:
      'Fifty-two full-hookup pads on a national-forest lake, 102 sites with 30- and 50-amp service, an 11-site RV loop in the Hoosier woods: the hookups are listed park by park, so you know what your rig plugs into before you book.',
    introHeading: 'What to Expect at a BA Services RV Campground',
    gridHeading: 'Find Your RV Site',
    seoTitle: 'RV Camping & Hookup Sites at BA Services Parks',
    seoDescription:
      'Compare RV sites with water, 30/50-amp electric and sewer at BA Services campgrounds in AL, IN and RI. See hookups, dump stations and book online.',
    ctaLabel: 'Find an RV Site',
    image: '/images/clear-creek-camping.jpg',
    extraFacts: [{ key: 'states', value: '3', label: 'States' }],
    steps: [
      {
        step: '01',
        title: 'Match the Hookups to Your Rig',
        description:
          'Corinth gives every one of its 52 sites water, sewer and 30/50-amp electric. Clear Creek gives all 102 sites water and 30/50-amp electric, with 11 pull-through and 32 double sites.',
      },
      {
        step: '02',
        title: 'Check Dump Stations and Season',
        description:
          'Corinth has a trailer dump station inside the recreation area, Tipsaw Lake has one just outside the campground, and Burlingame offers a septic dump station at no charge to registered campers. Hoosier National Forest campgrounds run early April through late October.',
      },
      {
        step: '03',
        title: 'Reserve and Pull In',
        description:
          'Choose a park below, pick your dates online, and arrive to paved spurs, picnic tables and fire rings at the parks that list them.',
      },
    ],
    faqs: [
      {
        q: 'Which BA Services campgrounds have full hookups?',
        a: 'Corinth Recreation Area on Lewis Smith Lake has 52 sites, each with water, sewer and 30-amp and 50-amp electric. Tipsaw Lake also lists full-hookup RV pads with 50-amp service and water. Check each park page for its current site mix.',
      },
      {
        q: 'Are there pull-through RV sites?',
        a: 'Yes. Clear Creek Recreation Area in Bankhead National Forest has 102 RV sites, including 11 pull-through sites and 32 double sites. Each site has water and both 30-amp and 50-amp electric.',
      },
      {
        q: 'Is there a dump station?',
        a: 'Corinth has a trailer dump station within the recreation area. Tipsaw Lake has an RV dump station just outside the campground, and Burlingame State Park has a septic dump station at no charge for registered campers.',
      },
      {
        q: 'When are the RV campgrounds available?',
        a: 'Hardin Ridge, Indian-Celina Lakes and the other developed Hoosier National Forest campgrounds run from early April through late October. Burlingame requires a 2-night minimum from Memorial Day to Labor Day. Each park page lists its own season.',
      },
      {
        q: 'How do I reserve an RV site?',
        a: 'Choose a park below and select Book to see live availability, or call our Bangor office at (207) 307-7903.',
      },
    ],
    experiences: [
      { name: 'Corinth Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Water, sewer, 30/50-amp electric', price: '52 full-hookup + 10 tent', image: '/images/corinth-camping-loop.jpg', href: '/experiences/corinth-recreation-area' },
      { name: 'Clear Creek Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Water, 30/50-amp electric', price: '102 sites; 11 pull-through, 32 double', image: '/images/clear-creek-camping.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Tipsaw Lake Recreation Area', location: 'Hoosier National Forest, IN', duration: 'Water and electric; dump station', price: '49 sites; 11-site Catbrier RV loop', image: '/images/tipsaw-lake/campsite2.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Hardin Ridge Recreation Area', location: 'Monroe Lake, IN', duration: 'Electric and primitive sites', price: '195 campsites', image: '/images/hardin-ridge/campsite.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Indian-Celina Lakes Recreation Area', location: 'Hoosier National Forest, IN', duration: 'Electric at every South Slope site', price: 'Electric and non-electric loops', image: '/images/indian-celina/campsite2.jpg', href: '/indian-celina-lakes-recreation-area' },
      { name: 'Burlingame State Park', location: 'Charlestown, RI', duration: 'Sites for large RVs; free dump station', price: '755 campsites', image: '/images/Burlingame2-1536x1152.jpg', href: '/experiences/burlingame-state-park' },
    ],
  },
  'cabin-rentals': {
    eyebrow: 'Cabins & Lodges',
    h1: 'Cabin & Lodge Rentals at BA Services Recreation Areas',
    closingHeading: 'Ready to Book a Cabin?',
    closingText: 'Pick a park below, check available dates, and reserve your cabin or lodge online.',
    faqEyebrow: 'Cabin & Lodge Questions',
    detailLabel: 'Stay',
    priceLabel: 'Setting',
    name: 'Cabin Rentals',
    subhead: 'Rustic Cabins, Historic CCC Lodges & Group Bunkhouses',
    description:
      'Book rustic and historic cabins, a motel and group lodges at BA Services parks in Rhode Island, Missouri and Michigan, from lakeside CCC cabins to a 120-seat lodge.',
    introLead:
      'Twenty rustic cabins at Burlingame, 19 cabins and a motel at Meramec, 11 lodging cabins at Washington State Park, and Depression-era CCC cabins in Michigan: a roof, a bed, and the park outside the door.',
    introHeading: 'What to Expect at a BA Services Cabin Stay',
    gridHeading: 'Find Your Cabin',
    seoTitle: 'Cabin & Lodge Rentals at BA Services Parks',
    seoDescription:
      'Book rustic and CCC-era cabins, motel rooms and group lodges at BA Services parks in RI, MO and MI. Compare stays and reserve your dates online.',
    ctaLabel: 'Find a Cabin',
    image: '/images/meramec-state-park/cabin-2.jpg',
    extraFacts: [{ key: 'states', value: '3', label: 'States' }],
    steps: [
      {
        step: '01',
        title: 'Pick the Kind of Stay',
        description:
          'Burlingame has 20 rustic cabins, Meramec has 19 cabins plus Hickory Ridge Motel, Washington State Park has 11 lodging cabins, and Long Lake has 16 cabins, 4 bunkhouses and a central lodge.',
      },
      {
        step: '02',
        title: 'Check the Season',
        description:
          'Long Lake and the Yankee Springs cabins and group camps run in season, so confirm opening and closing dates on the park page. Burlingame requires a 2-night minimum from Memorial Day to Labor Day.',
      },
      {
        step: '03',
        title: 'Reserve Your Dates',
        description:
          'Choose a park below and book online. Washington State Park lodging check-in is at Thunderbird Lodge; call our Bangor office about group stays.',
      },
    ],
    faqs: [
      {
        q: 'Which parks have cabins?',
        a: 'Burlingame State Park (20 rustic cabins), Meramec State Park (19 cabins plus motel lodging), Washington State Park (11 lodging cabins), Long Lake Outdoor Center (16 cabins and 4 bunkhouses), and Yankee Springs Recreation Area (historic CCC cabins).',
      },
      {
        q: 'Can a large group stay together?',
        a: 'Long Lake Outdoor Center accommodates about 120 people across 16 cabins, 4 bunkhouses and a 120-seat lodge with a commercial kitchen. It hosts retreats, reunions and weddings.',
      },
      {
        q: 'Are the cabins historic?',
        a: 'Many are. Long Lake is a 1939 Civilian Conservation Corps camp, the Yankee Springs cabins date to the 1930s, and many Washington State Park cabins were built by the CCC.',
      },
      {
        q: 'When can I book a cabin?',
        a: 'Long Lake and the Yankee Springs cabins and group camps run in season; contact us for opening and closing dates. Burlingame has a 2-night minimum from Memorial Day to Labor Day and 3 nights on holiday weekends.',
      },
      {
        q: 'How do I reserve a cabin or lodge?',
        a: 'Choose a park below and select Book to see live availability, or call our Bangor office at (207) 307-7903.',
      },
    ],
    experiences: [
      { name: 'Burlingame State Park', location: 'Charlestown, RI', duration: '20 rustic cabins', price: 'Near Watchaug Pond', image: '/images/burlingame-cabin.png', href: '/experiences/burlingame-state-park' },
      { name: 'Meramec State Park', location: 'Sullivan, MO', duration: '19 cabins and motel lodging', price: 'On the Meramec River', image: '/images/meramec-state-park/cabin-2.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park', location: 'De Soto, MO', duration: '11 lodging cabins, many CCC-built', price: 'Check-in at Thunderbird Lodge', image: '/images/washington-state-park/cabin-11-exterior.png', href: '/washington-state-park' },
      { name: 'Long Lake Outdoor Center', location: 'Middleville, MI', duration: '16 cabins, 4 bunkhouses, 120-seat lodge', price: 'Private lake; seasonal', image: '/images/long-lake/weddings/cabins-lawn.jpg', href: '/long-lake-outdoor-center' },
      { name: 'Yankee Springs Recreation Area', location: 'Barry County, MI', duration: 'Historic Hill and Lake cabins', price: 'Cabins run in season', image: '/images/yankee-springs/lake-cabins.jpg', href: '/yankee-springs-recreation-area' },
    ],
  },
}
