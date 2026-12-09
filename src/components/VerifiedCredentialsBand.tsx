'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Arrow from '@/components/property/lakeside/Arrow'
import { useBaV2 } from '@/lib/ba-preview'

type PartnershipPillar = {
  id: string
  category: string
  headline: string
  detail: string
  footprint: string
}

const PARTNERSHIP_PILLARS: PartnershipPillar[] = [
  {
    id: 'national-forests',
    category: 'National Forest Concessions',
    headline: 'Campgrounds, Lodges, Beaches & Day-Use Areas',
    detail:
      'We operate multi-site recreation complexes under U.S. Forest Service special-use permits across the Allegheny (PA), Bankhead (AL), Hoosier (IN), Monongahela (WV), and Ozark–St. Francis (AR) National Forests — covering gatehouse staffing, seasonal opening and winterization, bathhouse sanitation, and Recreation.gov field operations.',
    footprint: 'PA · AL · IN · WV · AR',
  },
  {
    id: 'state-municipal-parks',
    category: 'State & Municipal Park Operations',
    headline: 'Cabins, Campgrounds, Watercraft & Camp Centers',
    detail:
      'We run full-service lodging, retail, watercraft, group retreat, and campground concessions in partnership with Missouri State Parks (Meramec & Washington State Parks), Michigan DNR (Chief Noonday & Long Lake Outdoor Centers at Yankee Springs), Rhode Island DEM (Burlingame State Park), and the Town of Fryeburg, Maine (Canal Bridge Campground).',
    footprint: 'MO · MI · RI · ME',
  },
  {
    id: 'rest-areas-facilities',
    category: 'Highway Rest Areas & Public Facilities',
    headline: 'Year-Round 24/7 Facility & Grounds Management',
    detail:
      'Headquartered in Bangor, Maine, our facilities division staffs and maintains MaineDOT highway welcome centers and interstate rest areas 365 days a year, backed by decades of federal and state public-works maintenance, HVAC and plumbing inspections, and groundskeeping execution.',
    footprint: '24/7 Year-Round Operations',
  },
]

const CONTRACTING_SPECS = [
  { label: 'Entity', value: 'BA Services, Inc. (Bangor, ME)' },
  { label: 'SAM.gov', value: 'UEI\u00A0NKUFP2QR89N9 · CAGE\u00A083WK3' },
  { label: 'Classification', value: 'SBA Small Business' },
  { label: 'Primary NAICS', value: '721211 & 561210' },
]

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'

const focusRingLight =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]'

/**
 * First-person agency partnerships & contracting profile band (v2 only).
 * On /about: emphasizes BA's 10-state public-land operating portfolio with a
 * clean jump link to /services#verified-credentials for RFP reviewers.
 * On /services: adds a compact Procurement & RFP Quick Reference bar for
 * contracting officers alongside the capability statement CTA.
 * Returns null under ?v=1 so legacy comparison mode remains untouched.
 */
export default function VerifiedCredentialsBand({
  id = 'verified-credentials',
  tone = 'white',
  variant,
}: {
  id?: string
  tone?: 'white' | 'tint'
  variant?: 'about' | 'services'
}) {
  const v2 = useBaV2()
  const pathname = usePathname()
  if (!v2) return null

  const resolvedVariant: 'about' | 'services' =
    variant ?? (pathname?.startsWith('/about') ? 'about' : 'services')
  const isAbout = resolvedVariant === 'about'

  const surfaceClass =
    tone === 'tint'
      ? 'border-y border-[#d7ddd9] bg-[#f5f6f5]'
      : 'border-y border-[#d7ddd9] bg-white'

  return (
    <section
      id={id}
      data-ba-v2-section="verified-credentials"
      className={`${surfaceClass} scroll-mt-28 py-16 md:py-20`}
      aria-labelledby={`${id}-title`}
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mb-10 max-w-3xl md:mb-12">
          <p className="mb-3 text-[14px] font-medium uppercase leading-[18px] tracking-[0.14em] text-[#163822]">
            {isAbout ? 'Public-Land Partnerships' : 'Agency Partnerships & Contracting'}
          </p>
          <h2
            id={`${id}-title`}
            className="mb-5 text-[36px] font-light leading-[40px] tracking-[-0.02em] text-[#163822] md:text-[45px] md:leading-[50px]"
          >
            {isAbout
              ? 'Trusted by Federal, State & Municipal Land Managers Across 10 States'
              : 'Built for Federal, State & Municipal Operations'}
          </h2>
          <p className="border-l-2 border-[#163822] pl-5 text-[17px] font-medium leading-[27px] text-[#1c2520] md:text-[19px] md:leading-[28px]">
            {isAbout
              ? 'From National Forest campgrounds and lakeside cabin resorts to year-round interstate welcome centers, our on-site teams manage daily hospitality, fee collection, and facility upkeep on behalf of public agencies.'
              : 'We mobilize local crews, accountable site managers, and documented inspection routines for public recreation concessions and 24/7 transportation facilities.'}
          </p>
        </div>

        <div className="rounded-none border border-[#d7ddd9] border-t-2 border-t-[#163822] bg-white">
          {/* 3-pillar first-person operational portfolio */}
          <div className="grid grid-cols-1 divide-y divide-[#d7ddd9] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {PARTNERSHIP_PILLARS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between p-6 md:p-8"
              >
                <div>
                  <h3 className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.14em] text-[#163822]">
                    {item.category}
                  </h3>
                  <p className="mt-3 text-[20px] font-medium leading-[1.3] tracking-[-0.01em] text-[#1c2520]">
                    {item.headline}
                  </p>
                  <p className="mt-3 text-[15px] leading-[1.65] text-[#323234]">
                    {item.detail}
                  </p>
                </div>
                <p className="mt-6 border-t border-[#d7ddd9] pt-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#163822]">
                  {item.footprint}
                </p>
              </article>
            ))}
          </div>

          {isAbout ? (
            /* Clean partner jump-strip on /about (no bureaucratic code dump on company story page) */
            <div className="flex flex-col gap-4 border-t border-[#d7ddd9] bg-[#f5f6f5] px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8 lg:px-9">
              <p className="max-w-2xl text-[14.5px] leading-[1.55] text-[#323234]">
                Evaluating BA Services for an upcoming concession permit or facilities contract?
              </p>
              <Link
                href="/services#verified-credentials"
                className={`group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-none text-[13.5px] font-semibold uppercase tracking-[0.08em] text-[#163822] underline decoration-[#163822] decoration-2 underline-offset-[6px] transition-colors hover:text-[#0f2918] ${focusRing}`}
              >
                <span>View Contracting &amp; RFP Profile</span>
                <Arrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </Link>
            </div>
          ) : (
            /* Executive Procurement & RFP Quick Reference bar on /services */
            <div className="border-t border-[#163822] bg-[#163822] px-6 py-6 text-white md:px-8 lg:px-9">
              <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e0be4c]">
                    Contracting Quick Reference
                  </p>
                  <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                    {CONTRACTING_SPECS.map((spec) => (
                      <div key={spec.label} className="min-w-0">
                        <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/65">
                          {spec.label}
                        </dt>
                        <dd className="mt-0.5 text-[14px] font-medium leading-[1.35] text-white tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <Link
                  href="/contact?topic=partnership"
                  className={`group inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-[2px] bg-[#c9a227] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#121a15] shadow-[0_4px_0_#967515] transition-all hover:-translate-y-0.5 hover:bg-[#d8b136] active:translate-y-0 motion-reduce:transition-none ${focusRingLight}`}
                >
                  <span>Request Capability Statement</span>
                  <Arrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
