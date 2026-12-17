import { isListed } from '@/data/new-forests'

/**
 * BA Services as a collection of property brands: each property is its own
 * site with its own wordmark, header and contact details, and sits under the
 * BA Services parent. This is the parent's side of that: the tagline, the
 * utility links and the sister properties, grouped as baserves.com groups
 * them. Every entry is a real page on baserves.com.
 */
export const COLLECTION_NAME = 'BA Services'
export const COLLECTION_TAGLINE = 'Professional property management for outdoor recreation facilities across America.'
export const COLLECTION_LOGO = { src: '/images/logo.png', alt: 'BA Services', width: 1080, height: 695 }
/** The same mark cut in white (traced from logo.png, same 1080x695 frame) for the
 *  transparent header at the top of hero pages. SVG, so it is served from public/
 *  as is (the Cloudflare image loader passes SVGs through). */
export const COLLECTION_LOGO_WHITE = { src: '/images/logo-white.svg', alt: 'BA Services', width: 1080, height: 695 }

export interface SisterProperty {
  name: string
  href: string
  /** Recreation areas and campgrounds that sit under this property (shown in the parent footer only). */
  children?: { name: string; href: string }[]
}

export interface SisterGroup {
  title: string
  properties: SisterProperty[]
}

const GROUPS: SisterGroup[] = [
  {
    title: 'National Forests',
    properties: [
      { name: 'Allegheny National Forest', href: '/allegheny-national-forest' },
      {
        name: 'Bankhead National Forest',
        href: '/bankhead-national-forest',
        children: [
          { name: 'Clear Creek Recreation Area', href: '/experiences/clear-creek-recreation-area' },
          { name: 'Corinth Recreation Area', href: '/experiences/corinth-recreation-area' },
        ],
      },
      {
        name: 'Hoosier National Forest',
        href: '/hoosier-national-forest',
        children: [
          { name: 'Hardin Ridge Recreation Area', href: '/hardin-ridge-recreation-area' },
          { name: 'Indian-Celina Lakes Recreation Area', href: '/indian-celina-lakes-recreation-area' },
          { name: 'Tipsaw Lake Recreation Area', href: '/tipsaw-lake-recreation-area' },
        ],
      },
      {
        name: 'Monongahela National Forest',
        href: '/monongahela-national-forest',
        children: [
          { name: 'Big Bend Campground', href: '/monongahela-national-forest/big-bend-campground' },
          { name: 'Gatewood Group Campground', href: '/monongahela-national-forest/gatewood-group-campground' },
          { name: 'Jess Judy Group Campground', href: '/monongahela-national-forest/jess-judy-group-campground' },
          { name: 'Seneca Shadows Campground', href: '/monongahela-national-forest/seneca-shadows-campground' },
          { name: 'Spruce Knob Lake Campground', href: '/monongahela-national-forest/spruce-knob-lake-campground' },
          { name: 'Stuart Recreation Area', href: '/monongahela-national-forest/stuart-recreation-area' },
        ],
      },
    ],
  },
  {
    title: 'State Parks',
    properties: [
      { name: 'Burlingame State Park', href: '/experiences/burlingame-state-park' },
      { name: 'Meramec State Park', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park', href: '/washington-state-park' },
    ],
  },
  {
    title: 'Outdoor Centers and Campgrounds',
    properties: [
      { name: 'Canal Bridge Campground', href: '/experiences/canal-bridge' },
      { name: 'Chief Noonday Outdoor Center', href: '/chief-noonday-outdoor-center' },
      { name: 'Long Lake Outdoor Center', href: '/long-lake-outdoor-center' },
      { name: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area' },
    ],
  },
]

/**
 * The sister properties, grouped. A property still in preview (the gate in
 * src/data/new-forests.ts) is listed only on its own page, never on the
 * others: pass its path as `current`.
 */
export function sisterGroups(current?: string): SisterGroup[] {
  return GROUPS.map((g) => ({
    title: g.title,
    properties: g.properties.filter((p) => p.href === current || isListed(p.href)),
  })).filter((g) => g.properties.length > 0)
}

/** The row of utility links under the header. */
export const UTILITY_LINKS: SisterProperty[] = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Careers', href: '/careers' },
  { name: 'Refund Policy', href: '/refund_returns' },
  { name: 'SMS Terms', href: '/sms-terms' },
  { name: 'Privacy Policy', href: '/privacy' },
  { name: 'Contact Us', href: '/contact' },
]
