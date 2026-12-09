'use client'

import { useEffect, useState } from 'react'
import type { Cta } from '@/content'
import { useBaV2 } from '@/lib/ba-preview'
import ActionSymbol, { ModalBookingLabel, isLiveBookingModalHref } from '@/components/ActionSymbol'
import { externalProps, telHref } from './styles'

function isCorporatePhone(phone?: string): boolean {
  return Boolean(phone && phone.replace(/\D/g, '').endsWith('2073077903'))
}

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
  /**
   * Optional v2-only override for mobileBar so utility/directory pages can
   * suppress the persistent mobile bar in v2 without altering ?v=1 DOM.
   */
  v2MobileBar?: boolean
}

const phoneIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4h3l1.5 4.5-2 1.2a11 11 0 0 0 6.8 6.8l1.2-2L20 16v3a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" />
  </svg>
)

/** Height reserved under the fixed phone bar, including the iOS home-indicator inset. */
const BAR_LIFT_V1 = 'calc(56px + env(safe-area-inset-bottom, 0px))'
/** In v2, reserve 56px bar + 12px clearance so Reader Assist and Chat never collide. */
const BAR_LIFT_V2 = 'calc(68px + env(safe-area-inset-bottom, 0px))'

/**
 * The persistent booking affordance for park, forest, campground, experience
 * and category pages.
 *
 * Phone: a full-width 56px bar pinned to the bottom, "Book Your Stay" plus a
 * one-tap call, sitting above the iOS safe area and stepping aside whenever
 * the footer is on screen so it never covers it. In v2 it stays hidden over
 * the hero at y=0 and appears only after the visitor scrolls past the hero.
 * Its lift is published as `--ba-bookbar-lift` and `--ba-banner-lift` so the
 * chat assistant and reader assist toggle sit cleanly above it.
 *
 * Desktop: a compact right-aligned bar under the header, which appears once
 * the hero has scrolled away and steps aside at the closing band.
 */
export default function StickyBooking({ name, cta, phone, mobileBar = true, v2MobileBar }: StickyBookingProps) {
  const isV2 = useBaV2()
  const activeMobileBar = isV2 ? (v2MobileBar ?? mobileBar) : mobileBar
  // In v2, every page already pins a sticky header with the primary booking CTA;
  // suppress the redundant floating desktop pill across all v2 pages (zero-diff parity).
  const suppressDesktopV2 = isV2
  // Never display BA Services' Bangor corporate number as a park/property phone button in v2.
  const effectivePhone = isV2 && activeMobileBar && isCorporatePhone(phone) ? undefined : phone
  const [desktopShown, setDesktopShown] = useState(false)
  const [phoneShown, setPhoneShown] = useState(false)
  const [cookieOpen, setCookieOpen] = useState(false)
  const [isMobileViewport, setIsMobileViewport] = useState(false)
  const [top, setTop] = useState(isV2 ? 118 : 88)

  const href = cta.url

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const syncViewport = () => setIsMobileViewport(mq.matches)
    syncViewport()
    mq.addEventListener('change', syncViewport)
    return () => mq.removeEventListener('change', syncViewport)
  }, [])

  useEffect(() => {
    if (!isV2) {
      setCookieOpen(false)
      return
    }
    const checkCookie = () => setCookieOpen(Boolean(document.querySelector('[data-pro-cookie]')))
    checkCookie()
    const mo = new MutationObserver(checkCookie)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [isV2])

  useEffect(() => {
    const hero = document.querySelector('[data-lk-hero-section], [data-ba-hero]')
    const closing = document.querySelector('[data-lk-closing]')
    const bookOnline = document.getElementById('book-online')

    // Desktop bar: after the hero, never over the closing band or #book-online
    // (and in v2, never over the footer or on corporate pages where ParentHeader
    // already displays BOOK YOUR ADVENTURE permanently at top-right).
    // Mobile bar: in v2, stays hidden over the hero at y=0 (matching desktop)
    // and steps aside at the closing band or footer; in ?v=1, keeps the
    // original always-on-until-footer behavior.
    let pastHero = false
    let atClosing = false
    let atBookOnline = false
    let atFooter = false

    const syncDesktop = () =>
      setDesktopShown(!suppressDesktopV2 && pastHero && !atClosing && (!isV2 || (!atFooter && !atBookOnline)))
    const syncPhone = () =>
      setPhoneShown(activeMobileBar && (isV2 ? !cookieOpen && pastHero && !atClosing && !atFooter : !atFooter))

    // The collection design hides the legacy header and mounts [data-ba-parent-header],
    // so look up the active header each time and place the desktop bar cleanly below it.
    const measure = () => {
      const header =
        (isV2 ? document.querySelector('[data-ba-parent-header]') : null) ??
        document.querySelector('header:not([data-ba-legacy])') ??
        document.querySelector('header')
      const rect = header?.getBoundingClientRect()
      const bottom = rect && rect.height > 0 ? rect.bottom : isV2 ? 96 : 72
      setTop(Math.round(bottom + (isV2 ? 8 : 16)))
    }

    const findFooter = () =>
      document.querySelector('[data-ba-parent-footer] footer') ??
      document.querySelector('footer:not([data-ba-legacy])') ??
      document.querySelector('footer')

    let footerIo: IntersectionObserver | undefined
    let footerMo: MutationObserver | undefined
    const attachFooter = (el: Element) => {
      footerIo?.disconnect()
      footerIo = new IntersectionObserver(([e]) => {
        atFooter = e.isIntersecting
        syncDesktop()
        syncPhone()
      })
      footerIo.observe(el)
    }

    if (activeMobileBar || (isV2 && !suppressDesktopV2)) {
      const initialFooter = findFooter()
      if (initialFooter) {
        attachFooter(initialFooter)
        syncDesktop()
        syncPhone()
      } else {
        if (!isV2 && activeMobileBar) {
          atFooter = true
          syncPhone()
        }
        footerMo = new MutationObserver(() => {
          const nextFooter = findFooter()
          if (nextFooter) {
            atFooter = false
            attachFooter(nextFooter)
            syncDesktop()
            syncPhone()
            footerMo?.disconnect()
          }
        })
        footerMo.observe(document.body, { childList: true, subtree: true })
      }
    }

    let heroIo: IntersectionObserver | undefined
    let cleanupScroll: (() => void) | undefined
    if (hero) {
      heroIo = new IntersectionObserver(([e]) => {
        pastHero = window.scrollY > 0 && !e.isIntersecting && e.boundingClientRect.top < 0
        measure()
        syncDesktop()
        syncPhone()
      })
      heroIo.observe(hero)
    } else if (isV2) {
      const onScroll = () => {
        const nextPast = window.scrollY > 240
        if (nextPast !== pastHero) {
          pastHero = nextPast
          measure()
          syncDesktop()
          syncPhone()
        }
      }
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      cleanupScroll = () => window.removeEventListener('scroll', onScroll)
    }

    let closingIo: IntersectionObserver | undefined
    if (closing) {
      // "Reached" stays true once the closing band is on screen or above it.
      closingIo = new IntersectionObserver(([e]) => {
        atClosing = e.isIntersecting || e.boundingClientRect.top < 0
        syncDesktop()
        syncPhone()
      })
      closingIo.observe(closing)
    }

    let bookOnlineIo: IntersectionObserver | undefined
    if (bookOnline && isV2) {
      bookOnlineIo = new IntersectionObserver(([e]) => {
        atBookOnline = e.isIntersecting
        syncDesktop()
      })
      bookOnlineIo.observe(bookOnline)
    }

    measure()
    const rafId = requestAnimationFrame(measure)
    window.addEventListener('resize', measure, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      footerIo?.disconnect()
      footerMo?.disconnect()
      heroIo?.disconnect()
      closingIo?.disconnect()
      bookOnlineIo?.disconnect()
      cleanupScroll?.()
      window.removeEventListener('resize', measure)
    }
  }, [activeMobileBar, cookieOpen, isV2, suppressDesktopV2])

  // Publish the bar's height so other fixed controls (chat assistant, reader
  // assist toggle) clear it, and clear it again when the bar is gone. Keeps
  // --ba-bookbar-lift independent from --ba-cookie-lift so dismissing cookies
  // never drops Chat onto the mobile booking bar.
  useEffect(() => {
    const root = document.documentElement
    const activeLift = isV2 ? phoneShown && isMobileViewport : phoneShown
    const liftValue = isV2 ? BAR_LIFT_V2 : BAR_LIFT_V1
    const compositeBannerLift = 'max(var(--ba-cookie-lift, 0px), var(--ba-bookbar-lift, 0px))'

    if (activeLift) {
      root.style.setProperty('--ba-bookbar-lift', liftValue)
      root.style.setProperty('--ba-banner-lift', isV2 ? compositeBannerLift : liftValue)
    } else {
      root.style.removeProperty('--ba-bookbar-lift')
      if (isV2) {
        root.style.setProperty('--ba-banner-lift', compositeBannerLift)
      } else if (!document.querySelector('[data-pro-cookie]')) {
        root.style.removeProperty('--ba-banner-lift')
      }
    }
    return () => {
      root.style.removeProperty('--ba-bookbar-lift')
      if (isV2) {
        root.style.setProperty('--ba-banner-lift', compositeBannerLift)
      } else if (!document.querySelector('[data-pro-cookie]')) {
        root.style.removeProperty('--ba-banner-lift')
      }
    }
  }, [phoneShown, isMobileViewport, isV2])

  // inert keeps a hidden bar out of the tab order (React 18 passes it through as an attribute).
  const hiddenProps = (shown: boolean) => (shown ? {} : { 'aria-hidden': true, inert: '' }) as Record<string, unknown>
  const desktopVisible = !suppressDesktopV2 && desktopShown

  return (
    <>
      {/* Desktop: right-aligned bar under the header in ?v=1; in v2 hidden on
          corporate pages and docked cleanly at bottom-center on stay pages. */}
      <div
        data-shown={desktopVisible}
        data-lk-sticky-dock={isV2 ? (suppressDesktopV2 ? 'hidden' : 'bottom') : undefined}
        {...hiddenProps(desktopVisible)}
        style={isV2 ? undefined : { top }}
        className="lk-sticky lk-sticky--top fixed right-6 z-40 hidden items-center gap-1 rounded-full bg-lake-paper/[0.97] py-1.5 pl-5 pr-1.5 text-lake-ink shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)] ring-1 ring-lake-line md:flex"
      >
        <span data-lk-sticky-name="" className="mr-2 font-lake-serif text-[18px] leading-none">{name}</span>
        {effectivePhone && (
          <a
            data-lk-sticky-phone=""
            href={telHref(effectivePhone)}
            aria-label={`Call ${effectivePhone}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-lake-ink transition-colors hover:bg-lake-ink/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
          >
            {phoneIcon}
          </a>
        )}
        <a
          data-lk-sticky-cta=""
          href={href}
          {...externalProps(href)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lake-spruce px-5 text-[15px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
        >
          <ModalBookingLabel href={href} fallback={cta.label} variant="book-now" />
          <ActionSymbol href={href} v2Only className="lk-nudge h-4 w-4 shrink-0" />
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
        <div
          data-lk-sticky-bar-inner=""
          className="flex h-14 items-center gap-2 border-t border-lake-line bg-lake-paper/[0.98] px-3 shadow-[0_-10px_30px_-18px_rgba(20,30,24,0.55)]"
        >
          <a
            data-lk-sticky-cta=""
            href={href}
            {...externalProps(href)}
            className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-lake-spruce px-4 text-[15px] font-semibold text-lake-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
          >
            <span className="min-w-0 truncate">
              {isV2 ? (isLiveBookingModalHref(href) ? 'Book Now' : cta.label) : 'Book Your Stay'}
            </span>
            <ActionSymbol href={href} v2Only className="h-4 w-4 shrink-0" />
          </a>
          {effectivePhone && (
            <a
              data-lk-sticky-phone=""
              href={telHref(effectivePhone)}
              aria-label={`Call ${effectivePhone}`}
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
