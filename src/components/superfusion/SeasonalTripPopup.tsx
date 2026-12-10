'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useBaV2 } from '@/lib/ba-preview'
import { isListed } from '@/data/new-forests'
import ActionSymbol from '@/components/ActionSymbol'
import './trip-popup.css'

const DISMISS_KEY = 'ba_trip_planner_dismiss_v1'
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000
const DWELL_TRIGGER_MS = 28_000
const SCROLL_TRIGGER_RATIO = 0.5
const MIN_SCROLLABLE_RATIO = 1.4
const MOBILE_MAX_WIDTH = 768
const MOBILE_MIN_SCROLL_Y = 560

function isPreviewMode(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('ba_trip_preview') === '1'
  } catch {
    return false
  }
}

// On phones the toast must never cover the hero or the PLAN YOUR STAY bar:
// require the visitor to have scrolled past the first screens (QA preview bypasses this).
function mobileScrollGateOpen(): boolean {
  if (typeof window === 'undefined') return false
  if (isPreviewMode()) return true
  if (window.innerWidth >= MOBILE_MAX_WIDTH) return true
  return window.scrollY > MOBILE_MIN_SCROLL_Y
}

const SUPPRESSED_ROUTES = new Set([
  '/privacy',
  '/sms-terms',
  '/refund_returns',
  '/noindex1',
  '/noindex2',
])

const BLOCKING_OVERLAY_SELECTOR = [
  '[data-pro-cookie]:not([aria-hidden="true"]):not([hidden])',
  '[role="dialog"]:not([aria-hidden="true"]):not([inert]):not([hidden])',
  '[aria-modal="true"]:not([aria-hidden="true"]):not([inert]):not([hidden])',
  '[data-ba-parent-header] [aria-expanded="true"]',
  '[data-ba-menu-open="true"]',
  '[data-ba-search-open="true"]',
  '[data-ba-calendar-popover]',
  '[data-gmaps-streetview]',
  '[data-ubm-root="open"]',
  '[data-fh-modal="open"]',
  '[data-pdf-modal="open"]',
].join(', ')

function normalizePath(raw: string | null): string {
  if (!raw) return '/'
  const cleaned = raw.replace(/\/+$/, '')
  return cleaned.length > 0 ? cleaned : '/'
}

function isDismissedInStorage(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    const expiry = Number(raw)
    return Number.isFinite(expiry) && expiry > Date.now()
  } catch {
    return false
  }
}

function persistDismissal(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_TTL_MS))
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

const FOOTER_SELECTOR = '[data-ba-parent-footer], [data-collection-footer]'

function hasActiveBlockingOverlay(): boolean {
  if (typeof document === 'undefined') return true
  const root = document.documentElement
  if (
    root.getAttribute('data-ubm-open') === 'true' ||
    root.getAttribute('data-fh-modal-open') === 'true'
  ) {
    return true
  }
  const matches = document.querySelectorAll(BLOCKING_OVERLAY_SELECTOR)
  for (let i = 0; i < matches.length; i += 1) {
    const el = matches[i] as HTMLElement
    const style = window.getComputedStyle(el)
    if (
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.pointerEvents !== 'none' &&
      Number(style.opacity || '1') > 0
    ) {
      return true
    }
  }
  return false
}

export default function SeasonalTripPopup() {
  const isV2 = useBaV2()
  const rawPathname = usePathname()
  const pathname = normalizePath(rawPathname)

  const [mounted, setMounted] = useState(false)
  const [armed, setArmed] = useState(false)
  const [dismissed, setDismissed] = useState(true)
  const [suppressed, setSuppressed] = useState(true)
  const [entered, setEntered] = useState(false)
  const [closing, setClosing] = useState(false)
  const [footerOnScreen, setFooterOnScreen] = useState(false)

  const popupRef = useRef<HTMLElement | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  const isRouteSuppressed = SUPPRESSED_ROUTES.has(pathname)
  const eligible = mounted && isV2 && !isRouteSuppressed

  // Initial client check: 7-day dismissal state + deterministic QA preview param (?ba_trip_preview=1)
  useEffect(() => {
    setMounted(true)
    const params = new URLSearchParams(window.location.search)
    const preview = params.get('ba_trip_preview') === '1'

    if (preview) {
      setDismissed(false)
      setArmed(true)
      return
    }

    if (isDismissedInStorage()) {
      setDismissed(true)
      return
    }

    setDismissed(false)
  }, [])

  // Active dwell timer (28s visible page time) OR >=50% scroll depth trigger
  useEffect(() => {
    if (!eligible || dismissed || armed) return

    let remainingMs = DWELL_TRIGGER_MS
    let startedAt: number | null = null
    let timerId: number | null = null
    let triggerReached = false

    // A trigger (dwell time or scroll depth) only arms the toast once the mobile scroll gate is open.
    const tryArm = () => {
      if (triggerReached && mobileScrollGateOpen()) setArmed(true)
    }

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId)
        timerId = null
      }
    }

    const startTimer = () => {
      if (document.hidden || timerId !== null) return
      startedAt = Date.now()
      timerId = window.setTimeout(() => {
        timerId = null
        triggerReached = true
        tryArm()
      }, Math.max(0, remainingMs))
    }

    const pauseTimer = () => {
      if (startedAt !== null) {
        remainingMs = Math.max(0, remainingMs - (Date.now() - startedAt))
        startedAt = null
      }
      clearTimer()
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseTimer()
      } else {
        startTimer()
      }
    }

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      if (
        docHeight > winHeight * MIN_SCROLLABLE_RATIO &&
        (window.scrollY + winHeight) / docHeight >= SCROLL_TRIGGER_RATIO
      ) {
        triggerReached = true
      }
      tryArm()
    }

    startTimer()
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      clearTimer()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('scroll', onScroll)
    }
  }, [eligible, dismissed, armed])

  // Zero-collision overlay & cookie-consent watcher
  useEffect(() => {
    if (!eligible || dismissed || !armed) {
      setSuppressed(true)
      return
    }

    const syncSuppressed = () => {
      setSuppressed(hasActiveBlockingOverlay())
    }

    syncSuppressed()

    const observer = new MutationObserver(syncSuppressed)
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        'role',
        'aria-modal',
        'aria-expanded',
        'aria-hidden',
        'inert',
        'hidden',
        'data-pro-cookie',
        'data-ba-menu-open',
        'data-ba-search-open',
        'data-ba-calendar-popover',
        'data-gmaps-streetview',
        'data-ubm-open',
        'data-ubm-root',
        'data-fh-modal',
        'data-fh-modal-open',
        'data-pdf-modal',
      ],
    })

    const pollId = window.setInterval(syncSuppressed, 1000)

    return () => {
      observer.disconnect()
      window.clearInterval(pollId)
    }
  }, [eligible, dismissed, armed])

  // The toast never covers the site footer: while any part of the footer is on
  // screen it steps aside (without counting as a dismissal) and returns when the
  // visitor scrolls back up.
  useEffect(() => {
    if (!eligible || dismissed || !armed) return
    if (typeof IntersectionObserver === 'undefined') return
    const visible = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setFooterOnScreen(visible.size > 0)
    })
    const watched = new Set<Element>()
    const watch = () => {
      document.querySelectorAll(FOOTER_SELECTOR).forEach((el) => {
        if (watched.has(el)) return
        watched.add(el)
        io.observe(el)
      })
    }
    watch()
    // The footer is loaded with the page shell; re-check briefly in case it mounts late.
    const retry = window.setInterval(watch, 1500)
    const stopRetry = window.setTimeout(() => window.clearInterval(retry), 15000)
    return () => {
      io.disconnect()
      window.clearInterval(retry)
      window.clearTimeout(stopRetry)
      setFooterOnScreen(false)
    }
  }, [eligible, dismissed, armed])

  const showableIgnoringFooter = eligible && armed && !dismissed && !suppressed
  const shouldShow = showableIgnoringFooter && !footerOnScreen

  // When the footer scrolls into view, keep the toast mounted for its 260ms
  // fade-out instead of cutting it off mid-frame.
  const [footerFading, setFooterFading] = useState(false)
  const wasShownRef = useRef(false)
  useEffect(() => {
    if (shouldShow) {
      wasShownRef.current = true
      setFooterFading(false)
      return
    }
    if (wasShownRef.current && showableIgnoringFooter && footerOnScreen) {
      wasShownRef.current = false
      setFooterFading(true)
      const t = window.setTimeout(() => setFooterFading(false), 300)
      return () => window.clearTimeout(t)
    }
    wasShownRef.current = false
  }, [shouldShow, showableIgnoringFooter, footerOnScreen])

  // Trigger CSS slide-in transition on the next animation frame after mount
  useEffect(() => {
    if (!shouldShow) {
      setEntered(false)
      return
    }
    let raf2 = 0
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setEntered(true)
      })
    })
    return () => {
      window.cancelAnimationFrame(raf1)
      window.cancelAnimationFrame(raf2)
    }
  }, [shouldShow])

  const dismiss = useCallback((immediate = false) => {
    persistDismissal()
    setEntered(false)

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (immediate || prefersReduced) {
      setClosing(false)
      setDismissed(true)
      return
    }

    setClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      setClosing(false)
      setDismissed(true)
    }, 300)
  }, [])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  // Dismiss on Escape key while open and visible
  useEffect(() => {
    if (!shouldShow) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shouldShow, dismiss])

  // Capture-phase window click hook so external booking links intercepted by
  // UnifiedBookingModal (which stops propagation on document capture) still
  // persist our 7-day dismissal immediately without blocking the modal launch.
  useEffect(() => {
    if (!shouldShow) return
    const onWindowCaptureClick = (event: MouseEvent) => {
      const target = event.target as Element | null
      if (!target || !popupRef.current?.contains(target)) return
      if (target.closest('[data-ba-trip-cta]')) {
        persistDismissal()
        window.setTimeout(() => {
          dismiss(true)
        }, 0)
      }
    }
    window.addEventListener('click', onWindowCaptureClick, true)
    return () => window.removeEventListener('click', onWindowCaptureClick, true)
  }, [shouldShow, dismiss])

  if (!eligible) return null
  if (!shouldShow && !closing && !footerFading) return null

  const useAlleghenyPass =
    pathname.startsWith('/allegheny-national-forest') ||
    isListed('/allegheny-national-forest/day-use-pass')

  const passHref = useAlleghenyPass
    ? '/allegheny-national-forest/day-use-pass'
    : 'https://escape.baserves.com/bankhead-national-forest'

  const handlePrimaryClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    dismiss(true)

    // On property microsites, trigger the property's own live booking CTA or inline section
    // rather than pulling the visitor off the park page.
    if (document.querySelector('[data-ba-property-header="1"]')) {
      const parkBookLink = document.querySelector<HTMLAnchorElement>(
        '[data-lk-booking-cta][href], [data-lk-hero-primary][href]',
      )
      if (parkBookLink) {
        const href = parkBookLink.getAttribute('href') || ''
        if (href && !href.startsWith('/contact')) {
          event.preventDefault()
          parkBookLink.click()
        }
      }
    }
  }

  return (
    <aside
      ref={popupRef}
      role="region"
      aria-label="Seasonal Trip Planner"
      data-ba-trip-popup=""
      data-open={entered && shouldShow ? 'true' : 'false'}
      aria-hidden={footerFading && !shouldShow ? true : undefined}
      data-reader-skip=""
    >
      <span className="ba-tp-eyebrow">2027 Reservations</span>

      <button
        type="button"
        onClick={() => dismiss()}
        aria-label="Dismiss trip planner"
        data-ba-trip-close=""
        className="ba-tp-close"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="h-4 w-4"
        >
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>

      <p id="ba-trip-popup-heading" className="ba-tp-heading">
        <span className="ba-tp-h-full">Plan Your 2027 Park &amp; Cabin Stay</span>
        <span className="ba-tp-h-short">2027 Stays &amp; Annual Passes</span>
      </p>

      <p className="ba-tp-copy">
        Reserve lakeside cabins, campsites, and annual vehicle passes online.
      </p>

      <div className="ba-tp-actions">
        <Link
          href="/experiences"
          onClick={handlePrimaryClick}
          data-ba-trip-cta="reserve"
          className="ba-tp-primary"
        >
          <span className="ba-tp-label-full">Cabins &amp; Stays</span>
          <span className="ba-tp-label-short">Explore</span>
        </Link>

        {useAlleghenyPass ? (
          <Link
            href={passHref}
            onClick={() => dismiss(true)}
            data-ba-trip-cta="passes"
            className="ba-tp-pass-btn"
          >
            <span>2027 Pass &middot; $65</span>
            <ActionSymbol href={passHref} className="ba-tp-arrow h-3.5 w-3.5 shrink-0" />
          </Link>
        ) : (
          <a
            href={passHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Book 2027 Day-Use Pass, $65"
            onClick={() => dismiss(true)}
            data-ba-trip-cta="passes"
            className="ba-tp-pass-btn"
          >
            <span>2027 Pass &middot; $65</span>
            <ActionSymbol href={passHref} className="ba-tp-arrow h-3.5 w-3.5 shrink-0" />
          </a>
        )}
      </div>

      <div className="ba-tp-footer-row">
        <Link
          href="/states"
          onClick={() => dismiss(true)}
          data-ba-trip-cta="states"
          className="ba-tp-text-link"
        >
          <span className="ba-tp-label-full">Browse parks by state</span>
          <span className="ba-tp-label-short">Browse states</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </aside>
  )
}
