'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { locationsByState, searchIndex } from '@/components/Navigation'
import { frame } from '@/components/property/lakeside'
import { sisterGroups } from './collection-data'

/**
 * Home page sections for the collection design (v2 live default).
 * PropertySpotlights follows Delaware North's Block 2 full-bleed showcase
 * carousel while keeping every property group, title, state, description,
 * photo, and link mounted in the DOM. Every name, line, link and photo here
 * is already on baserves.com.
 */

const gold =
  'inline-flex min-h-[44px] items-center justify-center bg-[#c9a227] px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-lake-ink transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-ink'

const infoByHref = new Map(searchIndex.map((s) => [s.href, s]))
const placeByHref = new Map<string, { image: string; state: string }>()
for (const g of locationsByState) {
  for (const l of g.locations) {
    placeByHref.set(l.href, { image: l.image, state: g.state })
    for (const c of l.children ?? []) placeByHref.set(c.href, { image: c.image, state: g.state })
  }
}

/** High-resolution full-bleed showcase overrides where the menu thumbnail is sub-HD (700px). */
const SHOWCASE_IMAGE_OVERRIDE: Record<string, string> = {
  '/hoosier-national-forest': '/images/indian-celina/fishing-pier.jpg',
}

function Arrow({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="square" strokeLinejoin="miter">
      <path d={dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

interface ShowcaseSlide {
  href: string
  name: string
  groupIndex: number
  groupTitle: string
  state: string
  image: string
  desc: string
}

/**
 * Unified Delaware North Block 2 full-bleed showcase carousel covering all
 * sisterGroups() properties with category tabs that jump straight to each
 * group while keeping every slide, photo, and link mounted in the DOM.
 */
export function PropertySpotlights() {
  const { slides, groupTabs } = useMemo(() => {
    const groups = sisterGroups()
    const flat: ShowcaseSlide[] = []
    const tabs: { title: string; startIndex: number; count: number }[] = []

    groups.forEach((g, groupIndex) => {
      tabs.push({ title: g.title, startIndex: flat.length, count: g.properties.length })
      g.properties.forEach((p) => {
        const info = infoByHref.get(p.href)
        const place = placeByHref.get(p.href)
        // The eyebrow already names the state, so a description that opens with it starts at the facts.
        const rawDesc =
          info?.description.replace(/^([^—]+) — /, (m, lead: string) =>
            place && lead.includes(place.state) ? '' : m,
          ) ?? ''
        const desc = rawDesc ? rawDesc.charAt(0).toUpperCase() + rawDesc.slice(1) : ''
        flat.push({
          href: p.href,
          name: p.name,
          groupIndex,
          groupTitle: g.title,
          state: place?.state ?? '',
          image: SHOWCASE_IMAGE_OVERRIDE[p.href] ?? place?.image ?? '',
          desc,
        })
      })
    })

    return { slides: flat, groupTabs: tabs }
  }, [])

  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartXRef = useRef<number | null>(null)
  const touchDeltaXRef = useRef(0)

  const goTo = useCallback(
    (index: number) => {
      if (!slides.length) return
      const target = ((index % slides.length) + slides.length) % slides.length
      setActiveIndex(target)
    },
    [slides.length],
  )

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null
    touchDeltaXRef.current = 0
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return
    const x = e.touches[0]?.clientX
    if (typeof x === 'number') touchDeltaXRef.current = x - touchStartXRef.current
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (touchStartXRef.current === null) return
    const delta = touchDeltaXRef.current
    touchStartXRef.current = null
    touchDeltaXRef.current = 0
    if (delta < -48) goTo(activeIndex + 1)
    else if (delta > 48) goTo(activeIndex - 1)
  }, [activeIndex, goTo])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goTo(activeIndex + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goTo(activeIndex - 1)
      }
    },
    [activeIndex, goTo],
  )

  if (!slides.length) return null

  const activeSlide = slides[activeIndex] ?? slides[0]
  const counterLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`

  return (
    <section
      data-ba-v2-section="properties"
      aria-labelledby="ba-v2-properties"
      aria-roledescription="carousel"
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden bg-lake-ink text-white"
    >
      {/* Top Bar: left-aligned H2 + Interactive Map link (clear of StickyBooking and bottom Chat) + category tabs */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 pt-7 sm:pt-9 md:pt-11 xl:pt-14">
        <div className="mx-auto max-w-[1290px] px-6">
          <div className="flex flex-wrap items-baseline gap-x-7 gap-y-1">
            <h2
              id="ba-v2-properties"
              className="font-lake-serif text-[36px] font-light leading-[40px] tracking-[-0.02em] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] sm:text-[40px] sm:leading-[44px] md:text-[45px] md:leading-[50px]"
            >
              Our Properties
            </h2>
            <a
              href="#property-map-section"
              className="pointer-events-auto group inline-flex min-h-[44px] items-center rounded-none text-[13px] font-medium uppercase tracking-[0.1em] text-white/90 transition-colors [@media(hover:hover)]:hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[14px]"
            >
              <span className="border-b-2 border-white/75 pb-1 transition-colors [@media(hover:hover)]:group-hover:border-[#c9a227]">
                Interactive Map
              </span>
            </a>
          </div>

          <div
            role="tablist"
            aria-label="Property categories"
            className="pointer-events-auto mt-2 flex flex-wrap items-center gap-x-5 gap-y-0 sm:gap-x-7 md:mt-4 md:w-fit md:gap-x-9 md:border-b md:border-white/25"
          >
            {groupTabs.map((g, gi) => {
              const isActive = activeSlide.groupIndex === gi
              return (
                <button
                  key={g.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goTo(g.startIndex)}
                  className={`inline-flex min-h-[44px] items-center rounded-none text-left text-[12px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[13px] md:-mb-px md:border-b-2 md:text-[14px] md:tracking-[0.14em] ${
                    isActive
                      ? 'text-white md:border-white'
                      : 'text-white/80 [@media(hover:hover)]:hover:text-white md:border-transparent [@media(hover:hover)]:md:hover:border-white/50'
                  }`}
                >
                  <span
                    className={`border-b-2 pb-1 md:border-b-0 md:pb-0 ${
                      isActive ? 'border-white' : 'border-transparent'
                    }`}
                  >
                    {g.title}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Full-bleed horizontal slide track (transform-driven for exact pixel alignment; all slides stay mounted in DOM) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full overflow-hidden"
      >
        <ul
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          className="flex w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          {slides.map((slide, i) => (
            <li
              key={slide.href}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}: ${slide.name}`}
              className="relative min-h-[600px] w-full shrink-0 md:min-h-[650px] xl:min-h-[740px]"
            >
              {slide.image && (
                <Image
                  src={slide.image}
                  alt={`${slide.name}${slide.state ? `, ${slide.state}` : ''}`}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              )}
              {/* Directional scrims ensure high contrast across bright skies and shadowed forests */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,18,13,0.76)_0%,rgba(10,18,13,0.24)_36%,rgba(10,18,13,0.22)_54%,rgba(10,18,13,0.88)_100%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(to_right,rgba(10,18,13,0.80)_0%,rgba(10,18,13,0.46)_48%,rgba(10,18,13,0.08)_100%)]"
              />

              <div className="relative z-10 mx-auto flex min-h-[600px] w-full max-w-[1290px] flex-col justify-end px-6 pb-[100px] pt-[215px] sm:pt-[196px] md:min-h-[650px] md:pb-[108px] md:pt-[196px] xl:min-h-[740px] xl:pb-[116px] xl:pt-[210px]">
                <div className="max-w-[620px]">
                  {slide.state && (
                    <p className="text-[14px] font-medium uppercase leading-[18px] tracking-[0.16em] text-white/90">
                      {slide.state}
                    </p>
                  )}
                  <h3 className="mt-2 font-lake-serif text-[25px] font-medium leading-[34px] text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.35)] md:text-[30px] md:leading-[36px]">
                    {slide.name}
                  </h3>
                  {slide.desc && (
                    <p className="mt-3 max-w-[560px] text-[16px] leading-[25px] text-white/90 md:text-[18px] md:leading-[28px]">
                      {slide.desc}
                    </p>
                  )}
                  <div className="mt-5 md:mt-6">
                    <Link
                      href={slide.href}
                      className="group inline-flex min-h-[44px] items-center rounded-none text-[15px] font-medium uppercase tracking-[0.06em] text-white transition-colors [@media(hover:hover)]:hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[16px]"
                    >
                      <span className="inline-block border-b-2 border-white pb-1 leading-snug transition-colors [@media(hover:hover)]:group-hover:border-[#c9a227]">
                        Visit {slide.name}
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom architectural control bar: 44x44 hairline arrows, counter, and active group label */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pb-6 md:pb-7">
        <div className="mx-auto max-w-[1290px] px-6">
          <div className="flex items-center justify-between gap-4 border-t border-white/25 pt-4 md:pt-5">
            <div className="pointer-events-auto flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                aria-label="Previous property"
                onClick={() => goTo(activeIndex - 1)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-none border border-white/45 bg-black/30 text-white backdrop-blur-[2px] transition-colors [@media(hover:hover)]:hover:border-white [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Arrow dir="prev" />
              </button>
              <button
                type="button"
                aria-label="Next property"
                onClick={() => goTo(activeIndex + 1)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-none border border-white/45 bg-black/30 text-white backdrop-blur-[2px] transition-colors [@media(hover:hover)]:hover:border-white [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Arrow dir="next" />
              </button>
              <span
                aria-live="polite"
                className="ml-1 text-[14px] font-medium tabular-nums tracking-[0.14em] text-white/95"
              >
                {counterLabel}
              </span>
              <span aria-hidden="true" className="hidden h-3.5 w-px bg-white/30 sm:inline-block" />
              <span className="hidden text-[12px] font-medium uppercase tracking-[0.14em] text-white/80 sm:inline">
                {activeSlide.groupTitle}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const GUIDES = [
  {
    href: '/guides/campground-reservation-planning',
    title: 'Campground Reservation & Pass Planning Guide',
    body: 'Reserve a national forest or state park campsite: booking windows, recreation passes, group pavilions, and seasonal opening dates at BA Services parks.',
    image: '/images/indian-celina/boat-launch.jpg',
    alt: 'Boat launch and forested shoreline at Indian-Celina Lakes Recreation Area in Hoosier National Forest',
  },
  {
    href: '/guides/national-forest-camping-etiquette-fire-safety',
    title: 'National Forest Camping Etiquette & Fire Safety Guide',
    body: 'Plan ahead for national forest stays with burn-ban checks, bear-safe food storage, quiet hours, generator rules, and Leave No Trace tips.',
    image: '/images/Corinth-Camp-2048x1365.jpg',
    alt: 'Information kiosk and shaded campground entrance at Corinth Recreation Area in Bankhead National Forest',
  },
  {
    href: '/guides/campground-host-work-camper-guide',
    title: 'How to Become a Campground Host or Work Camper',
    body: 'See how BA Services hires seasonal campground hosts across national forests and state parks: daily duties, season dates, host sites, and how to apply.',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
    alt: 'Mountain ridgeline panorama at Spruce Knob in Monongahela National Forest',
  },
]

/** Delaware North Block 5 (news-grid-container) 3-column editorial guides grid for the v2 parent home page. */
export function PlanAndGuides() {
  return (
    <section
      data-ba-v2-section="guides"
      aria-labelledby="ba-v2-guides"
      className="border-b border-[#d7ddd9] bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mb-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
          <h2
            id="ba-v2-guides"
            className="font-lake-serif text-[40px] font-light leading-[44px] tracking-[-0.02em] text-[#163822] md:text-[45px] md:leading-[50px]"
          >
            Plan Your Trip
          </h2>
          <Link
            href="/campground-planning-guide"
            className="group inline-flex min-h-[44px] shrink-0 items-center rounded-none text-[15px] font-medium uppercase tracking-[0.06em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] md:text-[16px]"
          >
            <span className="border-b-2 border-[#163822] pb-1.5 leading-none transition-colors [@media(hover:hover)]:group-hover:border-[#0f2918]">
              View All Guides
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-y-12 md:grid-cols-3 md:gap-x-5 md:gap-y-0">
          {GUIDES.map((guide) => (
            <article key={guide.href} className="flex flex-col">
              <Link
                href={guide.href}
                className="group flex h-full flex-col rounded-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#163822]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-none bg-[#f5f6f5]">
                  <Image
                    src={guide.image}
                    alt={guide.alt}
                    fill
                    sizes="(min-width: 1280px) 420px, (min-width: 768px) 34vw, 100vw"
                    className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <h3 className="mt-5 font-lake-serif text-[23px] font-medium leading-[32px] tracking-[-0.01em] text-[#163822] transition-colors [@media(hover:hover)]:group-hover:text-[#0f2918] md:text-[21px] md:leading-[29px] lg:text-[24px] lg:leading-[33px] xl:text-[26px] xl:leading-[36px]">
                  {guide.title}
                </h3>
                <p className="mt-3 text-[16px] leading-[26px] text-[#323234] lg:text-[17px] lg:leading-[27px]">
                  {guide.body}
                </p>
                <span className="mt-auto inline-flex items-center self-start pt-4 text-[17px] font-medium leading-[26px] text-[#163822] lg:text-[18px] lg:leading-[28px]">
                  <span className="inline-flex items-center gap-1 border-b border-[#163822] pb-0.5 leading-snug transition-colors [@media(hover:hover)]:group-hover:border-[#0f2918] [@media(hover:hover)]:group-hover:text-[#0f2918]">
                    Read the Guide
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 motion-reduce:transition-none"
                    >
                      &gt;
                    </span>
                  </span>
                </span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const TRIO = [
  { kicker: 'Stay With Us', title: 'Reserve Online', sub: 'Browse every location and book your dates', href: '/experiences', label: 'Book Your Adventure' },
  { kicker: 'Work With Us', title: 'Join Our Team', sub: 'Seasonal and full-time jobs at campgrounds, parks, and rest areas', href: '/careers', label: 'View Careers' },
  { kicker: 'Partner With Us', title: 'Partnership Inquiries', sub: 'Agency RFP partnerships and park management proposals', href: '/contact?topic=partnership', label: 'Contact Us' },
]

/** Three calls to action over one photograph, ahead of the collection band. */
export function BannerTrio() {
  return (
    <section data-ba-v2-section="trio" aria-label="Reserve, careers and partnerships" className="relative isolate overflow-hidden bg-lake-ink text-white">
      <Image src="/images/hardin-ridge/aerial.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover" />
      <div className="absolute inset-0 -z-10 bg-black/55" />
      <ul className={`${frame} grid gap-12 py-16 text-center md:grid-cols-3 md:gap-8 md:py-24`}>
        {TRIO.map((t) => (
          <li key={t.title} className="flex flex-col items-center">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/85">{t.kicker}</p>
            <h2 className="mt-3 font-lake-serif text-[30px] font-light leading-[1.15] tracking-[-0.015em] md:text-[36px]">{t.title}</h2>
            <p className="mt-3 max-w-xs text-[15px] leading-[1.55] text-white/90">{t.sub}</p>
            <Link href={t.href} className={`${gold} mt-6`}>
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
