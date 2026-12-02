/**
 * Category identity used by the per-category Open Graph/Twitter cards
 * (src/app/experiences/categories/[category]/opengraph-image.tsx).
 *
 * The card renderer is an edge route, so it cannot import the page module
 * (which pulls in server components and Lucide icons). Keep this list in sync
 * with `categoryData` in the category page — the page reads its own copy for
 * copy/schema, and this supplies the card's headline and eyebrow only.
 */
export type CategoryCard = { name: string; seoTitle: string; regions: string }

export const CATEGORY_CARDS: Record<string, CategoryCard> = {
  'kayak-and-watercraft-rentals': {
    name: 'Kayak & Watercraft Rentals',
    seoTitle: 'Kayak, Canoe & Paddleboard Rentals | 3 Rivers & Lakes',
    regions: 'Missouri · Rhode Island · Alabama',
  },
  'campground-rentals': {
    name: 'Campground Rentals',
    seoTitle: 'Campground Rentals in 9 States | Cabins, RV & Tent Sites',
    regions: 'National forests & state parks in 9 states',
  },
  hiking: {
    name: 'Hiking Trails',
    seoTitle: 'Hiking Trails in Bankhead, Hoosier & Monongahela Forests',
    regions: 'Alabama · Indiana · West Virginia · Michigan',
  },
  'scenic-drives': {
    name: 'Scenic Drives',
    seoTitle: 'Scenic Drives in Bankhead & Hoosier National Forests',
    regions: 'West Virginia · Alabama · Indiana',
  },
  'conference-center-rentals': {
    name: 'Conference Center Rentals',
    seoTitle: 'Conference Center Rentals | Michigan, Missouri & Alabama',
    regions: 'Michigan · Missouri · Alabama',
  },
  'lookout-pavillions': {
    name: 'Lookout Pavilions',
    seoTitle: 'Lookout Pavilions & Picnic Shelters | Reserve by Location',
    regions: 'Missouri · Indiana · Alabama',
  },
  fishing: {
    name: 'Fishing',
    seoTitle: 'Fishing Lakes, Rivers & Piers in 7 States | BA Services',
    regions: 'West Virginia · Alabama · Indiana · Missouri · Michigan',
  },
  'swimming-and-beaches': {
    name: 'Swimming & Beaches',
    seoTitle: 'Swimming Beaches & Designated Swim Areas | BA Services',
    regions: 'Alabama · Indiana · Michigan · Rhode Island · Maine',
  },
  'boating-and-boat-launches': {
    name: 'Boating & Boat Launches',
    seoTitle: 'Boat Launches, Ramps & Kayak Rentals | BA Services',
    regions: 'Alabama · Indiana · West Virginia · Missouri · Rhode Island',
  },
  'day-use-and-picnicking': {
    name: 'Day-Use & Picnicking',
    seoTitle: 'Day-Use Areas, Picnic Shelters & Pavilions | BA Services',
    regions: 'Alabama · Indiana · Michigan · Missouri · Rhode Island',
  },
  'rv-camping': {
    name: 'RV Camping',
    seoTitle: 'RV Camping & Hookup Sites | BA Services',
    regions: 'Alabama · Indiana · Rhode Island',
  },
  'cabin-rentals': {
    name: 'Cabin & Lodge Rentals',
    seoTitle: 'Cabin & Lodge Rentals | BA Services',
    regions: 'Rhode Island · Missouri · Michigan',
  },
}
