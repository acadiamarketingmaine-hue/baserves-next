'use client'

import { useEffect, useState } from 'react'
import type { Cta } from '@/content'
import Arrow from './Arrow'
import { externalProps, telHref } from './styles'

export interface StickyBookingProps {
  /** Short name shown in the desktop pill, e.g. "Long Lake". */
  name: string
  cta: Cta
  phone?: string
  /**
   * Set false on pages that are not stay pages (home, contact, careers):
   * the desktop pill still works, but the persistent phone booking bar is
   * reserved for park, forest, campground, experience and category pages.
   */
  mobileBar?: boolean
}

const phoneIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4h3l1.5 4.5-2 1.2a11 11 0 0 0 6.8 6.8l1.2-2L20 16v3a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" />
  </svg>
)

/** Height reserved under the fixed phone bar, including the iOS home-indicator inset. */
const BAR_LIFT = 'calc(56px + env(safe-area-inset-bottom, 0px))'

/** Chat-dock/reader widgets consume one of these two names. */
const LIFT_VARS: [string, string][] = [
  ['--ba-bookbar-lift', BAR_LIFT],
  ['--ba-banner-lift', BAR_LIFT],
]

/**
 * The persistent booking affordance for park, forest, campground, experience
 * and category pages.
 *
 * Phone: a full-width 56px bar pinned to the bottom, "Book Your Stay" plus a
 * one-tap call, sitting above the iOS safe area and stepping aside whenever
 * the footer is on screen so it never covers it. Its lift is published as
 * `--ba-bookbar-lift` so the chat assistant and reader pill sit above it.
 *
 * Desktop: the existing compact paper pill under the header, which appears
 * once the hero has scrolled away and steps aside at the closing band.
 */
export default function StickyBooking({ name, cta, phone, mobileBar = true }: StickyBookingProps) {
  const [desktopShown, setDesktopShown] = useState(false)
  const [phoneShown, setPhoneShown] = useState(false)
  const [top, setTop] = useState(88)

  const href = cta.url

  useEffect(() => {
    const hero = document.querySelector('[data-lk-hero-section]')
    const closing = document.querySelector('[data-lk-closing]')
    const footer = document.querySelector('footer')

    // Phone bar: visible from the start, hidden only while the footer is on screen.
    let atFooter = !footer
    const syncPhone = () => setPhoneShown(mobileBar && !atFooter)
    let footerIo: IntersectionObserver | undefined
    if (mobileBar && footer) {
      footerIo = new IntersectionObserver(([e]) => {
        atFooter = e.isIntersecting
        syncPhone()
      })
      footerIo.observe(footer)
      syncPhone()
    }

    // The collection preview hides the current header and mounts its own after
    // hydration, so look the header up each time rather than once.
    const measure = () => {
      const header = document.querySelector('[data-ba-parent-header]') ?? document.querySelector('header')
      setTop(Math.round((header?.getBoundingClientRect().bottom ?? 72) + 16))
    }

    // Desktop pill: after the hero, never over the closing band.
    let pastHero = false
    let atClosing = false
    const syncDesktop = () => setDesktopShown(pastHero && !atClosing)
    let heroIo: IntersectionObserver | undefined
    let closingIo: IntersectionObserver | undefined
    if (hero) {
      heroIo = new IntersectionObserver(([e]) => {
        pastHero = !e.isIntersecting && e.boundingClientRect.top < 0
        measure()
        syncDesktop()
      })
      heroIo.observe(hero)
    }
    if (closing) {
      // "Reached" stays true once the closing band is on screen or above it.
      closingIo = new IntersectionObserver(([e]) => {
        atClosing = e.isIntersecting || e.boundingClientRect.top < 0
        syncDesktop()
      })
      closingIo.observe(closing)
    }

    measure()
    window.addEventListener('resize', measure, { passive: true })

    return () => {
      footerIo?.disconnect()
      heroIo?.disconnect()
      closingIo?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [mobileBar])

  // Publish the bar's height so other fixed controls (chat assistant, reader
  // pill) clear it, and clear it again when the bar is gone.
  useEffect(() => {
    const root = document.documentElement
    if (phoneShown) LIFT_VARS.forEach(([k, v]) => root.style.setProperty(k, v))
    else LIFT_VARS.forEach(([k]) => root.style.removeProperty(k))
    return () => {
      LIFT_VARS.forEach(([k]) => root.style.removeProperty(k))
    }
  }, [phoneShown])

  // inert keeps a hidden bar out of the tab order (React 18 passes it through as an attribute).
  const hiddenProps = (shown: boolean) => (shown ? {} : { 'aria-hidden': true, inert: '' }) as Record<string, unknown>

  return (
    <>
      {/* Desktop: floating pill under the header. */}
      <div
        data-shown={desktopShown}
        {...hiddenProps(desktopShown)}
        style={{ top }}
        className="lk-sticky lk-sticky--top fixed right-6 z-40 hidden items-center gap-1 rounded-full bg-lake-paper/[0.97] py-1.5 pl-5 pr-1.5 text-lake-ink shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)] ring-1 ring-lake-line md:flex"
      >
        <span className="mr-2 font-lake-serif text-[18px] leading-none">{name}</span>
        {phone && (
          <a
            href={telHref(phone)}
            aria-label={`Call ${phone}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-lake-ink transition-colors hover:bg-lake-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
          >
            {phoneIcon}
          </a>
        )}
        <a
          href={href}
          {...externalProps(href)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lake-spruce px-5 text-[15px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
        >
          {cta.label}
          <Arrow className="lk-nudge h-4 w-4" />
        </a>
      </div>

      {/* Phone: one 56px bar across the bottom, above the safe-area inset. Stay pages only. */}
      {mobileBar && (
      <div
        data-ba-bookbar=""
        data-shown={phoneShown}
        {...hiddenProps(phoneShown)}
        className="lk-sticky lk-sticky--bar fixed inset-x-0 bottom-0 z-40 md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex h-14 items-center gap-2 border-t border-lake-line bg-lake-paper/[0.98] px-3 shadow-[0_-10px_30px_-18px_rgba(20,30,24,0.55)]">
          <a
            href={href}
            {...externalProps(href)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-lake-spruce px-4 text-[15px] font-semibold text-lake-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
          >
            Book Your Stay
            <Arrow className="h-4 w-4" />
          </a>
          {phone && (
            <a
              href={telHref(phone)}
              aria-label={`Call ${phone}`}
              className="inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-full border border-lake-ink/25 text-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
            >
              {phoneIcon}
            </a>
          )}
        </div>
      </div>
      )}
    </>
  )
}
