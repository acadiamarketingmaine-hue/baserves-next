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

function PineCompassEmblem() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ba-tp-emblem"
    >
      {/* Compass arch ring with cardinal north tick */}
      <path d="M12 2.25v2" />
      <path d="M4.25 14.5A8 8 0 1 1 19.75 14.5" />
      <path d="M3.25 19.25h17.5" />
      {/* Minimalist open-stroke conifer inside arch */}
      <path d="M12 7.5v11.75" />
      <path d="M9.4 12.6 12 9.4l2.6 3.2" />
      <path d="M8.4 16.2 12 12.4l3.6 3.8" />
    </svg>
  )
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
        setArmed(true)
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
        setArmed(true)
      }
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

  const shouldShow = eligible && armed && !dismissed && !suppressed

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
  if (!shouldShow && !closing) return null

  const useAlleghenyPass =
    pathname.startsWith('/allegheny-national-forest') ||
    isListed('/allegheny-national-forest/day-use-pass')

  const passHref = useAlleghenyPass
    ? '/allegheny-national-forest/day-use-pass'
    : 'https://escape.baserves.com/bankhead-national-forest'

  const handlePrimaryReserveClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    dismiss(true)
    if (pathname === '/') {
      const target =
        document.getElementById('book-direct') ||
        document.getElementById('ba-v2-properties')
      if (!target) return
      event.preventDefault()
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const header = document.querySelector<HTMLElement>('header[data-ba-parent-header]')
      const headerOffset = (header?.getBoundingClientRect().height ?? 110) + 12
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset)
      window.scrollTo({
        top,
        behavior: prefersReduced ? 'auto' : 'smooth',
      })
      return
    }

    // On property microsites, trigger the property's own live booking CTA or inline section
    // rather than pulling the visitor off the park page back to /#book-direct.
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
      data-reader-skip=""
    >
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

      <div className="ba-tp-eyebrow-row">
        <PineCompassEmblem />
        <span className="ba-tp-eyebrow">Seasonal Trip Planner</span>
      </div>

      <p id="ba-trip-popup-heading" className="ba-tp-heading">
        Plan Your 2027 Park &amp; Cabin Stay
      </p>

      <p className="ba-tp-copy">
        Official cabin, lakeside campground, and day-use pass reservations across America&apos;s public lands.
      </p>

      <div className="ba-tp-actions">
        <Link
          href="/#book-direct"
          onClick={handlePrimaryReserveClick}
          data-ba-trip-cta="reserve"
          className="ba-tp-primary"
        >
          <span>Reserve Cabins &amp; Lodges</span>
          <ActionSymbol href="/#book-direct" className="ba-tp-arrow h-4 w-4 shrink-0" />
        </Link>

        <div className="ba-tp-pass-row">
          <div className="ba-tp-pass-meta">
            <span className="ba-tp-pass-kicker">2027 Day-Use Pass</span>
            <span className="ba-tp-pass-sub">Annual Vehicle Pass &middot; $65</span>
          </div>
          {useAlleghenyPass ? (
            <Link
              href={passHref}
              onClick={() => dismiss(true)}
              data-ba-trip-cta="passes"
              className="ba-tp-pass-btn"
            >
              <span>View Pass</span>
              <ActionSymbol href={passHref} className="ba-tp-arrow h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : (
            <a
              href={passHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Book 2027 Day-Use Pass"
              onClick={() => dismiss(true)}
              data-ba-trip-cta="passes"
              className="ba-tp-pass-btn"
            >
              <span>Book</span>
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
            <span className="ba-tp-text-label">Find a Park by State</span>
            <ActionSymbol href="/states" className="ba-tp-arrow h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </aside>
  )
}
