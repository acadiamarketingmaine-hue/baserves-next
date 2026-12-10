'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Eyebrow, SectionActions } from '@/components/property/lakeside'
import Arrow from '@/components/property/lakeside/Arrow'
import VerifiedCredentialsBand from '@/components/VerifiedCredentialsBand'
import { buildPortfolio } from '@/lib/contract-portfolio'
import type { FinderState } from '@/lib/campsite-finder'
import { useBaV2 } from '@/lib/ba-preview'
import CountUp from './CountUp'

/** Phones only: each contract group opens with a real photo of a place in it. */
const GROUP_PHOTO: Record<string, { src: string; alt: string }> = {
  dot: { src: '/images/utah-welcome-sign-1600.jpg', alt: 'Welcome to Utah highway sign at a Utah DOT rest area managed by BA Services' },
  'national-forest': { src: '/images/clear-creek-overview.jpg', alt: 'Clear Creek Recreation Area lake in Bankhead National Forest, managed by BA Services' },
  'state-parks': { src: '/images/Meramec-State-Park-Overview-Image.jpg', alt: 'Meramec State Park in Missouri, managed by BA Services' },
  municipal: { src: '/images/long-lake/lake.jpg', alt: 'Long Lake at Long Lake Outdoor Center in Michigan, managed by BA Services' },
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'

/**
 * "Contract portfolio": the Active Contracts accordion lower on the page keeps
 * every contract folded away. This band puts the same ten contracts, and what
 * each group covers, in plain view for an agency or procurement reader. Same
 * job as the "Where we operate" cards and the named client wall on Aramark
 * Destinations and Guest Services, built from our own contracts.
 *
 * Every number is computed (see src/lib/contract-portfolio.ts): rest areas
 * from the Utah and Iowa data files (counted in page.tsx so the 28 rest-area
 * records stay out of the client bundle), recreation areas from the published
 * park list.
 */
export default function ContractPortfolio({
  states,
  restAreas,
}: {
  states: FinderState[]
  restAreas: { utah: number; iowa: number }
}) {
  const v2 = useBaV2()
  const portfolio = buildPortfolio({ states, utahRestAreas: restAreas.utah, iowaRestAreas: restAreas.iowa })

  if (v2) {
    return (
      <section
        id="contract-portfolio"
        data-ba-v2-section="contract-portfolio"
        className="py-20 md:py-24 lg:py-28"
        aria-labelledby="contract-portfolio-title"
      >
        <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
          {/* Phones only: the section opens with a real photo of a BA-managed public land */}
          <div className="relative mb-6 aspect-[16/10] w-full overflow-hidden bg-[#132218] md:hidden">
            <Image
              src="/images/services-hero.jpg"
              alt="Boat dock on a forested lake at a public recreation area managed by BA Services"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
            <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
              Contract Portfolio
            </p>
            <h2
              id="contract-portfolio-title"
              className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]"
            >
              Public Lands &amp; Highways We Manage
            </h2>
            <p className="mt-4 text-[17px] leading-[28px] text-[#343a36] md:text-[18px]">
              {portfolio.contracts} active contracts across {portfolio.states.length} states, in four kinds of
              partnership. Open any contract to see what we run.
            </p>
          </div>

          <div data-ba-ph-groups="" data-ba-ph-swipe="" className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {portfolio.groups.map((g) => (
              <article
                key={g.id}
                className="flex flex-col rounded-[5px] border border-[#d6dfd9] border-t-[3px] border-t-[#163822] bg-white/95 p-6 shadow-[0_10px_28px_rgba(12,26,18,0.06)]"
              >
                {GROUP_PHOTO[g.id] && (
                  <div data-ba-ph-group-photo="" className="relative aspect-[16/9] w-full overflow-hidden bg-[#132218] md:hidden">
                    <Image
                      src={GROUP_PHOTO[g.id].src}
                      alt={GROUP_PHOTO[g.id].alt}
                      fill
                      sizes="(max-width: 767px) 80vw, 1px"
                      className="object-cover"
                    />
                  </div>
                )}
                <span className="self-start text-[11px] font-bold uppercase tracking-[0.14em] text-[#163822]">
                  {g.badge}
                </span>
                <h3 className="mt-3 font-lake-serif text-[20px] font-semibold leading-snug text-lake-ink lg:min-h-[54px]">
                  {g.title}
                </h3>
                <p className="ba-poster-display mt-4 text-[48px] leading-none text-[#163822]">
                  <CountUp value={g.count} />
                </p>
                <p className="mt-2 text-sm text-lake-mute">
                  {g.count === 1 ? g.unit[0] : g.unit[1]}
                </p>

                <ul className="mt-5 border-b border-lake-line">
                  {g.contracts.map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        className={`group flex min-h-[44px] items-center justify-between gap-3 border-t border-lake-line py-2.5 text-[15px] leading-snug text-lake-ink transition-colors hover:text-[#163822] ${focusRing}`}
                      >
                        <span>
                          {c.name}
                          <span className="block text-xs text-lake-mute">{c.state}</span>
                        </span>
                        <Arrow className="h-4 w-4 shrink-0 text-[#163822] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <VerifiedCredentialsBand id="home-contracting-credentials" compact />

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <Link
              href="/contact?topic=partnership"
              className={`inline-flex min-h-[48px] items-center justify-center rounded-[5px] bg-[#163822] px-7 py-3 text-[13.5px] font-bold uppercase tracking-[0.11em] text-white transition-colors hover:bg-[#1f4e30] ${focusRing}`}
            >
              Partnership inquiries
            </Link>
            <Link
              href="/services"
              className={`group inline-flex min-h-[44px] items-center gap-2 border-b-2 border-[#163822] pb-1 text-[14.5px] font-bold uppercase tracking-[0.08em] text-[#163822] transition-colors hover:border-lake-ink hover:text-lake-ink ${focusRing}`}
            >
              <span>See what each contract covers</span>
              <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="contract-portfolio" className="bg-white py-16 md:py-20" aria-labelledby="contract-portfolio-title">
      <div className="container-custom px-6">
        <div className="text-center mb-10 md:mb-12">
          <Eyebrow label="Contract Portfolio" rule className="mb-4 flex flex-col items-center" />
          <h2 id="contract-portfolio-title" className="font-lake-serif headline-lg text-lake-ink mb-4">
            Public Lands &amp; Highways <span className="italic">We Manage</span>
          </h2>
          <p className="subheadline max-w-3xl mx-auto">
            {portfolio.contracts} active contracts across {portfolio.states.length} states, in four kinds of
            partnership. Open any contract to see what we run.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {portfolio.groups.map((g) => (
            <article key={g.id} className="flex flex-col rounded-2xl border border-lake-line bg-lake-paper p-6">
              <span className="self-start rounded-full border border-lake-line bg-lake-tint px-3 py-1 text-xs font-bold text-lake-ink">
                {g.badge}
              </span>
              <h3 className="mt-4 font-lake-serif text-[21px] leading-snug text-lake-ink lg:min-h-[58px]">{g.title}</h3>
              <p className="mt-5 font-lake-serif text-[56px] leading-none text-lake-spruce">
                <CountUp value={g.count} />
              </p>
              <p className="mt-2 text-sm text-lake-mute">
                {g.count === 1 ? g.unit[0] : g.unit[1]}
              </p>

              <ul className="mt-5 border-b border-lake-line">
                {g.contracts.map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      className={`group flex min-h-[44px] items-center justify-between gap-3 border-t border-lake-line py-2.5 text-[15px] leading-snug text-lake-ink hover:text-lake-spruce ${focusRing}`}
                    >
                      <span>
                        {c.name}
                        <span className="block text-xs text-lake-mute">{c.state}</span>
                      </span>
                      <Arrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <SectionActions
          className="mt-10"
          align="center"
          primary={{ label: 'Partnership inquiries', url: '/contact?topic=partnership', kind: 'internal' }}
          secondary={[{ label: 'See what each contract covers', url: '/services', kind: 'internal', style: 'link' }]}
        />
      </div>
    </section>
  )
}
