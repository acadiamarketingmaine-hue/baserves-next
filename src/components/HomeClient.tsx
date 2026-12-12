'use client'

import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { KayakIcon, CampIcon, CarIcon, HikeIcon, BuildingIcon } from '@/components/Icons'
import { rotateFeatured } from '@/lib/featured-rotation'
import { ListenButton } from '@/components/reader'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import { useReducedMotion } from '@/components/a11y'
import { LakesideShell, SectionActions, Eyebrow, bandPaper, bandTint, pillLight, pillGhostLight, pillPrimary, StickyBooking } from '@/components/property/lakeside'

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), { ssr: false })
import ScopeAccordion from '@/components/ScopeAccordion'
import SocialFeedSection from '@/components/SocialFeedSection'
import CampsiteFinder, { type CampsiteExternalFilter } from '@/components/home/CampsiteFinder'
import PhoneFold from './home/PhoneFold'
import './home/home-phone.css'
import type { FacetId } from '@/lib/campsite-finder'
import ContractPortfolio from '@/components/home/ContractPortfolio'
import BookDirectShowcase from '@/components/home/BookDirectShowcase'
import { StateDialog, QuickViewDialog } from '@/components/collection/HomeDialogs'
import type { SocialFeedPost } from '@/lib/social-feed'
import { useBaV2 } from '@/lib/ba-preview'
import CalendarDateField from '@/components/ui/CalendarDateField'
import DestinationPicker from '@/components/home/DestinationPicker'
import { OPEN_UNIFIED_BOOKING_EVENT, getDefaultSeasonDates, type BookingModalLaunchDetail } from '@/lib/unified-booking'
import { COLLECTION_TAGLINE } from '@/components/collection/collection-data'
// Parent-style home sections of the collection design (shown unless the browser asked for ?v=1).
import { PropertySpotlights, PlanAndGuides, ParkUpdatesGrid, UnifiedClosingBanner } from '@/components/collection/ParentHomeSections'

// All featured destinations — 3 shown at a time, auto-advancing every 6
// seconds through the carousel below (see `next()`). The order rendered is
// this array reordered per calendar day by rotateFeatured() in HomeClient(),
// so a different destination leads on different days; this base array's own
// order (alphabetical by state, then by name) only matters as the tiebreak
// within rotateFeatured's state-interleaving.
const allLocations = [
  // Alabama
  {
    name: 'Clear Creek Recreation Area',
    tagline: '102 Campsites on Lewis Smith Lake',
    description: 'Swimming beach, boat ramps, and hiking trails in Bankhead NF',
    location: 'Bankhead National Forest, AL',
    features: ['Camping', 'Swimming', 'Boat Ramp', 'Hiking', 'Group Camping'],
    stats: { campsites: '102', loops: '4', trails: '2' },
    image: '/images/clear-creek-swimming.jpg',
    slug: 'experiences/clear-creek-recreation-area'
  },
  {
    name: 'Corinth Recreation Area',
    tagline: 'Modern Full-Hookup Campground',
    description: '52 full-hookup sites on Lewis Smith Lake with pavilion and beach',
    location: 'Bankhead National Forest, AL',
    features: ['Full Hookup Camping', 'Swimming', 'Boat Ramp', 'Pavilion'],
    stats: { sites: '52 + 10 tent', pavilion: '100-person', trail: '1.3 mi' },
    image: '/images/corinth-boat-ramp.jpg',
    slug: 'experiences/corinth-recreation-area'
  },
  // Indiana
  {
    name: 'Hardin Ridge Recreation Area',
    tagline: "Indiana's Largest Lake Campground",
    description: '195 campsites on Monroe Lake with beach, boat ramp, and hiking',
    location: 'Bloomington, IN | Hoosier National Forest',
    features: ['Boating', 'Fishing', 'Hiking', 'Swimming', 'RV & Tent Camping'],
    stats: { campsites: '195', lake: '10,750 ac', trails: '12+ mi' },
    image: '/images/hardin-ridge/beach.jpg',
    slug: 'hardin-ridge-recreation-area'
  },
  {
    name: 'Indian-Celina Lakes Recreation Area',
    tagline: 'Twin Lakes in the Heart of Hoosier National Forest',
    description: 'Accessible fishing pier, camping, boat launch, and hiking trails',
    location: 'Perry County, IN | Hoosier National Forest',
    features: ['Fishing', 'Kayaking', 'Hiking', 'Swimming', 'RV & Tent Camping'],
    stats: { lakes: '2', campsites: '59', trails: 'Multiple' },
    image: '/images/indian-celina/lake-view.jpg',
    slug: 'indian-celina-lakes-recreation-area'
  },
  {
    name: 'Tipsaw Lake Recreation Area',
    tagline: 'Scenic Lakeside Camping & Outdoor Adventure in Indiana',
    description: 'A perfect getaway for families, anglers, and outdoor enthusiasts',
    location: 'Perry County, IN | Hoosier National Forest',
    features: ['Boating', 'Fishing', 'Hiking', 'Swimming', 'RV & Tent Camping'],
    stats: { campsites: '49', lakeSize: '131 acres', trails: '8+ miles' },
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    slug: 'tipsaw-lake-recreation-area'
  },
  // Maine
  {
    name: 'Canal Bridge Campground',
    tagline: 'Scenic Riverside Camping in Maine',
    description: 'A peaceful retreat for paddlers, anglers, and nature lovers',
    location: 'Fryeburg, ME',
    features: ['Kayaking', 'Fishing', 'Hiking', 'Wildlife Viewing', 'RV & Tent Camping'],
    stats: { sites: '36', waterfront: 'Saco River', views: 'White Mtns' },
    image: '/images/canal-bridge/beach-1.jpg',
    slug: 'experiences/canal-bridge'
  },
  // Michigan
  {
    name: 'Chief Noonday Outdoor Center',
    tagline: 'Rustic Group Camp & Retreat Center',
    description: 'Lodge accommodations and group camping in Yankee Springs',
    location: 'Middleville, MI | Yankee Springs',
    features: ['Group Camping', 'Team Building', 'Nature Education', 'Retreats'],
    stats: { cabins: '4', capacity: '26', built: '1938' },
    image: '/images/chief-noonday/deer-lodge.jpg',
    slug: 'chief-noonday-outdoor-center'
  },
  {
    name: 'Long Lake Outdoor Center',
    tagline: 'Seasonal Outdoor Education & Recreation',
    description: 'CCC-built retreat center with cabins, a private lake, and lodge',
    location: 'Middleville, MI',
    features: ['Group Camping', 'Outdoor Education', 'Team Building', 'Lake Activities'],
    stats: { cabins: '16', capacity: '120', lake: 'Private' },
    image: '/images/long-lake/fall-foliage.jpg',
    slug: 'long-lake-outdoor-center'
  },
  {
    name: 'Yankee Springs Recreation Area',
    tagline: "Michigan's Ultimate Outdoor Escape",
    description: 'A haven for outdoor lovers, families, and adventure seekers',
    location: 'Barry County, MI',
    features: ['Boating', 'Fishing', 'Hiking', 'Mountain Biking', 'RV & Tent Camping'],
    stats: { campsites: '200+', trails: '30+ miles', acres: '5,200+' },
    image: '/images/yankee-springs/hill-cabins.jpg',
    slug: 'yankee-springs-recreation-area'
  },
  // Missouri
  {
    name: 'Meramec State Park',
    tagline: 'Premier Camping & Caving on the Meramec River',
    description: 'Cabins, camping, float trips, and cave tours in the Ozarks',
    location: 'Sullivan, MO',
    features: ['Cabins', 'Float Trips', 'Cave Tours', 'Fishing', 'Hiking'],
    stats: { acres: '6,896', cabins: '19', river: 'Meramec' },
    image: '/images/meramec-state-park/cabin-2.jpg',
    slug: 'experiences/meramec-state-park'
  },
  {
    name: 'Washington State Park',
    tagline: 'Ancient Petroglyphs & Ozark Trails',
    description: 'Historic petroglyphs, rustic cabins, and trails along the Big River',
    location: 'De Soto, MO',
    features: ['Hiking', 'Cabins', 'Swimming', 'Historic Sites', 'Watercraft'],
    stats: { campsites: '50+', trails: '10+ mi', acres: '2,157' },
    image: '/images/washington-thunderbird-lodge.png',
    slug: 'washington-state-park'
  },
  // Rhode Island
  {
    name: 'Burlingame State Park',
    tagline: "Rhode Island's Largest Campground Since 1934",
    description: '755 campsites and 20 rustic cabins on the shores of Watchaug Pond',
    location: 'Charlestown, RI',
    features: ['Swimming', 'Fishing', 'Boating', 'Hiking', 'Cabins'],
    stats: { campsites: '755', cabins: '20', acres: '3,100+' },
    image: '/images/Burlingame2-1536x1152.jpg',
    slug: 'experiences/burlingame-state-park'
  },
]

const experienceCategories = [
  { name: 'Kayak & Watercraft', icon: <KayakIcon className="w-8 h-8" />, count: 12, slug: 'kayak-and-watercraft-rentals', image: '/images/burlingame-kayaks.png' },
  { name: 'Campground Rentals', icon: <CampIcon className="w-8 h-8" />, count: 25, slug: 'campground-rentals', image: '/images/indian-celina/campsite2.jpg' },
  { name: 'Scenic Drives', icon: <CarIcon className="w-8 h-8" />, count: 8, slug: 'scenic-drives', image: '/images/monongahela/scenic-drive.jpg' },
  { name: 'Hiking Trails', icon: <HikeIcon className="w-8 h-8" />, count: 30, slug: 'hiking', image: '/images/DSC_0103-2048x1365.jpg' },
  { name: 'Conference Centers', icon: <BuildingIcon className="w-8 h-8" />, count: 4, slug: 'conference-center-rentals', image: '/images/long-lake/weddings/dining-hall.jpg' },
]

const services = [
  {
    title: 'Campground & Park Maintenance',
    description: 'Comprehensive maintenance services that keep facilities and grounds in top condition.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
  },
  {
    title: 'Landscaping & Groundskeeping',
    description: 'Professional landscaping services maintaining natural beauty and visitor safety.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  },
  {
    title: 'Rest Area Cleaning',
    description: 'Thorough cleaning and upkeep of rest areas ensuring visitor comfort and hygiene.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    ),
  },
  {
    title: 'Preventive Maintenance',
    description: 'Proactive maintenance and repairs preventing issues before they impact visitors.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
]

const stats = [
  { target: 15, suffix: '+', label: 'Recreation Areas' },
  { target: 500, suffix: '+', label: 'Campsites' },
  { target: 100, suffix: '+', label: 'Miles of Trails' },
  { target: 10, suffix: 'K+', label: 'Happy Visitors' },
]

const statesData = [
  {
    name: 'Alabama',
    icon: '/images/states/alabama.png',
    heading: 'Camping, Birding & Waterfalls in Alabama',
    properties: [
      {
        name: 'Bankhead National Forest',
        tagline: 'The Land of a Thousand Waterfalls',
        location: 'Northwest Alabama',
        stats: { acres: '180,000+', birdSpecies: '84', wilderness: 'Sipsey' },
        activities: ['Birding', 'Waterfall Hikes', 'Sipsey Wilderness', 'Shooting Range', 'Scenic Drives'],
        href: '/bankhead-national-forest',
        image: '/images/bankhead-bicycle-trail.jpg',
      },
      {
        name: 'Clear Creek Recreation Area',
        tagline: '102 Campsites on Lewis Smith Lake',
        location: 'Bankhead National Forest, AL',
        stats: { campsites: '102', loops: '4', trails: '2' },
        activities: ['Camping', 'Swimming Beach', 'Boat Ramp', 'Hiking Trails', 'Group Camping'],
        href: '/experiences/clear-creek-recreation-area',
        image: '/images/clear-creek-swimming.jpg',
      },
      {
        name: 'Corinth Recreation Area',
        tagline: 'Modern Full-Hookup Campground',
        location: 'Bankhead National Forest, AL',
        stats: { sites: '52 + 10 tent', pavilion: '100-person', trail: '1.3 mi' },
        activities: ['Full Hookup Camping', 'Swimming', 'Boat Ramp', 'Bobwhite Trail', 'Pavilion'],
        href: '/experiences/corinth-recreation-area',
        image: '/images/corinth-boat-ramp.jpg',
      },
    ],
  },
  {
    name: 'Indiana',
    icon: '/images/states/indiana.png',
    heading: 'Lakeside Adventures in Indiana',
    properties: [
      {
        name: 'Hoosier National Forest',
        tagline: 'Southern Indiana\'s Natural Treasure',
        location: 'Southern Indiana',
        stats: { acres: '200,000+', recAreas: '3', trails: '260+ miles' },
        activities: ['Camping', 'Hiking', 'Fishing', 'Swimming', 'Scenic Drives'],
        href: '/hoosier-national-forest',
        image: '/images/indian-celina/fall-road.jpg',
      },
      {
        name: 'Hardin Ridge Recreation Area',
        tagline: 'Scenic Lakeside Camping & Outdoor Fun in Indiana',
        location: 'Bloomington, IN | Hoosier National Forest',
        stats: { campsites: '195', trails: 'Multiple', lake: 'Monroe Lake' },
        activities: ['Hiking', 'Boating', 'Fishing', 'Swimming', 'RV & Tent Camping'],
        href: '/hardin-ridge-recreation-area',
        image: '/images/hardin-ridge/beach.jpg',
      },
      {
        name: 'Indian-Celina Lakes Recreation Area',
        tagline: 'Lakeside Adventure & Tranquil Camping in Indiana',
        location: 'Perry County, IN | Hoosier National Forest',
        stats: { campsites: '59', lakes: '2', trails: '10+ miles' },
        activities: ['Fishing', 'Kayaking', 'Hiking', 'Swimming', 'RV & Tent Camping'],
        href: '/indian-celina-lakes-recreation-area',
        image: '/images/indian-celina/lake-view.jpg',
      },
      {
        name: 'Tipsaw Lake Recreation Area',
        tagline: 'Scenic Lakeside Camping & Outdoor Adventure in Indiana',
        location: 'Perry County, IN | Hoosier National Forest',
        stats: { campsites: '49', lake: '131 acres', trails: '8+ miles' },
        activities: ['Boating', 'Fishing', 'Hiking', 'Swimming', 'RV & Tent Camping'],
        href: '/tipsaw-lake-recreation-area',
        image: '/images/tipsaw-lake/beach-swimming.jpg',
      },
    ],
  },
  {
    name: 'Maine',
    icon: '/images/states/maine.png',
    heading: 'Scenic Riverside Camping in Maine',
    properties: [
      {
        name: 'Canal Bridge Campground',
        tagline: '36 Campsites & 5 Tent Sites on the Saco River',
        location: 'Fryeburg, ME',
        stats: { campsites: '36', tentSites: '5', river: 'Saco River' },
        activities: ['Kayaking', 'Fishing', 'River Access', 'Pet Friendly', 'RV & Tent Camping'],
        href: '/experiences/canal-bridge',
        image: '/images/canal-bridge/beach-1.jpg',
      },
    ],
  },
  {
    name: 'Michigan',
    icon: '/images/states/michigan.png',
    logo: undefined as string | undefined,
    heading: "Michigan's Ultimate Outdoor Escape",
    properties: [
      {
        name: 'Yankee Springs Recreation Area',
        tagline: "Michigan's Ultimate Outdoor Escape",
        location: 'Barry County, MI',
        stats: { campsites: '200+', trails: '30+ miles', acres: '5,200+' },
        activities: ['Boating', 'Fishing', 'Hiking', 'Mountain Biking', 'RV & Tent Camping'],
        href: '/yankee-springs-recreation-area',
        image: '/images/yankee-springs/hill-cabins.jpg',
      },
      {
        name: 'Chief Noonday Outdoor Center',
        tagline: 'Rustic Group Camp & Retreat Center',
        location: 'Middleville, MI | Yankee Springs',
        stats: { cabins: '4', capacity: '26', built: '1938' },
        activities: ['Group Camping', 'Team Building', 'Nature Education', 'Retreats'],
        href: '/chief-noonday-outdoor-center',
        image: '/images/chief-noonday/deer-lodge.jpg',
      },
      {
        name: 'Long Lake Outdoor Center',
        tagline: 'Seasonal Outdoor Education & Recreation',
        location: 'Middleville, MI',
        stats: { capacity: '120', cabins: '16', lake: 'Private Lake' },
        activities: ['Group Camping', 'Outdoor Education', 'Team Building', 'Lake Activities'],
        href: '/long-lake-outdoor-center',
        image: '/images/long-lake/fall-foliage.jpg',
      },
    ],
  },
  {
    name: 'Missouri',
    icon: '/images/states/missouri.png',
    heading: 'Historic & Scenic Outdoor Escape in Missouri',
    properties: [
      {
        name: 'Meramec State Park',
        tagline: 'Premier Camping & Caving Destination on the Meramec River',
        location: 'Sullivan, MO',
        stats: { campsites: 'Multiple', river: 'Meramec River', acres: '6,800+' },
        activities: ['Watercraft Rentals', 'Camping', 'Hiking', 'Fishing', 'Swimming'],
        href: '/experiences/meramec-state-park',
        image: '/images/meramec-state-park/cabin-2.jpg',
      },
      {
        name: 'Washington State Park',
        tagline: 'Historic & Scenic Outdoor Escape in Missouri',
        location: 'De Soto, MO',
        stats: { campsites: '50+', trails: '10+ miles', acres: '2,157' },
        activities: ['Hiking', 'Camping', 'Swimming', 'Historic Sites', 'Watercraft Rentals'],
        href: '/washington-state-park',
        image: '/images/washington-thunderbird-lodge.png',
      },
    ],
  },
  {
    name: 'Rhode Island',
    icon: '/images/states/rhode-island.png',
    heading: 'Rhode Island\'s Premier Campground Since 1934',
    properties: [
      {
        name: 'Burlingame State Park',
        tagline: '755 Campsites & 20 Cabins on Watchaug Pond',
        location: 'Charlestown, RI',
        stats: { campsites: '755', cabins: '20', acres: '3,100+' },
        activities: ['Swimming', 'Fishing', 'Boating', 'Hiking', 'Wildlife Viewing'],
        href: '/experiences/burlingame-state-park',
        image: '/images/Burlingame2-1536x1152.jpg',
      },
    ],
  },
  {
    name: 'West Virginia',
    icon: '/images/states/west-virginia.png',
    heading: 'Untamed Wilderness in West Virginia',
    properties: [
      {
        name: 'Monongahela National Forest',
        tagline: 'Untamed Wilderness in West Virginia',
        location: 'West Virginia',
        stats: { acres: '921,000+', trails: '800+ miles', elevation: '4,863 ft' },
        activities: ['Hiking', 'Scenic Drives', 'Fishing', 'Rock Climbing', 'Camping'],
        href: '/monongahela-national-forest',
        image: '/images/monongahela/spruce-knob-panorama.jpg',
      },
      {
        name: 'Big Bend Campground',
        tagline: 'Riverside Camping on the South Branch',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '46', river: 'South Branch', trails: 'Multiple' },
        activities: ['Camping', 'Fishing', 'Hiking', 'Swimming', 'Wildlife Viewing'],
        href: '/monongahela-national-forest/big-bend-campground',
        image: '/images/monongahela/entrance-sign.jpg',
      },
      {
        name: 'Jess Judy Group Campground',
        tagline: 'Group Camping in the Alleghenies',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '3 group', capacity: '120', setting: 'Forested' },
        activities: ['Group Camping', 'Hiking', 'Fishing', 'Nature Study'],
        href: '/monongahela-national-forest/jess-judy-group-campground',
        image: '/images/monongahela/entrance-sign.jpg',
      },
      {
        name: 'Seneca Shadows Campground',
        tagline: 'Camping Beneath Seneca Rocks',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '80+', landmark: 'Seneca Rocks', river: 'North Fork' },
        activities: ['Camping', 'Rock Climbing', 'Hiking', 'Fishing', 'Scenic Views'],
        href: '/monongahela-national-forest/seneca-shadows-campground',
        image: '/images/monongahela/seneca-rocks-sign.jpg',
      },
      {
        name: 'Spruce Knob Lake Campground',
        tagline: 'Camping at West Virginia\'s Highest Point',
        location: 'Monongahela National Forest, WV',
        stats: { elevation: '4,863 ft', lake: 'Spruce Knob Lake', sites: '42' },
        activities: ['Camping', 'Fishing', 'Hiking', 'Stargazing', 'Nature Study'],
        href: '/monongahela-national-forest/spruce-knob-lake-campground',
        image: '/images/monongahela/spruce-knob-sign.jpg',
      },
      {
        name: 'Gatewood Group Campground',
        tagline: 'Group Retreat in the Forest',
        location: 'Monongahela National Forest, WV',
        stats: { sites: '1 group', capacity: '30', setting: 'Secluded' },
        activities: ['Group Camping', 'Hiking', 'Fishing', 'Nature Study'],
        href: '/monongahela-national-forest/gatewood-group-campground',
        image: '/images/monongahela/entrance-sign.jpg',
      },
      {
        name: 'Stuart Recreation Area',
        tagline: 'Lakeside Day Use & Picnicking',
        location: 'Monongahela National Forest, WV',
        stats: { lake: 'Stuart Lake', activities: 'Day Use', setting: 'Scenic' },
        activities: ['Picnicking', 'Fishing', 'Swimming', 'Hiking', 'Nature Study'],
        href: '/monongahela-national-forest/stuart-recreation-area',
        image: '/images/monongahela/entrance-sign.jpg',
      },
    ],
  },
]

const partnershipSteps = [
  {
    number: 1,
    title: 'Initial Assessment',
    description: 'We evaluate your recreation area\'s unique needs, challenges, and opportunities.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    number: 2,
    title: 'Custom Management Plan',
    description: 'A tailored strategy designed to maximize visitor satisfaction and operational efficiency.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    number: 3,
    title: 'Expert Operations',
    description: 'Our trained professionals handle day-to-day management, maintenance, and visitor services.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    number: 4,
    title: 'Results & Savings',
    description: 'Reduced costs, improved visitor experiences, and complete peace of mind.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

const partnershipStats = [
  { number: 35, suffix: '%', label: 'Average Cost Savings' },
  { number: 98, suffix: '%', label: 'Partner Satisfaction' },
  { number: 24, suffix: '/7', label: 'Support Available' },
  { number: 0, suffix: '', label: 'Hassles For You', display: 'Zero' },
]

function PartnershipJourney() {
  const v2 = useBaV2()
  const [isVisible, setIsVisible] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          // Stop animations: light every step immediately instead of
          // stepping through them one at a time.
          if (reducedMotion) {
            setActiveStep(partnershipSteps.length)
            return
          }
          let step = 0
          const interval = setInterval(() => {
            step++
            setActiveStep(step)
            if (step >= partnershipSteps.length) {
              clearInterval(interval)
            }
          }, 500)
          return () => clearInterval(interval)
        }
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [reducedMotion])

  if (v2) {
    return (
      <section ref={sectionRef} data-ba-v2-section="partnership" className="py-20 md:py-24 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
          {/* Phones only: the section opens with a real photo of a BA-run facility */}
          <div data-ba-ph-photo="" className="relative aspect-[16/10] w-full overflow-hidden bg-[#132218] md:hidden">
            <Image
              src="/images/long-lake/lodge-porch.jpg"
              alt="Lodge and picnic grounds under tall pines at Long Lake Outdoor Center, a recreation area managed by BA Services"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>

          {/* Header */}
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
              Partnership Opportunities
            </p>
            <h2 className="ba-poster-display mb-4 text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]">
              Your Success Is Our Mission
            </h2>
            <PhoneFold>
            <p className="text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
              We handle the complexities of recreation area management so you can focus on growth.
              Here&apos;s how partnering with{' '}
              <Link href="/about" className="font-semibold text-[#163822] underline underline-offset-4 transition-colors hover:text-lake-ink">
                BA Services
              </Link>{' '}
              transforms your operations.
            </p>
            </PhoneFold>
          </div>

          {/* 4-column horizontal numbered timeline cards over topo canvas */}
          <div data-ba-ph-steps="" className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {partnershipSteps.map((step) => (
              <div
                key={step.number}
                className="flex flex-col rounded-[5px] border border-[#d6dfd9] border-t-[3px] border-t-[#163822] bg-white/95 p-6 shadow-[0_10px_28px_rgba(12,26,18,0.06)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="ba-poster-display text-[26px] leading-none text-[#163822]">
                    {String(step.number).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mb-2 font-lake-serif text-[18px] font-semibold leading-snug tracking-[-0.01em] text-lake-ink">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-lake-mute">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* 2-column bottom split */}
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            {/* Left: deep forest-topo "The Numbers Speak" 2x2 stat grid; its height follows its content (top edge lines up with the list) */}
            <div data-ba-ph-numbers="" className="ba-dark-topo ba-topo-surface flex flex-col rounded-[5px] p-8 text-white shadow-[0_18px_42px_rgba(10,24,15,0.18)] lg:col-span-5 lg:self-start">
              <div>
                <h3 className="ba-poster-display mb-1 text-[24px] leading-tight text-white md:text-[28px]">
                  The Numbers Speak
                </h3>
                <p className="mb-7 text-[15px] text-white/80">
                  Real results from real partnerships
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/20 pt-6">
                {partnershipStats.map((stat) => (
                  <div key={stat.label} className="border-l-2 border-[#c9a227] pl-4">
                    <div className="ba-poster-display mb-1 text-[34px] leading-none text-white lg:text-[40px]">
                      {stat.display ? (
                        <span>{stat.display}</span>
                      ) : isVisible ? (
                        <PartnershipCounter target={stat.number} suffix={stat.suffix} isActive={isVisible} />
                      ) : (
                        <span>{stat.number}{stat.suffix}</span>
                      )}
                    </div>
                    <div className="text-xs font-medium uppercase tracking-[0.06em] text-white/80">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: 3 crisp 2px-left-bordered benefit rows + CTA */}
            <div data-ba-ph-plain="" className="flex flex-col justify-between rounded-none border border-lake-line bg-white p-7 lg:col-span-7 lg:p-8">
              <PhoneFold clip={176}>
              <div className="space-y-5">
                <div className="border-l-2 border-[#163822] pl-5">
                  <h4 className="mb-1 font-lake-serif text-[19px] font-medium leading-snug tracking-[-0.01em] text-lake-ink">
                    Significant Cost Reduction
                  </h4>
                  <p className="text-[15px] leading-relaxed text-lake-mute">
                    Our economies of scale and operational expertise translate to major savings on staffing, equipment, and supplies—without sacrificing quality.
                  </p>
                </div>

                <div className="border-l-2 border-[#163822] pl-5">
                  <h4 className="mb-1 font-lake-serif text-[19px] font-medium leading-snug tracking-[-0.01em] text-lake-ink">
                    Complete Peace of Mind
                  </h4>
                  <p className="text-[15px] leading-relaxed text-lake-mute">
                    Full liability coverage, compliance management, and trained staff mean you can rest easy knowing your recreation area is in expert hands.
                  </p>
                </div>

                <div className="border-l-2 border-[#163822] pl-5">
                  <h4 className="mb-1 font-lake-serif text-[19px] font-medium leading-snug tracking-[-0.01em] text-lake-ink">
                    5-Star Visitor Experiences
                  </h4>
                  <p className="text-[15px] leading-relaxed text-lake-mute">
                    Professional management, pristine facilities, and attentive service create memorable experiences that keep visitors coming back.
                  </p>
                </div>
              </div>
              </PhoneFold>

              <div className="mt-7 border-t border-lake-line pt-6">
                <Link
                  href="/contact?topic=partnership"
                  className="ba-link-gravy group inline-flex min-h-[44px] items-center gap-2 rounded-none text-[15px] font-semibold uppercase tracking-[0.08em] text-[#163822] transition-colors hover:text-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                >
                  <span className="ba-link-text">Let&apos;s Discuss Your Needs</span>
                  <ActionSymbol href="/contact?topic=partnership" className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden bg-white">
      <div className="relative container-custom px-6">
        {/* Header */}
        <div className="text-center mb-20">
          <Eyebrow label="Partnership Opportunities" rule className="mb-6 flex flex-col items-center" />
          <h2 className="font-lake-serif text-[34px] leading-[1.1] text-lake-ink mb-6 md:text-[44px]">
            Your Success Is <span className="italic">Our Mission</span>
          </h2>
          <p className="text-xl text-lake-mute max-w-3xl mx-auto leading-relaxed">
            We handle the complexities of recreation area management so you can focus on growth.
            Here&apos;s how partnering with <Link href="/about" className="text-lake-spruce underline hover:text-lake-spruce-dark transition-colors">BA Services</Link> transforms your operations.
          </p>
        </div>

        {/* Journey Timeline - Desktop */}
        <div className="hidden lg:block relative max-w-6xl mx-auto mb-24">
          {/* Connection Line */}
          <div className="absolute top-24 left-[10%] right-[10%] h-0.5 bg-lake-line" />
          <div
            className="absolute top-24 left-[10%] h-0.5 bg-lake-spruce transition-all duration-1000 ease-out motion-reduce:duration-200"
            style={{ width: isVisible ? `${(activeStep / partnershipSteps.length) * 80}%` : '0%' }}
          />

          {/* Steps */}
          <div className="grid grid-cols-4 gap-6">
            {partnershipSteps.map((step, index) => (
              <div
                key={step.number}
                className={`relative transition-all duration-700 motion-reduce:duration-200 ${
                  index < activeStep ? 'opacity-100' : 'opacity-40'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {/* Number Circle */}
                <div className="flex justify-center mb-8">
                  <div
                    className={`relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 motion-reduce:duration-200 ${
                      index < activeStep
                        ? 'bg-lake-spruce shadow-lg rotate-0'
                        : 'bg-lake-paper border border-lake-line -rotate-3'
                    }`}
                  >
                    {index < activeStep ? (
                      <div className="text-white">{step.icon}</div>
                    ) : (
                      <span className="text-2xl font-lake-serif text-lake-moss">{step.number}</span>
                    )}
                    {index < activeStep && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center">
                        <svg className="w-3 h-3 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* Content Card */}
                <div className={`p-6 rounded-2xl transition-all duration-500 motion-reduce:duration-200 ${
                  index < activeStep
                    ? 'bg-lake-paper border border-lake-line'
                    : 'bg-transparent'
                }`}>
                  <h3 className="font-lake-serif text-lg text-lake-ink mb-3">{step.title}</h3>
                  <p className="text-lake-mute text-sm leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Journey Timeline - Mobile */}
        <div className="lg:hidden mb-16">
          <div className="space-y-6">
            {partnershipSteps.map((step, index) => (
              <div
                key={step.number}
                className={`flex gap-4 transition-all duration-500 motion-reduce:duration-200 ${
                  index < activeStep ? 'opacity-100' : 'opacity-40'
                }`}
              >
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                  index < activeStep
                    ? 'bg-lake-spruce'
                    : 'bg-lake-paper border border-lake-line'
                }`}>
                  {index < activeStep ? (
                    <div className="text-white scale-75">{step.icon}</div>
                  ) : (
                    <span className="text-lg font-lake-serif text-lake-moss">{step.number}</span>
                  )}
                </div>
                <div className="flex-1 pb-6 border-b border-lake-line">
                  <h3 className="font-lake-serif text-lg text-lake-ink mb-1">{step.title}</h3>
                  <p className="text-lake-mute text-sm">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats & Benefits */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Stats Panel */}
          <div className="bg-lake-spruce rounded-3xl p-8 lg:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative">
              <h3 className="font-lake-serif text-2xl lg:text-3xl text-white mb-2">
                The Numbers Speak
              </h3>
              <p className="text-white/70 mb-8">Real results from real partnerships</p>

              <div className="grid grid-cols-2 gap-6">
                {partnershipStats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="font-lake-serif text-4xl lg:text-5xl text-white mb-1">
                      {stat.display ? (
                        <span>{isVisible ? stat.display : '—'}</span>
                      ) : isVisible ? (
                        <PartnershipCounter target={stat.number} suffix={stat.suffix} isActive={isVisible} />
                      ) : (
                        <span>—</span>
                      )}
                    </div>
                    <div className="text-white/70 text-sm font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Benefits List */}
          <div className="space-y-6">
            <div className="flex gap-5 p-6 rounded-2xl bg-lake-paper border border-lake-line hover:border-lake-spruce/40 transition-colors">
              <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-lake-spruce/10 flex items-center justify-center">
                <svg className="w-7 h-7 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-lake-serif text-lg text-lake-ink mb-2">Significant Cost Reduction</h4>
                <p className="text-lake-mute leading-relaxed">Our economies of scale and operational expertise translate to major savings on staffing, equipment, and supplies—without sacrificing quality.</p>
              </div>
            </div>

            <div className="flex gap-5 p-6 rounded-2xl bg-lake-paper border border-lake-line hover:border-lake-spruce/40 transition-colors">
              <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-lake-spruce/10 flex items-center justify-center">
                <svg className="w-7 h-7 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h4 className="font-lake-serif text-lg text-lake-ink mb-2">Complete Peace of Mind</h4>
                <p className="text-lake-mute leading-relaxed">Full liability coverage, compliance management, and trained staff mean you can rest easy knowing your recreation area is in expert hands.</p>
              </div>
            </div>

            <div className="flex gap-5 p-6 rounded-2xl bg-lake-paper border border-lake-line hover:border-lake-spruce/40 transition-colors">
              <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-lake-spruce/10 flex items-center justify-center">
                <svg className="w-7 h-7 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <div>
                <h4 className="font-lake-serif text-lg text-lake-ink mb-2">5-Star Visitor Experiences</h4>
                <p className="text-lake-mute leading-relaxed">Professional management, pristine facilities, and attentive service create memorable experiences that keep visitors coming back.</p>
              </div>
            </div>

            {/* CTA */}
            <div className="pt-4">
              <Link
                href="/contact?topic=partnership"
                className={`${pillPrimary} group w-full text-lg`}
              >
                Let&apos;s Discuss Your Needs
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function PartnershipCounter({ target, suffix, isActive }: { target: number; suffix: string; isActive: boolean }) {
  const [count, setCount] = useState(0)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!isActive) {
      setCount(0)
      return
    }

    // Reduced motion (OS setting or the panel's "Stop animations" toggle):
    // show the final figure immediately, no count-up. Re-runs (and cancels
    // any in-flight rAF loop below) the instant the toggle flips.
    if (reducedMotion) {
      setCount(target)
      return
    }

    let startTime: number
    let animationFrame: number
    const duration = 2000

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [target, isActive, reducedMotion])

  return <span>{count}{suffix}</span>
}

function BookingWidgets() {
  const v2 = useBaV2()

  useEffect(() => {
    // v2 renders native React BookDirectShowcase powered directly by
    // escape.baserves.com/api/embed/* + native FareHarborEmbed tabs.
    // Never load or run escape.baserves.com/embed/widget.js on v2.
    if (v2) return

    // widget.js hardcodes 640px property thumbnails (escape widget.js:757)
    // while the cards render ~596 CSS px wide, so they are soft on a 2x
    // screen. Escape's resizer accepts w=2048 (next.config deviceSizes).
    // Only images the widget injects into these two containers are
    // touched; the rewrite is idempotent (it no longer matches after).
    const bumpRetina = (root: HTMLElement) => {
      root.querySelectorAll('img').forEach((img) => {
        if (/escape\.baserves\.com\/_next\/image/.test(img.src) && /[?&]w=640(&|$)/.test(img.src)) {
          img.src = img.src.replace(/([?&]w=)640/, '$12048')
        }
      })
    }
    const containers = ['chief-noonday-widget', 'long-lake-widget']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    const obs = new MutationObserver(() => containers.forEach(bumpRetina))
    containers.forEach((c) => {
      obs.observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] })
      bumpRetina(c)
    })

    const loadAndInitWidgets = () => {
      // Check if script already loaded and BAServesWidget is available
      if (typeof (window as any).BAServesWidget !== 'undefined') {
        // Use manual init for each widget
        const widget = (window as any).BAServesWidget
        if (widget.init) {
          widget.init('chief-noonday-widget', { property: 'chief-noonday-outdoor-center', showPrice: true })
          widget.init('long-lake-widget', { property: 'long-lake-outdoor-center', showPrice: true })
        }
        return
      }

      // Check if script is already being loaded
      if (document.querySelector('script[src="https://escape.baserves.com/embed/widget.js"]')) {
        // Script exists but may not be loaded yet, wait and retry
        setTimeout(loadAndInitWidgets, 100)
        return
      }

      // Create and load the script
      const script = document.createElement('script')
      script.src = 'https://escape.baserves.com/embed/widget.js'
      script.async = true
      script.onload = () => {
        // Give the script a moment to set up, then init
        setTimeout(loadAndInitWidgets, 100)
      }
      document.body.appendChild(script)
    }

    loadAndInitWidgets()
    return () => obs.disconnect()
  }, [v2])

  if (v2) {
    return <BookDirectShowcase />
  }

  return (
    <section className="py-12 md:py-16 bg-lake-paper">
      <div className="max-w-[1400px] mx-auto px-5">
        <Eyebrow label="Book Direct" rule className="mb-6 flex flex-col items-center text-center" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-lake-line bg-white p-6 md:p-8">
            <h3 className="text-center font-lake-serif text-[22px] text-lake-ink mb-5">
              Chief Noonday Outdoor Center
            </h3>
            <div
              id="chief-noonday-widget"
              className="min-h-[420px]"
            />
          </div>
          <div className="rounded-2xl border border-lake-line bg-white p-6 md:p-8">
            <h3 className="text-center font-lake-serif text-[22px] text-lake-ink mb-5">
              Long Lake
            </h3>
            <div
              id="long-lake-widget"
              className="min-h-[420px]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function StatesGrid() {
  const [selectedState, setSelectedState] = useState<typeof statesData[0] | null>(null)
  const v2 = useBaV2()

  return (
    <>
      {v2 ? (
        <section
          data-ba-v2-section="browse-by-state"
          className="py-20 md:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
                Browse by State
              </p>
              <h2 className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]">
                Outdoor Experiences &amp; Bookings By State
              </h2>
              <p className="mt-4 text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
                Click a state to explore our recreation areas and book your next adventure
              </p>
            </div>

            <div data-ba-ph-swipe="" className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7 lg:gap-5">
              {statesData.map((state, idx) => (
                <button
                  key={state.name}
                  type="button"
                  onClick={() => setSelectedState(state)}
                  className={`group relative flex min-h-[152px] cursor-pointer flex-col items-center justify-center gap-3.5 rounded-none border border-[#d6dfd9] border-t-[3px] border-t-[#163822] bg-white/95 px-4 py-6 text-center shadow-[0_8px_22px_rgba(12,26,18,0.06)] transition-all duration-200 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:border-t-[#c9a227] [@media(hover:hover)]:hover:bg-[#173121] [@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:shadow-[0_16px_34px_rgba(10,24,15,0.18)] focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] lg:min-h-[168px] lg:py-7 ${
                    idx === statesData.length - 1 ? 'col-span-2 md:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2.5 text-[#163822]/45 transition-colors [@media(hover:hover)]:group-hover:text-[#e2c25a]"
                  >
                    <ActionSymbol forceModal className="h-3.5 w-3.5" />
                  </span>
                  <div className="relative h-14 w-14 transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105 lg:h-16 lg:w-16">
                    <Image
                      src={state.icon}
                      alt={state.name}
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 64px, 56px"
                      className="object-contain opacity-85 transition-all duration-200 [@media(hover:hover)]:group-hover:brightness-0 [@media(hover:hover)]:group-hover:invert [@media(hover:hover)]:group-hover:opacity-100"
                    />
                  </div>
                  <span className="ba-poster-display text-[14px] leading-tight text-[#162b1d] transition-colors [@media(hover:hover)]:group-hover:text-white xl:text-[15px]">
                    {state.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className={`py-16 ${bandTint}`}>
          <div className="container-custom px-6">
            <div className="text-center mb-12">
              <Eyebrow label="Browse by State" rule className="mb-4 flex flex-col items-center" />
              <h2 className="font-lake-serif headline-lg text-lake-ink mb-4">
                Outdoor Experiences &amp; Bookings <span className="italic">By State</span>
              </h2>
              <p className="subheadline max-w-2xl mx-auto">
                Click a state to explore our recreation areas and book your next adventure
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-6 md:gap-10">
              {statesData.map((state) => (
                <button
                  key={state.name}
                  onClick={() => setSelectedState(state)}
                  className="group flex flex-col items-center gap-3 rounded-2xl border border-lake-line bg-white p-4 transition-all duration-300 hover:border-lake-spruce hover:shadow-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  <div className="relative w-24 h-24 md:w-28 md:h-28 transition-transform duration-300 group-hover:scale-110">
                    <Image
                      src={state.icon}
                      alt={state.name}
                      fill
                      loading="eager"
                      sizes="(min-width: 768px) 112px, 96px"
                      className="object-contain opacity-70 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                  <span className="font-lake-serif text-[17px] text-lake-ink group-hover:text-lake-spruce transition-colors">
                    {state.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* State Modal */}
      {selectedState && v2 && <StateDialog state={selectedState} onClose={() => setSelectedState(null)} />}
      {selectedState && !v2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedState(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <div
            className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto border border-lake-line"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedState(null)}
              className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-gray-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
            >
              <svg className="w-5 h-5 text-lake-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header */}
            <div className="bg-lake-spruce px-8 py-6 rounded-t-2xl">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 flex-shrink-0">
                  <Image
                    src={selectedState.icon}
                    alt={selectedState.name}
                    fill
                    sizes="64px"
                    className="object-contain brightness-0 invert opacity-80"
                  />
                </div>
                <div>
                  <h3 className="font-lake-serif text-2xl text-white">{selectedState.name}</h3>
                  <p className="text-white/90 text-sm">{selectedState.heading}</p>
                </div>
              </div>
            </div>

            {/* Properties */}
            <div className="p-8">
              {selectedState.logo && (
                <div className="flex justify-center mb-6">
                  <Image
                    src={selectedState.logo}
                    alt={`${selectedState.name} DNR`}
                    width={80}
                    height={80}
                    className="object-contain"
                  />
                </div>
              )}
              <div className={`grid gap-6 ${selectedState.properties.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
                {selectedState.properties.map((property) => (
                  <div key={property.name} className="border border-lake-line rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                    {/* Property Image */}
                    <div className="relative h-48">
                      <Image
                        src={property.image}
                        alt={property.name}
                        fill
                        sizes="(min-width: 768px) 448px, 100vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-3 left-3">
                        <span className="inline-block px-2.5 py-1 bg-white/90 text-lake-ink text-xs font-semibold rounded-full">
                          {property.tagline}
                        </span>
                      </div>
                    </div>

                    {/* Property Info */}
                    <div className="p-5">
                      <h4 className="font-lake-serif text-lg text-lake-ink mb-1">{property.name}</h4>
                      <div className="flex items-center text-sm text-lake-mute mb-3">
                        <svg className="w-4 h-4 mr-1 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                        {property.location}
                      </div>

                      {/* Stats */}
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-lake-mute mb-3 pb-3 border-b border-lake-line">
                        {Object.entries(property.stats).map(([key, value]) => (
                          <span key={key}>
                            <span className="font-semibold text-lake-spruce">{value}</span>{' '}
                            <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                          </span>
                        ))}
                      </div>

                      {/* Activities */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {property.activities.map((activity) => (
                          <span
                            key={activity}
                            className="inline-block px-2 py-0.5 bg-lake-tint text-lake-ink text-xs rounded-full"
                          >
                            {activity}
                          </span>
                        ))}
                      </div>

                      <Link
                        href={property.href}
                        onClick={() => setSelectedState(null)}
                        className="block min-h-[44px] w-full text-center py-3 border-2 border-lake-spruce text-lake-spruce font-semibold rounded-lg hover:bg-lake-spruce hover:text-white transition-colors text-sm"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function AnimatedCounter({ target, suffix = '', isActive, reducedMotion = false }: { target: number; suffix?: string; isActive: boolean; reducedMotion?: boolean }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!isActive) {
      setCount(0)
      return
    }

    // Reduced motion: show the final figure immediately, no count-up.
    if (reducedMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      setCount(target)
      return
    }

    let startTime: number
    let animationFrame: number
    const duration = 900

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [target, isActive, reducedMotion])

  return <span className="tabular-nums">{count}{suffix}</span>
}

interface HomeClientProps {
  /** Today's UTC calendar day (YYYY-MM-DD), computed server-side in
   *  src/app/page.tsx and passed down so the Featured Destinations rotation
   *  (see src/lib/featured-rotation.ts) is identical on the server-rendered
   *  HTML and the client hydration pass — no Date.now() read in this
   *  component, so there's nothing to mismatch. */
  featuredDateKey: string
  socialPosts?: SocialFeedPost[]
  /** utahRestAreas.length / iowaRestAreas.length, counted on the server. */
  restAreas: { utah: number; iowa: number }
}

const HERO_DOCK_PARK_OPTIONS: readonly { value: string; label: string }[] = [
  { value: 'park:long-lake-outdoor-center', label: 'Long Lake Outdoor Center · MI' },
  { value: 'park:chief-noonday-outdoor-center', label: 'Chief Noonday Outdoor Center · MI' },
  { value: 'ra:252711', label: 'Burlingame State Park · RI' },
  { value: 'park:meramecpark', label: 'Meramec State Park · MO' },
  { value: 'park:washingtonstateparkmo', label: 'Washington State Park · MO' },
  { value: 'park:canalbridgeme', label: 'Canal Bridge Campground · ME' },
  { value: 'rec:231990', label: 'Clear Creek — Bankhead NF · AL' },
  { value: 'rec:231991', label: 'Corinth — Bankhead NF · AL' },
  { value: 'rec:232018', label: 'Hardin Ridge — Hoosier NF · IN' },
  { value: 'rec:232056', label: 'Indian-Celina Lakes — Hoosier NF · IN' },
  { value: 'rec:232098', label: 'Tipsaw Lake — Hoosier NF · IN' },
  { value: 'park:day-use-passes', label: '2027 Annual Day-Use Passes · PA & AL' },
]

function addDaysIsoHome(iso: string, delta: number): string {
  const ms = Date.parse(`${iso}T12:00:00Z`)
  if (!Number.isFinite(ms)) return iso
  return new Date(ms + delta * 86400000).toISOString().slice(0, 10)
}

function todayLocalIsoHome(): string {
  const n = new Date()
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
}

export default function HomeClient({ featuredDateKey, socialPosts = [], restAreas }: HomeClientProps) {
  const v2 = useBaV2()
  const [statsVisible, setStatsVisible] = useState(false)
  const statsRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const [heroReady, setHeroReady] = useState(false)
  const [dockTarget, setDockTarget] = useState('all')
  // Dates are filled in the browser. The server HTML stays free of a check-in
  // so a cached page does not keep yesterday's season dates.
  const [dockCheckIn, setDockCheckIn] = useState('')
  const [dockCheckOut, setDockCheckOut] = useState('')
  const [heroJumpFilter, setHeroJumpFilter] = useState<CampsiteExternalFilter | null>(null)
  const [dockMinDate, setDockMinDate] = useState('')

  useEffect(() => {
    const dates = getDefaultSeasonDates()
    setDockCheckIn((cur) => cur || dates.checkIn)
    setDockCheckOut((cur) => cur || dates.checkOut)
    setDockMinDate((cur) => cur || todayLocalIsoHome())
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const put = (name: string, px: number) => {
      const next = px > 0 ? `${Math.ceil(px)}px` : ''
      if (root.style.getPropertyValue(name) === next) return
      if (next) root.style.setProperty(name, next)
      else root.style.removeProperty(name)
    }
    const sync = () => {
      const dock = document.querySelector('form[data-ba-hero-dock="1"]')
      if (!dock) {
        put('--ba-hero-dock-lift', 0)
        put('--ba-cookie-dock-lift', 0)
        return
      }
      const vh = window.innerHeight
      const rect = dock.getBoundingClientRect()
      const coveringBottom = rect.top < vh && rect.bottom > vh - 8
      const lift = coveringBottom ? Math.min(vh - rect.top, rect.height) + 12 : 0
      put('--ba-hero-dock-lift', lift > 8 ? lift : 0)

      // While the cookie panel is open and would land on the stay bar, it
      // sits just above the bar instead; once the bar has room under it for
      // the panel, the panel drops back to its normal bottom spot.
      let cookieLift = 0
      const cookie = document.querySelector<HTMLElement>('.psw-cookie')
      const cookieHeight = cookie ? cookie.getBoundingClientRect().height : 0
      if (cookieHeight > 0 && rect.top < vh && rect.bottom > 0) {
        const phone = window.innerWidth < 768
        const gap = phone ? 10 : 12
        const restBottom = phone ? 0 : 16
        // The chat button rides on top of the panel, so the bar also needs
        // room for it before the panel can drop back under the bar.
        const chat = document.querySelector('[data-assistant-dock]')
        const chatHeight = chat ? chat.getBoundingClientRect().height : 0
        const below = cookieHeight + restBottom + gap + (chatHeight > 0 ? chatHeight + gap : 0)
        if (vh - rect.bottom < below) {
          const header = document.querySelector('[data-ba-parent-header]')
          const headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
          const above = vh - rect.top + gap
          if (above + cookieHeight <= vh - headerBottom) cookieLift = above
        }
      }
      put('--ba-cookie-dock-lift', cookieLift)
    }
    sync()
    // The cookie widget publishes --ba-cookie-lift on <html> whenever its
    // panel opens, resizes (Preferences) or closes, so re-measure then too.
    const mo = new MutationObserver(() => requestAnimationFrame(sync))
    mo.observe(root, { attributes: true, attributeFilter: ['style'] })
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      mo.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      root.style.removeProperty('--ba-hero-dock-lift')
      root.style.removeProperty('--ba-cookie-dock-lift')
    }
  }, [])


  const handleDockCheckIn = useCallback(
    (iso: string) => {
      if (!iso) return
      setDockCheckIn(iso)
      if (!dockCheckOut || dockCheckOut <= iso) setDockCheckOut(addDaysIsoHome(iso, 2))
    },
    [dockCheckOut],
  )

  const handleDockCheckOut = useCallback(
    (iso: string) => {
      if (!iso) return
      setDockCheckOut(iso)
      if (dockCheckIn >= iso) setDockCheckIn(addDaysIsoHome(iso, -2))
    },
    [dockCheckIn],
  )

  const handleHeroQuickJump = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      if (dockTarget.startsWith('state:')) {
        setHeroJumpFilter({ state: dockTarget.slice(6), facet: 'all', nonce: Date.now() })
        const target = document.getElementById('plan-your-stay')
        if (target) {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
        }
        return
      }
      const detail: BookingModalLaunchDetail = { checkIn: dockCheckIn, checkOut: dockCheckOut }
      if (dockTarget.startsWith('park:')) {
        detail.parkId = dockTarget.slice(5) as BookingModalLaunchDetail['parkId']
      } else if (dockTarget.startsWith('ra:')) {
        detail.raFacilityId = dockTarget.slice(3)
      } else if (dockTarget.startsWith('rec:')) {
        detail.recFacilityId = dockTarget.slice(4)
      } else {
        detail.parkId = 'long-lake-outdoor-center'
      }
      window.dispatchEvent(new CustomEvent<BookingModalLaunchDetail>(OPEN_UNIFIED_BOOKING_EVENT, { detail }))
    },
    [dockTarget, dockCheckIn, dockCheckOut, reducedMotion],
  )

  // Carousel state — 1 card on mobile, 3 on desktop, smooth translateX sliding
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedLocation, setSelectedLocation] = useState<typeof allLocations[0] | null>(null)
  const [cardsPerView, setCardsPerView] = useState(3)
  const touchStartRef = useRef(0)
  const touchDeltaRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)
  const [isCarouselPaused, setIsCarouselPaused] = useState(false)
  const autoAdvanceRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // Same 12 cards, same design — just reordered so a different destination
  // leads each UTC day (see src/lib/featured-rotation.ts). Deterministic on
  // `featuredDateKey` alone, so this matches on server and client.
  const featuredLocations = useMemo(
    () => rotateFeatured(featuredDateKey, allLocations),
    [featuredDateKey]
  )
  const maxIndex = Math.max(0, featuredLocations.length - cardsPerView)
  const totalDots = Math.ceil(featuredLocations.length / cardsPerView)
  const activeDot = Math.min(Math.floor(currentIndex / cardsPerView), totalDots - 1)

  // Detect screen size for cards per view
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      setCardsPerView(w < 768 ? 1 : w < 1024 ? 2 : 3)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const goTo = useCallback((index: number) => {
    setCurrentIndex(Math.max(0, Math.min(index, maxIndex)))
  }, [maxIndex])

  const next = useCallback(() => {
    setCurrentIndex(prev => prev >= maxIndex ? 0 : Math.min(prev + cardsPerView, maxIndex))
  }, [maxIndex, cardsPerView])

  const prev = useCallback(() => {
    setCurrentIndex(prev => prev <= 0 ? maxIndex : Math.max(prev - cardsPerView, 0))
  }, [maxIndex, cardsPerView])

  // Touch / swipe handlers
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX
    touchDeltaRef.current = 0
    setIsDragging(true)
  }, [])

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return
    const delta = e.touches[0].clientX - touchStartRef.current
    touchDeltaRef.current = delta
    setDragOffset(delta)
  }, [isDragging])

  const onTouchEnd = useCallback(() => {
    setIsDragging(false)
    setDragOffset(0)
    const threshold = 50
    if (touchDeltaRef.current < -threshold) next()
    else if (touchDeltaRef.current > threshold) prev()
  }, [next, prev])

  // Auto-advance, resets on interaction and pauses while hovered/focused.
  // Stop animations: no auto-rotate — the carousel stays put until the visitor swipes/clicks.
  useEffect(() => {
    if (autoAdvanceRef.current) clearInterval(autoAdvanceRef.current)
    if (reducedMotion || isCarouselPaused) return
    autoAdvanceRef.current = setInterval(next, 6000)
    return () => { if (autoAdvanceRef.current) clearInterval(autoAdvanceRef.current) }
  }, [currentIndex, next, reducedMotion, isCarouselPaused])

  useEffect(() => {
    const el = statsRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true)
        }
      },
      { threshold: 0.15 }
    )

    observer.observe(el)

    return () => observer.disconnect()
  }, [v2])

  // Stop animations: pause the autoplaying hero video and show its poster
  // frame instead. Applies immediately when the toggle flips, and on mount
  // if it was already on (useLayoutEffect, so it runs before the browser's
  // own autoplay has a chance to paint a moving frame).
  useLayoutEffect(() => {
    const video = heroVideoRef.current
    if (!video) return
    // iOS Safari inline playback: mark the element muted by default at the property
    // level too, so a cold-load tap unlocks playback instead of opening fullscreen.
    video.defaultMuted = true
    if (reducedMotion) {
      video.pause()
      // Pausing alone leaves whatever frame it stopped on; load() resets the
      // element so its `poster` image shows instead, per spec.
      video.load()
      return
    }
    // Desktop hero file is 34MB. Starting it during hydration keeps a
    // connection open, so the page never goes quiet and a cold load misses
    // document idle. Sources stay out of the tree until the window has loaded
    // and gone quiet. play() is still the only thing that starts it, so
    // 'Stop animations' keeps winning. Muted, looping, inline, no controls.
    let cancelled = false
    let timer = 0
    const arm = () => {
      timer = window.setTimeout(() => {
        if (!cancelled) setHeroReady(true)
      }, 800)
    }
    if (document.readyState === 'complete') arm()
    else window.addEventListener('load', arm, { once: true })
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('load', arm)
    }
  }, [reducedMotion, v2])

  useEffect(() => {
    if (!heroReady || reducedMotion) return
    const video = heroVideoRef.current
    if (!video) return
    video.load()
    video.play().catch(() => {})
  }, [heroReady, reducedMotion, v2])

  return (
    <>
    <main className="min-h-screen">
      <Navigation />
      <LakesideShell>

      {/* Hero Section */}
      {v2 ? (
        <section
          data-lk-hero-section=""
          data-ba-v2-section="hero"
          className="relative mt-[76px] flex min-h-[max(540px,calc(100svh-76px))] flex-col justify-between overflow-hidden bg-lake-ink sm:min-h-[600px] lg:mt-[110px] lg:min-h-[max(620px,calc(100svh-110px))]"
        >
          {/* Background Video — zero play/pause buttons or native controls */}
          <div className="absolute inset-0">
            <video
              ref={heroVideoRef}
              muted
              loop
              playsInline
              {...({ 'webkit-playsinline': 'true', 'x5-playsinline': 'true' } as unknown as Record<string, string>)}
              preload="none"
              poster="/videos/hero-poster.jpg"
              className="absolute inset-0 h-full w-full object-cover"
            >
              {heroReady ? (
                <>
                  <source src="/videos/hero-2880.mp4" type="video/mp4" media="(min-width: 768px)" />
                  <source src="/videos/hero-720.mp4" type="video/mp4" />
                </>
              ) : null}
            </video>
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(12,20,15,0.74)_0%,rgba(12,20,15,0.48)_50%,rgba(12,20,15,0.16)_100%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.34)_0%,transparent_24%,transparent_72%,rgba(0,0,0,0.42)_100%)]" />
          </div>

          {/* Left-aligned architectural lockup; the hero itself sits below the fixed header (mt-[76px] / lg:mt-[110px]) */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 items-center px-6 py-9 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            <div className="max-w-[700px]">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-4 gap-y-0 sm:mb-3.5 sm:gap-x-5">
                <p className="text-[12px] font-semibold uppercase leading-[18px] tracking-[0.14em] text-white/90 sm:text-[14px] sm:tracking-[0.16em]">
                  Outdoor Recreation Management
                </p>
                <span aria-hidden="true" className="hidden h-3.5 w-px bg-white/35 sm:inline-block" />
                <a
                  href="tel:+12073077903"
                  className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium uppercase leading-[18px] tracking-[0.08em] text-white/95 transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[14px]"
                >
                  <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  +1 207 307-7903
                </a>
              </div>

              <h1 className="ba-poster-display text-[36px] font-black leading-[1.03] tracking-[0.01em] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.42)] sm:text-[56px] lg:text-[66px]">
                Find Your<br />
                Adventure.
              </h1>
              <h2 className="mt-2.5 max-w-[580px] font-lake-sans text-[16.5px] font-semibold leading-[24px] text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.35)] sm:mt-3.5 sm:text-[20px] sm:leading-[28px] md:mt-4 md:text-[22px] md:leading-[30px]">
                Parks and recreation areas, ready when you are.
              </h2>
              <p className="mt-1.5 max-w-[540px] text-[14.5px] leading-[22px] text-white/90 sm:mt-2.5 sm:text-[16px] sm:leading-[26px] md:text-[18px] md:leading-[28px]">
                Well-kept facilities and unspoiled scenery at every managed site.
              </p>

              <div className="mt-4 flex flex-col items-start gap-1.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-3">
                <a
                  href="/experiences"
                  className="ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] shadow-[0_8px_22px_rgba(0,0,0,0.26)] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[50px] sm:px-8 sm:text-[14px]"
                >
                  <span>Book Your Adventure</span>
                  <ActionSymbol href="/experiences" className="h-4 w-4 shrink-0" />
                </a>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-0.5 sm:gap-x-8 sm:gap-y-2">
                  <Link
                    href="/experiences"
                    className="ba-link-gravy group inline-flex min-h-[44px] items-center rounded-none text-[12.5px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[14px] sm:tracking-[0.08em]"
                  >
                    <span className="ba-link-text">
                      Explore Locations
                    </span>
                  </Link>
                  <Link
                    href="/contact?topic=partnership"
                    className="ba-link-gravy group inline-flex min-h-[44px] items-center rounded-none text-[12.5px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[14px] sm:tracking-[0.08em]"
                  >
                    <span className="ba-link-text">
                      Partnership Inquiries
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Flat PLAN YOUR STAY booking bar (TravelYosemite-style): sharp white inputs + flat gold BOOK NOW */}
          <form
            data-ba-hero-dock="1"
            onSubmit={handleHeroQuickJump}
            aria-label="Plan your stay"
            className="relative z-20 w-full bg-[#192f20]"
          >
            <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-2.5 px-4 py-4 sm:px-8 lg:grid-cols-[auto_minmax(220px,1.3fr)_minmax(150px,0.82fr)_minmax(150px,0.82fr)_auto] lg:items-center lg:gap-3.5 lg:px-12 lg:py-5">
              <p className="ba-poster-display text-[16px] font-black uppercase tracking-[0.04em] text-white sm:text-[18px] lg:pr-4 lg:text-[20px]">
                Plan Your Stay
              </p>

              <DestinationPicker
                selectId="hero-dock-target"
                value={dockTarget}
                onChange={setDockTarget}
                options={HERO_DOCK_PARK_OPTIONS}
                states={statesData}
                openAfterPickId="hero-dock-check-in"
                focusAfterStateSelector=".ba-hero-dock-btn"
              />

              <div className="grid grid-cols-2 gap-2.5 lg:contents">
                <CalendarDateField
                  id="hero-dock-check-in"
                  value={dockCheckIn}
                  onChange={handleDockCheckIn}
                  min={dockMinDate}
                  rangeStart={dockCheckIn}
                  rangeEnd={dockCheckOut}
                  ariaLabel="Check-in date"
                  displayFormat="slash"
                  triggerVariant="yosemite"
                />
                <CalendarDateField
                  id="hero-dock-check-out"
                  value={dockCheckOut}
                  onChange={handleDockCheckOut}
                  min={dockMinDate}
                  rangeStart={dockCheckIn}
                  rangeEnd={dockCheckOut}
                  isRangeEnd
                  ariaLabel="Check-out date"
                  displayFormat="slash"
                  triggerVariant="yosemite"
                />
              </div>

              <button
                type="submit"
                className="ba-hero-dock-btn inline-flex h-[48px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] bg-[#d4a428] px-7 text-[13.5px] font-extrabold uppercase tracking-[0.08em] text-[#132218] transition-colors hover:bg-[#e1b338] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:h-[50px]"
              >
                <span>Book Now</span>
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section data-lk-hero-section="" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-lake-ink">
          {/* Background Video */}
          <div className="absolute inset-0">
            <video
              ref={heroVideoRef}
              // No `autoPlay` attribute: the browser re-asserts it after
              // video.load() (used below to restore the poster), which would
              // race our own pause and win. Playback is driven entirely by the
              // effect above instead, so "Stop animations" always wins.
              muted
              loop
              playsInline
              {...({ 'webkit-playsinline': 'true', 'x5-playsinline': 'true' } as unknown as Record<string, string>)}
              // preload none, and no source until the effect calls play() after
              // window load. The desktop file is 34MB; fetching it during
              // hydration held the page open past document idle. The poster
              // paints immediately. Playback is still muted, looping, and
              // inline, with no controls.
              // Desktop source is 2880 wide on purpose. A 1280 frame stretched
              // across 1440 CSS px at 2x (2880 device px) reads soft. Phone
              // stays on the 720 file.
              preload="none"
              poster="/videos/hero-poster.jpg"
              className="absolute inset-0 w-full h-full object-cover"
            >
              {heroReady ? (
                <>
                  <source src="/videos/hero-2880.mp4" type="video/mp4" media="(min-width: 768px)" />
                  <source src="/videos/hero-720.mp4" type="video/mp4" />
                </>
              ) : null}
            </video>
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
          </div>

          {/* Content. `w-full` matters here specifically: this section is a
              flex container (for vertical centering), so without it this div
              would shrink-to-fit its content's intrinsic width instead of
              filling the section like every other `.container-custom` on the
              page — and that intrinsic width shifts a few px once the serif
              headline's webfont finishes loading, which was a measurable
              source of home's CLS. */}
          <div className="relative z-10 container-custom w-full px-6 pt-20 pb-48 sm:pt-28 sm:pb-24 md:pb-0">
            <div className="max-w-3xl">
              <a
                href="tel:+12073077903"
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white text-sm font-medium mb-5 sm:mb-8 animate-fade-in motion-reduce:animate-none hover:bg-white/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                +1 207 307-7903
              </a>

              <h1 className="font-lake-serif headline-xl text-white mb-4 animate-fade-in-up motion-reduce:animate-none drop-shadow-lg">
                Find Your<br />
                <span className="italic drop-shadow-lg">Adventure.</span>
              </h1>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-4 drop-shadow-md">
                Parks and recreation areas, ready when you are.
              </h2>
              <p className="text-lg text-white/90 leading-relaxed mb-6 sm:mb-10 max-w-xl animate-fade-in-up motion-reduce:animate-none delay-200 drop-shadow-md">
                Well-kept facilities and unspoiled scenery at every managed site.
              </p>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-4 animate-fade-in-up motion-reduce:animate-none delay-300">
                <a
                  href="/experiences"
                  className={`${pillLight} text-lg`}
                >
                  Book Your Adventure
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
                <Link href="/experiences" className={`${pillGhostLight} text-lg`}>
                  Explore Locations
                </Link>
                <Link href="/contact?topic=partnership" className={pillGhostLight}>
                  Partnership Inquiries
                </Link>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
            <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>
      )}

      {/* Niagara Falls State Park Signature Overlapping Panorama + Yosemite Asymmetric Breakout + Floating Dark-Topo Intro Card (v2) */}
      {v2 ? (
        <section data-ba-v2-section="intro" className="py-20 md:py-24 lg:py-28">
          <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="relative">
              {/* Wide panoramic photo anchored left with Yosemite 28px single-corner radius & -20px breakout */}
              <div
                data-ba-breakout-photo="left"
                className="relative aspect-[16/10] w-full overflow-hidden bg-lake-ink shadow-[0_20px_50px_rgba(12,26,18,0.16)] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[560px] lg:w-[84%]"
              >
                <Image
                  src="/images/monongahela/spruce-knob-panorama.jpg"
                  alt="Panoramic view of forested mountain ridges in Monongahela National Forest managed by BA Services"
                  fill
                  sizes="(min-width: 1280px) 1080px, 100vw"
                  className="object-cover"
                />
              </div>

              {/* Overlapping deep-forest-topo editorial card breaking onto the right contour margin */}
              <div className="ba-dark-topo ba-topo-surface relative z-10 mx-3 -mt-12 rounded-[5px] p-7 text-white shadow-[0_24px_56px_rgba(10,24,15,0.28)] sm:mx-6 sm:p-10 lg:-mt-64 lg:ml-auto lg:mr-0 lg:w-[58%] lg:p-12 xl:w-[54%]">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#e2c25a]">
                    Who We Are
                  </p>
                  <ListenButton
                    variant="light"
                    className="!min-h-[40px] !rounded-[5px] !border-white/30 !bg-white/10 !px-3.5 !text-[12px] !font-semibold !tracking-[0.1em] !text-white hover:!border-[#e2c25a] hover:!bg-white/15"
                  />
                </div>

                <h2 className="ba-poster-display text-[28px] leading-[1.12] text-white sm:text-[34px] lg:text-[38px]">
                  {COLLECTION_TAGLINE}
                </h2>

                <p className="mt-5 border-l-2 border-[#c9a227] pl-4 text-[18px] font-medium leading-[28px] text-white/95">
                  BA Services manages campgrounds, national forests, state parks, and DOT rest areas across 9 states, with well-kept facilities for visitors.
                </p>

                <PhoneFold tone="dark">
                <p className="mt-4 text-[16.5px] leading-[27px] text-white/85">
                  From the rockbound coast of Maine to the salt flats of Utah, from the storied mountains of West Virginia to the sandy shores of Rhode Island, across the endless plains of Iowa and the richly contoured landscapes of Indiana and Michigan, to the rugged heart of Missouri—our managed sites offer well-kept facilities, unspoiled scenery, and seamless experiences for every visitor.
                </p>
                </PhoneFold>

                <div className="mt-7">
                  <Link
                    href="/about"
                    className="ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>Who We Are</span>
                    <ActionSymbol href="/about" className="h-4 w-4 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Integrated Four Stats Strip floating cleanly on the topo canvas */}
            <div ref={statsRef} data-ba-ph-stats="" className="mt-14 rounded-[5px] border border-[#d6dfd9] bg-white/95 px-6 shadow-[0_10px_28px_rgba(12,26,18,0.05)] sm:px-8 lg:mt-16">
              <dl className="grid grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={`flex flex-col-reverse justify-end py-6 lg:py-8 ${
                      idx === 0
                        ? 'pr-4 lg:pl-0 lg:pr-8'
                        : idx === 1
                          ? 'border-l border-lake-line pl-5 lg:px-8'
                          : idx === 2
                            ? 'border-t border-lake-line pr-4 lg:border-t-0 lg:border-l lg:px-8'
                            : 'border-l border-t border-lake-line pl-5 lg:border-t-0 lg:pl-8 lg:pr-0'
                    }`}
                  >
                    <dt className="mt-2 text-[13px] font-bold uppercase leading-[18px] tracking-[0.12em] text-[#4b564f]">
                      {stat.label}
                    </dt>
                    <dd className="ba-poster-display text-[36px] leading-[1.05] text-[#163822] tabular-nums md:text-[44px]">
                      {statsVisible ? (
                        <AnimatedCounter
                          target={stat.target}
                          suffix={stat.suffix}
                          isActive={statsVisible}
                          reducedMotion={reducedMotion}
                        />
                      ) : (
                        <span>{stat.target}{stat.suffix}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-white py-14 md:py-16">
          <div className="container-custom px-6 max-w-3xl">
            <div className="mb-6 min-h-[44px]">
              <ListenButton />
            </div>
            <p className="text-lg md:text-xl text-lake-ink leading-relaxed">
              From the rockbound coast of Maine to the salt flats of Utah, from the storied mountains of West Virginia to the sandy shores of Rhode Island, across the endless plains of Iowa and the richly contoured landscapes of Indiana and Michigan, to the rugged heart of Missouri—our managed sites offer well-kept facilities, unspoiled scenery, and seamless experiences for every visitor.
            </p>
          </div>
        </section>
      )}

      {v2 && <PropertySpotlights />}

      {/* Featured Properties Booking Widgets */}
      <BookingWidgets />

      {/* Stats Section (legacy v1 only — consolidated into Block 1 Intro band on v2) */}
      {!v2 && (
        <section ref={statsRef} className="py-14 md:py-20 bg-white">
          <div className="container-custom px-6">
            <dl
              className="border-t border-lake-line md:grid md:border-b md:py-8"
              style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
            >
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-baseline justify-between gap-4 border-b border-lake-line py-4 md:block md:border-0 md:py-0 md:pr-6"
                >
                  <dt className="text-xs font-medium uppercase tracking-[0.14em] text-lake-moss">{stat.label}</dt>
                  <dd className="font-lake-serif text-[28px] leading-tight text-lake-ink md:mt-3 md:text-[40px]">
                    {statsVisible ? (
                      <AnimatedCounter
                        target={stat.target}
                        suffix={stat.suffix}
                        isActive={statsVisible}
                        reducedMotion={reducedMotion}
                      />
                    ) : (
                      '0'
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Plan Your Stay: state + amenity finder over the park list below */}
      <CampsiteFinder states={statesData} locations={allLocations} externalFilter={heroJumpFilter} />

      {/* Explore by State */}
      <StatesGrid />

      {/* Featured Locations */}
      {v2 ? (
        <section
          data-ba-v2-section="featured-destinations"
          className="border-y border-[#d7ddd9] bg-white/75 py-20 md:py-24"
        >
          <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
                  Featured Destinations
                </p>
                <h2 className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]">
                  Discover Our Recreation Areas
                </h2>
                <PhoneFold>
                <p className="mt-4 border-l-2 border-[#163822] pl-5 text-[17px] leading-[27px] text-[#323234] md:text-[18px] md:leading-[28px]">
                  Each location offers unique experiences, from lakeside camping to mountain adventures. Plan a stay at{' '}
                  <Link href="/long-lake-outdoor-center" className="font-medium text-[#163822] underline decoration-[#163822]/45 decoration-1 underline-offset-4 transition-colors [@media(hover:hover)]:hover:decoration-[#163822]">
                    Long Lake Outdoor Center
                  </Link>{' '}
                  or{' '}
                  <Link href="/chief-noonday-outdoor-center" className="font-medium text-[#163822] underline decoration-[#163822]/45 decoration-1 underline-offset-4 transition-colors [@media(hover:hover)]:hover:decoration-[#163822]">
                    Chief Noonday Outdoor Center
                  </Link>
                  , browse the full{' '}
                  <Link href="/experiences" className="font-medium text-[#163822] underline decoration-[#163822]/45 decoration-1 underline-offset-4 transition-colors [@media(hover:hover)]:hover:decoration-[#163822]">
                    experiences directory
                  </Link>
                  , and{' '}
                  <Link href="/leave-a-review" className="font-medium text-[#163822] underline decoration-[#163822]/45 decoration-1 underline-offset-4 transition-colors [@media(hover:hover)]:hover:decoration-[#163822]">
                    leave a review
                  </Link>{' '}
                  after your visit.
                </p>
                </PhoneFold>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[5px] border border-[#163822]/30 bg-white text-[#163822] transition-colors [@media(hover:hover)]:hover:border-[#163822] [@media(hover:hover)]:hover:bg-[#163822] [@media(hover:hover)]:hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                  aria-label="Previous destinations"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.75} d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[5px] border border-[#163822]/30 bg-white text-[#163822] transition-colors [@media(hover:hover)]:hover:border-[#163822] [@media(hover:hover)]:hover:bg-[#163822] [@media(hover:hover)]:hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                  aria-label="Next destinations"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={1.75} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Sliding track with vertical hover-lift & shadow breathing buffer */}
            <div
              className="-my-4 overflow-x-hidden py-4"
              onMouseEnter={() => setIsCarouselPaused(true)}
              onMouseLeave={() => setIsCarouselPaused(false)}
              onFocus={() => setIsCarouselPaused(true)}
              onBlur={() => setIsCarouselPaused(false)}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <div
                className="flex items-stretch gap-5"
                style={{
                  transform: `translateX(calc(-${currentIndex} * (100% / ${cardsPerView} + ${20 / cardsPerView}px) + ${dragOffset}px))`,
                  transition: isDragging ? 'none' : 'transform 500ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                {featuredLocations.map((location) => {
                  const parkHref = `/${location.slug.replace(/^\//, '')}`
                  const bookingUrl = resolvePropertyBookingUrl(parkHref)
                  return (
                  <article
                    key={location.name}
                    data-ba-kinetic-card="recreation"
                    className="ba-kinetic-card ba-kinetic-card--rec group flex flex-shrink-0 flex-col overflow-hidden rounded-[6px] border border-[#d6dfd9] border-t-[3px] border-t-[#163822] bg-white text-left shadow-[0_10px_28px_rgba(12,26,18,0.06)]"
                    style={{ width: `calc((100% - ${(cardsPerView - 1) * 20}px) / ${cardsPerView})` }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLocation(location)}
                      aria-label={`Quick view ${location.name}`}
                      className="ba-kinetic-media relative block aspect-[16/10] w-full shrink-0 cursor-pointer overflow-hidden bg-[#132218] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
                    >
                      <Image
                        src={location.image}
                        alt={location.name}
                        fill
                        loading="eager"
                        sizes="(min-width: 1024px) 560px, (min-width: 768px) 52vw, 96vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-14">
                        <span className="inline-block rounded-[4px] bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#163822]">
                          {location.tagline}
                        </span>
                      </div>
                    </button>
                    <div className="ba-kinetic-body relative flex w-full min-w-0 flex-1 flex-col p-6">
                      <span aria-hidden="true" className="ba-kinetic-badge ba-kinetic-badge--forest">
                        <ActionSymbol href={bookingUrl ?? parkHref} className="h-4 w-4 shrink-0" />
                      </span>
                      <div className="mb-2 flex flex-wrap gap-x-2 gap-y-1">
                        {location.features.slice(0, 4).map((feature, idx, arr) => (
                          <span key={feature} className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4b564f]">
                            {feature}
                            {idx < arr.length - 1 ? ' •' : <span aria-hidden="true" className="inline-block w-0 overflow-hidden align-top opacity-0">{' •'}</span>}
                          </span>
                        ))}
                      </div>
                      <h3 className="ba-poster-display mb-1.5 text-[20px] leading-[1.2] text-[#162b1d] transition-colors [@media(hover:hover)]:group-hover:text-[#163822] md:text-[22px]">
                        <button
                          type="button"
                          onClick={() => setSelectedLocation(location)}
                          className="cursor-pointer text-left text-inherit hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                        >
                          {location.name}
                        </button>
                      </h3>
                      <div className="mb-3 flex items-center gap-1.5 text-[13px] font-medium text-[#4b564f]">
                        <svg className="h-4 w-4 shrink-0 text-[#163822]" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1113 0c0 5.4-6.5 11-6.5 11z" />
                          <circle cx="12" cy="10" r="2.25" />
                        </svg>
                        {location.location}
                      </div>
                      <div className="ba-kinetic-reveal">
                        <div className="ba-kinetic-reveal-inner">
                          <p className="mb-3.5 text-[14.5px] leading-[23px] text-[#323234]">
                            {location.description}
                          </p>
                          <div className="mb-3.5 flex flex-wrap items-center gap-3">
                            {bookingUrl && (
                              <a
                                href={bookingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Book ${location.name}`}
                                className="ba-cta-gravy inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[5px] bg-[#163822] px-4 text-[12.5px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#1f4e30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                              >
                                <ModalBookingLabel href={bookingUrl} fallback="Book" variant="book" />
                                <ActionSymbol href={bookingUrl} className="h-3.5 w-3.5 shrink-0" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedLocation(location)}
                              className="ba-link-gravy inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.09em] text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                            >
                              <span className="ba-link-text">Quick View</span>
                              <ActionSymbol forceModal className="h-3.5 w-3.5 shrink-0" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="mt-auto grid grid-cols-3 gap-3 border-t border-[#d7ddd9] pt-3.5 text-sm">
                        {Object.entries(location.stats).map(([key, value], statIdx) => (
                          <div
                            key={key}
                            className={`flex flex-col ${statIdx > 0 ? 'border-l border-[#d7ddd9] pl-3' : ''}`}
                          >
                            <span className="font-semibold leading-tight text-[#163822]">{value}</span>
                            <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#5a625b]">
                              {key.replace(/([A-Z])/g, ' $1')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                  )
                })}
              </div>
            </div>

            {/* Pagination bars — 44px-tall hit areas */}
            <div className="mt-6 flex items-center justify-center">
              {Array.from({ length: totalDots }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i * cardsPerView)}
                  className="group/dot flex h-11 w-[24px] items-center justify-center rounded-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                  aria-label={`Show slide ${i + 1} of ${totalDots}`}
                  aria-current={i === activeDot ? 'true' : undefined}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-[3px] shrink-0 rounded-none transition-all duration-300 ${
                      i === activeDot
                        ? 'w-4 bg-[#163822]'
                        : 'w-2 bg-[#cbd5d1] [@media(hover:hover)]:group-hover/dot:bg-[#163822]/60'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Architectural action strip */}
            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#d7ddd9] pt-7">
              <a
                href="/experiences"
                className="ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[5px] bg-[#163822] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-white transition-colors [@media(hover:hover)]:hover:bg-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <span>Book Your Stay</span>
                <ActionSymbol href="/experiences" className="h-4 w-4 shrink-0" />
              </a>
              <a
                href="tel:+12073077903"
                className="ba-link-gravy group inline-flex min-h-[44px] items-center rounded-none text-[15px] font-semibold uppercase tracking-[0.08em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <span className="ba-link-text">
                  Call us
                </span>
              </a>
            </div>
          </div>
        </section>
      ) : (
        <section className={`section ${bandPaper}`}>
          <div className="container-custom px-6">
            <div className="text-center mb-16">
              <Eyebrow label="Featured Destinations" rule className="mb-4 flex flex-col items-center" />
              <h2 className="font-lake-serif headline-lg text-lake-ink mb-4">
                Discover Our <span className="italic">Recreation Areas</span>
              </h2>
              <p className="subheadline max-w-2xl mx-auto">
                Each location offers unique experiences, from lakeside camping to mountain adventures. Plan a stay at{' '}
                <Link href="/long-lake-outdoor-center" className="text-lake-spruce underline hover:text-lake-spruce-dark transition-colors">
                  Long Lake Outdoor Center
                </Link>{' '}
                or{' '}
                <Link href="/chief-noonday-outdoor-center" className="text-lake-spruce underline hover:text-lake-spruce-dark transition-colors">
                  Chief Noonday Outdoor Center
                </Link>
                , browse the full{' '}
                <Link href="/experiences" className="text-lake-spruce underline hover:text-lake-spruce-dark transition-colors">
                  experiences directory
                </Link>
                , and <Link href="/leave-a-review" className="text-lake-spruce underline hover:text-lake-spruce-dark transition-colors">leave a review</Link> after your visit.
              </p>
            </div>

            {/* Carousel with arrows */}
            <div className="relative group/carousel">
              {/* Left arrow */}
              <button
                onClick={prev}
                className="absolute -left-2 md:-left-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 md:w-12 md:h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-lake-paper hover:shadow-xl transition-all duration-200 border border-lake-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                aria-label="Previous destinations"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5 text-lake-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Right arrow */}
              <button
                onClick={next}
                className="absolute -right-2 md:-right-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 md:w-12 md:h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-lake-paper hover:shadow-xl transition-all duration-200 border border-lake-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                aria-label="Next destinations"
              >
                <svg className="w-4 h-4 md:w-5 md:h-5 text-lake-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {/* Sliding track */}
              <div
                className="overflow-hidden"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
              >
                <div
                  className="flex gap-8"
                  style={{
                    transform: `translateX(calc(-${currentIndex} * (100% / ${cardsPerView} + ${32 / cardsPerView}px) + ${dragOffset}px))`,
                    transition: isDragging ? 'none' : 'transform 500ms cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {featuredLocations.map((location) => (
                    <button
                      key={location.name}
                      onClick={() => setSelectedLocation(location)}
                      className="location-card group text-left cursor-pointer flex-shrink-0 border border-lake-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                      style={{ width: `calc((100% - ${(cardsPerView - 1) * 32}px) / ${cardsPerView})` }}
                    >
                      <div className="location-card-image">
                        <Image
                          src={location.image}
                          alt={location.name}
                          fill
                          loading="eager"
                          sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="location-card-overlay" />
                        <div className="absolute bottom-4 left-4 right-4">
                          <span className="inline-block px-3 py-1 bg-white/90 text-lake-ink text-xs font-semibold rounded-full mb-2">
                            {location.tagline}
                          </span>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex flex-wrap gap-2 mb-3">
                          {location.features.slice(0, 4).map((feature) => (
                            <span key={feature} className="text-xs text-lake-mute">
                              {feature} •
                            </span>
                          ))}
                        </div>
                        <h3 className="font-lake-serif text-xl text-lake-ink mb-2 group-hover:text-lake-spruce transition-colors">
                          {location.name}
                        </h3>
                        <p className="text-lake-mute text-sm italic mb-3">{location.description}</p>
                        <div className="flex items-center text-sm text-lake-mute mb-4">
                          <svg className="w-4 h-4 mr-1 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                          </svg>
                          {location.location}
                        </div>
                        <div className="flex justify-between gap-3 text-sm border-t border-lake-line pt-4">
                          {Object.entries(location.stats).map(([key, value]) => (
                            <div key={key} className="flex flex-col">
                              <span className="font-semibold text-lake-spruce">{value}</span>
                              <span className="text-lake-mute capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Page dots — 44px-tall, 18px-wide hit areas that sit side by side (12 dots
                won't fit at 390px any wider). Never overlap them: the next button paints
                on top and takes the click meant for this dot. */}
            <div className="flex justify-center mt-8">
              {Array.from({ length: totalDots }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i * cardsPerView)}
                  className="group/dot flex h-11 w-[18px] items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                  aria-label={`Show slide ${i + 1} of ${totalDots}`}
                  aria-current={i === activeDot ? 'true' : undefined}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-2.5 shrink-0 rounded-full transition-all duration-300 ${
                      i === activeDot ? 'bg-lake-spruce w-6' : 'bg-lake-line w-2.5 group-hover/dot:bg-lake-moss'
                    }`}
                  />
                </button>
              ))}
            </div>

            <SectionActions
              className="mt-12"
              align="center"
              primary={{ label: 'Book Your Stay', url: '/experiences', kind: 'booking' }}
              secondary={[{ label: 'Call us', url: 'tel:+12073077903', kind: 'external' }]}
            />
          </div>
        </section>
      )}

      {/* Map */}
      {/* Tour hooks (AssistantPanel.tsx expandMap/closeTourMap): keep the id
          on this <section>, plus a `.text-center` and `.container-custom`
          descendant, exactly as the selectors expect. */}
      {v2 ? (
        <section
          id="property-map-section"
          data-ba-v2-section="property-map"
          className="relative z-10 py-20 md:py-24 lg:py-28"
        >
          <div className="container-custom [&.container-custom]:max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="text-center mb-12">
              <div className="mx-auto max-w-3xl text-center">
                <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
                  Our Locations
                </p>
                <h2 className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]">
                  Find Us Across America
                </h2>
                <p className="mt-4 text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
                  Search by park, town or ZIP, or choose a place on the map
                </p>
              </div>
            </div>
            <div
              id="property-map-container"
              className="-mx-6 bg-white sm:-mx-8 lg:mx-0 lg:rounded-[6px] lg:border lg:border-[#dfe4e1] lg:shadow-[0_1px_3px_rgba(16,24,20,0.06)] [&_.leaflet-container]:!shadow-none"
            >
              <PropertyMap />
            </div>
          </div>
        </section>
      ) : (
        <section id="property-map-section" className="relative z-10 py-16 bg-white">
          <div className="container-custom px-6">
            <div className="text-center mb-10">
              <Eyebrow label="Our Locations" rule className="mb-4 flex flex-col items-center" />
              <h2 className="font-lake-serif headline-lg text-lake-ink mb-4">
                Find Us Across <span className="italic">America</span>
              </h2>
              <p className="subheadline max-w-2xl mx-auto">
                Click a pin to explore our recreation areas
              </p>
            </div>
            <div id="property-map-container" className="h-[500px] transition-all duration-700">
              <PropertyMap />
            </div>
          </div>
        </section>
      )}

      {/* Experience Categories */}
      {v2 ? (
        <section
          data-ba-v2-section="experiences"
          aria-labelledby="ba-v2-experiences"
          className="py-20 md:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
              <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
                What We Offer
              </p>
              <h2
                id="ba-v2-experiences"
                className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]"
              >
                Explore by Experience
              </h2>
              <p className="mt-4 text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
                Whether you&apos;re seeking adventure or relaxation, we have something for everyone
              </p>
              <div className="mt-5">
                <Link
                  href="/experiences/categories"
                  className="ba-link-gravy inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold uppercase tracking-[0.09em] text-[#163822] transition-colors hover:text-[#0f2918]"
                >
                  <span className="ba-link-text">View All Categories</span>
                  <ActionSymbol href="/experiences/categories" className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>

            <div data-ba-ph-swipe="" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
              {experienceCategories.map((category) => (
                <Link
                  key={category.name}
                  href={`/experiences/categories/${category.slug}`}
                  className="group relative flex min-h-[200px] flex-col justify-end overflow-hidden rounded-[8px] bg-[#132218] p-5 text-left text-white shadow-[0_12px_28px_rgba(10,24,15,0.12)] sm:min-h-[228px] sm:p-6 lg:min-h-[256px]"
                >
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(min-width: 1024px) 260px, 50vw"
                    className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/32 to-black/5" />
                  <div className="relative z-10">
                    <h3 className="text-[16px] font-semibold leading-tight sm:text-[18px]">{category.name}</h3>
                    <span className="mt-1.5 flex items-center gap-2 text-[13px] text-white/90">
                      <span>{category.count} locations</span>
                      <ActionSymbol
                        href={`/experiences/categories/${category.slug}`}
                        className="h-4 w-4 shrink-0 text-white"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className={`section ${bandTint}`}>
          <div className="container-custom px-6">
            <div className="text-center mb-16">
              <Eyebrow label="What We Offer" rule className="mb-4 flex flex-col items-center" />
              <h2 className="font-lake-serif headline-lg text-lake-ink mb-4">
                Explore by <span className="italic">Experience</span>
              </h2>
              <p className="subheadline max-w-2xl mx-auto">
                Whether you&apos;re seeking adventure or relaxation, we have something for everyone
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {experienceCategories.map((category) => (
                <Link
                  key={category.name}
                  href={`/experiences/categories/${category.slug}`}
                  className="group p-6 rounded-2xl border border-lake-line bg-white text-center transition-all duration-300 hover:bg-lake-spruce hover:border-lake-spruce hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  <div className="text-lake-spruce group-hover:text-white transition-colors mb-4 flex justify-center">{category.icon}</div>
                  <h3 className="font-lake-serif text-[15px] leading-snug sm:text-[17px] text-lake-ink group-hover:text-white transition-colors mb-1">
                    {category.name}
                  </h3>
                  <span className="text-sm text-lake-mute group-hover:text-white/70 transition-colors">
                    {category.count} locations
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {v2 && <PlanAndGuides />}

      {/* Contract portfolio: the ten contracts the accordion below folds away */}
      <ContractPortfolio states={statesData} restAreas={restAreas} />

      {/* State Department of Transportation Contracts — Niagara/Grand Canyon 2-Column Photo-Top / Dark-Topo-Bottom Tiles */}
      {v2 ? (
        <section data-ba-v2-section="rest-areas" className="py-20 md:py-24 lg:py-28">
          <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
              <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
                State Department of Transportation Contracts
              </p>
              <h2 className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]">
                Rest Area Management
              </h2>
              <p className="mt-4 text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
                We partner with state Departments of Transportation to operate and maintain rest area facilities, ensuring safe and welcoming stops for millions of travelers.
              </p>
            </div>

            <div data-ba-ph-swipe="" className="grid gap-10 md:grid-cols-2 lg:gap-14">
              <Link
                href="/services/iowa-dot"
                className="ba-dark-topo group flex flex-col justify-between overflow-hidden rounded-[5px] text-white shadow-[0_18px_44px_rgba(10,24,15,0.18)] transition-transform duration-300 [@media(hover:hover)]:hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#132218]">
                  <Image
                    src="/images/iowa-dot-collage-web.jpg"
                    alt="Lewis and Clark historical relief panels at Iowa DOT I-29 rest area facilities managed by BA Services"
                    fill
                    sizes="(min-width: 768px) 620px, 100vw"
                    className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                </div>
                <div className="flex flex-1 flex-col items-center justify-between px-8 py-9 text-center md:px-10 md:py-10">
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
                      Department of Transportation
                    </p>
                    <h3 className="ba-poster-display mt-2 text-[28px] leading-[1.12] text-white md:text-[32px]">
                      Iowa DOT
                    </h3>
                    <p className="mx-auto mt-4 max-w-md text-[16px] leading-[26px] text-white/90">
                      Rest area facilities along the I-29 corridor near Sioux City, serving northbound and southbound travelers.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-white/80">
                      <span><span className="text-[#e2c25a]">2</span> Rest Areas</span>
                      <span className="text-white/30">|</span>
                      <span><span className="text-[#e2c25a]">I-29</span> Corridor</span>
                    </div>
                  </div>
                  <span className="ba-cta-gravy mt-7 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] transition-colors [@media(hover:hover)]:group-hover:bg-[#dcb83a]">
                    <span>See Details</span>
                    <ActionSymbol href="/services/iowa-dot" className="h-4 w-4 shrink-0" />
                  </span>
                </div>
              </Link>

              <Link
                href="/services/utah-dot"
                className="ba-dark-topo group flex flex-col justify-between overflow-hidden rounded-[5px] text-white shadow-[0_18px_44px_rgba(10,24,15,0.18)] transition-transform duration-300 [@media(hover:hover)]:hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#132218]">
                  <Image
                    src="/images/utah-welcome-sign-1600.jpg"
                    alt="Welcome to Utah highway sign against red rock canyon cliffs at Utah DOT rest area managed by BA Services"
                    fill
                    sizes="(min-width: 768px) 620px, 100vw"
                    className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                </div>
                <div className="flex flex-1 flex-col items-center justify-between px-8 py-9 text-center md:px-10 md:py-10">
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
                      Department of Transportation
                    </p>
                    <h3 className="ba-poster-display mt-2 text-[28px] leading-[1.12] text-white md:text-[32px]">
                      Utah DOT
                    </h3>
                    <p className="mx-auto mt-4 max-w-md text-[16px] leading-[26px] text-white/90">
                      Statewide rest area management across 28 facilities spanning I-15, I-80, I-70, and scenic byways through three regions.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-white/80">
                      <span><span className="text-[#e2c25a]">28</span> Rest Areas</span>
                      <span className="text-white/30">|</span>
                      <span><span className="text-[#e2c25a]">3</span> Regions</span>
                      <span className="text-white/30">|</span>
                      <span className="text-[#e2c25a]">Statewide</span>
                    </div>
                  </div>
                  <span className="ba-cta-gravy mt-7 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] transition-colors [@media(hover:hover)]:group-hover:bg-[#dcb83a]">
                    <span>See Details</span>
                    <ActionSymbol href="/services/utah-dot" className="h-4 w-4 shrink-0" />
                  </span>
                </div>
              </Link>
            </div>

            <ScopeAccordion architectural />

            <div className="mt-10 text-center">
              <Link
                href="/services"
                className="ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[5px] bg-[#163822] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-white transition-colors hover:bg-[#1f4d30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <span>Explore our services</span>
                <ActionSymbol href="/services" className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className={`py-16 ${bandPaper}`}>
          <div className="container-custom px-6">
            <div className="text-center mb-10">
              <Eyebrow label="State Department of Transportation Contracts" rule className="mb-4 flex flex-col items-center" />
              <h2 className="font-lake-serif headline-lg text-lake-ink mb-4">Rest Area Management</h2>
              <p className="text-xl text-lake-mute max-w-3xl mx-auto">
                We partner with state Departments of Transportation to operate and maintain rest area facilities, ensuring safe and welcoming stops for millions of travelers.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <Link href="/services/iowa-dot" className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-lake-line hover:shadow-lg transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce">
                <div className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-lake-tint rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                    </div>
                    <div>
                      <h3 className="font-lake-serif text-xl text-lake-ink group-hover:text-lake-spruce transition-colors">Iowa DOT</h3>
                      <p className="text-sm text-lake-mute">Department of Transportation</p>
                    </div>
                  </div>
                  <p className="text-lake-mute mb-4">Rest area facilities along the I-29 corridor near Sioux City, serving northbound and southbound travelers.</p>
                  <div className="flex items-center gap-4 text-sm text-lake-mute">
                    <span className="font-semibold text-lake-ink">2</span> Rest Areas
                    <span className="text-lake-line">|</span>
                    <span className="font-semibold text-lake-ink">I-29</span> Corridor
                  </div>
                </div>
              </Link>
              <Link href="/services/utah-dot" className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-lake-line hover:shadow-lg transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce">
                <div className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-lake-tint rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                    </div>
                    <div>
                      <h3 className="font-lake-serif text-xl text-lake-ink group-hover:text-lake-spruce transition-colors">Utah DOT</h3>
                      <p className="text-sm text-lake-mute">Department of Transportation</p>
                    </div>
                  </div>
                  <p className="text-lake-mute mb-4">Statewide rest area management across 28 facilities spanning I-15, I-80, I-70, and scenic byways through three regions.</p>
                  <div className="flex items-center gap-4 text-sm text-lake-mute">
                    <span className="font-semibold text-lake-ink">28</span> Rest Areas
                    <span className="text-lake-line">|</span>
                    <span className="font-semibold text-lake-ink">3</span> Regions
                    <span className="text-lake-line">|</span>
                    <span className="font-semibold text-lake-ink">Statewide</span>
                  </div>
                </div>
              </Link>
            </div>
            <ScopeAccordion />
            <SectionActions
              className="mt-10"
              align="center"
              primary={{ label: 'Explore our services', url: '/services', kind: 'internal' }}
            />
          </div>
        </section>
      )}

      {/* Services Section */}
      {v2 ? (
        <section data-ba-v2-section="services" className="ba-dark-topo ba-topo-surface relative overflow-hidden py-20 text-white md:py-24 lg:py-28">
          <div className="absolute inset-0" aria-hidden="true">
            <Image
              src="/images/long-lake/grounds.jpg"
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#142c1d]/95 via-[#163321]/85 to-[#163321]/75" />
            <div className="ba-topo-veil absolute inset-0" />
          </div>

          <div className="relative z-10 mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#e2c25a]">
                  Our Services
                </p>
                <h2 className="ba-poster-display mb-6 text-[32px] leading-[1.1] text-white sm:text-[38px] md:text-[42px]">
                  Professional Recreation Area Management
                </h2>
                <PhoneFold tone="dark">
                <p className="mb-8 border-l-2 border-[#c9a227] pl-5 text-[18px] font-medium leading-[29px] text-white/90">
                  Beyond providing unforgettable outdoor experiences, we offer comprehensive management
                  services to keep recreation areas pristine and welcoming for all visitors. Our{' '}
                  <Link href="/careers" className="text-white underline underline-offset-4 transition-colors hover:text-[#dcb83a]">
                    dedicated team
                  </Link>{' '}
                  makes it all possible.
                </p>
                </PhoneFold>
                <Link
                  href="/services"
                  className="ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Learn About Our Services</span>
                  <ActionSymbol href="/services" className="h-4 w-4 shrink-0" />
                </Link>
              </div>

              <div data-ba-ph-rows="" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                {services.map((service, index) => (
                  <div
                    key={service.title}
                    className="rounded-[6px] border border-white/20 bg-[#163822]/70 p-7 backdrop-blur-[2px] transition-colors hover:border-white/45"
                  >
                    <p className="text-[12px] font-bold tracking-[0.14em] text-[#e2c25a]">
                      {String(index + 1).padStart(2, '0')}
                    </p>
                    <h3 className="mb-2 mt-3 border-t border-white/15 pt-4 font-lake-serif text-[20px] font-medium leading-snug tracking-[-0.01em] text-white">
                      {service.title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-white/80">
                      {service.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="section bg-lake-spruce text-white">
          <div className="container-custom px-6">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <Eyebrow label="Our Services" tone="ember-light" rule className="mb-4" />
                <h2 className="font-lake-serif headline-lg mb-6">
                  Professional Recreation Area <span className="italic">Management</span>
                </h2>
                <p className="text-xl text-white/70 leading-relaxed mb-8">
                  Beyond providing unforgettable outdoor experiences, we offer comprehensive management
                  services to keep recreation areas pristine and welcoming for all visitors. Our <Link href="/careers" className="text-lake-ember-light underline hover:text-white transition-colors">dedicated team</Link> makes it all possible.
                </p>
                <Link href="/services" className={pillLight}>
                  Learn About Our Services
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {services.map((service) => (
                  <div
                    key={service.title}
                    className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl bg-lake-ember-light/20 text-lake-ember-light flex items-center justify-center mb-4">
                      {service.icon}
                    </div>
                    <h3 className="font-lake-serif text-[19px] text-white mb-2">{service.title}</h3>
                    <p className="text-white/70 text-sm">{service.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Partnership Benefits - Animated Journey */}
      <PartnershipJourney />

      {/* Recent Social Feed */}
      {v2 ? <ParkUpdatesGrid posts={socialPosts} /> : <SocialFeedSection posts={socialPosts} />}

      {/* CTA Section */}
      {v2 ? (
        <UnifiedClosingBanner />
      ) : (
        <section data-lk-closing="" className="relative py-32 overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/images/long-lake/fall-aerial.jpg"
              alt="Autumn canopy above Long Lake"
              fill
              sizes="100vw"
              loading="eager"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/60" />
            <div className="absolute inset-0 bg-lake-spruce/70" />
          </div>

          <div className="relative z-10 container-custom px-6 text-center">
            <h2 className="font-lake-serif headline-lg text-white mb-6">
              Ready for Your Next Adventure?
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-10">
              Book your stay at one of our pristine recreation areas and create memories that last a lifetime. <Link href="/contact" className="underline hover:text-white transition-colors">Contact us</Link> to plan your trip.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="/experiences" className={pillLight}>
                Book Now
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
              <a href="tel:+12073077903" className={pillGhostLight}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call Us
              </a>
            </div>
          </div>
        </section>
      )}
        {/* Sticky booking CTA (funnel velocity): appears once the hero scrolls
            away, steps aside at the closing band. Property pages already ship
            it; the three funnel pages get the same bar. */}
        <StickyBooking
          name="BA Services"
          mobileBar={false}
          cta={{ label: 'Book Your Adventure', url: '/experiences', kind: 'booking' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />

      {/* Property Quick View Modal */}
      {selectedLocation && v2 && <QuickViewDialog place={selectedLocation} onClose={() => setSelectedLocation(null)} />}
      {selectedLocation && !v2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedLocation(null)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <div
            className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-lake-line animate-fade-in-up motion-reduce:animate-none"
            onClick={e => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedLocation(null)}
              className="absolute top-4 right-4 z-10 w-11 h-11 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-md hover:bg-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
            >
              <svg className="w-4 h-4 text-lake-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Image */}
            <div className="relative h-64 w-full">
              <Image
                src={selectedLocation.image}
                alt={selectedLocation.name}
                fill
                sizes="(min-width: 640px) 512px, 100vw"
                className="object-cover rounded-t-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent rounded-t-2xl" />
              <div className="absolute bottom-4 left-4">
                <span className="inline-block px-3 py-1 bg-white/90 text-lake-ink text-xs font-semibold rounded-full">
                  {selectedLocation.tagline}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <h3 className="font-lake-serif text-2xl text-lake-ink mb-2">{selectedLocation.name}</h3>
              <div className="flex items-center text-sm text-lake-mute mb-4">
                <svg className="w-4 h-4 mr-1 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                {selectedLocation.location}
              </div>
              <p className="text-lake-mute mb-5">{selectedLocation.description}</p>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-5">
                {selectedLocation.features.map((feature) => (
                  <span key={feature} className="px-3 py-1 bg-lake-tint text-lake-ink text-xs font-medium rounded-full">
                    {feature}
                  </span>
                ))}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-lake-paper rounded-xl">
                {Object.entries(selectedLocation.stats).map(([key, value]) => (
                  <div key={key} className="text-center">
                    <div className="font-lake-serif text-lg text-lake-spruce">{value}</div>
                    <div className="text-xs text-lake-mute capitalize">{key.replace(/([A-Z])/g, ' $1')}</div>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <Link
                href={`/${selectedLocation.slug}`}
                className="block min-h-[44px] w-full text-center py-3.5 bg-lake-spruce text-white font-semibold rounded-xl hover:bg-lake-spruce-dark transition-colors"
                onClick={() => setSelectedLocation(null)}
              >
                Go to Property
                <svg className="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
    </>
  )
}
