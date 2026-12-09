'use client'

import { useState } from 'react'
import Link from 'next/link'

type ScopeLink = { text: string; href: string }

interface ContractGroup {
  id: string
  label: string
  badge: string
  badgeColor: string
  contracts: {
    name: string
    href: string
    location: string
    stats: string
    scope: { title: string; items: (string | ScopeLink)[] }[]
  }[]
}

const contractGroups: ContractGroup[] = [
  {
    id: 'dot',
    label: 'DOT Rest Area Management',
    badge: 'Government Contracts',
    badgeColor: 'bg-blue-50 text-blue-700',
    contracts: [
      {
        name: 'Utah Department of Transportation',
        href: '/services/utah-dot',
        location: 'Statewide — 3 Regions',
        stats: '28 Rest Areas',
        scope: [
          { title: 'Facility Management', items: ['End-to-end operations for 28 rest areas, view areas, and welcome centers', 'Daily operations, staffing, and workforce management', '24/7 emergency availability and continuous coverage'] },
          { title: 'Janitorial & Sanitation', items: ['Restroom cleaning and disinfecting to minimum "B" rating', 'Supply replenishment and deep cleaning cycles', 'Interior/exterior surface cleaning and odor control'] },
          { title: 'Grounds & Infrastructure', items: ['Lawn care, irrigation, and vegetation management', 'Snow and ice removal across all elevations', 'Plumbing, electrical, HVAC, and mechanical maintenance'] },
          { title: 'Utilities & Compliance', items: ['Water and wastewater system management', 'Stormwater and environmental compliance', 'Performance monitoring, inspections, and reporting'] },
        ],
      },
      {
        name: 'Iowa Department of Transportation',
        href: '/services/iowa-dot',
        location: 'I-29 Corridor — Sergeant Bluff',
        stats: '2 Rest Areas',
        scope: [
          { title: 'Staffing & Operations', items: ['Trained attendants during all operating hours', 'Continuously staffed with no service gaps', 'Professionally uniformed personnel'] },
          { title: 'Interior & Exterior Janitorial', items: ['Continuous restroom cleaning and deep cleaning schedules', 'ADA restroom maintenance and floor scrubbing', 'Daily litter removal, sidewalk washing, landscaping'] },
          { title: 'Safety & Monitoring', items: ['Facility monitoring for vandalism and safety hazards', 'Daily logs, incident reports, and immediate response', { text: 'Coordination with Iowa DOT on all maintenance', href: '/services/iowa-dot' }] },
        ],
      },
    ],
  },
  {
    id: 'national-forest',
    label: 'National Forest Concessions',
    badge: 'USDA Forest Service',
    badgeColor: 'bg-green-50 text-green-700',
    contracts: [
      {
        name: 'Bankhead National Forest',
        href: '/bankhead-national-forest',
        location: 'Northwest Alabama',
        stats: '180,000+ Acres — 2 Recreation Areas',
        scope: [
          { title: 'Guest Services', items: ['Campground check-in and visitor assistance', 'Retail and camp store operations', 'Family-oriented programming and public outreach'] },
          { title: 'Operations & Maintenance', items: ['Grounds maintenance, road and trail upkeep', 'Facility repairs, water systems, waste disposal', 'Environmental remediation and bio-hazard response'] },
        ],
      },
      {
        name: 'Hoosier National Forest',
        href: '/hoosier-national-forest',
        location: 'Southern Indiana',
        stats: '3 Recreation Areas — 295+ Campsites',
        scope: [
          { title: 'Recreation Operations', items: ['Campground and day-use area management', 'Visitor services and guest experience programs', 'Revenue collection and administrative reporting'] },
          { title: 'Facility & Environmental', items: ['Facility maintenance and grounds management', 'Safety, security, and emergency response', 'Environmental stewardship and Forest Service compliance'] },
        ],
      },
      {
        name: 'Monongahela National Forest',
        href: '/monongahela-national-forest',
        location: 'Eastern West Virginia',
        stats: '921,000+ Acres — 6 Campgrounds',
        scope: [
          { title: 'Campground Operations', items: ['Full campground and recreation area operations', 'Visitor services and customer experience', 'Revenue management and administrative oversight'] },
          { title: 'Maintenance & Stewardship', items: [{ text: 'Facility maintenance and grounds management', href: '/services/campground-park-maintenance' }, 'Safety, security, and compliance programs', 'Environmental stewardship and resource protection'] },
        ],
      },
    ],
  },
  {
    id: 'state-parks',
    label: 'State Park Concessions',
    badge: 'State Partnerships',
    badgeColor: 'bg-amber-50 text-amber-700',
    contracts: [
      {
        name: 'Meramec State Park',
        href: '/experiences/meramec-state-park',
        location: 'Sullivan, Missouri',
        stats: '6,896 Acres — Lodging, Dining, Watercraft',
        scope: [
          { title: 'Lodging & Hospitality', items: ['Cabin and motel operations', 'Conference center management', 'Food and beverage services'] },
          { title: 'Recreation & Retail', items: ['Watercraft rentals and river services', 'Camp store and retail operations', 'Guest services and reservations'] },
        ],
      },
      {
        name: 'Washington State Park',
        href: '/washington-state-park',
        location: 'De Soto, Missouri',
        stats: '2,157 Acres — Cabins, Pool, Watercraft',
        scope: [
          { title: 'Guest Accommodations', items: ['Cabin and lodging management', 'Pool and recreation facility operations', 'Camp store and retail'] },
          { title: 'Grounds & Operations', items: ['Watercraft rentals and recreation', 'Facility maintenance and grounds management', 'Quality control and guest experience'] },
        ],
      },
      {
        name: 'Burlingame State Park',
        href: '/experiences/burlingame-state-park',
        location: 'Charlestown, Rhode Island',
        stats: '755 Campsites — 20 Cabins',
        scope: [
          { title: 'Campground Management', items: ['Full operation of RI\'s largest campground', 'Registration, reservations, and guest relations', 'Cabin and campsite maintenance'] },
          { title: 'Maintenance & Safety', items: ['Grounds maintenance and facility upkeep', 'Security patrols and rule enforcement', 'Environmental compliance and reporting'] },
        ],
      },
    ],
  },
  {
    id: 'municipal',
    label: 'Municipal & Private Concessions',
    badge: 'Local Partnerships',
    badgeColor: 'bg-purple-50 text-purple-700',
    contracts: [
      {
        name: 'Canal Bridge Campground',
        href: '/experiences/canal-bridge',
        location: 'Fryeburg, Maine',
        stats: '36 Campsites — Saco River',
        scope: [
          { title: 'Campground Operations', items: ['Full-service management under Town of Fryeburg agreement', 'Registration office, guest check-in, and reservations', 'Capital improvements and facility upgrades'] },
          { title: 'Maintenance & Security', items: [{ text: 'Bathhouse cleaning, grounds maintenance, beach upkeep', href: '/experiences/canal-bridge' }, 'Nightly security patrols and quiet hours enforcement', 'Financial reporting and administrative compliance'] },
        ],
      },
      {
        name: 'Long Lake & Chief Noonday Outdoor Centers',
        href: '/long-lake-outdoor-center',
        location: 'Middleville, Michigan',
        stats: '20+ Cabins — Lodges — Private Lake',
        scope: [
          { title: 'Retreat Center Operations', items: ['Group camping and outdoor education programs', 'Wedding venue and event management', 'Lodge, cabin, and lakefront facility operations'] },
          { title: 'Grounds & Programs', items: ['Facility and grounds maintenance', 'Team building and nature education programs', 'Food service and guest hospitality'] },
        ],
      },
    ],
  },
]

export default function ServiceAccordion({
  compact = false,
  tone = 'default',
  architectural = false,
}: {
  compact?: boolean
  /** 'lake' swaps the per-group colour badges for one neutral lake-tint chip
   * and swaps borders/links to the Lakeside palette. Additive only — the
   * default ('default', used on /services) renders exactly as before. */
  tone?: 'default' | 'lake'
  /** v2 architectural hairline-ruled styling (0px radius). */
  architectural?: boolean
}) {
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const [openContract, setOpenContract] = useState<string | null>(null)
  const lake = tone === 'lake'

  if (architectural) {
    return (
      <div data-ba-svc-acc="architectural" className="border-t border-lake-line">
        {contractGroups.map((group) => (
          <div key={group.id} data-ba-svc-group="" data-open={openGroup === group.id ? 'true' : 'false'} className="border-b border-lake-line bg-white">
            {/* Group header */}
            <button
              onClick={() => setOpenGroup(openGroup === group.id ? null : group.id)}
              aria-expanded={openGroup === group.id}
              data-ba-svc-group-btn=""
              className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#f7f5f0]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
            >
              <div data-ba-svc-group-meta="" className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-5">
                <span data-ba-svc-badge="" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#163822] sm:w-[175px] sm:shrink-0">
                  {group.badge}
                </span>
                <span data-ba-svc-label="" className="font-lake-serif text-[20px] leading-snug text-lake-ink">{group.label}</span>
              </div>
              <svg
                data-ba-svc-chevron=""
                className={`h-5 w-5 shrink-0 text-[#163822] transition-transform duration-300 ${openGroup === group.id ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Group content */}
            <div className={`transition-all duration-500 ease-in-out ${openGroup === group.id ? 'max-h-[4000px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
              <div data-ba-svc-group-body="" className="pb-6 pt-1 space-y-3">
                {group.contracts.map((contract) => (
                  <div key={contract.name} data-ba-svc-contract="" data-open={openContract === contract.name ? 'true' : 'false'} className="border border-lake-line bg-white">
                    {/* Contract header */}
                    <button
                      onClick={() => setOpenContract(openContract === contract.name ? null : contract.name)}
                      aria-expanded={openContract === contract.name}
                      data-ba-svc-contract-btn=""
                      className="flex min-h-[52px] w-full items-center justify-between gap-4 bg-[#f7f5f0]/70 px-5 py-3.5 text-left transition-colors hover:bg-[#f7f5f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
                    >
                      <div className="text-left">
                        <div data-ba-svc-contract-name="" className="text-[15px] font-semibold text-lake-ink">{contract.name}</div>
                        <div data-ba-svc-contract-meta="" className="text-xs text-lake-mute">{contract.location} — {contract.stats}</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Link
                          href={contract.href}
                          onClick={(e) => e.stopPropagation()}
                          data-ba-svc-view-link=""
                          className="hidden text-xs font-semibold uppercase tracking-[0.08em] text-[#163822] hover:underline sm:block"
                        >
                          View Page
                        </Link>
                        <svg
                          data-ba-svc-chevron=""
                          className={`h-4 w-4 text-[#163822] transition-transform duration-300 ${openContract === contract.name ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {/* Contract scope */}
                    <div className={`transition-all duration-400 ease-in-out ${openContract === contract.name ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
                      <div data-ba-svc-scope="" className={`grid gap-5 border-t border-lake-line p-5 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'sm:grid-cols-2'}`}>
                        {contract.scope.map((cat) => (
                          <div key={cat.title}>
                            <h3 data-ba-svc-scope-title="" className="mb-2 text-sm font-semibold text-lake-ink">{cat.title}</h3>
                            <ul className="space-y-1.5">
                              {cat.items.map((item, itemIndex) => (
                                <li key={`${cat.title}-${itemIndex}`} data-ba-svc-scope-item="" className="flex items-start text-xs leading-relaxed text-lake-mute">
                                  <svg className="mr-1.5 mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#163822]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                  {typeof item === 'string' ? item : (
                                    <Link href={item.href} className="underline underline-offset-2 hover:text-[#163822]">
                                      {item.text}
                                    </Link>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div data-ba-svc-acc="default" className="space-y-3">
      {contractGroups.map((group) => (
        <div key={group.id} data-ba-svc-group="" data-open={openGroup === group.id ? 'true' : 'false'} className={`border rounded-2xl overflow-hidden bg-white ${lake ? 'border-lake-line' : 'border-gray-200'}`}>
          {/* Group header */}
          <button
            onClick={() => setOpenGroup(openGroup === group.id ? null : group.id)}
            aria-expanded={openGroup === group.id}
            data-ba-svc-group-btn=""
            className={`w-full flex items-center justify-between px-6 py-4 transition-colors ${lake ? 'hover:bg-lake-paper' : 'hover:bg-gray-50'}`}
          >
            <div data-ba-svc-group-meta="" className="flex items-center gap-3">
              <span data-ba-svc-badge="" className={`text-xs font-bold px-2.5 py-1 rounded-full ${lake ? 'border border-lake-line bg-lake-tint text-lake-ink' : group.badgeColor}`}>{group.badge}</span>
              <span data-ba-svc-label="" className={`text-left ${lake ? 'font-lake-serif text-[18px] text-lake-ink' : 'font-bold text-gray-900'}`}>{group.label}</span>
            </div>
            <svg data-ba-svc-chevron="" className={`w-5 h-5 transition-transform duration-300 ${openGroup === group.id ? 'rotate-180' : ''} ${lake ? 'text-lake-moss' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Group content */}
          <div className={`transition-all duration-500 ease-in-out ${openGroup === group.id ? 'max-h-[4000px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
            <div data-ba-svc-group-body="" className="px-6 pb-6 space-y-4">
              {group.contracts.map((contract) => (
                <div key={contract.name} data-ba-svc-contract="" data-open={openContract === contract.name ? 'true' : 'false'} className={`border rounded-xl overflow-hidden ${lake ? 'border-lake-line' : 'border-gray-100'}`}>
                  {/* Contract header */}
                  <button
                    onClick={() => setOpenContract(openContract === contract.name ? null : contract.name)}
                    aria-expanded={openContract === contract.name}
                    data-ba-svc-contract-btn=""
                    className={`w-full flex items-center justify-between px-5 py-3.5 transition-colors ${lake ? 'bg-lake-paper hover:bg-lake-tint' : 'bg-gray-50 hover:bg-gray-100'}`}
                  >
                    <div className="text-left">
                      <div data-ba-svc-contract-name="" className={`font-semibold text-sm ${lake ? 'text-lake-ink' : 'text-gray-900'}`}>{contract.name}</div>
                      <div data-ba-svc-contract-meta="" className={`text-xs ${lake ? 'text-lake-mute' : 'text-gray-500'}`}>{contract.location} — {contract.stats}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={contract.href}
                        onClick={(e) => e.stopPropagation()}
                        data-ba-svc-view-link=""
                        className={`text-xs font-semibold hover:underline hidden sm:block ${lake ? 'text-lake-spruce' : 'text-forest-DEFAULT'}`}
                      >
                        View Page
                      </Link>
                      <svg data-ba-svc-chevron="" className={`w-4 h-4 transition-transform duration-300 ${openContract === contract.name ? 'rotate-180' : ''} ${lake ? 'text-lake-moss' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {/* Contract scope */}
                  <div className={`transition-all duration-400 ease-in-out ${openContract === contract.name ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
                    <div data-ba-svc-scope="" className={`p-5 grid gap-4 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
                      {contract.scope.map((cat) => (
                        <div key={cat.title}>
                          <h3 data-ba-svc-scope-title="" className={`font-semibold text-sm mb-2 ${lake ? 'text-lake-ink' : 'text-gray-900'}`}>{cat.title}</h3>
                          <ul className="space-y-1.5">
                            {cat.items.map((item, itemIndex) => (
                              <li key={`${cat.title}-${itemIndex}`} data-ba-svc-scope-item="" className={`flex items-start text-xs ${lake ? 'text-lake-mute' : 'text-gray-600'}`}>
                                <svg className={`w-3.5 h-3.5 mr-1.5 mt-0.5 flex-shrink-0 ${lake ? 'text-lake-spruce' : 'text-green-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                {typeof item === 'string' ? item : (
                                  <Link href={item.href} className="underline underline-offset-2 hover:decoration-current">
                                    {item.text}
                                  </Link>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
