import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, offer, ref, type Node } from '@/lib/schema'
import { ClosingCta, Eyebrow, Hero, IntroFacts, LakesideShell, SectionActions, SectionHeader, StickyBooking, bandTint, bandWhite, body, frame, h2 as h2Class } from '@/components/property/lakeside'
import SectionBridge from '@/components/property/lakeside/SectionBridge'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import LocationCard from '@/components/pages/experiences/LocationCard'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { BOOKING_ORIGIN } from '@/lib/booking'

const categoryData: Record<string, any> = {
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

  // ── Activity categories (card: fishing, swimming, boating, day use) ────────
  // Every species, facility, and rate below is copied from the park page it
  // links to. Nothing here is inferred from an outside source.
  fishing: {
    eyebrow: 'On the Water',
    h1: 'Fishing Our Lakes & Rivers',
    closingHeading: 'Ready to Fish With Us?',
    closingText: 'Pick a lake or river below, check open dates, and reserve a site on the water.',
    faqEyebrow: 'Fishing Questions',
    detailLabel: 'Water',
    priceLabel: 'Access',
    name: 'Fishing',
    subhead: 'Trout Lakes, Bass Reservoirs & Barrier-Free Piers',
    description:
      'Fish the lakes and rivers inside BA Services recreation areas — trout-stocked mountain water, bass reservoirs, and accessible piers on calm lakes.',
    introLead:
      'A trout-stocked twenty-five-acre mountain lake, a reservoir with double-lane ramps, and a barrier-free pier a short walk from your campsite — the water is already there when you arrive.',
    introHeading: 'Why Fish a BA Services Recreation Area',
    gridHeading: 'Find Your Water',
    seoTitle: 'Fishing Lakes, Rivers & Piers in 7 States | BA Services',
    seoDescription:
      'Fish trout-stocked mountain lakes, bass reservoirs, and river bends across seven states. Piers, ramps, campsites, and lake-by-lake detail.',
    ctaLabel: 'Find a Lake to Fish',
    image: '/images/indian-celina/fishing-pier.jpg',
    extraFacts: [{ key: 'states', value: '7', label: 'States' }],
    steps: [
      {
        step: '01',
        title: 'Find Your Water',
        description:
          'Choose a stocked mountain lake, a bass reservoir, or a river bend. Every park below names the water it sits on, so you know what you are fishing before you book.',
      },
      {
        step: '02',
        title: 'Check the Season and Motor Rules',
        description:
          'Spruce Knob Lake takes non-motorized boats and electric trolling motors, Indian-Celina and Tipsaw are electric-motor lakes, and developed Indiana campgrounds run early April through late October.',
      },
      {
        step: '03',
        title: 'Book on the Water',
        description:
          'Reserve a campsite, cabin, or lodge at the same park and walk to the pier, the bank, or the ramp before the coffee goes cold.',
      },
    ],
    faqs: [
      {
        q: 'Do I need a boat to fish here?',
        a: 'No. Indian-Celina Lakes has a barrier-free fishing pier, Spruce Knob Lake has a wooden fishing pier with barrier-free access, and Hardin Ridge has shoreline fishing access for campers and day-use visitors.',
      },
      {
        q: 'What fish are in these waters?',
        a: 'Tipsaw Lake is known for bass, bluegill, and catfish. Corinth Recreation Area on Lewis Smith Lake fishes well for Kentucky spotted bass and hybrid striped bass, and Spruce Knob Lake is stocked with trout by the West Virginia Division of Natural Resources, with bluegill along the shoreline.',
      },
      {
        q: 'When can I fish at these parks?',
        a: 'Developed campgrounds in Hoosier National Forest run from early April through late October, Yankee Springs is open all seasons (cabins and group camps in season), and Long Lake runs spring through autumn. Check the park page for season and facility details before you book.',
      },
    ],
    experiences: [
      { name: 'Corinth Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Lakefront ramp', price: 'Kentucky spotted bass, hybrid striped bass', image: '/images/corinth-boat-ramp.jpg', href: '/experiences/corinth-recreation-area' },
      { name: 'Indian-Celina Lakes', location: 'Hoosier National Forest, IN', duration: 'Accessible pier', price: 'Stocked coves; electric motors only', image: '/images/indian-celina/fishing-pier.jpg', href: '/indian-celina-lakes-recreation-area' },
      { name: 'Tipsaw Lake Recreation Area', location: 'Hoosier National Forest, IN', duration: '131-acre lake', price: 'Bass, bluegill, catfish', image: '/images/tipsaw-lake/lake-view.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Hardin Ridge Recreation Area', location: 'Monroe Lake, IN', duration: '10,750-acre reservoir', price: 'Accessible dock and ramp', image: '/images/hardin-ridge/boat-dock.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Spruce Knob Lake Campground', location: 'Monongahela National Forest, WV', duration: '25-acre stocked lake', price: 'Trout and bluegill; barrier-free pier', image: '/images/monongahela/spruce-knob-panorama.jpg', href: '/monongahela-national-forest/spruce-knob-lake-campground' },
      { name: 'Meramec State Park', location: 'Meramec River, Sullivan, MO', duration: 'Spring-fed river', price: 'River fishing and float access', image: '/images/meramec-state-park/float-takeout.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Yankee Springs Recreation Area', location: 'Barry County, MI', duration: '10+ inland lakes', price: 'Accessible fishing piers', image: '/images/yankee-springs/lake-cabins-shore.jpg', href: '/yankee-springs-recreation-area' },
      { name: 'Burlingame State Park', location: 'Watchaug Pond, Charlestown, RI', duration: 'Freshwater pond', price: 'Pond fishing; boat launch', image: '/images/burlingame-kayaks.png', href: '/experiences/burlingame-state-park' },
      { name: 'Long Lake Outdoor Center', location: 'Middleville, MI', duration: 'Private lakefront', price: 'Fishing through the warm months', image: '/images/long-lake/dock.jpg', href: '/long-lake-outdoor-center' },
    ],
  },

  'swimming-and-beaches': {
    eyebrow: 'On the Water',
    h1: 'Swimming & Beaches',
    closingHeading: 'Ready for a Beach Day?',
    closingText: 'Choose a swim beach below and reserve a site close enough to walk there.',
    faqEyebrow: 'Swim Beach Questions',
    detailLabel: 'Beach',
    priceLabel: 'Facilities',
    name: 'Swimming & Beaches',
    subhead: 'Sandy Beaches, Roped Swim Areas & Warm Showers',
    description:
      'Swim from sandy beaches and roped-off swim areas at BA Services lakes and rivers, with bathhouses, dressing rooms, and warm showers at the water’s edge.',
    introLead:
      'A roped swim area, a sandy beach, and a bathhouse with warm showers — the three things that turn a hot afternoon at the lake into the best hour of the trip.',
    introHeading: 'Why Swim at a BA Services Park',
    gridHeading: 'Pick Your Beach',
    seoTitle: 'Swimming Beaches & Designated Swim Areas | BA Services',
    seoDescription:
      'Sandy beaches, roped swim areas, bathhouses, and warm showers at BA Services lakes and rivers in seven states. Find your swim spot by park.',
    ctaLabel: 'Find a Swim Beach',
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    extraFacts: [{ key: 'states', value: '7', label: 'States' }],
    steps: [
      {
        step: '01',
        title: 'Choose a Beach or a River',
        description:
          'Sandy lake beaches at Tipsaw, Corinth, Clear Creek, Hardin Ridge, and Burlingame, river beaches on the Saco at Canal Bridge, and river swimming on the Meramec.',
      },
      {
        step: '02',
        title: 'Know the Swim Rules',
        description:
          'Swimming is limited to the designated areas inside the roped buoys. No lifeguard is on duty at Clear Creek or Corinth, so swim at your own risk and keep an eye on the kids.',
      },
      {
        step: '03',
        title: 'Book a Site Steps From the Water',
        description:
          'Reserve a campsite or cabin at the same park and walk to the beach in the morning before anyone else is up.',
      },
    ],
    faqs: [
      {
        q: 'Are the beaches lifeguarded?',
        a: 'No. Clear Creek and Corinth both post swim-at-your-own-risk notices, and swimming is limited to the designated areas inside the roped buoys at those two beaches.',
      },
      {
        q: 'Which beach is best for young kids?',
        a: 'Tipsaw Lake pairs a sandy swimming beach with a modern bathhouse, changing facilities, and playground equipment nearby. Corinth has a designated swim area with dressing rooms and warm showers, and Yankee Springs keeps two designated swim areas with picnic facilities.',
      },
      {
        q: 'Can I swim at Burlingame State Park?',
        a: 'Yes. Burlingame surrounds freshwater Watchaug Pond with its own swimming beach and boat launch, and sits just minutes from the ocean beaches along Block Island Sound.',
      },
    ],
    experiences: [
      { name: 'Corinth Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Roped swim area', price: 'Dressing rooms and warm showers', image: '/images/corinth-swimming.jpg', href: '/experiences/corinth-recreation-area' },
      { name: 'Clear Creek Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Sandy beach', price: 'Designated swim area; no lifeguard', image: '/images/clear-creek-swimming.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Tipsaw Lake Recreation Area', location: 'Hoosier National Forest, IN', duration: 'Sandy beach', price: 'Bathhouse and changing rooms', image: '/images/tipsaw-lake/beach-swimming.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Hardin Ridge Recreation Area', location: 'Monroe Lake, IN', duration: 'Designated beach', price: 'Lake swimming on 10,750 acres', image: '/images/hardin-ridge/beach.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Yankee Springs Recreation Area', location: 'Barry County, MI', duration: 'Two swim areas', price: 'Deep Lake and Gun Lake beaches', image: '/images/yankee-springs/lake-cabins-shore.jpg', href: '/yankee-springs-recreation-area' },
      { name: 'Burlingame State Park', location: 'Watchaug Pond, Charlestown, RI', duration: 'Freshwater beach', price: 'Pond swim; ocean minutes away', image: '/images/burlingame-swimming.png', href: '/experiences/burlingame-state-park' },
      { name: 'Canal Bridge Campground', location: 'Saco River, Fryeburg, ME', duration: 'Sandy river beach', price: 'Beach steps from your site', image: '/images/canal-bridge/beach-1.jpg', href: '/experiences/canal-bridge' },
      { name: 'Meramec State Park', location: 'Meramec River, Sullivan, MO', duration: 'Spring-fed river', price: 'Swimming and floating', image: '/images/meramec-state-park/float-takeout.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park', location: 'De Soto, MO', duration: 'Seasonal pool', price: 'Pool plus Big River access', image: '/images/washington-state-park/pool.png', href: '/washington-state-park' },
      { name: 'Long Lake Outdoor Center', location: 'Middleville, MI', duration: 'Lakefront', price: 'Swimming in the warm months', image: '/images/long-lake/lake.jpg', href: '/long-lake-outdoor-center' },
    ],
  },

  'boating-and-boat-launches': {
    eyebrow: 'On the Water',
    h1: 'Boat Launches & Ramps',
    closingHeading: 'Ready to Get on the Water?',
    closingText: 'Pick your launch below, check open dates, and book a site with the ramp minutes away.',
    faqEyebrow: 'Launch Questions',
    detailLabel: 'Launch',
    priceLabel: 'Water',
    name: 'Boating & Boat Launches',
    subhead: 'Boat Ramps, Accessible Docks & Paddlecraft',
    description:
      'Launch from double-lane ramps and accessible docks, paddle electric-motor lakes, or rent a canoe or raft for a spring-fed river float.',
    introLead:
      'Double-lane ramps with trailer parking, an accessible dock on Indiana’s largest reservoir, and a river outfitter that hands you the canoe — get on the water the day you arrive.',
    introHeading: 'Why Launch From a BA Services Park',
    gridHeading: 'Choose Your Launch',
    seoTitle: 'Boat Launches, Ramps & Kayak Rentals | BA Services',
    seoDescription:
      'Double-lane ramps, accessible docks, electric-motor lakes, and canoe or kayak rentals across BA Services recreation areas in seven states.',
    ctaLabel: 'Find a Boat Launch',
    image: '/images/indian-celina/boat-launch.jpg',
    extraFacts: [{ key: 'states', value: '7', label: 'States' }],
    steps: [
      {
        step: '01',
        title: 'Match the Boat to the Water',
        description:
          'Clear Creek and Corinth run double-lane ramps on Lewis Smith Lake, Hardin Ridge has an accessible dock and ramp on Monroe Lake, and Indian-Celina, Tipsaw, and Spruce Knob Lake stay electric-motor or paddle only.',
      },
      {
        step: '02',
        title: 'Know the Ramp and the Rules',
        description:
          'Clear Creek keeps a year-round launch with boat and trailer parking, Corinth keeps a separate launch for campground guests, and each park page has season and facility details.',
      },
      {
        step: '03',
        title: 'Book and Launch',
        description:
          'Reserve a lakeside site, back the trailer in the morning, and skip the day-trip drive home.',
      },
    ],
    faqs: [
      {
        q: 'Do I need to bring my own boat?',
        a: 'Not always. Meramec State Park rents canoes, kayaks, and rafts through the Riverstop Store & Float Rentals, Burlingame has kayaks on Watchaug Pond, and Indian-Celina and Tipsaw both launch paddlecraft from their boat launches.',
      },
      {
        q: 'Which lakes allow motorized boats?',
        a: 'Clear Creek and Corinth both run double-lane ramps on Lewis Smith Lake, and Hardin Ridge has an accessible dock and ramp on Monroe Lake. Indian-Celina and Tipsaw are electric-motor lakes, and Spruce Knob Lake allows non-motorized boats and electric trolling motors.',
      },
      {
        q: 'Where do I park a boat trailer?',
        a: 'Clear Creek has a year-round boat launch with boat and trailer parking, and Corinth keeps a separate launch for campground users alongside the main day-use ramp.',
      },
    ],
    experiences: [
      { name: 'Clear Creek Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Double-lane ramp', price: 'Year-round launch; trailer parking', image: '/images/clear-creek-boat-ramp.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Corinth Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Double-lane ramp', price: 'Separate launch for campers', image: '/images/corinth-boat-ramp.jpg', href: '/experiences/corinth-recreation-area' },
      { name: 'Hardin Ridge Recreation Area', location: 'Monroe Lake, IN', duration: 'Accessible dock and ramp', price: "Indiana's largest reservoir", image: '/images/hardin-ridge/boat-dock.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Indian-Celina Lakes', location: 'Hoosier National Forest, IN', duration: 'Public boat launch', price: 'Electric motors and kayaks', image: '/images/indian-celina/boat-launch.jpg', href: '/indian-celina-lakes-recreation-area' },
      { name: 'Tipsaw Lake Recreation Area', location: 'Hoosier National Forest, IN', duration: 'Boat launch', price: 'Electric motors only; calm water', image: '/images/tipsaw-lake/beach.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Spruce Knob Lake Campground', location: 'Monongahela National Forest, WV', duration: 'Small boat launch', price: 'Non-motorized and electric trolling', image: '/images/monongahela/spruce-knob-panorama.jpg', href: '/monongahela-national-forest/spruce-knob-lake-campground' },
      { name: 'Meramec State Park', location: 'Meramec River, Sullivan, MO', duration: 'Canoe, kayak, raft rentals', price: 'Riverstop Store & Float Rentals', image: '/images/meramec-state-park/watercraft-rentals.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Burlingame State Park', location: 'Watchaug Pond, Charlestown, RI', duration: 'Pond boat launch', price: 'Freshwater launch and kayaks', image: '/images/burlingame-kayaks.png', href: '/experiences/burlingame-state-park' },
      { name: 'Canal Bridge Campground', location: 'Saco River, Fryeburg, ME', duration: 'River access', price: 'Sandy beach and river launch', image: '/images/canal-bridge/beach-2.jpg', href: '/experiences/canal-bridge' },
      { name: 'Long Lake Outdoor Center', location: 'Middleville, MI', duration: 'Lakefront dock', price: 'Dock on the lake', image: '/images/long-lake/dock.jpg', href: '/long-lake-outdoor-center' },
    ],
  },

  'day-use-and-picnicking': {
    eyebrow: 'Day Use',
    h1: 'Day-Use & Picnic Shelters',
    closingHeading: 'Ready to Reserve a Shelter?',
    closingText: 'Choose a park below and reserve a shelter, a pavilion, or a site for the weekend.',
    faqEyebrow: 'Day-Use Questions',
    detailLabel: 'Shelter',
    priceLabel: 'Access',
    name: 'Day-Use & Picnicking',
    subhead: 'Picnic Shelters, Pavilions & Beach Day Passes',
    description:
      'Reserve a picnic shelter or a 100-person pavilion, buy a day pass for the beach, and grill beside the water without booking a night.',
    introLead:
      'A shaded shelter for a hundred people, a beach pass for the family, and grills within sight of the water — day use at a BA Services park costs an afternoon and buys the whole day.',
    introHeading: 'Why Spend the Day With Us',
    gridHeading: 'Reserve a Shelter',
    seoTitle: 'Day-Use Areas, Picnic Shelters & Pavilions | BA Services',
    seoDescription:
      'Reserve picnic shelters and pavilions, swim for the day, and picnic beside the water at BA Services recreation areas in seven states.',
    ctaLabel: 'Reserve a Picnic Shelter',
    image: '/images/corinth-pavilion.jpg',
    extraFacts: [{ key: 'states', value: '7', label: 'States' }],
    steps: [
      {
        step: '01',
        title: 'Pick a Shelter or a Beach',
        description:
          'Group pavilions at Corinth and Clear Creek, reservable shelters at Tipsaw and Hardin Ridge, the Overlook Pavilion at Meramec, and picnic areas at Burlingame and Yankee Springs.',
      },
      {
        step: '02',
        title: 'Choose a Day Pass or a Reservation',
        description:
          'Clear Creek gives full-day access to its swimming beach, boat ramps, shelters, and picnic areas, and its Seasonal Day Use Pass covers one vehicle with up to five people through December 31 of the year purchased.',
      },
      {
        step: '03',
        title: 'Reserve and Roll In',
        description:
          'Check the park page to reserve a shelter, or add a night at the campground and keep the picnic table all weekend.',
      },
    ],
    faqs: [
      {
        q: 'Can I reserve a picnic shelter?',
        a: 'Yes. Corinth has a reservable group pavilion for up to 100 people with a flush restroom nearby, Clear Creek has three group shelters, Tipsaw has two reservable shelters including one with electric service, and Hardin Ridge picnic shelters start at $50.',
      },
      {
        q: 'Do I have to camp to use the day-use area?',
        a: 'No. Clear Creek gives full-day access to its swimming beach, boat ramps, shelters, and picnic areas, and its Seasonal Day Use Pass covers one vehicle with up to five people through December 31 of the year it was purchased.',
      },
      {
        q: 'What is there for kids in the day-use area?',
        a: 'Clear Creek has a children’s playground with basketball and volleyball courts, Tipsaw has playground equipment beside the beach, and Burlingame has a playground, athletic field, and recreation center.',
      },
    ],
    experiences: [
      { name: 'Corinth Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Group pavilion', price: '100 people; 29 picnic sites', image: '/images/corinth-pavilion.jpg', href: '/experiences/corinth-recreation-area' },
      { name: 'Clear Creek Recreation Area', location: 'Lewis Smith Lake, Bankhead National Forest, AL', duration: 'Three group shelters', price: 'Large picnic area and playground', image: '/images/clear-creek-shelter.jpg', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Tipsaw Lake Recreation Area', location: 'Hoosier National Forest, IN', duration: 'Two shelters', price: 'From $40; one with electric', image: '/images/tipsaw-lake/twin-oaks.jpg', href: '/tipsaw-lake-recreation-area' },
      { name: 'Hardin Ridge Recreation Area', location: 'Monroe Lake, IN', duration: 'Picnic shelters', price: 'From $50', image: '/images/hardin-ridge/shelter.jpg', href: '/hardin-ridge-recreation-area' },
      { name: 'Yankee Springs Recreation Area', location: 'Barry County, MI', duration: 'Picnic shelters', price: 'Shelters beside two swim areas', image: '/images/yankee-springs/hill-cabins.jpg', href: '/yankee-springs-recreation-area' },
      { name: 'Meramec State Park', location: 'Sullivan, MO', duration: 'Overlook pavilion', price: 'Contact for rates', image: '/images/meramec-state-park/overlook-pavilion.jpg', href: '/experiences/meramec-state-park' },
      { name: 'Burlingame State Park', location: 'Charlestown, RI', duration: 'Picnic areas', price: 'CCC-built picnic grounds', image: '/images/burlingame-picnic-area.png', href: '/experiences/burlingame-state-park' },
      { name: 'Stuart Recreation Area', location: 'Monongahela National Forest, WV', duration: 'Three pavilions', price: 'Up to 100 people; river beach', image: '/images/monongahela/spruce-knob-panorama.jpg', href: '/monongahela-national-forest/stuart-recreation-area' },
      { name: 'Canal Bridge Campground', location: 'Saco River, Fryeburg, ME', duration: 'Riverside picnic area', price: 'Beach and picnic tables', image: '/images/canal-bridge/beach-1.jpg', href: '/experiences/canal-bridge' },
    ],
  },
  // -- Stay categories (RV camping, cabin & lodge rentals) --------------------
  // Every hookup, count, and season below is copied from the park page it
  // links to. Nothing here is inferred from an outside source.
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

/**
 * Offers only from rates the card actually prints on this page ("Free" → 0;
 * "Contact for rates" / site counts → no Offer). Never invent a price.
 */
function printedOffers(category: any): Node[] {
  const offers: Node[] = []
  for (const exp of category.experiences as any[]) {
    const price: string = String(exp.price ?? '')
    if (/^free$/i.test(price.trim())) {
      offers.push(offer({ name: `${exp.name} — ${price}`, price: '0', url: exp.href }))
      continue
    }
    const re = /\$\s?([\d,]+(?:\.\d{2})?)/g
    const amounts: number[] = []
    let m: RegExpExecArray | null
    while ((m = re.exec(price)) !== null) {
      const n = Number(m[1].replace(/,/g, ''))
      if (Number.isFinite(n)) amounts.push(n)
    }
    if (!amounts.length) continue
    offers.push(offer({ name: `${exp.name} — ${price}`, price: String(Math.min(...amounts)), url: exp.href }))
  }
  return offers
}

export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  const category = categoryData[params.category]
  if (!category) {
    return {
      title: { absolute: 'Category Not Found | BA Services' },
      alternates: { canonical: `/experiences/categories/${params.category}` },
      openGraph: og(`/experiences/categories/${params.category}`),
    }
  }
  const title = category.seoTitle ?? `${category.name} | BA Services`
  const description = category.seoDescription ?? category.description
  const path = `/experiences/categories/${params.category}`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    // Per-category card: app/experiences/categories/[category]/opengraph-image.tsx
    // (and twitter-image.tsx) render one 1200x630 card per category from the
    // category name, so no two category pages share the site-wide card.
    openGraph: og(path, { title, description, image: null }),
    twitter: twitter(title, description, null),
  }
}

// Unknown slugs are answered by Next's own 404 path (root layout + not-found.tsx in the
// server HTML). A notFound() thrown from the page instead serves an empty
// <html id="__next_error__"> shell until JavaScript runs.
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(categoryData).map((category) => ({ category }))
}

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const category = categoryData[params.category]

  if (!category) notFound()

  const cards = await Promise.all(
    (category.experiences as any[]).map(async (exp) => ({
      ...exp,
      book: await resolveBookingCta(exp.href),
    })),
  )
  const offers = printedOffers(category)
  const steps: { step: string; title: string; description: string }[] =
    category.steps ?? [
      {
        step: '01',
        title: 'Compare Parks & Site Types',
        description: `Review ${category.experiences.length} managed destinations across national forests and state parks with transparent amenities.`,
      },
      {
        step: '02',
        title: 'Pick Your Dates Online',
        description: 'Select your destination below to check real-time availability and lock in your reservation in minutes.',
      },
      {
        step: '03',
        title: 'Arrive to Ready Facilities',
        description: 'On-site BA Services hosts keep sites clean, maintained, and supported throughout your visit.',
      },
    ]
  const categoryFaqs: { q: string; a: string }[] =
    category.faqs ?? [
      {
        q: `How do I book ${category.name.toLowerCase()} with BA Services?`,
        a: `Choose any location in the directory below and click Book or Explore to view live availability, or call our Bangor office at (207) 307-7903 for assistance.`,
      },
      {
        q: `How many locations offer ${category.name.toLowerCase()}?`,
        a: `BA Services currently operates ${category.experiences.length} destinations offering ${category.name.toLowerCase()} across our managed national forests and state parks.`,
      },
      {
        q: 'Are on-site hosts available during my stay?',
        a: 'Yes. Every BA Services recreation area is staffed with local on-site hosts and maintenance crews to assist with check-in, grounds, and park questions.',
      },
    ]
  const ctaLabel: string =
    category.ctaLabel ?? (params.category === 'campground-rentals' ? 'Reserve / Check Availability' : 'Explore & Reserve')

  return (
    <main data-ba-category-page="" data-ba-exp-page="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url={`/experiences/categories/${params.category}`}
        routeKey="/experiences/categories/[category]"
        name={category.seoTitle ?? `${category.name} | BA Services`}
        crumbName={category.name}
        description={category.seoDescription ?? category.description}
        type="CollectionPage"
        image={category.image}
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Categories', url: '/experiences/categories' },
        ]}
        mainEntity={`${ORIGIN}/experiences/categories/${params.category}#experiences`}
        nodes={[
          {
            '@type': 'Service',
            '@id': `${ORIGIN}/experiences/categories/${params.category}#service`,
            name: category.name,
            serviceType: 'Recreation Area Services',
            description: category.description,
            url: `/experiences/categories/${params.category}`,
            provider: ref(ID.business),
            ...(offers.length ? { offers } : {}),
          },
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}/experiences/categories/${params.category}#experiences`,
            name: `${category.name} at BA Services recreation areas`,
            description: category.description,
            numberOfItems: category.experiences.length,
            itemListOrder: 'https://schema.org/ItemListUnordered',
            about: ref(`${ORIGIN}/experiences/categories/${params.category}#service`),
            itemListElement: (category.experiences as any[]).map((exp: any, i: number) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: exp.name,
              item: `${ORIGIN}${exp.href}`,
            })),
          },
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/experiences/categories/${params.category}#faq`,
            mainEntity: categoryFaqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />

      <LakesideShell>
        <Hero
          photo={{
            src:
              params.category === 'campground-rentals'
                ? '/images/corinth-boat-ramp-hero.jpg'
                : category.image,
            alt: category.h1 ?? category.name,
          }}
          sizes={params.category === 'campground-rentals' ? '100vw' : undefined}
          eyebrow={category.eyebrow ?? 'Experiences'}
          title={category.h1 ?? category.name}
          subhead={category.subhead}
          subline={category.description}
          booking={{
            title: `Reserve ${category.name}`,
            text: category.bookingText,
            availabilityCue: category.availabilityCue ?? `${category.experiences.length} managed destinations — live online dates`,
            cta: {
              label: ctaLabel,
              url: '#available-experiences',
              kind: 'internal',
            },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          heading={category.introHeading ?? `Why Book ${category.name} With BA Services`}
          lead={category.introLead ?? category.description}
          facts={[
            { key: 'count', value: String(category.experiences.length), label: 'Locations' },
            ...(category.extraFacts ?? []),
          ]}
        >
          <div data-ba-exp-steps="" className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="rounded-md border border-lake-line bg-white p-5">
                <span className="text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                <h3 className="mt-1 font-lake-serif text-[19px] leading-snug text-lake-ink">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-lake-mute">{item.description}</p>
              </div>
            ))}
          </div>
          <SectionActions
            className="mt-8 md:mt-10"
            primary={{
              label: ctaLabel,
              url: '#available-experiences',
              kind: 'internal',
            }}
            secondary={[
              { label: 'View All Experiences', url: '/experiences', kind: 'internal', style: 'link' },
              ...(params.category === 'swimming-and-beaches' || params.category === 'day-use-and-picnicking'
                ? [{ label: 'Maine Day-Use, Beaches & Pavilions Guide', url: '/guides/maine-day-use-parks-swimming-beaches-pavilions-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'hiking'
                ? [{ label: 'Maine Trail, Hiking & Wildlife Safety Guide', url: '/guides/maine-trail-hiking-wildlife-safety-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'campground-rentals' || params.category === 'scenic-drives'
                ? [{ label: 'Maine Fall Foliage & Camping Guide', url: '/guides/maine-fall-foliage-shoulder-season-camping-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'rv-camping' || params.category === 'campground-rentals'
                ? [{ label: 'RV & Group Site Compatibility Finder', url: '/experiences/rv-and-group-finder', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'rv-camping' || params.category === 'cabin-rentals' || params.category === 'boating-and-boat-launches' || params.category === 'campground-rentals'
                ? [{ label: 'RV Hookups, Cabins & Boat Launch Guide', url: '/guides/rv-hookups-cabin-rentals-boat-launch-access-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'campground-rentals'
                ? [
                    { label: 'Reservation FAQs', url: '/faq', kind: 'internal' as const, style: 'link' as const },
                    {
                      label: 'Family, Pet & Accessible Maine Guide',
                      url: '/guides/family-pet-friendly-accessible-maine-camping-guide',
                      kind: 'internal' as const,
                      style: 'link' as const,
                    },
                  ]
                : []),
            ]}
          />
        </IntroFacts>


        {params.category === 'lookout-pavillions' && (
          <section className="pb-10 md:pb-14">
            <div className={frame}>
              <p className={`${body} mx-auto max-w-3xl text-center`}>
                Wedding and group planners often pair a pavilion rental with lodging at{' '}
                <Link href="/long-lake-outdoor-center" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                  Long Lake Outdoor Center
                </Link>{' '}
                or explore{' '}
                <Link href="/experiences/categories/conference-center-rentals" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                  conference center rentals
                </Link>{' '}
                for larger gatherings. Browse{' '}
                <Link href="/experiences/categories/campground-rentals" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                  campground rentals
                </Link>{' '}
                when your group needs on-site campsites too.
              </p>
            </div>
          </section>
        )}

        {/* Available Experiences: a photo-led grid with real Explore + Book actions. */}
        <section id="available-experiences" className={`py-14 md:py-24 lg:py-[120px] ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader heading={category.gridHeading ?? 'Explore & Reserve by Location'} />
            {(() => {
              const list = (
                <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                  {cards.map((exp) => (
                    <LocationCard
                      key={exp.name}
                      photo={{ src: exp.image, alt: exp.name }}
                      title={exp.name}
                      meta={exp.location}
                      body={`${category.detailLabel}: ${exp.duration} · ${category.priceLabel}: ${exp.price}`}
                      exploreHref={exp.href}
                      book={exp.book}
                      sizes="(min-width: 1024px) 520px, (min-width: 768px) 60vw, 120vw"
                    />
                  ))}
                </ul>
              )
              // Phones (v2): three or more locations become one swipe row.
              return cards.length >= 3 ? (
                <PhoneSwipe count={cards.length} label="locations">
                  {list}
                </PhoneSwipe>
              ) : (
                list
              )
            })()}
          </div>
        </section>

        <section className={`py-14 md:py-20 ${bandTint}`}>
          <div className={frame}>
            <div className="max-w-3xl">
              <Eyebrow label={category.faqEyebrow ?? 'Booking Answers'} rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
            </div>
            <ShowAllList total={categoryFaqs.length} visible={1} noun="questions">
            <div data-ba-exp-faq-grid="" className="grid gap-6 md:grid-cols-3">
              {categoryFaqs.map((item) => (
                <div key={item.q} className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[19px] leading-snug text-lake-ink mb-2">{item.q}</h3>
                  <p className="text-[15px] leading-[1.6] text-lake-mute">{item.a}</p>
                  <SectionBridge heading={item.q} />
                </div>
              ))}
            </div>
            </ShowAllList>
            <div className="mt-8">
              <Link
                href="/faq"
                className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-lake-spruce underline underline-offset-4 hover:text-lake-spruce-dark"
              >
                Read all campground &amp; park FAQs
              </Link>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{ src: category.image, alt: category.h1 ?? category.name }}
          heading={category.closingHeading ?? `Ready to Book ${category.name}?`}
          text={category.closingText ?? 'Compare locations, check open dates, and reserve your spot online in minutes.'}
          primary={{ label: 'Choose a Location', url: '#available-experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: category.name, bookingUrl: BOOKING_ORIGIN }}
          placeName={category.name}
          siblings={(category.experiences as any[]).slice(0, 3).map((exp: any) => ({ label: exp.name, href: exp.href }))}
        />
        <StickyBooking
          name={category.name}
          cta={{ label: 'Book Your Stay', url: BOOKING_ORIGIN, kind: 'booking' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
