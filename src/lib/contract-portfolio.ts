/**
 * Numbers for the home page "Contract portfolio" band
 * (src/components/home/ContractPortfolio.tsx).
 *
 * PURE: no imports (tests load this file directly).
 *
 * The four groups and ten contracts are the same ones the "Active Contracts &
 * Scope of Services" accordion lists (ServiceAccordion.tsx); tests/contract-
 * portfolio.test.ts fails if a contract here is missing from that file. Every
 * count is computed:
 *   - rest areas: the lengths of the Utah and Iowa rest-area data files
 *   - recreation areas: properties in the home page `statesData` list
 * so adding or removing a property there changes this band with it.
 *
 * The three newest Forest Service contracts (Allegheny, Ozark-St. Francis,
 * Rogue River-Siskiyou) are gated off in src/data/new-forests.ts and are not
 * listed here until that switch goes on.
 */

import { isForestHub } from './campsite-finder.ts'
import type { FinderState } from './campsite-finder.ts'

export interface PortfolioContract {
  name: string
  href: string
  /** State the contract sits in, as the accordion states it. */
  state: string
}

export interface PortfolioGroup {
  id: 'dot' | 'national-forest' | 'state-parks' | 'municipal'
  /** Agency or partner type, as the accordion badges it. */
  badge: string
  title: string
  /** Singular / plural unit for the headline number. */
  unit: [string, string]
  count: number
  contracts: PortfolioContract[]
}

export interface Portfolio {
  groups: PortfolioGroup[]
  contracts: number
  states: string[]
}

export interface PortfolioInput {
  states: FinderState[]
  /** utahRestAreas.length and iowaRestAreas.length. */
  utahRestAreas: number
  iowaRestAreas: number
}

function propertiesIn(states: FinderState[]): { href: string; location: string }[] {
  return states.flatMap((s) => s.properties.map((p) => ({ href: p.href, location: p.location })))
}

export function buildPortfolio({ states, utahRestAreas, iowaRestAreas }: PortfolioInput): Portfolio {
  const all = propertiesIn(states)
  const hrefs = new Set(all.map((p) => p.href))

  const forests: PortfolioContract[] = [
    { name: 'Bankhead National Forest', href: '/bankhead-national-forest', state: 'Alabama' },
    { name: 'Hoosier National Forest', href: '/hoosier-national-forest', state: 'Indiana' },
    { name: 'Monongahela National Forest', href: '/monongahela-national-forest', state: 'West Virginia' },
  ]
  // A recreation area belongs to a forest when its published location names it.
  const forestAreas = all.filter(
    (p) => !isForestHub(p.href) && forests.some((f) => p.location.includes(f.name)),
  ).length

  const stateParks: PortfolioContract[] = [
    { name: 'Meramec State Park', href: '/experiences/meramec-state-park', state: 'Missouri' },
    { name: 'Washington State Park', href: '/washington-state-park', state: 'Missouri' },
    { name: 'Burlingame State Park', href: '/experiences/burlingame-state-park', state: 'Rhode Island' },
  ].filter((c) => hrefs.has(c.href))

  const municipal: PortfolioContract[] = [
    { name: 'Canal Bridge Campground', href: '/experiences/canal-bridge', state: 'Maine' },
    { name: 'Long Lake & Chief Noonday Outdoor Centers', href: '/long-lake-outdoor-center', state: 'Michigan' },
  ]
  // Properties behind the municipal / private contracts (Long Lake and Chief
  // Noonday are one contract, two properties).
  const municipalProperties = ['/experiences/canal-bridge', '/long-lake-outdoor-center', '/chief-noonday-outdoor-center'].filter(
    (h) => hrefs.has(h),
  ).length

  const groups: PortfolioGroup[] = [
    {
      id: 'dot',
      badge: 'Government Contracts',
      title: 'DOT Rest Area Management',
      unit: ['rest area', 'rest areas'],
      count: utahRestAreas + iowaRestAreas,
      contracts: [
        { name: 'Utah Department of Transportation', href: '/services/utah-dot', state: 'Utah' },
        { name: 'Iowa Department of Transportation', href: '/services/iowa-dot', state: 'Iowa' },
      ],
    },
    {
      id: 'national-forest',
      badge: 'USDA Forest Service',
      title: 'National Forest Concessions',
      unit: ['campground & recreation area', 'campgrounds & recreation areas'],
      count: forestAreas,
      contracts: forests,
    },
    {
      id: 'state-parks',
      badge: 'State Partnerships',
      title: 'State Park Concessions',
      unit: ['state park', 'state parks'],
      count: stateParks.length,
      contracts: stateParks,
    },
    {
      id: 'municipal',
      badge: 'Local Partnerships',
      title: 'Municipal & Private Concessions',
      unit: ['campground & outdoor center', 'campgrounds & outdoor centers'],
      count: municipalProperties,
      contracts: municipal,
    },
  ]

  return {
    groups,
    contracts: groups.reduce((n, g) => n + g.contracts.length, 0),
    states: Array.from(new Set(groups.flatMap((g) => g.contracts.map((c) => c.state)))),
  }
}
