/**
 * The one list of BA Services destinations grouped by state.
 *
 * /states renders every group here, and /states/<state> renders the groups that
 * have a `slug` (every state with campgrounds, cabins, or recreation areas).
 * Iowa and Utah are interstate rest-area operations, not camping. Their hubs
 * render the same template and link to their /services DOT pages.
 *
 * Every name, line, photo, and link below is copied from a page that is
 * already live on this site. Nothing here is invented: if a park is not in the
 * site today it is not in this list.
 */

export interface StateDestinationEntry {
  /** Park / facility name as published on its own page. */
  name: string
  /** Location line, e.g. "Monroe Lake · IN". */
  meta: string
  /** One-sentence description, as published. */
  description: string
  image: string
  /** Internal link to the destination's page. */
  href: string
  /** Overrides the "Explore" wording where the page is not a campground. */
  ctaLabel?: string
}

export interface StateGroupEntry {
  /** Two-letter code — also the #state-xx anchor on /states. */
  code: string
  name: string
  /** Set when the state has a hub page at /states/<slug>. */
  slug?: string
  /** One-line summary under the state name. */
  summary: string
  /**
   * Two factual sentences for the hub's "deep specifics" band. Built only from
   * the park copy already published on this site.
   */
  intro?: string[]
  /** Hub hero — a photo already used on this state's park pages. */
  hero?: { src: string; alt: string }
  seo?: { title: string; description: string }
  destinations: StateDestinationEntry[]
}

export const STATE_GROUPS: StateGroupEntry[] = [
  {
    code: 'AL',
    name: 'Alabama',
    slug: 'alabama',
    summary: '3 recreation destinations · Bankhead National Forest',
    hero: {
      src: '/images/clear-creek-swimming.jpg',
      alt: 'Swimming beach on Lewis Smith Lake at Clear Creek Recreation Area, Bankhead National Forest, Alabama',
    },
    seo: {
      title: 'Alabama Camping & Recreation Areas | BA Services',
      description:
        'Camp on Lewis Smith Lake in Bankhead National Forest: Clear Creek and Corinth recreation areas with beaches, boat ramps, full-hookup sites, and cabins.',
    },
    intro: [
      'BA Services recreation areas in Alabama sit inside Bankhead National Forest, on Lewis Smith Lake in Lawrence, Winston, and Franklin counties.',
      'The forest covers more than 180,000 acres of canyons, waterfalls, and old-growth trails, with Clear Creek and Corinth providing the campsites, beaches, and boat launches.',
    ],
    destinations: [
      {
        name: 'Clear Creek Recreation Area',
        meta: 'Lewis Smith Lake · AL',
        description:
          '102 lakeside campsites with swimming beach, boat launch, hiking trails, and group camping.',
        image: '/images/clear-creek-swimming.jpg',
        href: '/experiences/clear-creek-recreation-area',
      },
      {
        name: 'Corinth Recreation Area',
        meta: 'Bankhead National Forest · AL',
        description:
          '52 full-hookup RV sites and 10 tent sites on Lewis Smith Lake with modern bathhouses and boat ramp.',
        image: '/images/corinth-boat-ramp.jpg',
        href: '/experiences/corinth-recreation-area',
      },
      {
        name: 'Bankhead National Forest',
        meta: 'Lawrence, Winston & Franklin Counties · AL',
        description:
          '180,000+ acres of canyons, waterfalls, old-growth forest trails, and managed recreation areas.',
        image: '/images/bankhead-bicycle-trail.jpg',
        href: '/bankhead-national-forest',
      },
    ],
  },
  {
    code: 'IN',
    name: 'Indiana',
    slug: 'indiana',
    summary: '4 recreation destinations · Hoosier National Forest',
    hero: {
      src: '/images/hardin-ridge/overlook.jpg',
      alt: 'Monroe Lake overlook and interpretive sign at Hardin Ridge Recreation Area, Indiana',
    },
    seo: {
      title: 'Indiana Campgrounds & Recreation Areas | BA Services',
      description:
        'Hoosier National Forest camping in Indiana: Hardin Ridge on Monroe Lake, Tipsaw Lake, and Indian-Celina Lakes with beaches, boat ramps, and cabins.',
    },
    intro: [
      'Indiana campgrounds in this portfolio are all in Hoosier National Forest, more than 200,000 acres of rolling hardwood hills and lakes in the southern part of the state.',
      'Hardin Ridge overlooks Monroe Lake, Indiana’s largest lake, while Tipsaw and Indian-Celina sit on smaller forest lakes with swimming beaches and the Two Lakes Loop trail.',
    ],
    destinations: [
      {
        name: 'Hardin Ridge Recreation Area',
        meta: 'Monroe Lake · IN',
        description:
          '195 campsites on Indiana’s largest lake with sandy beach, boat ramp, cabins, and amphitheater.',
        image: '/images/hardin-ridge/overlook.jpg',
        href: '/hardin-ridge-recreation-area',
      },
      {
        name: 'Tipsaw Lake Recreation Area',
        meta: 'Perry County · IN',
        description:
          '49 campsites on a 131-acre lake with swimming beach, wooded trails, and group camping.',
        image: '/images/tipsaw-lake/beach-swimming.jpg',
        href: '/tipsaw-lake-recreation-area',
      },
      {
        name: 'Indian-Celina Lakes Recreation Area',
        meta: 'Hoosier National Forest · IN',
        description:
          '59 campsites between two quiet forest lakes with electric-motor boating, shoreline fishing, and the Two Lakes Loop trail.',
        image: '/images/indian-celina/campsite2.jpg',
        href: '/indian-celina-lakes-recreation-area',
      },
      {
        name: 'Hoosier National Forest',
        meta: 'Southern Indiana · IN',
        description:
          'Over 200,000 acres of rolling hardwood hills, lakes, and BA Services-managed campgrounds.',
        image: '/images/DSC_0103-2048x1365.jpg',
        href: '/hoosier-national-forest',
      },
    ],
  },
  {
    code: 'IA',
    name: 'Iowa',
    slug: 'iowa',
    summary: 'Interstate Rest Area Operations · Iowa DOT',
    hero: {
      src: '/images/iowa-dot-collage-web.jpg',
      alt: 'Lewis and Clark bronze tile mural, Iowa',
    },
    seo: {
      title: 'Iowa Rest Area Management for the Iowa DOT | BA Services',
      description:
        'BA Services manages two Iowa DOT interstate rest areas on I-29 in Sergeant Bluff: 24/7 janitorial, grounds maintenance, and facility management.',
    },
    intro: [
      'BA Services holds the Iowa Department of Transportation contract for two rest areas on Interstate 29 at Sergeant Bluff, serving northbound and southbound travelers in western Iowa.',
      'The scope covers interior and exterior janitorial, grounds, waste management, facility monitoring, maintenance coordination, and DOT compliance reporting, with staffing around the clock.',
    ],
    destinations: [
      {
        name: 'Iowa DOT Interstate Rest Areas',
        meta: 'Statewide Interstate Corridors · IA',
        description:
          'Two I-29 rest areas in Sergeant Bluff with 24/7 janitorial, grounds maintenance, and facility management.',
        image: '/images/iowa-dot-collage-web.jpg',
        href: '/services/iowa-dot',
        ctaLabel: 'View DOT Operations',
      },
    ],
  },
  {
    code: 'ME',
    name: 'Maine',
    slug: 'maine',
    summary: '1 riverside campground · Saco River Valley',
    hero: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Sandy river beach at Canal Bridge Campground on the Saco River in Fryeburg, Maine',
    },
    seo: {
      title: 'Maine Camping & Recreation Areas | BA Services',
      description:
        'Canal Bridge Campground in Fryeburg, Maine: 36 riverside sites on the Saco River with a sandy beach, White Mountain views, and paddling access.',
    },
    intro: [
      'BA Services operates one Maine campground: Canal Bridge in Fryeburg, in the Saco River Valley below the White Mountains.',
      'The property holds 36 riverside campsites with a sandy beach and paddling access on the Saco, and it is the closest site in this portfolio to the company’s Maine office.',
    ],
    destinations: [
      {
        name: 'Canal Bridge Campground',
        meta: 'Fryeburg · ME',
        description:
          '36 riverside campsites on the Saco River with White Mountain views, sandy beach, and paddling access.',
        image: '/images/canal-bridge/beach-1.jpg',
        href: '/experiences/canal-bridge',
      },
    ],
  },
  {
    code: 'MI',
    name: 'Michigan',
    slug: 'michigan',
    summary: '3 recreation destinations · Yankee Springs & Barry County',
    hero: {
      src: '/images/yankee-springs/hill-cabins.jpg',
      alt: 'Cabins on the hill at Yankee Springs Recreation Area in Barry County, Michigan',
    },
    seo: {
      title: 'Michigan Camping & Recreation Areas | BA Services',
      description:
        'Camp at Yankee Springs Recreation Area in Barry County, Michigan: 200+ sites, 30+ miles of trails, Gun Lake access, and cabins at Long Lake and Chief Noonday.',
    },
    intro: [
      'Michigan recreation areas in this portfolio are in Barry County, around Yankee Springs and Gun Lake.',
      'Yankee Springs covers more than 5,200 acres with 200-plus campsites and 30-plus miles of mountain biking and hiking trails, while Long Lake and Chief Noonday are historic lakeside cabin properties for groups.',
    ],
    destinations: [
      {
        name: 'Yankee Springs Recreation Area',
        meta: 'Barry County · MI',
        description:
          '5,200+ acres with 200+ campsites, 30+ miles of mountain biking and hiking trails, and Gun Lake access.',
        image: '/images/yankee-springs/hill-cabins.jpg',
        href: '/yankee-springs-recreation-area',
      },
      {
        name: 'Long Lake Outdoor Center',
        meta: 'Yankee Springs · MI',
        description:
          'Historic 1939 CCC property with 16 cabins, 4 bunkhouses, and a 120-seat dining lodge for retreats and weddings.',
        image: '/images/long-lake/fall-aerial.jpg',
        href: '/long-lake-outdoor-center',
      },
      {
        name: 'Chief Noonday Outdoor Center',
        meta: 'Yankee Springs · MI',
        description:
          'Four semi-rustic lakeside cabins sleeping 26 guests, suited to scout outings, church retreats, and family reunions.',
        image: '/images/chief-noonday/mess-hall.jpg',
        href: '/chief-noonday-outdoor-center',
      },
    ],
  },
  {
    code: 'MO',
    name: 'Missouri',
    slug: 'missouri',
    summary: '2 state parks · Ozark foothills & Meramec River',
    hero: {
      src: '/images/meramec-state-park/cabin-2.jpg',
      alt: 'Rustic cabin with picnic table at Meramec State Park in Sullivan, Missouri',
    },
    seo: {
      title: 'Missouri Camping, Cabins & State Parks | BA Services',
      description:
        'Meramec State Park cabins on the Meramec River and Washington State Park cabins near De Soto, Missouri: river floats, trails, pool, and historic lodges.',
    },
    intro: [
      'Missouri state park lodging here is split between the Meramec River in the Ozark foothills and the Big River hills south of St. Louis.',
      'Meramec State Park offers 19 cabins, motel rooms, and river float rentals near Sullivan, and Washington State Park holds 11 cabins, Thunderbird Lodge, a swimming pool, and more than 350 ancient petroglyphs.',
    ],
    destinations: [
      {
        name: 'Meramec State Park',
        meta: 'Sullivan · MO',
        description:
          '19 cabins, 40+ caves, motel rooms, and river float rentals along the scenic Meramec River.',
        image: '/images/meramec-state-park/cabin-2.jpg',
        href: '/experiences/meramec-state-park',
      },
      {
        name: 'Washington State Park',
        meta: 'De Soto · MO',
        description:
          '2,157 acres with 11 cabins, historic Thunderbird Lodge, swimming pool, and ancient petroglyphs.',
        image: '/images/washington-thunderbird-lodge.png',
        href: '/washington-state-park',
      },
    ],
  },
  {
    code: 'RI',
    name: 'Rhode Island',
    slug: 'rhode-island',
    summary: '1 premier state park · Watchaug Pond',
    hero: {
      src: '/images/Burlingame2-1536x1152.jpg',
      alt: 'Wooded campsites at Burlingame State Park near Watchaug Pond in Charlestown, Rhode Island',
    },
    seo: {
      title: 'Rhode Island Camping & Recreation | BA Services',
      description:
        'Burlingame State Park in Charlestown, Rhode Island: 755 campsites and 20 rustic cabins by Watchaug Pond, minutes from the state’s ocean beaches.',
    },
    intro: [
      'Burlingame State Park in Charlestown is the one Rhode Island property in this portfolio, set on Watchaug Pond in the state’s south county.',
      'It is the largest campground here by site count — 755 campsites and 20 rustic cabins — and it sits minutes from Rhode Island’s ocean beaches.',
    ],
    destinations: [
      {
        name: 'Burlingame State Park',
        meta: 'Charlestown · RI',
        description:
          '755 campsites, 20 rustic cabins, and freshwater swimming minutes from Rhode Island’s ocean beaches.',
        image: '/images/Burlingame2-1536x1152.jpg',
        href: '/experiences/burlingame-state-park',
      },
    ],
  },
  {
    code: 'UT',
    name: 'Utah',
    slug: 'utah',
    summary: 'Interstate Rest Area Operations · Utah DOT',
    hero: {
      src: '/images/utah-welcome-sign-1600.jpg',
      alt: 'Welcome to Utah sign with a skier, Utah',
    },
    seo: {
      title: 'Utah Rest Area Management for UDOT | BA Services',
      description:
        'BA Services manages 28 UDOT rest areas, view areas, and welcome centers on I-15, I-80, I-70, and scenic byways across Utah, with full facility management.',
    },
    intro: [
      'BA Services manages 28 Utah Department of Transportation rest areas, view areas, and welcome centers across three regions, from the Wasatch Front and the Salt Flats to canyon country and southern Utah.',
      'The contract covers operations and staffing, janitorial and sanitation, grounds and site maintenance, preventive and corrective maintenance, utilities and environmental systems, and performance monitoring.',
    ],
    destinations: [
      {
        name: 'Utah DOT Interstate Rest Areas',
        meta: 'Statewide Highway Corridors · UT',
        description:
          '28 UDOT rest areas, view areas, and welcome centers on I-15, I-80, I-70, and scenic byways.',
        image: '/images/utah-welcome-sign-1600.jpg',
        href: '/services/utah-dot',
        ctaLabel: 'View DOT Operations',
      },
    ],
  },
  {
    code: 'WV',
    name: 'West Virginia',
    slug: 'west-virginia',
    summary: 'Monongahela National Forest · 6 managed campgrounds',
    hero: {
      src: '/images/monongahela/spruce-knob-panorama.jpg',
      alt: 'Panoramic mountain vista from Spruce Knob in the Monongahela National Forest, West Virginia',
    },
    seo: {
      title: 'West Virginia Campgrounds & Forests | BA Services',
      description:
        'Monongahela National Forest camping in West Virginia: six BA Services campgrounds from Spruce Knob to Seneca Shadows, with 800+ miles of trails.',
    },
    intro: [
      'Monongahela National Forest covers 921,000 acres of eastern West Virginia, including Spruce Knob and more than 800 miles of trails.',
      'BA Services manages six campgrounds across the forest, from the Seneca Shadows and Big Bend sites in the Seneca Rocks area to Spruce Knob Lake, Gatewood, Jess Judy, and Stuart.',
    ],
    destinations: [
      {
        name: 'Monongahela National Forest',
        meta: 'Eastern West Virginia · WV',
        description:
          '921,000 acres with Spruce Knob, 800+ miles of trails, and six BA Services-managed mountain campgrounds.',
        image: '/images/monongahela/spruce-knob-panorama.jpg',
        href: '/monongahela-national-forest',
      },
    ],
  },
]

/**
 * Campground pages that belong to a state hub but are not separate entries in
 * the /states directory (they sit under their forest's page). Each slug is read
 * live from the content layer, so the hub card shows that campground's own
 * published name, summary, photo, and season — nothing written here.
 */
export const STATE_EXTRA_CAMPGROUNDS: Record<string, string[]> = {
  WV: [
    'big-bend-campground',
    'seneca-shadows-campground',
    'spruce-knob-lake-campground',
    'gatewood-group-campground',
    'jess-judy-group-campground',
    'stuart-recreation-area',
  ],
}

/** The states that have a hub page at /states/<slug>. */
export const STATE_HUBS = STATE_GROUPS.filter(
  (group): group is StateGroupEntry & { slug: string } => Boolean(group.slug),
)

/** Look up a hub state by its URL slug. */
export function stateHubBySlug(slug: string) {
  return STATE_HUBS.find((group) => group.slug === slug)
}

/** The hub URL for a state code, or /states when the state has no hub. */
export function stateHref(code: string): string {
  const group = STATE_GROUPS.find((g) => g.code === code)
  return group?.slug ? `/states/${group.slug}` : '/states'
}
