'use client'

import Image from 'next/image'
import Link from 'next/link'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import {
  amenityLabel,
  setupLabel,
  type AmenityNeed,
  type SetupType,
} from '@/lib/rv-group-finder'
import type { ParkWithBooking } from './RvGroupFinderClient'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'

export interface RvParkCardProps {
  park: ParkWithBooking
  isSetupActive: (setup: SetupType) => boolean
  isAmenityActive: (amenity: AmenityNeed) => boolean
  driveTime?: string | null
}

/** Shared park card with Hookups & Utilities box for /experiences/rv-and-group-finder. */
export default function RvParkCard({
  park,
  isSetupActive,
  isAmenityActive,
  driveTime,
}: RvParkCardProps) {
  const hasRealBooking = park.book.kind === 'booking' && Boolean(park.book.url) && park.book.url !== park.href
  const isExternal = hasRealBooking && /^https?:\/\//.test(park.book.url)

  return (
    <li
      data-ba-rv-card=""
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-lake-line bg-white transition-shadow hover:shadow-md"
    >
      <Link
        href={park.href}
        data-ba-rv-media=""
        className={`group relative block aspect-[16/10] w-full overflow-hidden bg-lake-paper ${focusRing}`}
      >
        <Image
          src={park.image}
          alt={park.imageAlt}
          fill
          sizes="(min-width: 1024px) 420px, (min-width: 768px) 46vw, 96vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute left-3 top-3 rounded-full bg-lake-ink/85 px-3 py-1 text-xs font-medium text-lake-paper backdrop-blur-sm">
          {park.state}
        </span>
      </Link>

      <div data-ba-rv-content="" className="relative flex flex-1 flex-col p-5">
        <span data-ba-v2-only="" data-ba-rv-badge="" aria-hidden="true">
          <ActionSymbol href={hasRealBooking ? park.book.url : park.href} className="h-4 w-4 shrink-0" />
        </span>
        <p data-ba-rv-meta="" className="text-xs font-semibold uppercase tracking-[0.12em] text-lake-moss">
          {park.location}
        </p>
        <h3 data-ba-rv-title="" className="mt-1.5 font-lake-serif text-[21px] leading-snug text-lake-ink">
          <Link href={park.href} className={`hover:text-lake-spruce transition-colors ${focusRing}`}>
            {park.name}
          </Link>
        </h3>

        {driveTime ? (
          <p data-ba-rv-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
            {driveTime}
          </p>
        ) : null}

        <p className="mt-2.5 text-[14.5px] leading-[1.6] text-lake-mute">
          {park.siteSummary}
        </p>

        {/* Factual Hookup / Utility Box */}
        <div data-ba-rv-hookups="" className="mt-4 rounded-xl border border-lake-line bg-lake-paper px-3.5 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lake-moss">
            Hookups &amp; Utilities
          </p>
          <p className="mt-0.5 text-[13.5px] leading-[1.5] text-lake-ink">
            {park.hookupDetail}
          </p>
        </div>

        {/* Compatibility Pills */}
        <div data-ba-rv-tags="" className="mt-4 flex flex-wrap gap-1.5" aria-label="Compatible setups and amenities">
          {park.setups.map((s) => {
            const active = isSetupActive(s)
            return (
              <span
                key={s}
                data-ba-rv-tag-active={active ? 'true' : undefined}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                  active
                    ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                    : 'border-lake-line bg-white text-lake-ink'
                }`}
              >
                {setupLabel(s)}
              </span>
            )
          })}
          {park.amenities.map((a) => {
            const active = isAmenityActive(a)
            return (
              <span
                key={a}
                data-ba-rv-tag-active={active ? 'true' : undefined}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                  active
                    ? 'border-lake-spruce bg-lake-spruce text-lake-paper'
                    : 'border-lake-line bg-lake-paper text-lake-mute'
                }`}
              >
                {amenityLabel(a)}
              </span>
            )
          })}
        </div>

        {/* Card Actions */}
        <div data-ba-rv-actions="" className="mt-5 flex flex-wrap items-center gap-3 border-t border-lake-line pt-4">
          {isExternal ? (
            <a
              href={park.book.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Book ${park.name}`}
              data-ba-rv-book=""
              className={`ba-cta-gravy inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-lake-spruce px-4 text-center text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark ${focusRing}`}
            >
              <ModalBookingLabel href={park.book.url} fallback={park.book.label} variant="book" />
              <ActionSymbol href={park.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : hasRealBooking ? (
            <Link
              href={park.book.url}
              data-ba-rv-book=""
              className={`ba-cta-gravy inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-lake-spruce px-4 text-center text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark ${focusRing}`}
            >
              <ModalBookingLabel href={park.book.url} fallback={park.book.label} variant="book" />
              <ActionSymbol href={park.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : null}
          <Link
            href={park.href}
            data-ba-rv-explore=""
            className={`ba-link-gravy inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-lake-line bg-white px-4 text-[14px] font-medium text-lake-ink transition-colors hover:border-lake-spruce hover:text-lake-spruce ${focusRing}`}
          >
            <span className="ba-link-text">Explore</span>
            <ActionSymbol href={park.href} v2Only className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </li>
  )
}
