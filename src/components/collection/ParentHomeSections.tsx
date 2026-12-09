'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { locationsByState, searchIndex } from '@/components/Navigation'
import type { SocialFeedPost } from '@/lib/social-feed'
import { sisterGroups } from './collection-data'

/**
 * Home page sections for the collection design (v2 live default).
 * PropertySpotlights follows Delaware North's Block 2 full-bleed showcase
 * carousel while keeping every property group, title, state, description,
 * photo, and link mounted in the DOM. Every name, line, link and photo here
 * is already on baserves.com.
 */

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
              className="font-lake-serif text-[40px] font-light leading-[44px] tracking-[-0.02em] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] md:text-[45px] md:leading-[50px]"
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

const SOCIAL_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/** UTC calendar date, built from parts to stay identical on server and browser. */
function formatUpdateDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${SOCIAL_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

function SocialPlatformIcon({ platform }: { platform: 'facebook' | 'instagram' }) {
  if (platform === 'instagram') {
    return (
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
    </svg>
  )
}

/**
 * Delaware North Block 5 (news-grid-container) park updates grid for the v2
 * parent home page: crisp white canvas, 1290px container, 0px-radius cards,
 * edge-to-edge photos, full untruncated H3 titles in #163822, and inline
 * underlined action links.
 */
export function ParkUpdatesGrid({ posts }: { posts: SocialFeedPost[] }) {
  if (!posts || posts.length === 0) return null

  return (
    <section
      data-ba-v2-section="updates"
      aria-labelledby="social-feed-heading"
      className="border-t border-[#d7ddd9] bg-[#f5f6f5] py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div className="mb-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
          <div>
            <p className="mb-3 text-[14px] font-medium uppercase leading-[18px] tracking-[0.14em] text-[#163822]">
              Live From the Field
            </p>
            <h2
              id="social-feed-heading"
              className="font-lake-serif text-[40px] font-light leading-[44px] tracking-[-0.02em] text-[#163822] md:text-[45px] md:leading-[50px]"
            >
              Updates From Our Parks &amp; Campgrounds
            </h2>
          </div>
          <a
            href="https://www.facebook.com/canalbridgecampground"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[44px] shrink-0 items-center rounded-none text-[15px] font-medium uppercase tracking-[0.06em] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] md:text-[16px]"
          >
            <span className="inline-flex items-center gap-2 border-b-2 border-[#163822] pb-1.5 leading-none transition-colors [@media(hover:hover)]:group-hover:border-[#0f2918]">
              Follow Our Parks
              <svg
                className="h-4 w-4 shrink-0 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-[5px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </span>
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {posts.map((post) => {
            const isLetterboxedLogoPost = post.image.includes('post-4')
            const heroSrc = isLetterboxedLogoPost ? '/images/canal-bridge/beach-1.jpg' : post.image
            const heroWidth = isLetterboxedLogoPost ? 2048 : post.width
            const heroHeight = isLetterboxedLogoPost ? 1365 : post.height
            return (
              <article
                key={post.id}
                className="group flex flex-col rounded-none border border-[#d7ddd9] bg-white transition-transform duration-300 ease-out [@media(hover:hover)]:hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View post from ${post.accountName}`}
                  className="block aspect-[4/3] w-full overflow-hidden rounded-none border-b border-[#d7ddd9] bg-[#f5f6f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                >
                  <img
                    src={heroSrc}
                    alt={post.accountName}
                    width={heroWidth}
                    height={heroHeight}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.045] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </a>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] leading-[18px] text-[#4a544e]">
                    {post.timestamp && (
                      <time dateTime={post.timestamp} className="font-medium tabular-nums tracking-[0.02em] text-[#4a544e]">
                        {formatUpdateDate(post.timestamp)}
                      </time>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.1em] text-[#163822]">
                      {isLetterboxedLogoPost && (
                        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-none border border-[#d7ddd9] bg-white">
                          <img
                            src={post.image}
                            alt=""
                            aria-hidden="true"
                            width={18}
                            height={18}
                            loading="eager"
                            decoding="async"
                            className="h-4 w-4 shrink-0 scale-[1.55] translate-y-[2.5px] object-cover object-bottom"
                          />
                        </span>
                      )}
                      <SocialPlatformIcon platform={post.platform} />
                      <span>{post.platform === 'instagram' ? 'Instagram' : 'Facebook'}</span>
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-lake-serif text-[19px] font-medium leading-[26px] tracking-[-0.01em] text-[#163822] xl:text-[21px] xl:leading-[28px]">
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors [@media(hover:hover)]:hover:text-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                    >
                      {post.accountName}
                      <span className="sr-only"> update</span>
                    </a>
                  </h3>

                  <p className="mt-2.5 flex-1 text-[15px] leading-[24px] text-[#323234] line-clamp-3">
                    {post.caption}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#d7ddd9] pt-2.5">
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link inline-flex min-h-[44px] items-center rounded-none text-[15px] font-medium leading-[24px] text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                    >
                      <span className="inline-flex items-center gap-1.5 border-b border-[#163822] pb-0.5 leading-snug transition-colors [@media(hover:hover)]:group-hover/link:border-[#0f2918]">
                        View Post
                        <svg
                          className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 [@media(hover:hover)]:group-hover/link:translate-x-[5px] motion-reduce:transition-none motion-reduce:group-hover/link:translate-x-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </span>
                    </a>
                    <a
                      href={post.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-none text-[12.5px] font-medium uppercase tracking-[0.08em] text-[#4a544e] transition-colors [@media(hover:hover)]:hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                    >
                      Follow
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const CLOSING_TRIO = [
  { kicker: 'Stay With Us', title: 'Reserve Online', sub: 'Browse every location and book your dates', href: '/experiences', label: 'Book Your Adventure' },
  { kicker: 'Work With Us', title: 'Join Our Team', sub: 'Seasonal and full-time jobs at campgrounds, parks, and rest areas', href: '/careers', label: 'View Careers' },
  { kicker: 'Partner With Us', title: 'Partnership Inquiries', sub: 'Agency RFP partnerships and park management proposals', href: '/contact?topic=partnership', label: 'Contact Us' },
]

/**
 * Unified Delaware North Block 4 (full-screen-container) closing photo banner
 * for the v2 parent home page: combines the closing adventure CTA and the
 * 3-column Stay / Work / Partner action strip into one architectural band over
 * Long Lake's autumn aerial, eliminating stacked dark banners.
 */
export function UnifiedClosingBanner() {
  return (
    <section
      data-lk-closing=""
      data-ba-v2-section="closing"
      aria-labelledby="ba-v2-closing-heading"
      className="relative isolate overflow-hidden bg-[#121c16] text-white"
    >
      {/* Full-bleed autumn aerial with clean dark gradient scrims and subtle BA topographic contour texture */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/long-lake/fall-aerial.jpg"
          alt="Autumn canopy above Long Lake"
          fill
          sizes="100vw"
          loading="eager"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/25"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full text-white opacity-[0.06]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <path d="M-80 140C160 80 340 210 580 155C820 100 980 24 1220 90C1360 128 1440 80 1520 110" />
          <path d="M-80 235C190 170 390 305 650 245C910 185 1070 115 1300 180C1400 208 1465 170 1520 190" />
          <path d="M-80 345C220 285 430 415 710 350C980 288 1140 225 1360 285C1440 308 1480 280 1520 296" />
          <path d="M-80 465C240 410 470 530 760 470C1030 412 1190 355 1410 410C1470 426 1495 408 1520 420" />
          <path d="M-80 585C260 535 510 645 810 590C1080 538 1240 490 1460 540" />
        </svg>
      </div>

      {/* Left-aligned architectural container matching 1290px site grid */}
      <div className="relative z-10 mx-auto w-full max-w-[1290px] px-6">
        {/* Upper lockup */}
        <div className="max-w-[720px]">
          <h2
            id="ba-v2-closing-heading"
            className="font-lake-serif text-[40px] font-light leading-[44px] tracking-[-0.02em] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.35)] md:text-[45px] md:leading-[50px]"
          >
            Ready for Your Next Adventure?
          </h2>
          <p className="mt-5 max-w-[640px] text-[17px] leading-[27px] text-white/90 md:text-[18px] md:leading-[28px]">
            Book your stay at one of our pristine recreation areas and create memories that last a lifetime.{' '}
            <Link
              href="/contact"
              className="font-medium text-white underline decoration-white/75 decoration-1 underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-[#e2c25a] [@media(hover:hover)]:hover:decoration-[#c9a227] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Contact us
            </Link>{' '}
            to plan your trip.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href="/experiences"
              className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-none border-b-4 border-[#967617] bg-[#c9a227] px-7 text-[14px] font-semibold uppercase tracking-[0.1em] text-[#1c2520] transition-all duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:bg-[#dcb83a] active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Book Now
              <svg
                className="h-4 w-4 shrink-0 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-[5px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <a
              href="tel:+12073077903"
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-none text-[15px] font-medium uppercase tracking-[0.08em] text-white transition-colors [@media(hover:hover)]:hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[16px]"
            >
              <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="border-b-2 border-white pb-1 leading-none transition-colors [@media(hover:hover)]:group-hover:border-[#c9a227]">
                Call Us
              </span>
            </a>
          </div>
        </div>

        {/* Lower 3-column architectural action strip */}
        <ul
          aria-label="Reserve, careers and partnerships"
          className="mt-12 grid grid-cols-1 gap-8 border-t border-white/25 pt-9 md:mt-14 md:grid-cols-3 md:gap-8 md:pt-10"
        >
          {CLOSING_TRIO.map((item) => (
            <li
              key={item.title}
              className="flex flex-col items-start border-b border-white/15 pb-7 text-left last:border-b-0 last:pb-0 md:border-b-0 md:border-l md:border-white/20 md:pb-0 md:pl-8 md:first:border-l-0 md:first:pl-0"
            >
              <p className="text-[12px] font-medium uppercase leading-[18px] tracking-[0.16em] text-[#e2c25a]">
                {item.kicker}
              </p>
              <h3 className="mt-2 font-lake-serif text-[24px] font-medium leading-[30px] tracking-[-0.01em] text-white md:text-[26px] md:leading-[32px]">
                {item.title}
              </h3>
              <p className="mt-2.5 max-w-[340px] flex-1 text-[15px] leading-[24px] text-white/85">
                {item.sub}
              </p>
              <Link
                href={item.href}
                className="group mt-5 inline-flex min-h-[44px] items-center rounded-none text-[14px] font-medium uppercase tracking-[0.08em] text-white transition-colors [@media(hover:hover)]:hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="inline-flex items-center gap-2 border-b-2 border-white/90 pb-1 leading-none transition-colors [@media(hover:hover)]:group-hover:border-[#c9a227]">
                  {item.label}
                  <svg
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-[5px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export { UnifiedClosingBanner as BannerTrio }
