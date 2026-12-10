'use client'

import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useCallback, useState, type ReactNode } from 'react'
import { COLLECTION_LOGO, COLLECTION_TAGLINE, sisterGroups } from './collection-data'
import { footerLinks } from './footer-links'

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), { ssr: false })

const SERVICE_LINKS = [
  { name: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
  { name: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
  { name: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
  { name: 'Rest Area Cleaning & Upkeep', href: '/services/rest-area-cleaning-and-upkeep' },
  { name: 'Iowa DOT Rest Areas', href: '/services/iowa-dot' },
  { name: 'Utah DOT Rest Areas', href: '/services/utah-dot' },
]

const COMPANY_AND_SERVICE_LINKS = [
  { name: 'Home', href: '/' },
  ...footerLinks.company,
  { name: 'FAQ', href: '/faq' },
  { name: 'Planning Guides', href: '/guides/campground-reservation-planning' },
  { name: 'Partnership Inquiries', href: '/contact?topic=partnership' },
  ...SERVICE_LINKS,
]

type FooterGroupId = 'company' | 'experiences' | 'legal' | 'locations'

/**
 * One footer link group. At 768px and wider it is the plain section heading
 * with its links always shown (the desktop footer is unchanged). At 767px and
 * under the heading becomes a closed disclosure row that opens in place; the
 * links stay in the server HTML and in the DOM while the row is closed.
 */
function FooterGroup({
  id,
  title,
  open,
  onToggle,
  children,
}: {
  id: FooterGroupId
  title: string
  open: boolean
  onToggle: (id: FooterGroupId) => void
  children: ReactNode
}) {
  const panelId = `ba-footer-group-${id}`
  return (
    <div data-ba-fgroup={id} data-open={open ? '1' : '0'} className="border-b border-white/25 md:border-b-0">
      <h2 className="text-white md:border-b md:border-white/65 md:pb-3.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(id)}
          className="flex min-h-[56px] w-full items-center justify-between gap-4 py-2 text-left text-[15px] font-medium uppercase tracking-[0.08em] text-white transition-colors [@media(hover:hover)]:hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#c9a227] md:hidden"
        >
          <span>{title}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className={`h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3.5 6l4.5 4.5L12.5 6" />
          </svg>
        </button>
        <span className="hidden text-[18px] font-medium uppercase tracking-[0.06em] md:block lg:text-[20px]">
          {title}
        </span>
      </h2>
      <div id={panelId} className={open ? 'pb-5 md:block md:pb-0' : 'hidden md:block'}>
        {children}
      </div>
    </div>
  )
}
const upperLinkClass =
  'inline-flex min-h-[44px] items-center text-[13px] font-medium uppercase leading-[1.4] tracking-[0.05em] text-white/90 underline-offset-4 transition-colors hover:text-[#e0be4c] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] lg:min-h-0 lg:py-1 lg:text-[14px]'
const locationLinkClass =
  'inline-flex min-h-[44px] items-center text-[14px] font-medium leading-[1.35] text-white/95 underline-offset-4 transition-colors hover:text-[#e0be4c] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] lg:min-h-0 lg:py-1'
const locationChildClass =
  'inline-flex min-h-[44px] items-center text-[13px] leading-[1.35] text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] lg:min-h-0 lg:py-0.5'

/**
 * Unified BA Services company footer (v2) modeled on Delaware North's
 * architectural single-band footer: deep BA forest green, pure white wordmark,
 * left brand/address/map column, right 20px uppercase section headings with
 * full-width white rules, and a single clean bottom bar. Carries 100% of
 * company, service, experience, legal, and location links.
 */
export default function ParentFooter({
  phoneHref = 'tel:+12073077903',
  phoneDisplay = '+1 207 307-7903',
  email = 'andrew@baserves.com',
}: {
  phoneHref?: string
  phoneDisplay?: string
  email?: string
}) {
  const groups = sisterGroups()
  const year = new Date().getUTCFullYear()
  const [openGroups, setOpenGroups] = useState<Record<FooterGroupId, boolean>>({
    company: false,
    experiences: false,
    legal: false,
    locations: false,
  })
  const [mapEngine, setMapEngine] = useState<'google' | 'leaflet'>('google')
  const toggleGroup = (id: FooterGroupId) => setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  const handleMapEngineChange = useCallback((engine: 'google' | 'leaflet') => {
    setMapEngine(engine)
  }, [])

  return (
    <div data-ba-parent-footer="">
      <footer className="bg-[#163822] text-white">
        <div className="mx-auto max-w-[1320px] px-6 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] pt-12 md:py-16 lg:px-12 lg:py-24">
          <div className="flex flex-col gap-10 md:gap-12 lg:flex-row lg:gap-16">
            {/* Left Brand Column */}
            <div className="lg:w-[300px] lg:shrink-0">
              <Link
                href="/"
                aria-label="BA Services home"
                className="inline-block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Image
                  src={COLLECTION_LOGO.src}
                  alt={COLLECTION_LOGO.alt}
                  width={COLLECTION_LOGO.width}
                  height={COLLECTION_LOGO.height}
                  className="h-auto w-[155px] mix-blend-screen [filter:invert(1)_grayscale(1)_brightness(2.4)]"
                  unoptimized
                />
              </Link>

              <p className="mt-5 text-[14px] leading-[1.6] text-white/85">
                {COLLECTION_TAGLINE}
              </p>
              <p className="mt-3 text-[14px] leading-[1.6] text-white/80">
                From the rockbound coast of Maine to the salt flats of Utah, our managed sites offer well-kept facilities, unspoiled scenery, and seamless experiences for every visitor.
              </p>

              <address className="mt-6 space-y-1 text-[14px] not-italic leading-[1.6] text-white/85">
                <p className="font-medium text-white">BA Services, Inc.</p>
                <p>1257 Hammond Street</p>
                <p>Bangor, ME 04401</p>
                <p className="pt-2">
                  Phone:{' '}
                  <a
                    href={phoneHref}
                    className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-0"
                  >
                    {phoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-0"
                  >
                    {email}
                  </a>
                </p>
              </address>

              <div className="mt-6">
                <p className="inline-block border-y border-white/35 py-1.5 text-[11px] uppercase tracking-[0.2em] text-white/85">
                  Authorized Concessioner
                </p>
              </div>

              <div className="mt-6 w-full max-w-[240px]">
                <div className="aspect-[4/3] h-[180px] w-full overflow-hidden border border-white/25 bg-[#0f2918]">
                  <PropertyMap compact onEngineChange={handleMapEngineChange} />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] tracking-[0.04em] text-white/85">
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="inline-block h-2.5 w-2.5 border border-white/75 bg-[#1B5E20]" />
                    Recreation Areas
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="inline-block h-2.5 w-2.5 border border-white/75 bg-[#1565C0]" />
                    DOT Rest Areas
                  </span>
                </div>
                {mapEngine === 'leaflet' ? (
                  <p className="mt-1.5 text-[10px] leading-tight text-white/70">
                    <a
                      href="https://leafletjs.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-2 hover:text-white hover:underline"
                    >
                      Leaflet
                    </a>{' '}
                    &middot; &copy;{' '}
                    <a
                      href="https://www.openstreetmap.org/copyright"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-2 hover:text-white hover:underline"
                    >
                      OpenStreetMap
                    </a>{' '}
                    contributors
                  </p>
                ) : null}
              </div>
            </div>

            {/* Right Link Architecture */}
            <div className="min-w-0 flex-1 border-t border-white/25 md:space-y-12 md:border-t-0">
              {/* Top Tier: COMPANY & SERVICES | EXPERIENCES & LEGAL */}
              <div className="grid md:gap-10 lg:grid-cols-2 lg:gap-12">
                <FooterGroup id="company" title="Company" open={openGroups.company} onToggle={toggleGroup}>
                  {/* One column from 1024 to 1279px: two columns there are too narrow for "Landscaping & Groundskeeping". */}
                  <ul className="grid grid-cols-1 gap-x-6 md:mt-4 lg:gap-y-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {COMPANY_AND_SERVICE_LINKS.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className={upperLinkClass}>
                          {l.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </FooterGroup>

                <div className="md:space-y-10">
                  <FooterGroup id="experiences" title="Experiences" open={openGroups.experiences} onToggle={toggleGroup}>
                    <ul className="grid grid-cols-1 gap-x-6 md:mt-4 lg:gap-y-1.5 sm:grid-cols-2">
                      {footerLinks.experiences.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className={upperLinkClass}>
                            {l.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </FooterGroup>

                  <FooterGroup id="legal" title="Legal" open={openGroups.legal} onToggle={toggleGroup}>
                    <ul className="grid grid-cols-1 gap-x-6 md:mt-4 lg:gap-y-1.5 sm:grid-cols-2">
                      {footerLinks.legal.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className={upperLinkClass}>
                            {l.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </FooterGroup>
                </div>
              </div>

              {/* Second Tier: OUR LOCATIONS */}
              <FooterGroup id="locations" title="Our Locations" open={openGroups.locations} onToggle={toggleGroup}>
                <div className="grid gap-8 md:mt-5 sm:grid-cols-2 lg:grid-cols-3">
                  {groups.map((g) => (
                    <div key={g.title}>
                      <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#e0be4c]">
                        {g.title}
                      </h3>
                      <ul className="mt-2.5 lg:space-y-1">
                        {g.properties.map((p) => (
                          <li key={p.href}>
                            <Link href={p.href} className={locationLinkClass}>
                              {p.name}
                            </Link>
                            {p.children && (
                              <ul className="mb-1.5 ml-0.5 mt-0.5 border-l border-white/20 pl-3 lg:space-y-0.5">
                                {p.children.map((c) => (
                                  <li key={c.href}>
                                    <Link href={c.href} className={locationChildClass}>
                                      {c.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <p className="mt-5">
                  <Link
                    href="/experiences"
                    className="inline-flex min-h-[44px] items-center text-[13px] font-semibold uppercase tracking-[0.08em] text-white underline underline-offset-4 transition-colors hover:text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-0 lg:py-1"
                  >
                    View All Locations
                  </Link>
                </p>
              </FooterGroup>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-10 md:mt-14 md:border-t md:border-white/20 md:pt-8">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <p className="text-[14px] text-white/80">
                &copy; {year} BA Services. All rights reserved.
              </p>
              {/* Card-brand acceptance marks — Bar Harbor Bank card-brand review */}
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 48 32" className="h-6" aria-label="Mastercard"><rect width="48" height="32" rx="4" fill="#252525"/><circle cx="19" cy="16" r="8" fill="#EB001B"/><circle cx="29" cy="16" r="8" fill="#F79E1B"/><path d="M24 10.3a8 8 0 010 11.4 8 8 0 000-11.4z" fill="#FF5F00"/></svg>
                <svg viewBox="0 0 48 32" className="h-6" aria-label="American Express"><rect width="48" height="32" rx="4" fill="#006FCF"/><text x="24" y="18" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial">AMEX</text></svg>
                <svg viewBox="0 0 48 32" className="h-6" aria-label="Discover"><rect width="48" height="32" rx="4" fill="#FF6600"/><text x="24" y="18" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="bold" fontFamily="Arial">DISCOVER</text></svg>
              </div>
            </div>
            <div className="mt-5 text-center">
              <a
                href="https://acadiamarketingmaine.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 transition-colors hover:text-white"
                style={{ fontSize: '5px' }}
              >
                Website by Acadia Marketing of Maine
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
