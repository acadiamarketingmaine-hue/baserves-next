'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import './fareharbor.css'

type ActiveFareHarbor = {
  url: string
  title: string
  eyebrow: string
}

const GENERIC_LINK_LABELS = new Set([
  'book',
  'book now',
  'book online',
  'book your stay',
  'book your trip',
  'book your adventure',
  'book a stay',
  'book a cabin',
  'book a site',
  'reserve',
  'reserve now',
  'reserve online',
  'reserve a site',
  'make a reservation',
  'check availability',
  'view availability',
  'open in new tab',
  'online booking',
])

const PARK_NAMES: Record<string, string> = {
  meramecpark: 'Meramec State Park',
  washingtonstateparkmo: 'Washington State Park',
  canalbridgeme: 'Canal Bridge Campground',
}

function isFareHarborBookUrl(url: URL): boolean {
  return (
    (url.protocol === 'https:' || url.protocol === 'http:') &&
    /(^|\.)fareharbor\.com$/i.test(url.hostname) &&
    /^\/embeds\/book\/[^/]+/i.test(url.pathname)
  )
}

function extractShortname(pathname: string): string {
  const match = pathname.match(/^\/embeds\/book\/([^/]+)/i)
  return (match?.[1] || '').toLowerCase()
}

function humanizeShortname(shortname: string): string {
  if (!shortname) return 'Online Reservations'
  if (PARK_NAMES[shortname]) return PARK_NAMES[shortname]
  return shortname
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
}

function inferOfferingEyebrow(url: URL, shortname: string): string {
  const flow = url.searchParams.get('flow') || ''
  if (shortname === 'meramecpark') {
    if (/\/items\/305135\b/.test(url.pathname)) return 'River Floating & Watercraft'
    if (flow === '1196329') return 'Cabins & Hickory Ridge Motel'
    if (flow === '889002') return 'Cabin Reservations'
    if (flow === '891015') return 'Hickory Ridge Motel'
    return 'Online Reservations'
  }
  if (shortname === 'washingtonstateparkmo') {
    if (flow === '926821') return 'Cabin Reservations'
    return 'Online Reservations'
  }
  if (shortname === 'canalbridgeme') {
    if (flow === '1064313') return 'Campsite Reservations'
    return 'Online Reservations'
  }
  return 'Online Reservations'
}

function resolveBookingMeta(source: HTMLElement | null, resolved: URL): { title: string; eyebrow: string } {
  const shortname = extractShortname(resolved.pathname)
  const parkName = humanizeShortname(shortname)
  const eyebrow = inferOfferingEyebrow(resolved, shortname)

  const explicit = source?.getAttribute('data-fh-title')?.trim()
  if (explicit) {
    return { title: explicit, eyebrow }
  }

  const rawText = (source?.textContent || '').replace(/\s+/g, ' ').trim()
  if (rawText && rawText.length <= 60 && !GENERIC_LINK_LABELS.has(rawText.toLowerCase())) {
    const mentionsPark = parkName !== 'Online Reservations' && rawText.toLowerCase().includes(parkName.toLowerCase())
    return {
      title: mentionsPark ? rawText : `${parkName} — ${rawText}`,
      eyebrow,
    }
  }

  return { title: parkName, eyebrow }
}

function isDirectBypass(el: HTMLElement): boolean {
  if (!el.hasAttribute('data-fh-direct')) return false
  return el.getAttribute('data-fh-direct') !== 'false'
}

export default function FareHarborModal() {
  const [active, setActive] = useState<ActiveFareHarbor | null>(null)
  const [loaded, setLoaded] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)

  const openBooking = useCallback((next: ActiveFareHarbor) => {
    openerRef.current = document.activeElement as HTMLElement | null
    setLoaded(false)
    setActive(next)
  }, [])

  const closeModal = useCallback(() => {
    setActive(null)
    setLoaded(false)
  }, [])

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor || isDirectBypass(anchor)) return

      const rawHref = anchor.getAttribute('href')
      if (!rawHref) return

      let resolved: URL
      try {
        resolved = new URL(rawHref, window.location.origin)
      } catch {
        return
      }

      if (!isFareHarborBookUrl(resolved)) return

      resolved.protocol = 'https:'
      event.preventDefault()

      const { title, eyebrow } = resolveBookingMeta(anchor, resolved)
      openBooking({
        url: resolved.toString(),
        title,
        eyebrow,
      })
    }

    const handleSubmit = (event: SubmitEvent) => {
      if (event.defaultPrevented) return
      const form = event.target as HTMLFormElement | null
      if (!form || form.tagName !== 'FORM' || isDirectBypass(form)) return

      const method = (form.getAttribute('method') || 'get').toLowerCase()
      if (method !== 'get') return

      const rawAction = form.getAttribute('action')
      if (!rawAction) return

      let resolved: URL
      try {
        resolved = new URL(rawAction, window.location.origin)
      } catch {
        return
      }

      if (!isFareHarborBookUrl(resolved)) return
      if (typeof form.checkValidity === 'function' && !form.checkValidity()) return

      resolved.protocol = 'https:'
      const formData = new FormData(form)
      formData.forEach((value, key) => {
        if (typeof value === 'string' && value.trim().length > 0) {
          resolved.searchParams.set(key, value.trim())
        }
      })
      if (!resolved.searchParams.has('full-items')) {
        resolved.searchParams.set('full-items', 'yes')
      }

      event.preventDefault()
      const { title, eyebrow } = resolveBookingMeta(form, resolved)
      openBooking({
        url: resolved.toString(),
        title,
        eyebrow,
      })
    }

    document.addEventListener('click', handleClick, true)
    document.addEventListener('submit', handleSubmit, true)
    return () => {
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('submit', handleSubmit, true)
    }
  }, [openBooking])

  useEffect(() => {
    if (!active) return

    const html = document.documentElement
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    html.setAttribute('data-fh-modal-open', 'true')

    closeRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal()
      }
    }

    const safetyTimer = window.setTimeout(() => {
      setLoaded(true)
    }, 12000)

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(safetyTimer)
      document.removeEventListener('keydown', handleKeyDown)
      html.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      html.removeAttribute('data-fh-modal-open')
      openerRef.current?.focus?.({ preventScroll: true })
    }
  }, [active, closeModal])

  if (!active) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={active.title}
      data-fh-modal="open"
      className="fixed inset-0 z-[10001] flex items-stretch justify-center bg-[#1c2520]/80 p-0 sm:items-center sm:p-6"
      onClick={closeModal}
    >
      <div
        data-fh-modal-panel=""
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden border-t-[3px] border-[#c9a227] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.38)] sm:h-[88vh] sm:max-w-5xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          data-fh-modal-header=""
          className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 bg-[#1c2520] px-4 py-3.5 text-white border-b border-white/15 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-x-4 sm:px-6 sm:py-4"
        >
          <div className="col-start-1 row-start-1 min-w-0">
            <p className="mb-0.5 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#e2c25a] sm:text-[11px]">
              <span data-fh-dot="" aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-emerald-400" />
              <span className="truncate">{active.eyebrow}</span>
            </p>
            <h2
              data-fh-modal-title=""
              className="text-[17px] font-medium leading-snug text-white sm:truncate sm:text-[20px]"
            >
              {active.title}
            </h2>
          </div>

          <a
            href={active.url}
            target="_blank"
            rel="noopener noreferrer"
            data-fh-direct="true"
            data-fh-direct-btn=""
            className="col-start-1 row-start-2 mt-2.5 inline-flex min-h-[44px] items-center gap-1.5 justify-self-start rounded-full border border-white/35 bg-transparent px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2c25a] sm:col-start-2 sm:row-start-1 sm:mt-0 sm:px-4 sm:text-[11.5px]"
          >
            <span>Open in New Tab</span>
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M14 5h5v5m0-5L10 14M19 14v5H5V5h5" />
            </svg>
          </a>

          <button
            ref={closeRef}
            type="button"
            onClick={closeModal}
            aria-label="Close booking window"
            data-fh-close-btn=""
            className="col-start-2 row-start-1 inline-flex h-11 w-11 shrink-0 items-center justify-center self-start rounded-full border border-white/35 bg-transparent text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2c25a] sm:col-start-3 sm:self-center"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="square" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="relative min-h-0 flex-1 bg-white">
          {!loaded && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white px-6 text-center"
            >
              <div
                data-fh-spinner=""
                aria-hidden="true"
                className="h-9 w-9 animate-spin border-2 border-[#163822]/20 border-t-[#163822]"
              />
              <p className="text-[15px] font-medium text-[#1c2520]">
                Loading secure FareHarbor booking...
              </p>
              <p className="max-w-md text-[13.5px] text-[#5a625b]">
                Live dates, rates, and instant confirmation for {active.title}.
              </p>
            </div>
          )}

          <iframe
            key={active.url}
            src={active.url}
            title={active.title}
            allow="payment"
            onLoad={() => setLoaded(true)}
            className="h-full w-full border-0 bg-white"
          />
        </div>
      </div>
    </div>
  )
}
