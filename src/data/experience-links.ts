/**
 * Three sibling links for the closing "Inspire Action" door.
 *
 * Every href here is a page that already exists on this site (or one of its
 * published category pages) — nothing invented. Keyed by the page's own path,
 * so a section can call `siblingsFor(path)` without carrying its own list.
 */
export interface SiblingLink {
  label: string
  href: string
}

const CAT_HIKING = { label: 'Hiking Trails', href: '/experiences/categories/hiking' }
const CAT_DRIVES = { label: 'Scenic Drives', href: '/experiences/categories/scenic-drives' }
const CAT_CAMPING = { label: 'Campground Rentals', href: '/experiences/categories/campground-rentals' }
const CAT_WATER = { label: 'Kayak & Watercraft Rentals', href: '/experiences/categories/kayak-and-watercraft-rentals' }
const CAT_CONFERENCE = { label: 'Conference Center Rentals', href: '/experiences/categories/conference-center-rentals' }

const MON_BC = { label: 'Big Bend Campground', href: '/monongahela-national-forest/big-bend-campground' }
const MON_GATEWOOD = { label: 'Gatewood Group Campground', href: '/monongahela-national-forest/gatewood-group-campground' }
const MON_JESS = { label: 'Jess Judy Group Campground', href: '/monongahela-national-forest/jess-judy-group-campground' }
const MON_SENECA = { label: 'Seneca Shadows Campground', href: '/monongahela-national-forest/seneca-shadows-campground' }
const MON_SPRUCE = { label: 'Spruce Knob Lake Campground', href: '/monongahela-national-forest/spruce-knob-lake-campground' }
const MON_STUART = { label: 'Stuart Recreation Area', href: '/monongahela-national-forest/stuart-recreation-area' }

const HOOSIER = { label: 'Hoosier National Forest', href: '/hoosier-national-forest' }
const TIPSAW = { label: 'Tipsaw Lake Recreation Area', href: '/tipsaw-lake-recreation-area' }
const HARDIN = { label: 'Hardin Ridge Recreation Area', href: '/hardin-ridge-recreation-area' }
const CELINA = { label: 'Indian-Celina Lakes Recreation Area', href: '/indian-celina-lakes-recreation-area' }
const CLEAR_CREEK = { label: 'Clear Creek Recreation Area', href: '/experiences/clear-creek-recreation-area' }
const CORINTH = { label: 'Corinth Recreation Area', href: '/experiences/corinth-recreation-area' }

export const SIBLING_LINKS: Record<string, SiblingLink[]> = {
  '/monongahela-national-forest': [MON_BC, MON_SENECA, MON_SPRUCE],
  '/monongahela-national-forest/big-bend-campground': [MON_GATEWOOD, MON_JESS, MON_STUART],
  '/monongahela-national-forest/gatewood-group-campground': [MON_BC, MON_JESS, MON_SENECA],
  '/monongahela-national-forest/jess-judy-group-campground': [MON_BC, MON_GATEWOOD, MON_SPRUCE],
  '/monongahela-national-forest/seneca-shadows-campground': [MON_BC, MON_SPRUCE, MON_STUART],
  '/monongahela-national-forest/spruce-knob-lake-campground': [MON_SENECA, MON_BC, MON_STUART],
  '/monongahela-national-forest/stuart-recreation-area': [MON_SPRUCE, MON_SENECA, MON_BC],

  '/bankhead-national-forest': [CLEAR_CREEK, CORINTH, CAT_CAMPING],
  '/hoosier-national-forest': [TIPSAW, HARDIN, CELINA],
  '/ozark-st.francis-national-forest': [
    { label: 'White Rock Recreation Area', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
    { label: 'Shores Lake Recreation Area', href: '/ozark-st.francis-national-forest/shores-lake' },
    CAT_HIKING,
  ],
  '/ozark-st.francis-national-forest/white-rock-mountain': [
    { label: 'Ozark-St. Francis National Forest', href: '/ozark-st.francis-national-forest' },
    { label: 'Shores Lake Recreation Area', href: '/ozark-st.francis-national-forest/shores-lake' },
    CAT_HIKING,
  ],
  '/ozark-st.francis-national-forest/shores-lake': [
    { label: 'Ozark-St. Francis National Forest', href: '/ozark-st.francis-national-forest' },
    { label: 'White Rock Recreation Area', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
    CAT_HIKING,
  ],
  '/rogueriver-siskiyou-national-forest': [CAT_HIKING, CAT_DRIVES, CAT_CAMPING],
  '/allegheny-national-forest': [CAT_HIKING, CAT_DRIVES, CAT_CAMPING],

  '/tipsaw-lake-recreation-area': [HARDIN, CELINA, HOOSIER],
  '/hardin-ridge-recreation-area': [TIPSAW, CELINA, HOOSIER],
  '/indian-celina-lakes-recreation-area': [TIPSAW, HARDIN, HOOSIER],
  '/yankee-springs-recreation-area': [
    { label: 'Long Lake Outdoor Center', href: '/long-lake-outdoor-center' },
    CAT_HIKING,
    CAT_CAMPING,
  ],
  '/washington-state-park': [
    { label: 'Meramec State Park', href: '/experiences/meramec-state-park' },
    CAT_WATER,
    CAT_CAMPING,
  ],
  '/long-lake-outdoor-center': [
    { label: 'Long Lake Weddings', href: '/long-lake-outdoor-center/weddings' },
    { label: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area' },
    CAT_CONFERENCE,
  ],
  '/long-lake-outdoor-center/weddings': [
    { label: 'Long Lake Outdoor Center', href: '/long-lake-outdoor-center' },
    CAT_CONFERENCE,
    CAT_CAMPING,
  ],

  '/experiences/canal-bridge': [CAT_CAMPING, CAT_WATER, { label: 'All Experiences', href: '/experiences' }],
  '/experiences/clear-creek-recreation-area': [CORINTH, { label: 'Bankhead National Forest', href: '/bankhead-national-forest' }, CAT_CAMPING],
  '/experiences/corinth-recreation-area': [CLEAR_CREEK, { label: 'Bankhead National Forest', href: '/bankhead-national-forest' }, CAT_CAMPING],
  '/experiences/burlingame-state-park': [CAT_CAMPING, CAT_WATER, { label: 'All Experiences', href: '/experiences' }],
  '/experiences/meramec-state-park': [
    { label: 'Washington State Park', href: '/washington-state-park' },
    CAT_WATER,
    CAT_CONFERENCE,
  ],
  '/experiences/celina-lakes-recreation-area': [TIPSAW, CELINA, HOOSIER],
  '/experiences': [CAT_CAMPING, CAT_HIKING, CAT_WATER],
  '/experiences/rv-and-group-finder': [
    CAT_CAMPING,
    { label: 'RV Camping', href: '/experiences/categories/rv-camping' },
    { label: 'Parks by State', href: '/states' },
  ],
}

/** Three sibling links for a page, or undefined when the page has no list. */
export function siblingsFor(path: string): SiblingLink[] | undefined {
  return SIBLING_LINKS[path]
}
