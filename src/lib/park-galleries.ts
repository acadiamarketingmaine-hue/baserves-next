/**
 * Curated, verified multi-photo galleries (all existing files under public/images/)
 * for every BA Services recreation area, national forest campground, outdoor center,
 * and state park — powering interactive slideshows and full-screen lightboxes inside
 * RecreationGovModalView, ReserveAmericaModalView, UnifiedBookingModal, QuickViewDialog,
 * and StateDialog.
 */

export interface GallerySlide {
  src: string
  caption?: string
}

const CLEAR_CREEK_GALLERY: GallerySlide[] = [
  { src: '/images/clear-creek-swimming.jpg', caption: 'Clear Creek Recreation Area — Swimming Beach on Lewis Smith Lake' },
  { src: '/images/clear-creek-camping.jpg', caption: 'Paved Lakeside RV & Tent Loops' },
  { src: '/images/clear-creek-boat-ramp.jpg', caption: 'Double-Lane Concrete Boat Ramp' },
  { src: '/images/clear-creek-hoot-owl-loop.jpg', caption: 'Hoot Owl Camping Loop' },
  { src: '/images/clear-creek-fawn-loop.jpg', caption: 'Fawn Camping Loop' },
  { src: '/images/clear-creek-fox-loop.jpg', caption: 'Fox Camping Loop' },
  { src: '/images/clear-creek-shelter.jpg', caption: 'Day-Use Group Shelter & Picnic Area' },
  { src: '/images/clear-creek-bent-twig.jpg', caption: 'Bent Twig Group Camp' },
  { src: '/images/clear-creek-acorn-camp.jpg', caption: 'Acorn Group Camp' },
]

const CORINTH_GALLERY: GallerySlide[] = [
  { src: '/images/Corinth-Camp-2048x1365.jpg', caption: 'Corinth Recreation Area — Full-Hookup Campground' },
  { src: '/images/corinth-boat-ramp.jpg', caption: 'Lewis Smith Lake Boat Launch' },
  { src: '/images/corinth-swimming.jpg', caption: 'Corinth Swimming Beach' },
  { src: '/images/corinth-camping-loop.jpg', caption: 'Yellow Hammer Full-Hookup Loop' },
  { src: '/images/corinth-firefly-loop.jpg', caption: 'Firefly Camping Loop' },
  { src: '/images/corinth-pavilion.jpg', caption: '100-Person Lakeside Group Pavilion' },
  { src: '/images/Corinth-Entrance-2048x1365.jpg', caption: 'Corinth Recreation Area Entrance' },
]

const HARDIN_RIDGE_GALLERY: GallerySlide[] = [
  { src: '/images/hardin-ridge/beach.jpg', caption: 'Hardin Ridge — Monroe Lake Swimming Beach' },
  { src: '/images/hardin-ridge/boat-dock.jpg', caption: 'Monroe Lake Boat Dock & Launch' },
  { src: '/images/hardin-ridge/campsite.jpg', caption: 'Wooded Electric & Tent Campsites' },
  { src: '/images/hardin-ridge/cabin-front.jpg', caption: 'Hardin Ridge Rustic Cabin Exterior' },
  { src: '/images/hardin-ridge/cabin-interior.jpg', caption: 'Rustic Cabin Interior' },
  { src: '/images/hardin-ridge/overlook.jpg', caption: 'Monroe Lake Scenic Overlook' },
  { src: '/images/hardin-ridge/shelter.jpg', caption: 'Reservable Picnic Shelter' },
  { src: '/images/hardin-ridge/aerial.jpg', caption: 'Aerial View of Hardin Ridge Peninsula' },
  { src: '/images/hardin-ridge/bathhouse.jpg', caption: 'Modern Campground Bathhouse' },
]

const INDIAN_CELINA_GALLERY: GallerySlide[] = [
  { src: '/images/indian-celina/boat-launch.jpg', caption: 'Indian-Celina Lakes — Accessible Boat Launch & Dock' },
  { src: '/images/indian-celina/fishing-pier.jpg', caption: 'Lakeside Fishing Pier' },
  { src: '/images/indian-celina/lake-view.jpg', caption: 'Twin Lakes Waterfront View' },
  { src: '/images/indian-celina/campsite1.jpg', caption: 'North Face Loop Shaded Campsite' },
  { src: '/images/indian-celina/campsite2.jpg', caption: 'Electric Hookup RV & Tent Site' },
  { src: '/images/indian-celina/lake-aerial.jpg', caption: 'Aerial View — Indian & Celina Lakes' },
  { src: '/images/indian-celina/fall-road.jpg', caption: 'Hoosier National Forest Autumn Drive' },
  { src: '/images/indian-celina/shower-house.jpg', caption: 'Campground Shower House' },
  { src: '/images/indian-celina/two-lakes-loop-sign.jpg', caption: 'Two Lakes Loop Trailhead' },
]

const TIPSAW_GALLERY: GallerySlide[] = [
  { src: '/images/tipsaw-lake/beach-swimming.jpg', caption: 'Tipsaw Lake — Sandy Swimming Beach' },
  { src: '/images/tipsaw-lake/lake-view.jpg', caption: 'Tipsaw Lake Shoreline' },
  { src: '/images/tipsaw-lake/campsite1.jpg', caption: 'Wooded Campground Loop' },
  { src: '/images/tipsaw-lake/campsite2.jpg', caption: 'RV & Electric Hookup Campsite' },
  { src: '/images/tipsaw-lake/shelter.jpg', caption: 'Reservable Day-Use Picnic Shelter' },
  { src: '/images/tipsaw-lake/twin-oaks.jpg', caption: 'Twin Oaks Picnic Grove' },
  { src: '/images/tipsaw-lake/amphitheater.jpg', caption: 'Lakeside Amphitheater' },
  { src: '/images/tipsaw-lake/rickenbaugh-house.jpg', caption: 'Historic Rickenbaugh House' },
]

const MONONGAHELA_GALLERY: GallerySlide[] = [
  { src: '/images/monongahela/spruce-knob-panorama.jpg', caption: 'Monongahela National Forest — Mountain Panorama' },
  { src: '/images/monongahela/scenic-drive.jpg', caption: 'Highland Scenic Drive' },
  { src: '/images/monongahela/spruce-treetops.jpg', caption: 'Red Spruce Mountain Canopy' },
  { src: '/images/monongahela/seneca-rocks-sign.jpg', caption: 'Seneca Rocks / Seneca Shadows Area' },
  { src: '/images/monongahela/spruce-knob-sign.jpg', caption: 'Spruce Knob High Country' },
  { src: '/images/monongahela/entrance-sign.jpg', caption: 'Monongahela National Forest Entrance' },
]

const ALLEGHENY_GALLERY: GallerySlide[] = [
  { src: '/images/allegheny/photo/reservoir-kinzua-point-1600.jpg', caption: 'Allegheny Reservoir — Kinzua Point Overlook' },
  { src: '/images/allegheny/kiasutha-beach.jpg', caption: 'Kiasutha Beach & Reservoir Shoreline' },
  { src: '/images/allegheny/willow-bay-cabin.jpg', caption: 'Willow Bay Cabin' },
  { src: '/images/allegheny/willow-bay-boats.jpg', caption: 'Willow Bay Boat Launch' },
  { src: '/images/allegheny/hearts-content-campsite.jpg', caption: "Hearts Content Forest Campsite" },
  { src: '/images/allegheny/buckaloons-boat-launch.jpg', caption: 'Buckaloons River Launch' },
  { src: '/images/allegheny/loleta-pavilion.jpg', caption: 'Loleta Millpond Pavilion' },
  { src: '/images/allegheny/red-bridge-fall.jpg', caption: 'Red Bridge Autumn Foliage' },
]

const OZARK_GALLERY: GallerySlide[] = [
  { src: '/images/ozark-st-francis/white-rock-overlook-sunset.jpg', caption: 'White Rock Mountain — Sunset Overlook' },
  { src: '/images/ozark-st-francis/shores-lake-swim-beach.jpg', caption: 'Shores Lake Swimming Beach' },
  { src: '/images/ozark-st-francis/shores-lake-picnic-pavilion.jpg', caption: 'Shores Lake Picnic Pavilion' },
  { src: '/images/ozark-st-francis/mirror-lake.jpg', caption: 'Mirror Lake in the Ozark National Forest' },
  { src: '/images/ozark-st-francis/blanchard-springs.jpg', caption: 'Blanchard Springs Recreation Area' },
]

export const BURLINGAME_GALLERY: GallerySlide[] = [
  { src: '/images/Burlingame2-1536x1152.jpg', caption: 'Burlingame State Park — Watchaug Pond Shoreline' },
  { src: '/images/burlingame-cabin.png', caption: 'Rustic Wooden Cabin (20 Cabins Available)' },
  { src: '/images/Burlingame1-2048x1365.jpg', caption: 'Watchaug Pond Waterfront' },
  { src: '/images/burlingame-beach.png', caption: 'Freshwater Swimming Beach' },
  { src: '/images/burlingame-lakefront.png', caption: 'Wooded Lakefront View' },
  { src: '/images/burlingame-kayaks.png', caption: 'Kayak & Watercraft Rentals on Watchaug Pond' },
  { src: '/images/burlingame-picnic-area.png', caption: 'CCC-Built Shaded Picnic Grounds' },
  { src: '/images/burlingame-aerial.jpg', caption: 'Aerial View — Watchaug Pond & 3,100-Acre Park' },
  { src: '/images/burlingame-entrance-sign.jpg', caption: 'Burlingame State Campground Entrance' },
  { src: '/images/burlingame-campground-map.png', caption: 'Burlingame Campground Loop Map (All 10 Areas)' },
]

const CANAL_BRIDGE_GALLERY: GallerySlide[] = [
  { src: '/images/canal-bridge/beach-1.jpg', caption: 'Canal Bridge — Saco River Sandy Beach' },
  { src: '/images/canal-bridge/beach-2.jpg', caption: 'Saco River Swimming & Kayak Launch' },
  { src: '/images/canal-bridge/site-1.jpg', caption: 'Wooded Riverside Campsite' },
  { src: '/images/canal-bridge/site-6.jpg', caption: 'Shaded Family Tent & RV Site' },
  { src: '/images/canal-bridge/site-12.jpg', caption: 'Pine Grove Campsite' },
  { src: '/images/canal-bridge/site-18.jpg', caption: 'Level Campground Loop Site' },
  { src: '/images/canal-bridge/entrance.jpg', caption: 'Canal Bridge Campground Entrance' },
  { src: '/images/canal-bridge-bath-house.jpg', caption: 'Modern Campground Bathhouse' },
]

const CHIEF_NOONDAY_GALLERY: GallerySlide[] = [
  { src: '/images/yankee-springs/hill-cabins.jpg', caption: 'Chief Noonday — Historic Hill Cabins' },
  { src: '/images/yankee-springs/lake-cabins-shore.jpg', caption: 'Lakefront Cabins on Chief Noonday Lake' },
  { src: '/images/yankee-springs/lake-cabins.jpg', caption: 'Lake Cabin Cluster & Pines' },
  { src: '/images/chief-noonday/deer-lodge.jpg', caption: 'Deer Lodge Group Facility' },
  { src: '/images/chief-noonday/long-house.jpg', caption: 'Long House Retreat Hall' },
  { src: '/images/chief-noonday/mess-hall.jpg', caption: 'Main Dining & Mess Hall' },
  { src: '/images/yankee-springs/mansion-house.jpg', caption: 'Historic Mansion House' },
]

const LONG_LAKE_GALLERY: GallerySlide[] = [
  { src: '/images/long-lake/lake.jpg', caption: 'Long Lake Outdoor Center — Private Lakefront' },
  { src: '/images/long-lake/cabins.jpg', caption: 'CCC-Era Rustic Cabins in the Pines' },
  { src: '/images/long-lake/lodge.jpg', caption: 'Historic Main Lodge' },
  { src: '/images/long-lake/dock.jpg', caption: 'Lakeside Dock & Boating Access' },
  { src: '/images/long-lake/cabin-12.jpg', caption: 'Lakefront Cabin Exterior' },
  { src: '/images/long-lake/interior.jpg', caption: 'Cabin & Lodge Interior' },
  { src: '/images/long-lake/stone-chimney.jpg', caption: 'Stone Fireplace & Gathering Hall' },
  { src: '/images/long-lake/fall-aerial.jpg', caption: 'Autumn Aerial View of Long Lake' },
]

const MERAMEC_GALLERY: GallerySlide[] = [
  { src: '/images/Meramec-State-Park-Overview-Image.jpg', caption: 'Meramec State Park — Meramec River Valley' },
  { src: '/images/meramec-state-park/cabin-2.jpg', caption: 'Historic Stone & Log Cabin' },
  { src: '/images/meramec-state-park/meramec-river.jpg', caption: 'Meramec River Float & Paddling' },
  { src: '/images/meramec-state-park/watercraft-rentals.jpg', caption: 'Canoe, Kayak & Raft Rentals' },
  { src: '/images/meramec-state-park/hickory-ridge-motel.jpg', caption: 'Hickory Ridge Motel' },
  { src: '/images/meramec-state-park/overlook-pavilion.jpg', caption: 'Scenic Overlook Pavilion' },
  { src: '/images/meramec-state-park/float-takeout.jpg', caption: 'Meramec River Float Takeout' },
  { src: '/images/Fisher-Cave-2-2048x1536.jpg', caption: 'Fisher Cave Underground Formations' },
]

const WASHINGTON_GALLERY: GallerySlide[] = [
  { src: '/images/washington-state-park/cabin-11-exterior.png', caption: 'Washington State Park — Historic CCC Stone Cabin' },
  { src: '/images/washington-state-park/cabin-11-interior.png', caption: 'Renovated Cabin Interior' },
  { src: '/images/washington-thunderbird-lodge.png', caption: 'Historic Thunderbird Lodge' },
  { src: '/images/washington-state-park/pool.png', caption: 'Park Swimming Pool' },
  { src: '/images/washington-state-park/store.jpg', caption: 'Camp Store & Watercraft Outfitter' },
  { src: '/images/Washington-State-Park-1.png', caption: 'Big River Valley Scenery' },
]

const GALLERY_BY_RECGOV_ID: Record<string, GallerySlide[]> = {
  '231990': CLEAR_CREEK_GALLERY,
  '232423': CORINTH_GALLERY,
  '232056': HARDIN_RIDGE_GALLERY,
  '232027': INDIAN_CELINA_GALLERY,
  '232114': TIPSAW_GALLERY,
  '232095': MONONGAHELA_GALLERY,
  '232019': MONONGAHELA_GALLERY,
  '234132': MONONGAHELA_GALLERY,
  '232007': MONONGAHELA_GALLERY,
  '233990': MONONGAHELA_GALLERY,
  '233725': MONONGAHELA_GALLERY,
  '232003': ALLEGHENY_GALLERY,
  '232036': ALLEGHENY_GALLERY,
  '251943': ALLEGHENY_GALLERY,
  '232065': ALLEGHENY_GALLERY,
  '232005': ALLEGHENY_GALLERY,
  '232088': ALLEGHENY_GALLERY,
  '232126': ALLEGHENY_GALLERY,
  '232127': ALLEGHENY_GALLERY,
  '234681': ALLEGHENY_GALLERY,
  '255177': OZARK_GALLERY,
  '10158852': [OZARK_GALLERY[1], OZARK_GALLERY[2], OZARK_GALLERY[0], OZARK_GALLERY[3], OZARK_GALLERY[4]],
}

const GALLERY_BY_PATH: Record<string, GallerySlide[]> = {
  '/experiences/clear-creek-recreation-area': CLEAR_CREEK_GALLERY,
  '/experiences/corinth-recreation-area': CORINTH_GALLERY,
  '/bankhead-national-forest': [...CLEAR_CREEK_GALLERY.slice(0, 4), ...CORINTH_GALLERY.slice(0, 4)],
  '/hardin-ridge-recreation-area': HARDIN_RIDGE_GALLERY,
  '/indian-celina-lakes-recreation-area': INDIAN_CELINA_GALLERY,
  '/experiences/celina-lakes-recreation-area': INDIAN_CELINA_GALLERY,
  '/tipsaw-lake-recreation-area': TIPSAW_GALLERY,
  '/hoosier-national-forest': [...HARDIN_RIDGE_GALLERY.slice(0, 3), ...INDIAN_CELINA_GALLERY.slice(0, 3), ...TIPSAW_GALLERY.slice(0, 3)],
  '/experiences/canal-bridge': CANAL_BRIDGE_GALLERY,
  '/chief-noonday-outdoor-center': CHIEF_NOONDAY_GALLERY,
  '/long-lake-outdoor-center': LONG_LAKE_GALLERY,
  '/long-lake-outdoor-center/weddings': LONG_LAKE_GALLERY,
  '/yankee-springs-recreation-area': [...CHIEF_NOONDAY_GALLERY.slice(0, 4), ...LONG_LAKE_GALLERY.slice(0, 4)],
  '/experiences/meramec-state-park': MERAMEC_GALLERY,
  '/washington-state-park': WASHINGTON_GALLERY,
  '/experiences/burlingame-state-park': BURLINGAME_GALLERY,
  '/monongahela-national-forest': MONONGAHELA_GALLERY,
  '/monongahela-national-forest/seneca-shadows-campground': MONONGAHELA_GALLERY,
  '/monongahela-national-forest/big-bend-campground': MONONGAHELA_GALLERY,
  '/monongahela-national-forest/spruce-knob-lake-campground': MONONGAHELA_GALLERY,
  '/monongahela-national-forest/stuart-recreation-area': MONONGAHELA_GALLERY,
  '/monongahela-national-forest/gatewood-group-campground': MONONGAHELA_GALLERY,
  '/monongahela-national-forest/jess-judy-group-campground': MONONGAHELA_GALLERY,
  '/allegheny-national-forest': ALLEGHENY_GALLERY,
  '/ozark-st.francis-national-forest': OZARK_GALLERY,
  '/ozark-st-francis-national-forest': OZARK_GALLERY,
  '/ozark-st.francis-national-forest/white-rock-mountain': OZARK_GALLERY,
  '/ozark-st.francis-national-forest/shores-lake': [OZARK_GALLERY[1], OZARK_GALLERY[2], OZARK_GALLERY[0], OZARK_GALLERY[3]],
}

export function getRecGovFacilityGallery(facilityId: string): GallerySlide[] {
  return GALLERY_BY_RECGOV_ID[facilityId] ?? []
}

export function getParkGalleryByPath(rawPath: string | undefined, leadSrc?: string): GallerySlide[] {
  const norm = rawPath
    ? (`/${rawPath.trim().replace(/^\/+/, '').split(/[?#]/)[0]}`).replace(/\/+$/, '').toLowerCase()
    : ''
  const curated = GALLERY_BY_PATH[norm] ?? []
  return mergeGallerySlides([leadSrc ? [{ src: leadSrc }] : [], curated])
}

export function mergeGallerySlides(
  groups: Array<Array<GallerySlide | null | undefined>>,
  maxSlides = 14,
): GallerySlide[] {
  const seen = new Set<string>()
  const out: GallerySlide[] = []
  for (const group of groups) {
    for (const item of group) {
      if (!item?.src) continue
      const key = item.src.trim()
      if (!key || seen.has(key)) continue
      seen.add(key)
      out.push({ src: key, caption: item.caption })
      if (out.length >= maxSlides) return out
    }
  }
  return out
}
