'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import Arrow from '@/components/property/lakeside/Arrow'
import { externalProps, eyebrow as eyebrowClass, h3, textLink } from '@/components/property/lakeside'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import type { EnrichedPlaceItem } from '@/components/listing'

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

export interface StateListingEntry extends EnrichedPlaceItem {
  groupCode: string
  dest: StateDestination
}

export function StateDirectoryCard({ dest, driveTime }: { dest: StateDestination; driveTime?: string | null }) {
  const hasRealBooking = dest.book.kind === 'booking' && Boolean(dest.book.url) && dest.book.url !== dest.href
  return (
    <li data-ba-state-card="" className="lk-card flex flex-col">
      <Link
        href={dest.href}
        data-ba-state-media=""
        className="lk-zoom relative block aspect-[3/2] overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
      >
        <Image
          src={dest.image}
          alt={dest.name}
          fill
          loading="lazy"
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
        {driveTime ? (
          <p data-ba-location-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
            {driveTime}
          </p>
        ) : null}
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
}

export function StateGroupSection({
  group,
  entries,
  driveLabelFor,
  resetKey,
}: {
  group: StateGroup
  entries: readonly StateListingEntry[]
  driveLabelFor: (entry: StateListingEntry) => string | null
  resetKey?: string
}) {
  const grid = (
    <ul data-ba-state-grid="" className="mt-6 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <StateDirectoryCard key={entry.dest.href} dest={entry.dest} driveTime={driveLabelFor(entry)} />
      ))}
    </ul>
  )

  return (
    <div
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

      {entries.length > 1 ? (
        <PhoneSwipe count={entries.length} label={`${group.name} parks`} resetKey={resetKey}>
          {grid}
        </PhoneSwipe>
      ) : (
        grid
      )}
    </div>
  )
}
