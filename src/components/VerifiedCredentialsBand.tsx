'use client'

import Link from 'next/link'
import Arrow from '@/components/property/lakeside/Arrow'
import { useBaV2 } from '@/lib/ba-preview'

type CredentialEntry = {
  id: string
  category: string
  headline: string
  detail: string
  registry: string
}

const PRIMARY_CREDENTIALS: CredentialEntry[] = [
  {
    id: 'sam-gov',
    category: 'Federal Contractor Registration',
    headline: 'SAM.gov Active — UEI\u00A0NKUFP2QR89N9 | CAGE\u00A083WK3',
    detail:
      'Active federal entity registration for BA Services, Inc. (1257 Hammond St, Bangor, ME 04401; established 2017).',
    registry: 'SAM.gov & U.S. SBA Small Business Search',
  },
  {
    id: 'sba-small-business',
    category: 'Small Business Status',
    headline: 'SBA-Verified Small Business — NAICS\u00A0721211\u00A0&\u00A0561210',
    detail:
      'Primary NAICS 721211 (RV Parks & Campgrounds) & 561210 (Facilities Support), verified small across 8 registered federal NAICS codes.',
    registry: 'U.S. SBA Small Business Search',
  },
]

const OPERATIONAL_CREDENTIALS: CredentialEntry[] = [
  {
    id: 'usfs-concessionaire',
    category: 'National Forest Operations',
    headline: 'USDA Forest Service Campground Concessionaire',
    detail:
      'Bankhead (AL), Hoosier (IN) & Monongahela (WV) National Forests across seven named Recreation.gov campground listings.',
    registry: 'Recreation.gov Facility Registry',
  },
  {
    id: 'state-corporate-standing',
    category: 'State Park & Corporate Standing',
    headline: 'Missouri State Parks Concession Operator',
    detail:
      'Registered Campground Management Corp (ME & RI) — Maine domestic corporation registered in Rhode Island and active Missouri State Parks operator.',
    registry: 'Missouri DNR & RI Secretary of State',
  },
  {
    id: 'federal-track-record',
    category: 'Federal Track Record',
    headline: '$2.5M+ Completed Federal Delivery Orders',
    detail:
      'Completed Federal Facility & Recreation Delivery Orders (U.S. Army Corps of Engineers, 2015–2024; 69 completed awards).',
    registry: 'USAspending.gov Award Records',
  },
]

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'

/**
 * Architectural Delaware North v2 ledger displaying BA Services' 100%
 * government-registry verified Tier A federal and state credentials.
 * Renders in v2 (the live default) and returns null under ?v=1 so legacy
 * comparison mode remains untouched.
 */
export default function VerifiedCredentialsBand({
  id = 'verified-credentials',
  tone = 'white',
}: {
  id?: string
  tone?: 'white' | 'tint'
}) {
  const v2 = useBaV2()
  if (!v2) return null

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
            Verified Registrations &amp; Credentials
          </p>
          <h2
            id={`${id}-title`}
            className="mb-5 font-lake-serif text-[36px] font-light leading-[40px] tracking-[-0.02em] text-[#163822] md:text-[45px] md:leading-[50px]"
          >
            Public-Record Federal &amp; State Standing
          </h2>
          <p className="border-l-2 border-[#163822] pl-5 text-[17px] font-medium leading-[27px] text-[#1c2520] md:text-[19px] md:leading-[28px]">
            Every registration, classification, and contract milestone below is documented in
            official federal and state public registries for BA Services, Inc.
          </p>
        </div>

        <div className="rounded-none border border-[#d7ddd9] border-t-2 border-t-[#163822] bg-white">
          {/* Primary federal standing row — 2 wide hairline columns */}
          <div className="grid grid-cols-1 divide-y divide-[#d7ddd9] md:grid-cols-2 md:divide-x md:divide-y-0">
            {PRIMARY_CREDENTIALS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between p-6 md:p-8 lg:p-9"
              >
                <div>
                  <h3 className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.14em] text-[#163822]">
                    {item.category}
                  </h3>
                  <p className="mt-3 font-lake-serif text-[20px] font-medium leading-[1.3] tracking-[-0.01em] text-[#1c2520] tabular-nums lg:text-[21px]">
                    {item.headline}
                  </p>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#323234]">
                    {item.detail}
                  </p>
                </div>
                <p className="mt-6 border-t border-[#d7ddd9] pt-3 text-[12px] font-medium tracking-[0.04em] text-[#4a544e]">
                  Source: {item.registry}
                </p>
              </article>
            ))}
          </div>

          {/* Operational standing & federal track record row — 3 equal hairline columns */}
          <div className="grid grid-cols-1 divide-y divide-[#d7ddd9] border-t border-[#d7ddd9] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {OPERATIONAL_CREDENTIALS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between p-6 md:p-8"
              >
                <div>
                  <h3 className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.14em] text-[#163822]">
                    {item.category}
                  </h3>
                  <p className="mt-3 font-lake-serif text-[19px] font-medium leading-[1.32] tracking-[-0.01em] text-[#1c2520] tabular-nums md:text-[20px]">
                    {item.headline}
                  </p>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#323234]">
                    {item.detail}
                  </p>
                </div>
                <p className="mt-6 border-t border-[#d7ddd9] pt-3 text-[12px] font-medium tracking-[0.04em] text-[#4a544e]">
                  Source: {item.registry}
                </p>
              </article>
            ))}
          </div>

          {/* Architectural ledger footer strip */}
          <div className="flex flex-col gap-4 border-t border-[#d7ddd9] bg-[#f5f6f5] px-6 py-5 sm:flex-row sm:items-center sm:justify-between md:px-8 lg:px-9">
            <p className="max-w-2xl text-[13.5px] leading-[1.55] text-[#4a544e]">
              Contracting agencies are named in plain text strictly to identify operational scope.
              Full capability packages and agency references are available upon request.
            </p>
            <Link
              href="/contact?topic=partnership"
              className={`group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-none text-[13.5px] font-semibold uppercase tracking-[0.08em] text-[#163822] underline decoration-[#163822] decoration-2 underline-offset-[6px] transition-colors hover:text-[#0f2918] ${focusRing}`}
            >
              <span>Request Capability Info</span>
              <Arrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
