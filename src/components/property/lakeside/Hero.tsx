import Image from 'next/image'
import type { ReactNode } from 'react'
import type { Photo } from '@/content'
import { ListenButton } from '@/components/reader'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import BookingCard, { type BookingCardProps } from './BookingCard'
import SectionBridge, { HeroBridgeBelow } from './SectionBridge'
import { externalProps, eyebrow as eyebrowClass, frame, pillGhostLight, pillLight, telHref } from './styles'

export interface HeroProps {
  photo: Photo
  eyebrow?: string
  /** Visible breadcrumb trail, set above the eyebrow over the photo. */
  breadcrumb?: ReactNode
  /** The page's one <h1>. */
  title: string
  /**
   * Overrides for the <h1> size classes. Long titles (state hubs) ask for a
   * smaller size so the hero stays one screen tall; the default is unchanged.
   */
  titleClassName?: string
  /** One-line promise under the name. Rendered as the hero's <h2>. */
  subhead?: string
  /** One short supporting sentence. Keep it under ~14 words. */
  subline?: string
  booking: BookingCardProps
  /** Shows the inline "Listen to this page" pill under the subline. Default on. */
  listen?: boolean
  /** Suppress the generic recreation-directory bridge on non-recreation pages. */
  showBridge?: boolean
  /**
   * v2: move the company bridge line out of the hero into the IntroFacts
   * section under it (phones carry H1, one line and the buttons). Pages with
   * no IntroFacts right after the hero pass false: v2 prints the same line
   * directly under the photo band instead; ?v=1 keeps it in the hero.
   */
  carryBridgeToIntro?: boolean
  /**
   * Overrides the photo's sizes. The default 130vw is kept for every other
   * hero. 100vw is required when the photo must keep a srcset: 130vw asks
   * Next for candidates at least 832px wide, and deviceSizes stops at 750.
   */
  sizes?: string
  /**
   * Photo for the previous design (?v=1) when the live design shows a
   * different `photo`. Hidden in v2 (data-ba-legacy) and loaded lazily, so a
   * v2 visitor never downloads it.
   */
  legacyPhoto?: Photo
}

/**
 * Full-bleed photo with the name set large at the bottom left. On desktop the
 * booking card floats bottom right; below `lg` it collapses to one full-width
 * pill under the subline.
 *
 * Motion hooks (LakesideMotion): the photo wrapper settles from 1.06 to 1, and
 * each [data-lk-hero] rises and fades in turn. Nothing clips the photo.
 */
export default function Hero({
  photo,
  eyebrow,
  breadcrumb,
  title,
  titleClassName,
  subhead,
  subline,
  showBridge = true,
  carryBridgeToIntro = true,
  booking,
  listen = true,
  sizes = '130vw',
  legacyPhoto,
}: HeroProps) {
  return (
    <>
    <section
      data-lk-hero-section=""
      data-lk-shared-hero=""
      className="relative isolate flex min-h-[640px] items-end overflow-hidden bg-lake-spruce pt-24 md:min-h-[880px] md:pt-32"
    >
      <div data-lk-hero-img="" className="absolute inset-0 -z-10">
        {legacyPhoto ? (
          <>
            <div data-ba-v2-only="" className="absolute inset-0">
              <Image src={photo.src} alt={photo.alt} fill priority sizes={sizes} className="object-cover" />
            </div>
            <div data-ba-legacy="" className="absolute inset-0">
              <Image src={legacyPhoto.src} alt={legacyPhoto.alt} fill loading="lazy" sizes={sizes} className="object-cover" />
            </div>
          </>
        ) : (
          <Image src={photo.src} alt={photo.alt} fill priority sizes={sizes} className="object-cover" />
        )}
      </div>
      {/* Shade: dark at the bottom where the words sit, light at the top. */}
      <div
        aria-hidden="true"
        data-lk-hero-scrim="bottom"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/10"
      />
      <div
        aria-hidden="true"
        data-lk-hero-scrim="left"
        className="absolute inset-y-0 left-0 -z-10 w-2/3 bg-gradient-to-r from-black/35 to-transparent"
      />

      <div data-lk-hero-frame="" className={`${frame} flex items-end justify-between gap-12 pb-8 md:pb-10 lg:!px-14`}>
        <div data-lk-hero-copy="" className="max-w-[760px] text-white">
          {breadcrumb && (
            <div data-lk-hero="" data-lk-hero-crumb="" className="mb-4">
              {breadcrumb}
            </div>
          )}
          {eyebrow && (
            <p data-lk-hero="" data-lk-hero-eyebrow="" className={`${eyebrowClass} text-white/90`}>
              {eyebrow}
            </p>
          )}
          <h1
            data-lk-hero=""
            data-lk-hero-title=""
            className={
              titleClassName ??
              'mt-4 font-lake-serif text-[52px] leading-[0.98] tracking-[-0.015em] [text-wrap:balance] md:text-[88px] lg:text-[120px]'
            }
          >
            {title}
          </h1>
          {subhead && (
            <h2
              data-lk-hero=""
              data-lk-hero-subhead=""
              className="mt-5 max-w-[620px] font-lake-serif text-[22px] leading-[1.25] text-white [text-wrap:balance] md:mt-6 md:text-[30px]"
            >
              {subhead}
            </h2>
          )}
          {subline && (
            <p data-lk-hero="" data-lk-hero-subline="" className="mt-3 max-w-[540px] text-[16px] leading-[1.55] text-white/90 md:mt-4 md:text-[18px]">
              {subline}
            </p>
          )}
          {showBridge && <SectionBridge heading={subhead || title} tone="light" carryToIntro />}
          {(booking.availabilityCue || booking.cta.kind === 'booking') && (
            <p
              data-lk-hero=""
              data-lk-hero-cue=""
              className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium tracking-[0.02em] text-white/95 lg:hidden"
            >
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <span>{booking.availabilityCue ?? 'Live online dates — instant confirmation'}</span>
            </p>
          )}
          <div data-lk-hero="" data-lk-hero-actions="" className="mt-6 flex flex-wrap items-center gap-3">
            <a data-lk-hero-primary="" href={booking.cta.url} {...externalProps(booking.cta.url)} className={`${pillLight} w-full sm:w-auto`}>
              <ModalBookingLabel href={booking.cta.url} fallback={booking.cta.label} variant="book-now" />
              <ActionSymbol href={booking.cta.url} v2Only className="h-4 w-4 shrink-0" />
            </a>
            {booking.phone && (
              <a data-lk-hero-phone="" href={telHref(booking.phone)} className={`${pillGhostLight} w-full sm:w-auto lg:hidden`}>
                Call {booking.phone}
              </a>
            )}
            {listen && <ListenButton variant="light" />}
          </div>
        </div>
        {/* lg:mb-28 keeps the booking card, its CTA and its phone line clear of the fixed assistant dock. */}
        <div data-lk-hero="" data-lk-hero-card-wrap="" className="hidden shrink-0 lg:mb-28 lg:block">
          <BookingCard {...booking} />
        </div>
      </div>
    </section>
    {showBridge && !carryBridgeToIntro && <HeroBridgeBelow frameClass={frame} />}
    </>
  )
}
