'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import Navigation from '@/components/Navigation'
import { useBaV2 } from '@/lib/ba-preview'
import { frame } from '@/components/property/lakeside'
import { ALLEGHENY_BRAND, ALLEGHENY_CONTACT, ALLEGHENY_FOOTER_CONTACT, ALLEGHENY_NAV } from './AlleghenyPassFacts'

/**
 * Switches Allegheny National Forest pages to the unified BA Services v2
 * company header while keeping PropertyHeader intact for ?v=1.
 */
export function AlleghenyHeaderGate({
  ctaUrl,
  children,
}: {
  ctaUrl: string
  children: ReactNode
}) {
  const v2 = useBaV2()
  if (!v2) return <>{children}</>
  return (
    <Navigation
      ctaLabel="Buy the Pass"
      ctaHref={ctaUrl}
      phoneHref={ALLEGHENY_CONTACT.phoneHref}
      phoneDisplay={ALLEGHENY_CONTACT.phoneDisplay}
    />
  )
}

/**
 * Switches Allegheny National Forest pages to the unified BA Services v2
 * company footer while preserving the Allegheny Recreation Services wordmark,
 * property contact details, and section jump links in a clean architectural
 * band directly above the company footer. ?v=1 stays untouched.
 */
export function AlleghenyFooterGate({
  ctaUrl,
  ctaExternal = false,
  companyFooter,
  children,
}: {
  ctaUrl: string
  ctaExternal?: boolean
  companyFooter: ReactNode
  children: ReactNode
}) {
  const v2 = useBaV2()
  if (!v2) return <>{children}</>
  const year = new Date().getUTCFullYear()

  return (
    <>
      <section
        data-ba-allegheny-strip=""
        aria-label="Allegheny Recreation Services contact and navigation"
        className="border-t border-[#d7ddd9] bg-[#f5f6f5] py-12 md:py-14"
      >
        <div className={`${frame} grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12`}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
            <Link
              href={ALLEGHENY_BRAND.href}
              aria-label={`${ALLEGHENY_BRAND.name} home`}
              className="inline-flex w-fit shrink-0 items-center border border-[#d7ddd9] bg-[#fffff7] p-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
            >
              <Image
                src={ALLEGHENY_BRAND.logo.src}
                alt={ALLEGHENY_BRAND.logo.alt}
                width={ALLEGHENY_BRAND.logo.width}
                height={ALLEGHENY_BRAND.logo.height}
                unoptimized
                className="h-[60px] w-auto"
              />
            </Link>

            <div className="space-y-1.5">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#163822]">
                Contact info
              </h2>
              <p className="text-[18px] font-medium text-[#163822]">{ALLEGHENY_FOOTER_CONTACT.name}</p>
              <p className="text-[14.5px] leading-[1.6] text-[#4a544e]">
                {ALLEGHENY_FOOTER_CONTACT.lines?.join(', ')}
              </p>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[14.5px] text-[#323234]">
                <span>
                  Phone:{' '}
                  <a
                    href={ALLEGHENY_FOOTER_CONTACT.phoneHref}
                    className="font-medium text-[#163822] underline decoration-[#163822]/50 underline-offset-4 hover:decoration-[#163822]"
                  >
                    {ALLEGHENY_FOOTER_CONTACT.phoneDisplay}
                  </a>
                </span>
                <a
                  href={`mailto:${ALLEGHENY_FOOTER_CONTACT.email}`}
                  className="font-medium text-[#163822] underline decoration-[#163822]/50 underline-offset-4 hover:decoration-[#163822]"
                >
                  {ALLEGHENY_FOOTER_CONTACT.email}
                </a>
                <span className="text-[13px] text-[#5a625b]">Copyright {year}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <nav aria-label={`${ALLEGHENY_BRAND.name} sections`}>
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {ALLEGHENY_NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] items-center text-[13px] font-semibold uppercase tracking-[0.08em] text-[#163822] underline decoration-[#163822] decoration-2 underline-offset-[6px] hover:text-[#0f2918]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {ctaExternal ? (
              <a
                href={ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-fit items-center justify-center bg-[#163822] px-6 text-[13px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                Buy the Pass
              </a>
            ) : (
              <Link
                href={ctaUrl}
                className="inline-flex min-h-[48px] w-fit items-center justify-center bg-[#163822] px-6 text-[13px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                Buy the Pass
              </Link>
            )}
          </div>
        </div>
      </section>
      {companyFooter}
    </>
  )
}
