import Image from 'next/image'
import Link from 'next/link'
import type { Cta, Photo } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import TerrainDivider from '@/components/superfusion/TerrainDivider'
import AvailabilityCheck from './AvailabilityCheck'
import SectionBridge from './SectionBridge'
import { externalProps, pillGhost, pillGhostLight, pillLight, pillPrimary, telHref } from './styles'

export interface ClosingCtaProps {
  photo?: Photo
  heading: string
  text?: string
  primary: Cta
  phone?: string
  /** A quieter text link under the buttons. */
  secondary?: Cta
  /**
   * The closing door's stay picker: arrival, departure and party size carried
   * straight into the booking platform. Defaults to this section's own
   * destination and phone.
   */
  availability?: {
    /** Place name used in the picker's legend; defaults to `placeName`. */
    place?: string
    /** Booking destination; defaults to `primary.url`. */
    bookingUrl?: string
    /** Display phone; defaults to `phone`. */
    phone?: string
  }
  /** Up to three internal links to sibling experiences at this place. */
  siblings?: { label: string; href: string }[]
  /** Plain place name for the picker legend (defaults to `heading`). */
  placeName?: string
  /** Suppress the generic recreation-directory bridge on standalone pages. */
  showBridge?: boolean
}

/**
 * The last word: a centred serif line and two pills. On desktop it sits over
 * a full-bleed photo; on phones it is set on paper, as in the design.
 */
export default function ClosingCta({
  photo,
  heading,
  text,
  primary,
  phone,
  secondary,
  availability,
  siblings,
  placeName,
  showBridge = true,
}: ClosingCtaProps) {
  return (
    <section
      data-lk-closing=""
      data-lk-closing-photo={photo ? 'true' : 'false'}
      // Desktop sets the heading and pills in white for the photo behind
      // them. Without a photo that white landed on paper and vanished, so a
      // photo-less closing section gets a spruce band on desktop instead.
      className={`relative isolate overflow-hidden py-14 md:flex md:min-h-[640px] md:items-center md:py-24 ${photo ? '' : 'md:bg-lake-spruce'}`}
    >
      <TerrainDivider variant="canyon-arch" position="top" />
      {photo && (
        <div data-lk-closing-bg="" className="absolute inset-0 -z-10 hidden overflow-hidden md:block">
          {/* Spare photo above and below for the scrubbed parallax. */}
          <div data-parallax="" className="absolute inset-x-0 -bottom-[8%] -top-[8%]">
            <Image src={photo.src} alt={photo.alt} fill loading="eager" sizes="130vw" className="object-cover" />
          </div>
          <div data-lk-closing-scrim="" aria-hidden="true" className="absolute inset-0 bg-black/45" />
        </div>
      )}
      <div data-reveal="up" data-lk-closing-inner="" className="mx-auto w-full max-w-[880px] px-5 text-center md:px-12 md:text-white">
        <h2 data-lk-closing-heading="" className="font-lake-serif text-[44px] leading-[1.05] tracking-[-0.01em] md:text-[72px] lg:text-[88px]">
          {heading}
        </h2>
        {text && <p data-lk-closing-text="" className="mx-auto mt-4 max-w-[720px] text-[16px] leading-[1.6] text-lake-mute md:mt-6 md:text-[18px] md:text-white/95">{text}</p>}
        {showBridge && (
          <div data-lk-closing-bridge="" className="mx-auto max-w-[720px]">
            <SectionBridge heading={heading} tone={photo ? 'closing' : 'ink'} />
          </div>
        )}
        <div data-lk-closing-actions="" className="mt-8 flex flex-col items-stretch gap-3 md:flex-row md:items-center md:justify-center md:gap-4">
          <a href={primary.url} {...externalProps(primary.url)} data-lk-closing-primary="mobile" className={`${pillPrimary} md:hidden`}>
            <ModalBookingLabel href={primary.url} fallback={primary.label} variant="book-now" />
            <ActionSymbol href={primary.url} v2Only className="h-4 w-4 shrink-0" />
          </a>
          <a href={primary.url} {...externalProps(primary.url)} data-lk-closing-primary="desktop" className={`${pillLight} hidden md:inline-flex`}>
            <ModalBookingLabel href={primary.url} fallback={primary.label} variant="book-now" />
            <ActionSymbol href={primary.url} v2Only className="h-4 w-4 shrink-0" />
          </a>
          {phone && (
            <>
              <a href={telHref(phone)} data-lk-closing-phone="mobile" className={`${pillGhost} md:hidden`}>
                Call {phone}
              </a>
              <a href={telHref(phone)} data-lk-closing-phone="desktop" className={`${pillGhostLight} hidden md:inline-flex`}>
                Call {phone}
              </a>
            </>
          )}
        </div>
        {secondary && (
          <p data-lk-closing-secondary="" className="mt-6">
            <Link
              href={secondary.url}
              className="inline-flex min-h-[44px] items-center font-medium underline decoration-1 underline-offset-[6px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce md:focus-visible:outline-white"
            >
              {secondary.label}
            </Link>
          </p>
        )}

        {availability && (
          <div data-lk-closing-availability="" className="mx-auto mt-8 w-full max-w-[620px]">
            <AvailabilityCheck
              bookingUrl={availability.bookingUrl ?? primary.url}
              phone={availability.phone ?? phone}
              place={availability.place ?? placeName ?? heading}
            />
          </div>
        )}

        {siblings && siblings.length > 0 && (
          <div data-lk-closing-siblings="" className="mt-8">
            <p data-lk-closing-siblings-label="" className="text-xs font-medium uppercase tracking-[0.18em] text-lake-mute md:text-white/80">
              More at this location
            </p>
            <ul data-lk-closing-siblings-list="" className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
              {siblings.map((s) => (
                <li key={s.href + s.label}>
                  <Link
                    href={s.href}
                    className="inline-flex min-h-[44px] items-center text-[15px] font-medium underline decoration-1 underline-offset-[6px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce md:focus-visible:outline-white"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
