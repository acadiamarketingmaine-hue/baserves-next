'use client'

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { bandTint, bandWhite, body, h2, telHref } from '@/components/property/lakeside/styles'
import {
  dispatchOpenUnifiedBooking,
  type FareHarborShortname,
  type UnifiedCatalogItem,
} from '@/lib/unified-booking'
import { getCachedParkCatalog, loadUnifiedParkCatalog } from './UnifiedBookingModal'
import './unified-booking.css'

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
  /** Render only the inner booking frame without an outer <section> or section heading (for tabbed containers). */
  embedded?: boolean
}

function detectShortname(tabs: readonly FareHarborTab[]): FareHarborShortname {
  for (const tab of tabs) {
    const m = tab.url.match(/\/embeds\/book\/([^/?#]+)/i)
    const sn = (m?.[1] || '').toLowerCase()
    if (sn === 'meramecpark' || sn === 'washingtonstateparkmo' || sn === 'canalbridgeme') {
      return sn
    }
  }
  return 'meramecpark'
}

function fallbackPreviewItems(shortname: FareHarborShortname): UnifiedCatalogItem[] {
  if (shortname === 'meramecpark') {
    return [
      {
        id: 'fh-meramecpark-305135',
        parkId: 'meramecpark',
        engine: 'fareharbor',
        category: 'river-floating',
        title: 'Meramec River Float Trips (Canoes, Kayaks & Rafts)',
        subtitle: '5-mile scenic river float · Shuttle included from Riverstop Store',
        badges: ['2027 Season Open', 'Electronic Waiver Required', '2–5 Hours · 5 Miles'],
        price: null,
        priceLabel: 'Canoes, Kayaks & 6–10 Person Rafts',
        priceUnit: 'trip',
        selectionMode: 'quantity',
        capacity: 10,
        images: ['/images/meramec-state-park/meramec-river.jpg'],
        descriptionParagraphs: [
          'Paddle a scenic 5-mile stretch of the gentle Meramec River by canoe, single kayak, or 6–10 person raft with shuttle transport to Sappington Bridge.',
        ],
        shortname: 'meramecpark',
        itemPk: 305135,
        directUrl: 'https://fareharbor.com/embeds/book/meramecpark/items/305135/?full-items=yes',
      },
      {
        id: 'fh-meramecpark-436319',
        parkId: 'meramecpark',
        engine: 'fareharbor',
        category: 'cabins',
        title: 'Park Cabins (1–5 Bedrooms)',
        subtitle: '19 cabins sleeping 4 to 12 guests · Pet-friendly & ADA options',
        badges: ['1–7 Night Stays', 'Up to 12 Guests', 'Pet-Friendly Options'],
        price: null,
        priceLabel: '1–7 Night Stays · Live Rates at Checkout',
        priceUnit: 'night',
        selectionMode: 'stay',
        capacity: 12,
        images: ['/images/meramec-state-park/cabin-2.jpg'],
        descriptionParagraphs: [
          'Historic Meramec State Park cabins nestled among Ozark hardwoods steps from the river, Fisher Cave, and wooded trails.',
        ],
        shortname: 'meramecpark',
        itemPk: 436319,
        directUrl: 'https://fareharbor.com/embeds/book/meramecpark/?flow=889002',
      },
      {
        id: 'fh-meramecpark-436429',
        parkId: 'meramecpark',
        engine: 'fareharbor',
        category: 'motel',
        title: 'Hickory Ridge Motel Rooms',
        subtitle: 'Standard & loft motel rooms · Sleeps 4–6 guests',
        badges: ['Standard & Loft Rooms', 'Up to 6 Guests', '1–7 Night Stays'],
        price: null,
        priceLabel: '1–7 Night Stays · Live Rates at Checkout',
        priceUnit: 'night',
        selectionMode: 'stay',
        capacity: 6,
        images: ['/images/meramec-state-park/hickory-ridge-motel.jpg'],
        descriptionParagraphs: [
          'Comfortable motel rooms and loft suites at Hickory Ridge with easy access to park dining, cave tours, and float check-in.',
        ],
        shortname: 'meramecpark',
        itemPk: 436429,
        directUrl: 'https://fareharbor.com/embeds/book/meramecpark/?flow=891015',
      },
    ]
  }
  if (shortname === 'washingtonstateparkmo') {
    return [
      {
        id: 'fh-washingtonstateparkmo-444753',
        parkId: 'washingtonstateparkmo',
        engine: 'fareharbor',
        category: 'cabins',
        title: 'Washington State Park Cabins',
        subtitle: '11 historic park cabins · 1–7 night stays · Dog-friendly options',
        badges: ['1–7 Night Stays', 'Up to 6 Guests', 'Dog-Friendly Options'],
        price: null,
        priceLabel: '1–7 Night Stays · Live Rates at Checkout',
        priceUnit: 'night',
        selectionMode: 'stay',
        capacity: 6,
        images: ['/images/washington-thunderbird-lodge.png'],
        descriptionParagraphs: [
          'Historic CCC-built cabins in Washington State Park surrounded by trails, Big River bluffs, and ancient petroglyphs.',
        ],
        shortname: 'washingtonstateparkmo',
        itemPk: 444753,
        directUrl: 'https://fareharbor.com/embeds/book/washingtonstateparkmo/?full-items=yes&flow=926821',
      },
      {
        id: 'fh-washingtonstateparkmo-444880',
        parkId: 'washingtonstateparkmo',
        engine: 'fareharbor',
        category: 'river-floating',
        title: 'Big River 3-Mile Float Trip',
        subtitle: 'Scenic 3-mile float on the Big River · Shuttle included',
        badges: ['3-Mile Float', 'Canoes, Kayaks & Rafts', 'Shuttle Included'],
        price: null,
        priceLabel: 'Watercraft Rentals · Live Rates at Checkout',
        priceUnit: 'trip',
        selectionMode: 'quantity',
        capacity: 8,
        images: ['/images/Washington-State-Park-1.png'],
        descriptionParagraphs: [
          'Float 3 relaxing miles along the Big River with concession check-in and scheduled shuttle service.',
        ],
        shortname: 'washingtonstateparkmo',
        itemPk: 444880,
        directUrl: 'https://fareharbor.com/embeds/book/washingtonstateparkmo/items/444880/calendar/?full-items=no',
      },
    ]
  }
  return [
    {
      id: 'fh-canalbridgeme-502374',
      parkId: 'canalbridgeme',
      engine: 'fareharbor',
      category: 'campsites',
      title: 'Saco River Tent Campsites (Sites 1–36)',
      subtitle: '36 spacious non-electric sites · Fire pit, picnic table & heated showers',
      badges: ['1–7 Night Stays', 'Up to 8 Guests', 'Pet-Friendly', 'Saco River Beach'],
      price: null,
      priceLabel: '1–7 Night Stays · Live Rates at Checkout',
      priceUnit: 'night',
      selectionMode: 'stay',
      capacity: 8,
      images: ['/images/canal-bridge/beach-1.jpg'],
      descriptionParagraphs: [
        'Choose from 36 wooded and riverside tent campsites along Fryeburg’s sandy Saco River beach with free heated showers.',
      ],
      shortname: 'canalbridgeme',
      itemPk: 502374,
      directUrl: 'https://fareharbor.com/embeds/book/canalbridgeme/?full-items=yes&flow=1064313',
    },
  ]
}

function filterItemsForTab(
  items: UnifiedCatalogItem[],
  tabId: string,
): UnifiedCatalogItem[] {
  if (tabId === 'all') {
    // Showcase a curated balanced view: float trip first, plus top items across categories
    const floats = items.filter((i) => i.category === 'river-floating')
    const cabins = items.filter((i) => i.category === 'cabins')
    const motel = items.filter((i) => i.category === 'motel')
    const venues = items.filter((i) => i.category === 'venues')
    const campsites = items.filter((i) => i.category === 'campsites')
    return [...floats, ...cabins.slice(0, 4), ...motel.slice(0, 2), ...venues.slice(0, 2), ...campsites.slice(0, 6)]
  }
  if (tabId === 'lodging') {
    return items.filter((i) => i.category === 'cabins' || i.category === 'motel' || i.category === 'venues')
  }
  if (tabId === 'cabins') return items.filter((i) => i.category === 'cabins')
  if (tabId === 'motel') return items.filter((i) => i.category === 'motel')
  if (tabId === 'river-floating') return items.filter((i) => i.category === 'river-floating')
  if (tabId === 'campsites') return items.filter((i) => i.category === 'campsites')
  return items
}

export default function FareHarborEmbed({
  parkName,
  eyebrow = 'Online Reservations',
  heading,
  intro,
  tabs,
  phone,
  band = 'tint',
  embedded = false,
}: FareHarborEmbedProps) {
  const baseId = useId()
  const shortname = useMemo(() => detectShortname(tabs), [tabs])
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '')
  const [catalog, setCatalog] = useState<UnifiedCatalogItem[]>(() => {
    const cached = getCachedParkCatalog(shortname)
    return cached && cached.length > 0 ? cached : fallbackPreviewItems(shortname)
  })
  const [expanded, setExpanded] = useState(false)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0]
  const isMultiTab = tabs.length > 1

  useEffect(() => {
    let cancelled = false
    void loadUnifiedParkCatalog(shortname).then((loaded) => {
      if (!cancelled && loaded.length > 0) {
        setCatalog(loaded)
      }
    })
    return () => {
      cancelled = true
    }
  }, [shortname])

  const filteredItems = useMemo(() => {
    const matched = filterItemsForTab(catalog, activeTab?.id ?? 'all')
    return matched.length > 0 ? matched : catalog
  }, [catalog, activeTab?.id])

  const visibleItems = expanded ? filteredItems : filteredItems.slice(0, 6)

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
      setExpanded(false)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  const bandClass = band === 'white' ? bandWhite : band === 'tint' ? bandTint : ''

  const frameContent = (
    <div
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
              data-booking-direct="true"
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

          {/* Native BA Category Tab Strip */}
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
                    onClick={() => {
                      setActiveId(tab.id)
                      setExpanded(false)
                    }}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`min-h-[48px] shrink-0 whitespace-nowrap border-b-[3px] border-r border-r-[#d7ddd9]/60 px-5 py-3 text-[12.5px] uppercase tracking-[0.09em] transition-colors last:border-r-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#163822] sm:px-6 sm:text-[13px] ${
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

          {/* Native BA Offering Cards Grid (ZERO raw FareHarbor catalog iframes!) */}
          <div
            id={`${baseId}-panel`}
            role={isMultiTab ? 'tabpanel' : undefined}
            aria-labelledby={isMultiTab ? `${baseId}-tab-${activeTab.id}` : undefined}
            className="bg-white p-5 sm:p-6 md:p-8"
          >
            <div
              className={`grid grid-cols-1 gap-6 ${
                visibleItems.length === 1
                  ? 'md:grid-cols-1 lg:max-w-[780px]'
                  : visibleItems.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {visibleItems.map((item, idx) => {
                const photo = item.images[0] || '/images/meramec-state-park/cabin-2.jpg'
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden border border-[#d7ddd9] bg-white transition-colors hover:border-[#163822]/45"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#eef1ef]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo}
                        alt={item.title}
                        loading={embedded || idx < 3 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      {item.badges.length > 0 && (
                        <div className="mb-2.5 flex flex-wrap gap-1.5">
                          {item.badges.slice(0, 3).map((b) => (
                            <span
                              key={b}
                              className="inline-block bg-[#eef3f0] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#163822]"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      )}

                      <h3 className="text-[18px] font-semibold leading-snug text-[#1c2520]">
                        {item.title}
                      </h3>

                      {item.descriptionParagraphs[0] && (
                        <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-[#4a544e]">
                          {item.descriptionParagraphs[0]}
                        </p>
                      )}

                      <div className="mt-auto pt-4">
                        <p className="mb-3 text-[13px] font-semibold text-[#163822]">
                          {item.priceLabel}
                        </p>
                        <a
                          href={item.directUrl}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                            e.preventDefault()
                            dispatchOpenUnifiedBooking({
                              parkId: shortname,
                              category: item.category,
                              itemId: item.id,
                              sourceUrl: item.directUrl,
                            })
                          }}
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#163822] px-4 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.09em] text-white transition-colors hover:bg-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                        >
                          <span>Select Dates &amp; Book</span>
                          <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            {filteredItems.length > 6 && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] pt-5">
                <p className="text-[13.5px] text-[#4a544e]">
                  Showing {visibleItems.length} of {filteredItems.length} bookable options in {activeTab.label}.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className="inline-flex min-h-[44px] items-center justify-center border border-[#1c2520] bg-white px-5 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#1c2520] transition-colors hover:bg-[#f5f6f5]"
                  >
                    {expanded ? 'Show Fewer' : `Show All ${filteredItems.length} Options`}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      dispatchOpenUnifiedBooking({
                        parkId: shortname,
                        category:
                          activeTab.id === 'all' || activeTab.id === 'lodging'
                            ? filteredItems[0]?.category
                            : activeTab.id,
                        sourceUrl: activeTab.url,
                      })
                    }
                    className="inline-flex min-h-[44px] items-center justify-center bg-[#163822] px-5 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#0f2918]"
                  >
                    Browse All in Booking Modal
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Grounded utility footer strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-lake-line bg-[#f8f9f8] px-4 py-3 text-[13px] text-[#4a544e] sm:px-6">
            <p>
              Official BA Services reservation portal — live in-house date selection with encrypted FareHarbor checkout.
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
  )

  if (embedded) {
    return frameContent
  }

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

        {frameContent}
      </div>
    </section>
  )
}
