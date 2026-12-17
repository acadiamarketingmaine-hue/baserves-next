/**
 * Original 6 experience category details (formerly inline in
 * src/app/experiences/categories/[category]/page.tsx).
 * PURE: relative .ts type import only.
 */

import type { ExperienceCategoryDetail } from './experience-category-types.ts'

export const CORE_CATEGORY_DETAILS: Record<string, ExperienceCategoryDetail> = {
  'kayak-and-watercraft-rentals': {
    detailLabel: 'Duration',
    priceLabel: 'Rates',
    name: 'Kayak & Watercraft Rentals',
    description: 'Get out on the water with our selection of kayaks, canoes, rafts, and paddleboards available at multiple locations.',
    seoTitle: 'Kayak & Canoe Rentals at 3 Maine State Parks | BA Services',
    seoDescription:
      'Rent kayaks, canoes, rafts, and paddleboards at Meramec River, Washington State Park, and Burlingame State Park. Book online and launch same day.',
    image: '/images/burlingame-kayaks.png',
    experiences: [
      { name: 'Meramec River Float Trips', location: 'Meramec State Park, Sullivan, MO', duration: 'Half day – Full day', price: 'Canoe from $54 / Kayak from $42', image: '/images/Meramec-State-Park-Overview-Image.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park Watercraft', location: 'Washington State Park, De Soto, MO', duration: 'Hourly / Half day', price: 'Contact for rates', image: '/images/washington-state-park/store.jpg', href: '/washington-state-park' },
      { name: 'Burlingame State Park Boating', location: 'Burlingame State Park, Charlestown, RI', duration: 'Daily', price: 'Contact for rates', image: '/images/Burlingame1-2048x1365.jpg', href: '/experiences/burlingame-state-park' },
    ],
  },
  'campground-rentals': {
    detailLabel: 'Stays',
    priceLabel: 'Sites',
    name: 'Campground Rentals',
    subhead: 'Cabins, Full-Hookup RV Pads & Tent Sites Across 9 States',
    description: 'From primitive tent sites to full-hookup RV spots and rustic cabins, find the perfect stay for your outdoor adventure.',
    introLead:
      'Every campground is professionally operated by BA Services with on-site hosts, maintained bathhouses, and direct online date lookup—so you spend less time guessing and more time outdoors.',
    availabilityCue: '12 parks across 9 states — live online dates',
    bookingText: 'Pick a national forest or state park below to check open dates and confirm your reservation online.',
    extraFacts: [
      { key: 'states', value: '9', label: 'States' },
      { key: 'sites', value: '1,400+', label: 'Sites & Cabins' },
    ],
    seoTitle: 'Campground Rentals in 9 States | Cabins, RV & Tent Sites',
    seoDescription:
      'Primitive tent sites, full-hookup RV pads, and rustic cabins across 12 BA Services recreation areas in national forests and state parks. Book online.',
    image: '/images/corinth-boat-ramp.jpg',
    experiences: [
      { name: 'Clear Creek Recreation Area', location: 'Bankhead National Forest, AL', duration: 'Nightly', price: '102 sites — 4 loops', image: '/images/clear-creek-swimming.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Corinth Recreation Area', location: 'Bankhead National Forest, AL', duration: 'Nightly', price: '52 full-hookup + 10 tent', image: '/images/corinth-boat-ramp.jpg', href: '/experiences/corinth-recreation-area' },
      { name: 'Burlingame State Park', location: 'Charlestown, RI', duration: 'Nightly', price: '755 sites + 20 cabins', image: '/images/Burlingame2-1536x1152.jpg', href: '/experiences/burlingame-state-park' },
      { name: 'Canal Bridge Campground', location: 'Fryeburg, ME', duration: 'Nightly', price: '36 sites + 5 tent', image: '/images/canal-bridge/beach-1.jpg', href: '/experiences/canal-bridge' },
      { name: 'Meramec State Park', location: 'Sullivan, MO', duration: 'Nightly', price: '19 cabins + motel', image: '/images/meramec-state-park/cabin-2.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park', location: 'De Soto, MO', duration: 'Nightly', price: 'Cabins + campsites', image: '/images/washington-state-park/cabin-11-exterior.png', href: '/washington-state-park' },
      { name: 'Tipsaw Lake Recreation Area', location: 'Perry County, IN', duration: 'Nightly', price: '49 sites — 3 loops', image: '/images/tipsaw-lake/beach-swimming.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Hardin Ridge Recreation Area', location: 'Monroe County, IN', duration: 'Nightly', price: '195 sites', image: '/images/hardin-ridge/overlook.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Indian-Celina Lakes Recreation Area', location: 'Perry County, IN', duration: 'Nightly', price: '59 sites', image: '/images/indian-celina/lake-view.jpg', href: '/indian-celina-lakes-recreation-area' },
      { name: 'Yankee Springs Recreation Area', location: 'Barry County, MI', duration: 'Nightly', price: '200+ sites', image: '/images/yankee-springs/hill-cabins.jpg', href: '/yankee-springs-recreation-area' },
      { name: 'Long Lake Outdoor Center', location: 'Middleville, MI', duration: 'Nightly / Weekly', price: '16 cabins + lodge', image: '/images/long-lake/fall-aerial.jpg', href: '/long-lake-outdoor-center' },
      { name: 'Monongahela National Forest', location: 'Eastern West Virginia', duration: 'Nightly', price: 'Multiple campgrounds', image: '/images/monongahela/spruce-knob-panorama.jpg', href: '/monongahela-national-forest' },
    ],
  },
  hiking: {
    detailLabel: 'Size',
    priceLabel: 'Cost',
    name: 'Hiking Trails',
    description: 'Discover hundreds of miles of scenic trails through forests, along lakeshores, and into wilderness areas.',
    seoTitle: 'Hiking Trails in Bankhead, Hoosier & Monongahela Forests',
    seoDescription:
      'Hike 800+ miles of trails in Bankhead, Hoosier, Monongahela, and Yankee Springs, from the 2.5-mile Raven Trail to Spruce Knob. Plan your route.',
    image: '/images/bankhead-bicycle-trail.jpg',
    experiences: [
      { name: 'Monongahela National Forest Trails', location: 'Eastern West Virginia', duration: '800+ miles', price: 'Free', image: '/images/monongahela/spruce-treetops.jpg', href: '/monongahela-national-forest' },
      { name: 'Sipsey Wilderness Trails', location: 'Bankhead National Forest, AL', duration: '25,000 acres', price: 'Free', image: '/images/Bankhead-Waterfall.png', href: '/bankhead-national-forest' },
      { name: 'Yankee Springs Trail System', location: 'Barry County, MI', duration: '30+ miles', price: 'Free', image: '/images/yankee-springs/hill-cabins.jpg', href: '/yankee-springs-recreation-area' },
      { name: 'Hardin Ridge Trails', location: 'Monroe County, IN', duration: '12+ miles', price: 'Free', image: '/images/hardin-ridge/overlook.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Indian-Celina Two Lakes Loop', location: 'Perry County, IN', duration: 'Trail loops', price: 'Free', image: '/images/indian-celina/trail-sign.jpg', href: '/indian-celina-lakes-recreation-area' },
      { name: 'Meramec State Park Trails', location: 'Sullivan, MO', duration: '16 miles', price: 'Free', image: '/images/meramec-entrance-sign.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park Trails', location: 'De Soto, MO', duration: '10+ miles', price: 'Free', image: '/images/washington-state-park/cabin-11-exterior.png', href: '/washington-state-park' },
      { name: 'Tipsaw Lake Trails', location: 'Perry County, IN', duration: '8+ miles', price: 'Free', image: '/images/tipsaw-lake/amphitheater.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Raven Interpretive Trail', location: 'Clear Creek, Bankhead NF, AL', duration: '2.5 miles', price: 'Free', image: '/images/DSC_0103-2048x1365.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Burlingame State Park Trails', location: 'Charlestown, RI', duration: 'Multiple trails', price: 'Free', image: '/images/burlingame-entrance-sign.jpg', href: '/experiences/burlingame-state-park' },
    ],
  },
  'scenic-drives': {
    detailLabel: 'Drive',
    priceLabel: 'Cost',
    name: 'Scenic Drives',
    description: 'Scenic drives on BA Services land, including the 43-mile Highland Scenic Highway in Monongahela National Forest and forest roads in Alabama and Indiana.',
    seoTitle: 'Scenic Drives in Bankhead & Hoosier National Forests',
    seoDescription:
      'Drive the 43-mile Highland Scenic Highway in Monongahela National Forest plus forest roads in Bankhead and Hoosier. Routes, stops, and trip timing.',
    image: '/images/monongahela/scenic-drive.jpg',
    experiences: [
      { name: 'Highland Scenic Highway', location: 'Monongahela National Forest, WV', duration: '43 miles', price: 'Free', image: '/images/monongahela/scenic-drive.jpg', href: '/monongahela-national-forest' },
      { name: 'Bankhead National Forest Scenic Drive', location: 'Northwest Alabama', duration: '2-3 hours', price: 'Free', image: '/images/corinth-boat-ramp.jpg', href: '/bankhead-national-forest' },
      { name: 'Hoosier National Forest Drive', location: 'Southern Indiana', duration: '2-3 hours', price: 'Free', image: '/images/indian-celina/fall-road.jpg', href: '/hardin-ridge-recreation-area' },
    ],
  },
  'conference-center-rentals': {
    detailLabel: 'Booking',
    priceLabel: 'Details',
    name: 'Conference Center Rentals',
    description: 'Conference and event space at Long Lake Outdoor Center, Meramec State Park, and the 100-person Corinth Pavilion in Bankhead National Forest.',
    seoTitle: 'Conference Center Rentals | Michigan, Missouri & Alabama',
    seoDescription:
      'Book conference and event space at Long Lake Outdoor Center, Meramec State Park, and the 100-person Corinth Pavilion in Bankhead National Forest.',
    image: '/images/long-lake/weddings/dining-hall.jpg',
    experiences: [
      { name: 'Long Lake Outdoor Center', location: 'Middleville, MI', duration: 'Daily / Weekly', price: 'Contact for rates', image: '/images/long-lake/weddings/dining-hall.jpg', href: '/long-lake-outdoor-center' },
      { name: 'Meramec State Park Conference Center', location: 'Sullivan, MO', duration: 'Daily', price: 'Contact for rates', image: '/images/meramec-state-park/conference-center.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Corinth Pavilion', location: 'Bankhead National Forest, AL', duration: 'Daily', price: '100-person capacity', image: '/images/corinth-pavilion.jpg', href: '/experiences/corinth-recreation-area' },
    ],
  },
  'lookout-pavillions': {
    detailLabel: 'Booking',
    priceLabel: 'Details',
    name: 'Lookout Pavilions',
    description: 'Reserve scenic overlooks and covered pavilions for picnics, gatherings, and enjoying panoramic views.',
    seoTitle: 'Lookout Pavilions & Picnic Shelters | Reserve by Location',
    seoDescription:
      'Reserve covered picnic pavilions and scenic overlooks at Meramec, Hardin Ridge, Clear Creek, and Tipsaw Lake. Capacities, rates, and booking links.',
    image: '/images/meramec-state-park/overlook-pavilion.jpg',
    experiences: [
      { name: 'Meramec Overlook Pavilion', location: 'Meramec State Park, Sullivan, MO', duration: 'Daily', price: 'Contact for rates', image: '/images/meramec-state-park/overlook-pavilion.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Hardin Ridge Picnic Shelters', location: 'Monroe Lake, IN', duration: 'Daily', price: 'From $50', image: '/images/hardin-ridge/shelter.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Clear Creek Group Shelters', location: 'Bankhead National Forest, AL', duration: 'Daily', price: 'Reservable', image: '/images/clear-creek-shelter.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Tipsaw Lake Pavilion', location: 'Perry County, IN', duration: 'Daily', price: 'From $40', image: '/images/tipsaw-lake/shelter.jpg', href: '/tipsaw-lake-recreation-area' },
    ],
  },
}
