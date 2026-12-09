'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { frame } from '@/components/property/lakeside'
import { COLLECTION_NAME, COLLECTION_TAGLINE, sisterGroups } from './collection-data'
import { footerLinks } from './footer-links'
import UtilityLinks from './UtilityLinks'
import CollectionBand from './CollectionBand'

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), { ssr: false })

const SERVICE_LINKS = [
  { name: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
  { name: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
  { name: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
  { name: 'Rest Area Cleaning & Upkeep', href: '/services/rest-area-cleaning-and-upkeep' },
  { name: 'Iowa DOT Rest Areas', href: '/services/iowa-dot' },
  { name: 'Utah DOT Rest Areas', href: '/services/utah-dot' },
]

const linkClass =
  'inline-flex min-h-[44px] items-center text-[15px] text-white/80 underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-0 lg:py-1.5'
const childClass =
  'inline-flex min-h-[44px] items-center pl-4 text-[14px] text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-0 lg:py-1'
const headingClass = 'text-[13px] font-semibold uppercase tracking-[0.1em]'

/**
 * The BA Services (parent) end of the page, as a collection: the utility link
 * row, the white collection band (logo, tagline, divider, every property), and
 * the dark footer with BA contact info, the "BA SERVICES | tagline" line, the
 * properties grouped in lists, every link the current footer carries, and
 * "Authorized Concessioner" as text.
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
  return (
    <div data-ba-parent-footer="">
      <UtilityLinks />
      <CollectionBand />
      <footer className="bg-lake-ink text-white">
        <div className={`${frame} grid gap-12 py-14 md:py-16 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)_minmax(0,170px)]`}>
          <div>
            <h2 className="text-[15px] font-medium uppercase tracking-[0.1em]">Contact info</h2>
            <address className="mt-5 space-y-1 text-[15px] not-italic leading-[1.6] text-white/85">
              <p className="uppercase">BA Services, Inc.</p>
              <p>1257 Hammond Street</p>
              <p>Bangor, ME 04401</p>
              <p className="pt-3">
                Phone:{' '}
                <a href={phoneHref} className="underline-offset-4 hover:underline">
                  {phoneDisplay}
                </a>
              </p>
              <p>
                <a href={`mailto:${email}`} className="underline-offset-4 hover:underline">
                  {email}
                </a>
              </p>
              <p className="pt-3">Copyright {new Date().getFullYear()}</p>
              <p>All Rights Reserved</p>
            </address>
            <div className="mt-8 aspect-square w-full max-w-[220px] overflow-hidden opacity-70">
              <PropertyMap />
            </div>
          </div>

          <div>
            <p className="text-[15px] font-medium uppercase tracking-[0.06em]">
              {COLLECTION_NAME} <span aria-hidden="true">|</span> <span className="normal-case tracking-normal text-white/85">{COLLECTION_TAGLINE}</span>
            </p>
            {/* The current footer's own sentence, kept word for word. */}
            <p className="mt-4 max-w-[640px] text-[15px] leading-[1.6] text-white/70">
              From the rockbound coast of Maine to the salt flats of Utah, our managed sites offer well-kept facilities, unspoiled scenery, and seamless experiences for every visitor.
            </p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
              {groups.map((g) => (
                <div key={g.title}>
                  <h3 className={headingClass}>{g.title}</h3>
                  <ul className="mt-3">
                    {g.properties.map((p) => (
                      <li key={p.href}>
                        <Link href={p.href} className={linkClass}>
                          {p.name}
                        </Link>
                        {p.children && (
                          <ul>
                            {p.children.map((c) => (
                              <li key={c.href}>
                                <Link href={c.href} className={childClass}>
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
            <p className="mt-6">
              <Link href="/experiences" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold uppercase tracking-[0.08em] text-white underline underline-offset-4 lg:min-h-0 lg:py-1.5">
                View All Locations
              </Link>
            </p>

          </div>

          <div className="lg:text-right">
            <p className="inline-block border-y border-white/40 py-2 font-lake-serif text-[13px] uppercase tracking-[0.2em] text-white/90">
              Authorized
              <br />
              Concessioner
            </p>
          </div>
        </div>

        <div className={`${frame} pb-14`}>
            <div className="grid gap-8 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className={headingClass}>Experiences</h3>
              <ul className="mt-3">
                {footerLinks.experiences.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={headingClass}>Services</h3>
              <ul className="mt-3">
                {SERVICE_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={headingClass}>Company</h3>
              <ul className="mt-3">
                {footerLinks.company.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={headingClass}>Legal</h3>
              <ul className="mt-3">
                {footerLinks.legal.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkClass}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className={`${frame} flex flex-col items-center justify-between gap-4 py-6 md:flex-row`}>
            <p className="text-sm text-white/70">&copy; {new Date().getUTCFullYear()} BA Services. All rights reserved.</p>
            {/* Card-brand acceptance marks — Bar Harbor Bank card-brand review */}
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 48 32" className="h-6" aria-label="Mastercard"><rect width="48" height="32" rx="4" fill="#252525"/><circle cx="19" cy="16" r="8" fill="#EB001B"/><circle cx="29" cy="16" r="8" fill="#F79E1B"/><path d="M24 10.3a8 8 0 010 11.4 8 8 0 000-11.4z" fill="#FF5F00"/></svg>
              <svg viewBox="0 0 48 32" className="h-6" aria-label="American Express"><rect width="48" height="32" rx="4" fill="#006FCF"/><text x="24" y="18" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial">AMEX</text></svg>
              <svg viewBox="0 0 48 32" className="h-6" aria-label="Discover"><rect width="48" height="32" rx="4" fill="#FF6600"/><text x="24" y="18" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="bold" fontFamily="Arial">DISCOVER</text></svg>
            </div>
          </div>
          <div className="pb-4 text-center">
            <a href="https://acadiamarketingmaine.com" target="_blank" rel="noopener noreferrer" className="text-white/70 transition-colors hover:text-white" style={{ fontSize: '5px' }}>
              Website by Acadia Marketing of Maine
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
