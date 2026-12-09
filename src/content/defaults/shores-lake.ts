import type { PropertyContent } from '../types'

/**
 * Shores Lake Recreation Area, Ozark National Forest, Arkansas.
 * Page: /ozark-st.francis-national-forest/shores-lake.
 *
 * Asked for by Andrew Dalton, December 9 2026 ("There needs to be a buildout
 * for Shores Lake Recreation Area as well as for the White Rock Recreation
 * Area").
 *
 * Facts come only from the Forest Service page for Shores Lake Recreation
 * Area (last updated August 20 2026) and the Recreation.gov listing
 * (campground 10158852). Where the two disagree (the campsite count) the page
 * gives no number. No fees are printed: 2027 rates have not been sent. Nothing
 * here says who operates the area.
 *
 * Photos are federal public-domain images only; see
 * docs/ux-pass/new-forests-2027-photo-credits.md.
 *
 * Gated by src/data/new-forests.ts (NEW_FORESTS_PUBLIC).
 */
export const shoresLake: PropertyContent = {
  slug: 'shores-lake',
  name: 'Shores Lake Recreation Area',
  tagline: 'Campground, swim beach and fishing piers on an Ozark lake',
  locationLine: 'Boston Mountain Ranger District, Arkansas',
  summary:
    'Shores Lake Recreation Area is an 82-acre lake in the Ozark National Forest north of Mulberry, Arkansas, with a campground, a swim beach, fishing piers, a boat ramp and a group pavilion.',
  seo: {
    title: 'Shores Lake Recreation Area | Ozark National Forest | BA Services',
    description:
      'Shores Lake in the Arkansas Ozarks: an 82-acre lake with first come, first served campsites, a swim beach, accessible fishing piers and a group pavilion.',
  },
  hero: {
    src: '/images/ozark-st-francis/shores-lake-swim-beach.jpg',
    alt: 'The swim beach and day use area at Shores Lake in the Ozark National Forest',
  },
  gallery: [],
  paragraphs: [
    'Shores Lake Recreation Area is an 82-acre lake in the Boston Mountain Ranger District of the Ozark National Forest, with a campground, a swim beach, a boat ramp, 28 family picnic units and a pavilion for group picnics.',
    'Workers from a nearby Civilian Conservation Corps camp began building the dam in the 1930s. It was completed in 1958, in a cooperative effort between the USDA Forest Service and the Arkansas Game and Fish Commission.',
    'Campsites here are first come, first served. White Rock Recreation Area, with its stone lodge, cabins and reservable campsites, is a few miles up the road.',
  ],
  features: [
    'Fishing',
    'Swimming',
    'Boating',
    'Camping',
    'Picnicking',
    'Group pavilion',
    'Day hikes',
    'Accessible fishing piers',
  ],
  stats: [
    { key: 'lake', value: '82 acres', label: 'Lake' },
    { key: 'picnic', value: '28', label: 'Family picnic units' },
    { key: 'boating', value: 'No wake', label: 'Boating restriction' },
  ],
  season: { isSeasonal: false },
  notices: [],
  ctas: {
    parentForest: {
      label: 'Ozark-St. Francis National Forests',
      url: '/ozark-st.francis-national-forest',
      kind: 'internal',
    },
    hero: {
      label: 'View on Recreation.gov',
      url: 'https://www.recreation.gov/camping/campgrounds/10158852',
      kind: 'external',
    },
    footerBack: {
      label: 'Back to Ozark-St. Francis National Forests',
      url: '/ozark-st.francis-national-forest',
      kind: 'internal',
    },
    forestService: {
      label: 'Forest Service: Shores Lake',
      url: 'https://www.fs.usda.gov/r08/ozark-stfrancis/recreation/shores-lake-recreation-area',
      kind: 'external',
    },
    nearbyLink: {
      label: 'See White Rock Recreation Area',
      url: '/ozark-st.francis-national-forest/white-rock-mountain',
      kind: 'internal',
    },
  },
  sections: {
    about: {
      heading: 'About Shores Lake',
    },
    activities: {
      heading: 'Things to do',
    },
    campground: {
      heading: 'The campground',
      intro:
        'Campsites at Shores Lake are first come, first served. You claim a site and pay for it when you arrive.',
      items: [
        { key: 'single', title: 'Single sites', body: 'Standard sites without electricity. Camping trailers are allowed.' },
        { key: 'electric', title: 'Electric sites', body: 'Single sites with a 110 outlet and a 30 amp outlet.' },
        { key: 'double', title: 'Double sites', body: 'Sites rated for double capacity.' },
        {
          key: 'facilities',
          title: 'Facilities',
          body: 'Flush and vault toilets, and drinking water. Electric sites have outlets only: there are no other hookups and no dump station.',
        },
        {
          key: 'pay',
          title: 'Paying for a site',
          body: 'You may be able to pay by scanning a QR code at the campground with the Recreation.gov mobile app. Download the app before you leave home, because remote areas can have limited or no cell service.',
        },
      ],
    },
    lake: {
      heading: 'On the lake',
      paragraphs: [
        'The lake has a swim beach, fishing piers, a boat ramp and a picnic area, and the bathroom facility is fully accessible, with ramps.',
      ],
      items: [
        {
          key: 'photo',
          photo: {
            src: '/images/ozark-st-francis/shores-lake-picnic-pavilion.jpg',
            alt: 'A picnic pavilion near the water at Shores Lake in the Ozark National Forest',
          },
        },
        { key: 'beach', title: 'Swim beach', meta: 'Memorial Day to Labor Day', body: 'The beach is open from Memorial Day to Labor Day.' },
        {
          key: 'piers',
          title: 'Fishing piers',
          meta: 'Accessible',
          body: 'The piers were designed with wheelchair use in mind, and underwater structures were built to attract fish to them.',
        },
        { key: 'ramp', title: 'Boat ramp', meta: 'No wake', body: 'Boating on the lake is under a no-wake restriction.' },
        { key: 'picnic', title: 'Picnic area', meta: '28 units', body: 'Twenty-eight family picnic units.' },
        {
          key: 'pavilion',
          title: 'Group pavilion',
          meta: 'By reservation',
          body: 'The pavilion is fully accessible and is available for group picnics by reservation only.',
        },
      ],
    },
    trails: {
      heading: 'Trails',
      items: [
        {
          key: 'shores-loop',
          title: 'Shores Lake Loop Trail',
          body: 'A showcase of upland hardwoods and shortleaf pine groves, with views of waterfalls and wildlife.',
        },
        {
          key: 'white-rock-loop',
          title: 'White Rock and Shores Lake Loop',
          meta: 'About 17 miles',
          body: 'A loop between Shores Lake and White Rock. The west side of the mountain has seasonal falls, creek crossings and bluffs.',
        },
      ],
    },
    nearby: {
      heading: 'White Rock Recreation Area',
      paragraphs: [
        'White Rock Recreation Area is a few miles up the road, 2,309 feet above sea level. The Civilian Conservation Corps built its stone lodge and three cabins in the 1930s, and there are nine campsites and a rim trail with overlooks.',
        'The lodge, the cabins and the campsites at White Rock are reserved on Recreation.gov.',
      ],
      items: [
        {
          key: 'photo',
          photo: {
            src: '/images/ozark-st-francis/white-rock-overlook-sunset.jpg',
            alt: 'A stone shelter on the White Rock Mountain rim at sunset, with the Ozark hills beyond',
          },
        },
      ],
    },
    goodToKnow: {
      heading: 'Good to know',
      intro: 'Forest Service information for planning a visit.',
      items: [
        {
          key: 'season',
          title: 'When is it open?',
          items: [
            'The beach is open from Memorial Day to Labor Day.',
            'Drinking water is available from March to November.',
            'Because the campground is remote, water and electricity may be temporarily unavailable during bad weather or other emergencies.',
          ],
        },
        {
          key: 'getting-there',
          title: 'How do I get there?',
          items: [
            'From Mulberry, take Arkansas 215 north for 15 miles, then follow Forest Service Road 1505 for half a mile.',
            'Remote areas can have limited or no cell service, so save your directions before you leave.',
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
          key: 'office',
          title: 'Which Forest Service office covers Shores Lake?',
          items: ['Boston Mountain Ranger District: 1803 N 18th St, Ozark, AR 72949, (479) 667-2191.'],
        },
      ],
    },
    closingCta: {
      heading: 'Plan your trip',
      intro: 'Campsites are first come, first served. See the campground on Recreation.gov before you go.',
    },
  },
}
