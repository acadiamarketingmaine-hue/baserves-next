import { FAREHARBOR } from '@/data/fareharbor'

const ALLEGHENY_PASS_URL =
  'https://escape.baserves.com/allegheny-national-forest/activities?pass=cmvdhlepa7p7mwlz1p0pctgdo'

/**
 * Exhaustive client-safe map from every bookable BA Services park, campground,
 * outdoor center, and national forest hub path to its canonical live-modal
 * booking destination. Never includes non-bookable highway rest areas or
 * informational pages.
 */
const PROPERTY_BOOKING_URL_BY_PATH: Record<string, string> = {
  // Bankhead National Forest (AL)
  '/experiences/clear-creek-recreation-area': 'https://www.recreation.gov/camping/campgrounds/231990',
  '/experiences/corinth-recreation-area': 'https://www.recreation.gov/camping/campgrounds/232423',
  '/bankhead-national-forest': 'https://www.recreation.gov/camping/campgrounds/231990',

  // Hoosier National Forest (IN)
  '/hardin-ridge-recreation-area': 'https://www.recreation.gov/camping/campgrounds/232056',
  '/indian-celina-lakes-recreation-area': 'https://www.recreation.gov/camping/campgrounds/232027',
  '/experiences/celina-lakes-recreation-area': 'https://www.recreation.gov/camping/campgrounds/232027',
  '/tipsaw-lake-recreation-area': 'https://www.recreation.gov/camping/campgrounds/232114',
  '/hoosier-national-forest': 'https://www.recreation.gov/camping/campgrounds/232056',

  // Maine
  '/experiences/canal-bridge': FAREHARBOR.canalbridgeme.campsites,

  // Michigan (Yankee Springs)
  '/chief-noonday-outdoor-center': 'https://escape.baserves.com/chief-noonday-outdoor-center',
  '/long-lake-outdoor-center': 'https://escape.baserves.com/long-lake-outdoor-center',
  '/long-lake-outdoor-center/weddings': 'https://escape.baserves.com/long-lake-outdoor-center',
  '/yankee-springs-recreation-area': 'https://escape.baserves.com/long-lake-outdoor-center',

  // Missouri State Parks
  '/experiences/meramec-state-park': FAREHARBOR.meramecpark.all,
  '/washington-state-park': FAREHARBOR.washingtonstateparkmo.all,

  // Rhode Island State Parks (ReserveAmerica -> in-house Whitewater modal)
  '/experiences/burlingame-state-park':
    'https://www.reserveamerica.com/explore/burlingame-state-park/RI/252711/overview',

  // Monongahela National Forest (WV)
  '/monongahela-national-forest': 'https://www.recreation.gov/camping/campgrounds/232095',
  '/monongahela-national-forest/seneca-shadows-campground':
    'https://www.recreation.gov/camping/campgrounds/232095',
  '/monongahela-national-forest/big-bend-campground':
    'https://www.recreation.gov/camping/campgrounds/232019',
  '/monongahela-national-forest/spruce-knob-lake-campground':
    'https://www.recreation.gov/camping/campgrounds/234132',
  '/monongahela-national-forest/stuart-recreation-area':
    'https://www.recreation.gov/camping/campgrounds/232007',
  '/monongahela-national-forest/gatewood-group-campground':
    'https://www.recreation.gov/camping/campgrounds/233990',
  '/monongahela-national-forest/jess-judy-group-campground':
    'https://www.recreation.gov/camping/campgrounds/233725',

  // Allegheny National Forest (PA)
  '/allegheny-national-forest': 'https://www.recreation.gov/camping/campgrounds/232003',
  '/allegheny-national-forest/day-use-pass': ALLEGHENY_PASS_URL,

  // Ozark-St. Francis National Forests (AR)
  '/ozark-st.francis-national-forest': 'https://www.recreation.gov/camping/campgrounds/255177',
  '/ozark-st-francis-national-forest': 'https://www.recreation.gov/camping/campgrounds/255177',
  '/ozark-st.francis-national-forest/white-rock-mountain':
    'https://www.recreation.gov/camping/campgrounds/255177',
  '/ozark-st-francis-national-forest/white-rock-mountain':
    'https://www.recreation.gov/camping/campgrounds/255177',
  '/ozark-st.francis-national-forest/shores-lake':
    'https://www.recreation.gov/camping/campgrounds/10158852',
  '/ozark-st-francis-national-forest/shores-lake':
    'https://www.recreation.gov/camping/campgrounds/10158852',
}

/**
 * Resolves a BA Services internal property or forest-hub path (e.g.
 * `/experiences/clear-creek-recreation-area`, `/bankhead-national-forest`,
 * `experiences/meramec-state-park`) to its live booking URL, or `null` if the
 * path is not a bookable destination (e.g. Utah/Iowa rest areas, guides, blog).
 */
export function resolvePropertyBookingUrl(href: string | undefined): string | null {
  if (!href) return null
  const trimmed = href.trim()
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('tel:') || trimmed.startsWith('mailto:')) {
    return null
  }
  let pathname = trimmed
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed)
      if (!/^(www\.)?baserves\.com$/i.test(u.hostname)) return null
      pathname = u.pathname
    } catch {
      return null
    }
  } else {
    pathname = trimmed.split(/[?#]/)[0]
  }
  if (!pathname.startsWith('/')) pathname = `/${pathname}`
  pathname = pathname.replace(/\/+$/, '').toLowerCase()
  return PROPERTY_BOOKING_URL_BY_PATH[pathname] ?? null
}
