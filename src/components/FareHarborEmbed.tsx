'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { bandTint, bandWhite, body, h2, telHref } from '@/components/property/lakeside/styles'
import './fareharbor.css'

export interface FareHarborTab {
  id: string
  label: string
  url: string
  description?: string
}

export interface FareHarborEmbedProps {
  /** Park display name, e.g. "Meramec State Park". */
  parkName: string
  /** Optional small-caps eyebrow above the section heading. */
  eyebrow?: string
  /** Section H2 heading. */
  heading: string
  /** Short editorial lead next to the heading. */
  intro: string
  /** One or more FareHarbor booking flows to display. */
  tabs: readonly FareHarborTab[]
  /** Optional park phone number shown in the footer strip. */
  phone?: string
  /** Section band background surface. */
  band?: 'tint' | 'white' | 'paper'
}

export default function FareHarborEmbed({
  parkName,
  eyebrow = 'Online Reservations',
  heading,
  intro,
  tabs,
  phone,
  band = 'tint',
}: FareHarborEmbedProps) {
  const baseId = useId()
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '')
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)
  const [inView, setInView] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0]
  const isMultiTab = tabs.length > 1
  const isLoaded = Boolean(activeTab && loadedUrl === activeTab.url)

  useEffect(() => {
    const el = frameRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || !activeTab || loadedUrl === activeTab.url) return
    const timer = window.setTimeout(() => {
      setLoadedUrl(activeTab.url)
    }, 12000)
    return () => window.clearTimeout(timer)
  }, [inView, activeTab, loadedUrl])

  if (!activeTab) return null

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!isMultiTab) return
    let nextIndex = -1
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1
    if (nextIndex === -1) return
    event.preventDefault()
    const nextTab = tabs[nextIndex]
    if (nextTab) {
      setActiveId(nextTab.id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  const bandClass = band === 'white' ? bandWhite : band === 'tint' ? bandTint : ''

  return (
    <section
      id="book-online"
      data-fh-embed-section=""
      className={`scroll-mt-28 py-14 md:py-24 lg:py-[120px] ${bandClass}`}
    >
      <div className="mx-auto w-full max-w-[1290px] px-5 md:px-10 lg:px-12">
        <div
          data-lk-section-header="split"
          className="mb-8 md:mb-12 lg:flex lg:items-end lg:justify-between lg:gap-16"
        >
          <div data-lk-section-title-group="">
            <p
              data-lk-eyebrow-label=""
              className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-lake-ember"
            >
              {eyebrow}
            </p>
            <h2 data-lk-section-heading="" className={`${h2} text-lake-ink`}>
              {heading}
            </h2>
          </div>
          <p data-lk-section-intro="" className={`${body} mt-4 max-w-[520px] lg:mt-0 lg:pb-2`}>
            {intro}
          </p>
        </div>

        <div
          ref={frameRef}
          data-fh-embed-frame=""
          className="overflow-hidden rounded-lg border border-lake-line border-t-[3px] border-t-[#c9a227] bg-white shadow-[0_20px_50px_-28px_rgba(18,32,23,0.22)]"
        >
          {/* BA forest green architectural header bar */}
          <div
            data-fh-embed-header=""
            className="flex flex-col items-start gap-3.5 bg-[#163822] px-4 py-4 text-white sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-5"
          >
            <div className="w-full min-w-0 sm:w-auto sm:flex-1">
              <p className="mb-1 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#e2c25a] sm:text-[11px] sm:tracking-[0.16em]">
                <span data-fh-dot="" aria-hidden="true" className="h-2 w-2 shrink-0 bg-emerald-400" />
                <span>Live Availability — Instant Confirmation</span>
              </p>
              <p className="text-[17px] font-medium leading-snug text-white sm:truncate sm:text-[20px]">
                {parkName} — {activeTab.label}
              </p>
            </div>

            <a
              href={activeTab.url}
              target="_blank"
              rel="noopener noreferrer"
              data-fh-direct="true"
              data-fh-direct-btn=""
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-white/35 bg-transparent px-4 py-2 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2c25a]"
            >
              <span>Open in New Tab</span>
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M14 5h5v5m0-5L10 14M19 14v5H5V5h5" />
              </svg>
            </a>
          </div>

          {/* Tab strip for multi-offering parks; crisp offering sub-bar for single-offering parks */}
          {isMultiTab ? (
            <div
              data-fh-embed-tabs=""
              role="tablist"
              aria-label={`${parkName} booking categories`}
              className="flex overflow-x-auto border-b border-lake-line bg-[#f5f6f5]"
            >
              {tabs.map((tab, index) => {
                const selected = tab.id === activeTab.id
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[index] = el
                    }}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    data-fh-embed-tab=""
                    onClick={() => setActiveId(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`min-h-[48px] shrink-0 whitespace-nowrap border-b-[3px] border-r border-r-[#d7ddd9]/60 last:border-r-0 px-5 py-3 text-[12.5px] uppercase tracking-[0.09em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#163822] sm:px-6 sm:text-[13px] ${
                      selected
                        ? 'border-[#c9a227] bg-white font-semibold text-[#163822]'
                        : 'border-transparent bg-transparent font-medium text-[#4a544e]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          ) : (
            <div
              data-fh-embed-tabs=""
              className="flex flex-wrap items-center justify-between gap-2 border-b border-lake-line bg-[#f5f6f5] px-4 py-3 sm:px-6"
            >
              <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.1em] text-[#163822]">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-[#c9a227]" />
                {activeTab.label}
              </span>
              {activeTab.description && (
                <span className="text-[13.5px] text-[#4a544e]">{activeTab.description}</span>
              )}
            </div>
          )}

          {/* Embedded FareHarbor booking frame */}
          <div
            id={`${baseId}-panel`}
            role={isMultiTab ? 'tabpanel' : undefined}
            aria-labelledby={isMultiTab ? `${baseId}-tab-${activeTab.id}` : undefined}
            className="relative min-h-[700px] w-full bg-white md:min-h-[820px]"
          >
            {!isLoaded && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/95 px-6 text-center"
              >
                <div
                  data-fh-spinner=""
                  aria-hidden="true"
                  className="h-9 w-9 animate-spin border-2 border-[#163822]/20 border-t-[#163822]"
                />
                <p className="text-[15px] font-medium text-[#1c2520]">
                  Loading {activeTab.label} availability...
                </p>
                <p className="max-w-md text-[13.5px] text-[#5a625b]">
                  Secure online reservations powered by FareHarbor.
                </p>
              </div>
            )}

            <iframe
              key={activeTab.url}
              src={activeTab.url}
              title={`${parkName} — ${activeTab.label} online booking`}
              loading="lazy"
              allow="payment"
              onLoad={() => setLoadedUrl(activeTab.url)}
              className="block h-[700px] min-h-[700px] w-full border-0 bg-white md:h-[820px] md:min-h-[820px]"
            />
          </div>

          {/* Grounded utility footer strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-lake-line bg-[#f8f9f8] px-4 py-3 text-[13px] text-[#4a544e] sm:px-6">
            <p>
              Official BA Services reservation portal — live dates and instant confirmation via FareHarbor.
            </p>
            {phone && (
              <p className="inline-flex items-center gap-1.5">
                <span>Questions? Call</span>
                <a
                  href={telHref(phone)}
                  className="inline-flex min-h-[44px] items-center font-semibold text-[#163822] underline decoration-[#163822]/40 underline-offset-4 hover:decoration-[#163822]"
                >
                  {phone}
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
