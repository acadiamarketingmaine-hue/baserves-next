'use client'

import Link from 'next/link'
import { Eyebrow, SectionActions } from '@/components/property/lakeside'
import Arrow from '@/components/property/lakeside/Arrow'
import { buildPortfolio } from '@/lib/contract-portfolio'
import type { FinderState } from '@/lib/campsite-finder'
import { useBaV2 } from '@/lib/ba-preview'
import CountUp from './CountUp'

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
        className="border-b border-[#d7ddd9] bg-[#f5f6f5] py-16 md:py-20"
        aria-labelledby="contract-portfolio-title"
      >
        <div className="mx-auto max-w-[1290px] px-6">
          <div className="mb-10 max-w-3xl md:mb-12">
            <p className="mb-3 text-[14px] font-medium uppercase leading-[18px] tracking-[0.14em] text-[#163822]">
              Contract Portfolio
            </p>
            <h2
              id="contract-portfolio-title"
              className="mb-5 font-lake-serif text-[40px] font-light leading-[44px] tracking-[-0.02em] text-[#163822] md:text-[45px] md:leading-[50px]"
            >
              Public Lands &amp; Highways We Manage
            </h2>
            <p className="border-l-2 border-[#163822] pl-5 text-[18px] font-medium leading-[28px] text-lake-ink md:text-[20px]">
              {portfolio.contracts} active contracts across {portfolio.states.length} states, in four kinds of
              partnership. Open any contract to see what we run.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {portfolio.groups.map((g) => (
              <article
                key={g.id}
                className="flex flex-col rounded-none border border-lake-line border-t-2 border-t-[#163822] bg-white p-6"
              >
                <span className="self-start text-[11px] font-semibold uppercase tracking-[0.14em] text-[#163822]">
                  {g.badge}
                </span>
                <h3 className="mt-3 font-lake-serif text-[21px] leading-snug text-lake-ink lg:min-h-[54px]">
                  {g.title}
                </h3>
                <p className="mt-4 font-lake-serif text-[56px] font-light leading-none text-[#163822]">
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

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              href="/contact?topic=partnership"
              className={`inline-flex min-h-[44px] items-center justify-center rounded-none bg-[#163822] px-7 py-3 text-[14px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#1f4e30] ${focusRing}`}
            >
              Partnership inquiries
            </Link>
            <Link
              href="/services"
              className={`group inline-flex min-h-[44px] items-center gap-2 rounded-none border-b-2 border-[#163822] pb-1 text-[15px] font-medium uppercase tracking-[0.08em] text-[#163822] transition-colors hover:border-lake-ink hover:text-lake-ink ${focusRing}`}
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
