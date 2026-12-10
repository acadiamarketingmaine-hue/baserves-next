'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import Arrow from '@/components/property/lakeside/Arrow'
import { externalProps, eyebrow as eyebrowClass, h3, textLink } from '@/components/property/lakeside'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import '@/components/property/lakeside/hubs-phone.css'

export interface StateDestination {
  name: string
  meta: string
  description: string
  image: string
  href: string
  book: Cta
  ctaLabel?: string
}

export interface StateGroup {
  code: string
  name: string
  summary: string
  /** Hub page for this state (/states/<slug>) when it has one. */
  href?: string
  destinations: StateDestination[]
}

export default function StatesDirectoryClient({ groups }: { groups: StateGroup[] }) {
  const [selected, setSelected] = useState<string>('ALL')

  // Deep links such as /states#state-me open with that state already filtered.
  useEffect(() => {
    const apply = () => {
      const code = window.location.hash.match(/^#state-([a-z]{2})$/)?.[1]?.toUpperCase()
      if (code && groups.some((g) => g.code === code)) {
        setSelected(code)
        requestAnimationFrame(() => document.getElementById(`state-${code.toLowerCase()}`)?.scrollIntoView())
      }
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [groups])

  const visibleGroups = selected === 'ALL' ? groups : groups.filter((g) => g.code === selected)

  return (
    <div data-ba-states-dir="">
      {/* Instant State Filter Bar */}
      <div
        role="group"
        aria-label="Filter parks and facilities by state"
        data-ba-states-filters=""
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => setSelected('ALL')}
          aria-pressed={selected === 'ALL'}
          data-ba-states-filter-btn=""
          className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce ${
            selected === 'ALL'
              ? 'bg-lake-spruce text-lake-paper'
              : 'border border-lake-line bg-lake-paper text-lake-ink hover:border-lake-spruce hover:text-lake-spruce'
          }`}
        >
          All 9 States
        </button>
        {groups.map((g) => {
          const active = selected === g.code
          return (
            <button
              key={g.code}
              type="button"
              onClick={() => setSelected(g.code)}
              aria-pressed={active}
              data-ba-states-filter-btn=""
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce ${
                active
                  ? 'bg-lake-spruce text-lake-paper'
                  : 'border border-lake-line bg-lake-paper text-lake-ink hover:border-lake-spruce hover:text-lake-spruce'
              }`}
            >
              <span>{g.name}</span>
              <span
                data-ba-states-count=""
                className={`text-[12px] ${
                  active ? 'text-lake-paper/80' : 'text-lake-mute'
                }`}
              >
                ({g.destinations.length})
              </span>
            </button>
          )
        })}
      </div>

      {/* State Sections */}
      <ShowAllList key={selected} total={visibleGroups.length} visible={4} noun="states">
      <div data-ba-state-groups="" className="mt-10 space-y-14">
        {visibleGroups.map((group) => {
          const grid = (
            <ul data-ba-state-grid="" className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {group.destinations.map((dest) => {
                const hasRealBooking = dest.book.kind === 'booking' && Boolean(dest.book.url) && dest.book.url !== dest.href
                return (
                <li key={dest.href} data-ba-state-card="" className="lk-card flex flex-col">
                  <Link
                    href={dest.href}
                    data-ba-state-media=""
                    className="lk-zoom relative block aspect-[3/2] overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                  >
                    <Image
                      src={dest.image}
                      alt={dest.name}
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                      className="object-cover"
                    />
                  </Link>
                  <div data-ba-state-content="" className="flex flex-1 flex-col">
                    <span data-ba-v2-only="" data-ba-state-badge="" aria-hidden="true">
                      <ActionSymbol href={hasRealBooking ? dest.book.url : dest.href} className="h-4 w-4 shrink-0" />
                    </span>
                    <p data-ba-state-meta="" className={`${eyebrowClass} mt-5 text-lake-moss`}>{dest.meta}</p>
                    <h3 data-ba-state-card-title="" className="mt-2 font-serif text-[22px] font-medium leading-[1.25] tracking-[-0.01em] text-lake-ink">
                      <Link
                        href={dest.href}
                        className="hover:underline hover:decoration-lake-line hover:underline-offset-4"
                      >
                        {dest.name}
                      </Link>
                    </h3>
                    <div data-ba-state-reveal="">
                      <div data-ba-state-reveal-inner="">
                        <p data-ba-state-card-body="" className="mt-2.5 text-[15px] leading-[1.6] text-lake-mute">
                          {dest.description}
                        </p>
                        <div data-ba-state-card-actions="" className="mt-4 flex flex-wrap items-center gap-3 pt-1">
                          {hasRealBooking && (
                            <a
                              href={dest.book.url}
                              {...externalProps(dest.book.url)}
                              aria-label={`Book ${dest.name}`}
                              data-ba-state-reserve=""
                              className="ba-cta-gravy inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lake-spruce px-5 text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                            >
                              <ModalBookingLabel href={dest.book.url} fallback="Reserve" variant="book" />
                              <ActionSymbol href={dest.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
                            </a>
                          )}
                          <Link href={dest.href} data-ba-state-explore="" className={`ba-link-gravy ${textLink} min-h-[44px]`}>
                            <span className="ba-link-text">
                              {dest.ctaLabel ?? `Explore ${hasRealBooking ? '' : 'this destination'}`.trim()}
                            </span>
                            <ActionSymbol href={dest.href} v2Only className="h-4 w-4 shrink-0" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
                )
              })}
            </ul>
          )
          return (
          <div
            key={group.code}
            id={`state-${group.code.toLowerCase()}`}
            data-ba-state-group=""
            className="scroll-mt-28 border-t border-lake-line pt-10 first:border-t-0 first:pt-0"
          >
            <div data-ba-state-group-head="" className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 data-ba-state-heading="" className={`${h3} text-lake-ink`}>
                {group.href ? (
                  <Link
                    href={group.href}
                    className="underline decoration-lake-line decoration-1 underline-offset-[8px] transition-colors hover:decoration-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                  >
                    {group.name}
                  </Link>
                ) : (
                  group.name
                )}
              </h2>
              <p data-ba-state-summary="" className="text-[14px] font-medium text-lake-moss">{group.summary}</p>
            </div>
            {group.href && (
              <p className="mt-3">
                <Link
                  href={group.href}
                  data-ba-state-hub-link=""
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-medium text-lake-spruce underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  All {group.name} parks &amp; campgrounds
                  <Arrow className="h-4 w-4" />
                </Link>
              </p>
            )}

            {group.destinations.length > 1 ? (
              <PhoneSwipe count={group.destinations.length} label={`${group.name} parks`}>
                {grid}
              </PhoneSwipe>
            ) : (
              grid
            )}
          </div>
          )
        })}
      </div>
      </ShowAllList>
    </div>
  )
}
