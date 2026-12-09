import { FAREHARBOR } from '@/data/fareharbor'
import { PASS_CHECKOUT_URL, PASS_PATH } from '@/content/defaults/allegheny-day-use-pass'

export interface PropertyMicrositeNavItem {
  label: string
  /** Optional shorter label for 1024–1279px desktop widths so nav never crowds the hanging badge or Book CTA. */
  shortLabel?: string
  href: string
}

export interface PropertyMicrositeConfig {
  /** Canonical route path for this destination's home/badge link. */
  href: string
  /** Exact routes or prefix routes matched by this property microsite. */
  matchPaths: readonly string[]
  /** Optional prefix match for multi-page forest microsites (e.g. /monongahela-national-forest/). */
  matchPrefix?: string
  /** Full property display name. */
  name: string
  /** Two-line display lockup for the Yosemite hanging badge tab. */
  badgeLine1: string
  badgeLine2: string
  /** Short verified micro-subline displayed under the hanging badge at y=0. */
  subline: string
  /** Geographic region label shown on the top collection utility bar. */
  regionLabel: string
  /** Property-specific section anchors or subpage links. */
  navItems: readonly PropertyMicrositeNavItem[]
  /** Playful tactile booking CTA label in Tier 2 header (>=1280px). */
  bookLabel: string
  /** Compact CTA label for 1024–1279px desktop widths (falls back to bookLabelMobile). */
  bookLabelLg?: string
  /** Compact mobile booking CTA label (<640px). */
  bookLabelMobile?: string
  /** Direct booking URL (FareHarbor / escape.baserves.com / Recreation.gov / internal anchor). */
  bookHref: string
  /** Verified property-specific local phone (NEVER BA Services' corporate Bangor line). */
  phoneDisplay?: string
  phoneHref?: string
  /** Warm outdoor accent color tuned to this destination (defaults to BA gold #c9a227). */
  accentColor: string
}

const PROPERTY_MICROSITES: readonly PropertyMicrositeConfig[] = [
  {
    href: '/washington-state-park',
    matchPaths: ['/washington-state-park'],
    name: 'Washington State Park',
    badgeLine1: 'WASHINGTON',
    badgeLine2: 'STATE PARK',
    subline: 'CABINS · PETROGLYPHS · BIG RIVER',
    regionLabel: 'De Soto, Missouri · Big River',
    navItems: [
      { label: 'Overview', href: '#overview' },
      { label: 'Cabins & Lodging', shortLabel: 'Cabins', href: '#lodging' },
      { label: 'Petroglyphs', href: '#petroglyphs' },
      { label: 'Recreation & Pool', shortLabel: 'Recreation', href: '#recreation' },
      { label: 'Fish Guides', shortLabel: 'Fishing', href: '#fish-guides' },
      { label: 'FAQ & Map', shortLabel: 'FAQ', href: '#faq-map' },
    ],
    bookLabel: 'Book Washington',
    bookLabelLg: 'Book Stay',
    bookLabelMobile: 'Book Stay',
    bookHref: FAREHARBOR.washingtonstateparkmo.all,
    phoneDisplay: '(636) 586-2995',
    phoneHref: 'tel:+16365862995',
    accentColor: '#c9a227',
  },
  {
    href: '/experiences/meramec-state-park',
    matchPaths: ['/experiences/meramec-state-park'],
    name: 'Meramec State Park',
    badgeLine1: 'MERAMEC',
    badgeLine2: 'STATE PARK',
    subline: 'CABINS · MOTEL · RIVER FLOATS',
    regionLabel: 'Sullivan, Missouri · Meramec River',
    navItems: [
      { label: 'Lodging & Cabins', href: '#lodging' },
      { label: 'Book Online', href: '#book-online' },
      { label: 'Washington SP', href: '/washington-state-park' },
      { label: 'Missouri Parks', href: '/states/missouri' },
    ],
    bookLabel: 'Book Meramec',
    bookLabelLg: 'Book Stay',
    bookLabelMobile: 'Book Stay',
    bookHref: FAREHARBOR.meramecpark.all,
    phoneDisplay: '(573) 468-6519',
    phoneHref: 'tel:+15734686519',
    accentColor: '#c9a227',
  },
  {
    href: '/experiences/burlingame-state-park',
    matchPaths: ['/experiences/burlingame-state-park'],
    name: 'Burlingame State Park',
    badgeLine1: 'BURLINGAME',
    badgeLine2: 'STATE PARK',
    subline: '755 SITES · 20 CABINS · WATCHAUG POND',
    regionLabel: 'Charlestown, Rhode Island',
    navItems: [
      { label: 'Cabins & Sites', href: '#cabins' },
      { label: 'Campground Rentals', href: '/experiences/categories/campground-rentals' },
      { label: 'Swimming & Beaches', href: '/experiences/categories/swimming-and-beaches' },
      { label: 'Rhode Island', href: '/states/rhode-island' },
    ],
    bookLabel: 'Reserve Camping',
    bookLabelLg: 'Reserve',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.reserveamerica.com/explore/burlingame-state-park/RI/252711/overview',
    phoneDisplay: '(401) 322-7337',
    phoneHref: 'tel:+14013227337',
    accentColor: '#c9a227',
  },
  {
    href: '/experiences/canal-bridge',
    matchPaths: ['/experiences/canal-bridge'],
    name: 'Canal Bridge Campground',
    badgeLine1: 'CANAL BRIDGE',
    badgeLine2: 'CAMPGROUND',
    subline: '36 SITES · SACO RIVER BEACH',
    regionLabel: 'Fryeburg, Maine · Saco River',
    navItems: [
      { label: 'Book Online', href: '#book-online' },
      { label: 'Kayaking & River', href: '/experiences/categories/kayak-and-watercraft-rentals' },
      { label: 'Maine Parks', href: '/states/maine' },
      { label: 'Pricing & Rates', href: '/pricing' },
    ],
    bookLabel: 'Book Canal Bridge',
    bookLabelLg: 'Book Site',
    bookLabelMobile: 'Book Site',
    bookHref: FAREHARBOR.canalbridgeme.campsites,
    phoneDisplay: '(207) 935-2286',
    phoneHref: 'tel:+12079352286',
    accentColor: '#c9a227',
  },
  {
    href: '/bankhead-national-forest',
    matchPaths: ['/bankhead-national-forest'],
    name: 'Bankhead National Forest',
    badgeLine1: 'BANKHEAD',
    badgeLine2: 'NATIONAL FOREST',
    subline: '180,000 ACRES · SIPSEY WILDERNESS',
    regionLabel: 'Alabama · Cumberland Plateau',
    navItems: [
      { label: 'Campgrounds', href: '#campgrounds' },
      { label: 'Clear Creek', href: '/experiences/clear-creek-recreation-area' },
      { label: 'Corinth', href: '/experiences/corinth-recreation-area' },
      { label: 'Sipsey Wilderness', shortLabel: 'Sipsey', href: '#sipsey-wilderness' },
      { label: 'Birding', href: '#birding' },
    ],
    bookLabel: 'Book Bankhead',
    bookLabelLg: 'Reserve',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/231990',
    phoneDisplay: '(205) 489-5111',
    phoneHref: 'tel:+12054895111',
    accentColor: '#c9a227',
  },
  {
    href: '/experiences/clear-creek-recreation-area',
    matchPaths: ['/experiences/clear-creek-recreation-area'],
    name: 'Clear Creek Recreation Area',
    badgeLine1: 'CLEAR CREEK',
    badgeLine2: 'RECREATION AREA',
    subline: '102 SITES · LEWIS SMITH LAKE',
    regionLabel: 'Bankhead National Forest, Alabama',
    navItems: [
      { label: 'Bankhead Forest', href: '/bankhead-national-forest' },
      { label: 'Corinth Rec Area', href: '/experiences/corinth-recreation-area' },
      { label: 'Boating & Launches', href: '/experiences/categories/boating-and-boat-launches' },
      { label: 'Alabama Parks', href: '/states/alabama' },
    ],
    bookLabel: 'Reserve Clear Creek',
    bookLabelLg: 'Reserve',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/231990',
    phoneDisplay: '(205) 300-1463',
    phoneHref: 'tel:+12053001463',
    accentColor: '#c9a227',
  },
  {
    href: '/experiences/corinth-recreation-area',
    matchPaths: ['/experiences/corinth-recreation-area'],
    name: 'Corinth Recreation Area',
    badgeLine1: 'CORINTH',
    badgeLine2: 'RECREATION AREA',
    subline: 'FULL HOOKUPS · LEWIS SMITH LAKE',
    regionLabel: 'Bankhead National Forest, Alabama',
    navItems: [
      { label: 'Bankhead Forest', href: '/bankhead-national-forest' },
      { label: 'Clear Creek', href: '/experiences/clear-creek-recreation-area' },
      { label: 'RV Camping', href: '/experiences/categories/rv-camping' },
      { label: 'Alabama Parks', href: '/states/alabama' },
    ],
    bookLabel: 'Reserve Corinth',
    bookLabelLg: 'Reserve',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232423',
    phoneDisplay: '(205) 300-1463',
    phoneHref: 'tel:+12053001463',
    accentColor: '#c9a227',
  },
  {
    href: '/long-lake-outdoor-center',
    matchPaths: ['/long-lake-outdoor-center', '/long-lake-outdoor-center/weddings'],
    name: 'Long Lake Outdoor Center',
    badgeLine1: 'LONG LAKE',
    badgeLine2: 'OUTDOOR CENTER',
    subline: '16 CABINS · 4 LODGES · EST. 1939',
    regionLabel: 'Yankee Springs, Michigan',
    navItems: [
      { label: 'Overview', href: '/long-lake-outdoor-center' },
      { label: 'Cabins & Lodging', shortLabel: 'Cabins', href: '/long-lake-outdoor-center#lodging' },
      { label: 'Main Lodge', shortLabel: 'Lodge', href: '/long-lake-outdoor-center#lodge' },
      { label: 'Weddings', href: '/long-lake-outdoor-center/weddings' },
      { label: 'Chief Noonday', href: '/chief-noonday-outdoor-center' },
    ],
    bookLabel: 'Book Long Lake',
    bookLabelLg: 'Book Stay',
    bookLabelMobile: 'Book Stay',
    bookHref: 'https://escape.baserves.com/long-lake-outdoor-center',
    phoneDisplay: '(616) 644-9459',
    phoneHref: 'tel:+16166449459',
    accentColor: '#c9a227',
  },
  {
    href: '/chief-noonday-outdoor-center',
    matchPaths: ['/chief-noonday-outdoor-center'],
    name: 'Chief Noonday Outdoor Center',
    badgeLine1: 'CHIEF NOONDAY',
    badgeLine2: 'OUTDOOR CENTER',
    subline: 'LAKEFRONT CABINS · YANKEE SPRINGS',
    regionLabel: 'Middleville, Michigan',
    navItems: [
      { label: 'Yankee Springs', href: '/yankee-springs-recreation-area' },
      { label: 'Long Lake', href: '/long-lake-outdoor-center' },
      { label: 'Cabin Rentals', href: '/experiences/categories/cabin-rentals' },
      { label: 'Michigan Parks', href: '/states/michigan' },
    ],
    bookLabel: 'Book Chief Noonday',
    bookLabelLg: 'Book Stay',
    bookLabelMobile: 'Book Stay',
    bookHref: 'https://escape.baserves.com/chief-noonday-outdoor-center',
    phoneDisplay: '(616) 644-9459',
    phoneHref: 'tel:+16166449459',
    accentColor: '#c9a227',
  },
  {
    href: '/yankee-springs-recreation-area',
    matchPaths: ['/yankee-springs-recreation-area'],
    name: 'Yankee Springs Recreation Area',
    badgeLine1: 'YANKEE SPRINGS',
    badgeLine2: 'RECREATION AREA',
    subline: 'GUN LAKE · 30+ MILES OF TRAILS',
    regionLabel: 'Barry County, Michigan',
    navItems: [
      { label: 'Outdoor Centers', shortLabel: 'Centers', href: '#properties' },
      { label: 'Lodging', href: '#lodging' },
      { label: 'Long Lake', href: '/long-lake-outdoor-center' },
      { label: 'Chief Noonday', href: '/chief-noonday-outdoor-center' },
      { label: 'Weddings', href: '/long-lake-outdoor-center/weddings' },
    ],
    bookLabel: 'Book Yankee Springs',
    bookLabelLg: 'Book Stay',
    bookLabelMobile: 'Book Stay',
    bookHref: 'https://escape.baserves.com/long-lake-outdoor-center',
    phoneDisplay: '(616) 644-9459',
    phoneHref: 'tel:+16166449459',
    accentColor: '#c9a227',
  },
  {
    href: '/hoosier-national-forest',
    matchPaths: ['/hoosier-national-forest'],
    name: 'Hoosier National Forest',
    badgeLine1: 'HOOSIER',
    badgeLine2: 'NATIONAL FOREST',
    subline: '200,000 ACRES · 3 RECREATION AREAS',
    regionLabel: 'Southern Indiana · US Forest Service',
    navItems: [
      { label: 'Recreation Areas', href: '#recreation-areas' },
      { label: 'Hardin Ridge', href: '/hardin-ridge-recreation-area' },
      { label: 'Indian-Celina Lakes', href: '/indian-celina-lakes-recreation-area' },
      { label: 'Tipsaw Lake', href: '/tipsaw-lake-recreation-area' },
    ],
    bookLabel: 'Reserve Camping',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232056',
    accentColor: '#c9a227',
  },
  {
    href: '/hardin-ridge-recreation-area',
    matchPaths: ['/hardin-ridge-recreation-area'],
    name: 'Hardin Ridge Recreation Area',
    badgeLine1: 'HARDIN RIDGE',
    badgeLine2: 'RECREATION AREA',
    subline: 'MONROE LAKE · BEACH · CAMPING',
    regionLabel: 'Hoosier National Forest, Indiana',
    navItems: [
      { label: 'Hoosier Forest', href: '/hoosier-national-forest' },
      { label: 'Indian-Celina Lakes', href: '/indian-celina-lakes-recreation-area' },
      { label: 'Tipsaw Lake', href: '/tipsaw-lake-recreation-area' },
      { label: 'Indiana Parks', href: '/states/indiana' },
    ],
    bookLabel: 'Reserve Hardin Ridge',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232056',
    accentColor: '#c9a227',
  },
  {
    href: '/indian-celina-lakes-recreation-area',
    matchPaths: ['/indian-celina-lakes-recreation-area', '/experiences/celina-lakes-recreation-area'],
    name: 'Indian-Celina Lakes',
    badgeLine1: 'INDIAN-CELINA',
    badgeLine2: 'LAKES REC AREA',
    subline: 'TWIN LAKES · FISHING PIER · TRAILS',
    regionLabel: 'Hoosier National Forest, Indiana',
    navItems: [
      { label: 'Hoosier Forest', href: '/hoosier-national-forest' },
      { label: 'Hardin Ridge', href: '/hardin-ridge-recreation-area' },
      { label: 'Tipsaw Lake', href: '/tipsaw-lake-recreation-area' },
      { label: 'Indiana Parks', href: '/states/indiana' },
    ],
    bookLabel: 'Reserve Celina Lakes',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232027',
    accentColor: '#c9a227',
  },
  {
    href: '/tipsaw-lake-recreation-area',
    matchPaths: ['/tipsaw-lake-recreation-area'],
    name: 'Tipsaw Lake Recreation Area',
    badgeLine1: 'TIPSAW LAKE',
    badgeLine2: 'RECREATION AREA',
    subline: '131-ACRE LAKE · BEACH · BOATING',
    regionLabel: 'Hoosier National Forest, Indiana',
    navItems: [
      { label: 'Hoosier Forest', href: '/hoosier-national-forest' },
      { label: 'Hardin Ridge', href: '/hardin-ridge-recreation-area' },
      { label: 'Indian-Celina Lakes', href: '/indian-celina-lakes-recreation-area' },
      { label: 'Indiana Parks', href: '/states/indiana' },
    ],
    bookLabel: 'Reserve Tipsaw Lake',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232114',
    accentColor: '#c9a227',
  },
  {
    href: '/monongahela-national-forest',
    matchPaths: ['/monongahela-national-forest'],
    matchPrefix: '/monongahela-national-forest/',
    name: 'Monongahela National Forest',
    badgeLine1: 'MONONGAHELA',
    badgeLine2: 'NATIONAL FOREST',
    subline: 'SPRUCE KNOB · 6 CAMPGROUNDS',
    regionLabel: 'Eastern West Virginia · Alleghenies',
    navItems: [
      { label: 'Forest Hub', shortLabel: 'Hub', href: '/monongahela-national-forest' },
      { label: 'Seneca Shadows', shortLabel: 'Seneca', href: '/monongahela-national-forest/seneca-shadows-campground' },
      { label: 'Spruce Knob Lake', shortLabel: 'Spruce Knob', href: '/monongahela-national-forest/spruce-knob-lake-campground' },
      { label: 'Big Bend', href: '/monongahela-national-forest/big-bend-campground' },
      { label: 'Stuart Rec Area', shortLabel: 'Stuart', href: '/monongahela-national-forest/stuart-recreation-area' },
    ],
    bookLabel: 'Reserve Camping',
    bookLabelLg: 'Reserve',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/232095',
    accentColor: '#c9a227',
  },
  {
    href: '/allegheny-national-forest',
    matchPaths: ['/allegheny-national-forest', PASS_PATH],
    name: 'Allegheny National Forest',
    badgeLine1: 'ALLEGHENY',
    badgeLine2: 'NATIONAL FOREST',
    subline: 'RESERVOIR · CAMPGROUNDS · DAY PASS',
    regionLabel: 'Northwestern Pennsylvania',
    navItems: [
      { label: 'Forest Hub', href: '/allegheny-national-forest' },
      { label: '2027 Day Use Pass', href: PASS_PATH },
      { label: 'Campgrounds', href: '/allegheny-national-forest#campgrounds' },
      { label: 'Good to Know', href: '/allegheny-national-forest#good-to-know' },
    ],
    bookLabel: 'Buy 2027 Pass',
    bookLabelLg: 'Buy Pass',
    bookLabelMobile: 'Buy Pass',
    bookHref: PASS_CHECKOUT_URL,
    phoneDisplay: '(814) 512-2934',
    phoneHref: 'tel:+18145122934',
    accentColor: '#c9a227',
  },
  {
    href: '/ozark-st.francis-national-forest',
    matchPaths: ['/ozark-st.francis-national-forest'],
    matchPrefix: '/ozark-st.francis-national-forest/',
    name: 'Ozark-St. Francis National Forests',
    badgeLine1: 'OZARK-ST. FRANCIS',
    badgeLine2: 'NATIONAL FORESTS',
    subline: 'WHITE ROCK · SHORES LAKE · 1.2M ACRES',
    regionLabel: 'Boston Mountains, Arkansas',
    navItems: [
      { label: 'Forest Hub', href: '/ozark-st.francis-national-forest' },
      { label: 'White Rock', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
      { label: 'Shores Lake', href: '/ozark-st.francis-national-forest/shores-lake' },
    ],
    bookLabel: 'Reserve Ozark',
    bookLabelMobile: 'Reserve',
    bookHref: 'https://www.recreation.gov/camping/campgrounds/255177',
    accentColor: '#c9a227',
  },
  {
    href: '/rogueriver-siskiyou-national-forest',
    matchPaths: ['/rogueriver-siskiyou-national-forest'],
    name: 'Rogue River-Siskiyou NF',
    badgeLine1: 'ROGUE RIVER',
    badgeLine2: 'SISKIYOU NF',
    subline: '1.8M ACRES · WILD & SCENIC RIVERS',
    regionLabel: 'Southwestern Oregon & California',
    navItems: [
      { label: 'Overview', href: '/rogueriver-siskiyou-national-forest' },
      { label: 'Contact BA', href: '/contact' },
      { label: 'All Destinations', href: '/experiences' },
    ],
    bookLabel: 'Plan Your Visit',
    bookLabelMobile: 'Plan Visit',
    bookHref: '/contact',
    accentColor: '#c9a227',
  },
]

/**
 * Returns the dedicated property microsite config if `pathname` is one of BA's
 * park, national forest, recreation area, or outdoor center destination pages.
 * Returns null for all corporate pages (/, /about, /services, /pricing, /careers,
 * /contact, /states, /experiences, /guides/*, /faq, /privacy, etc.) so they
 * continue rendering the Delaware North corporate ParentHeader.
 */
export function getPropertyMicrosite(pathname: string | null | undefined): PropertyMicrositeConfig | null {
  if (!pathname) return null
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  for (const cfg of PROPERTY_MICROSITES) {
    if (cfg.matchPaths.includes(clean)) return cfg
  }
  for (const cfg of PROPERTY_MICROSITES) {
    if (cfg.matchPrefix && clean.startsWith(cfg.matchPrefix)) return cfg
  }
  return null
}
