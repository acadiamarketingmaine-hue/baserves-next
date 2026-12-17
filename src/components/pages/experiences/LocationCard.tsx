import Image from 'next/image'
import Link from 'next/link'
import type { Cta, Photo } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { externalProps, eyebrow as eyebrowClass, h3, textLink } from '@/components/property/lakeside'

export interface LocationCardProps {
  photo: Photo
  title: string
  /** Small caps line above the title, e.g. the state/location. */
  meta?: string
  body?: string
  /** The property's own page — the "Explore" action. */
  exploreHref: string
  /** The property's real booking destination — the "Book" action. */
  book: Cta
  sizes: string
  /** Optional drive-time readout shown only when the visitor sets a starting location. */
  driveTime?: string | null
}

/**
 * A photo-led card for the /experiences index and category grids
 * (docs/ux-pass/kit-v2.md: "photo-led card grids with clear Explore and Book
 * actions"). Built page-local because the shared CardRow only supports one
 * link per card; everything else here reuses the Lakeside kit's own classes
 * so it reads as the same system.
 */
export default function LocationCard({ photo, title, meta, body, exploreHref, book, sizes, driveTime }: LocationCardProps) {
  const hasRealBooking = book.kind === 'booking' && Boolean(book.url) && book.url !== exploreHref
  return (
    <li data-ba-location-card="" className="lk-card flex flex-col">
      <Link
        href={exploreHref}
        data-ba-location-media=""
        className="lk-zoom relative block aspect-[3/2] overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
      >
        <Image src={photo.src} alt={photo.alt} fill loading="lazy" sizes={sizes} className="object-cover" />
      </Link>
      <div data-ba-location-content="" className="flex flex-1 flex-col">
        <span data-ba-v2-only="" data-ba-location-badge="" aria-hidden="true">
          <ActionSymbol href={exploreHref} className="h-4 w-4 shrink-0" />
        </span>
        {meta && <p data-ba-location-meta="" className={`${eyebrowClass} mt-6 text-lake-moss`}>{meta}</p>}
        <h3 data-ba-location-title="" className={`${h3} ${meta ? 'mt-2' : 'mt-5'} text-lake-ink`}>
          <Link href={exploreHref} className="hover:underline hover:decoration-lake-line hover:underline-offset-4">
            {title}
          </Link>
        </h3>
        {driveTime ? (
          <p data-ba-location-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
            {driveTime}
          </p>
        ) : null}
        <div data-ba-location-reveal="">
          <div data-ba-location-reveal-inner="">
            {body && <p data-ba-location-body="" className="mt-3 text-[15px] leading-[1.6] text-lake-mute md:text-base">{body}</p>}
            <div data-ba-location-actions="" className="mt-4 flex flex-wrap items-center gap-3">
              {hasRealBooking && (
                <a
                  href={book.url}
                  {...externalProps(book.url)}
                  aria-label={`Book ${title}`}
                  data-ba-location-reserve=""
                  className="ba-cta-gravy inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lake-spruce px-5 text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  <ModalBookingLabel href={book.url} fallback="Reserve" variant="book" />
                  <ActionSymbol href={book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
                </a>
              )}
              <Link href={exploreHref} data-ba-location-explore="" className={`ba-link-gravy ${textLink} min-h-[44px]`}>
                <span className="ba-link-text">Explore</span>
                <ActionSymbol href={exploreHref} v2Only className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}
