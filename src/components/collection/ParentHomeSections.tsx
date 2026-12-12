'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { locationsByState, searchIndex } from '@/components/Navigation'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import type { SocialFeedPost } from '@/lib/social-feed'
import { sisterGroups } from './collection-data'
import PhoneFold from '@/components/home/PhoneFold'

/**
 * Home page sections for the v2 collection design:
 * - PropertySpotlights: Niagara Falls / Grand Canyon diagonal slanted split
 *   feature slider (.slider-1) breaking a vivid full-color property photograph
 *   across an angled dark-forest-topo backdrop onto the white topo canvas.
 * - PlanAndGuides: Niagara overlapping wide-photo + dark-topo card lead banner
 *   followed by a 2-column photo-top / centered dark-topo-bottom tile pair.
 * - ParkUpdatesGrid: centered bold uppercase park-poster header + photo-forward
 *   social cards with explicit external-link UI symbols.
 * - UnifiedClosingBanner: bold uppercase closing adventure banner + 3-column strip.
 * Every existing link, title, photo, and description stays mounted in the DOM.
 */

const infoByHref = new Map(searchIndex.map((s) => [s.href, s]))
const placeByHref = new Map<string, { image: string; state: string }>()
for (const g of locationsByState) {
  for (const l of g.locations) {
    placeByHref.set(l.href, { image: l.image, state: g.state })
    for (const c of l.children ?? []) placeByHref.set(c.href, { image: c.image, state: g.state })
  }
}

/** High-resolution showcase overrides where the menu thumbnail is sub-HD (700px). */
const SHOWCASE_IMAGE_OVERRIDE: Record<string, string> = {
  '/hoosier-national-forest': '/images/indian-celina/fishing-pier.jpg',
}

function Arrow({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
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
 * Niagara Falls / Grand Canyon Diagonal Slanted Split Feature Slider (.slider-1)
 * covering all sisterGroups() properties while keeping every slide, photo, and
 * link mounted in the DOM for zero parity loss.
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
      className="relative overflow-hidden py-14 md:py-20 lg:py-24"
    >
      {/* Signature Niagara Falls / Grand Canyon diagonal slanted dark-forest wall on left,
          revealing the white topographic contour canvas on the bottom-right corner. */}
      <div
        aria-hidden="true"
        className="ba-dark-topo ba-topo-surface pointer-events-none absolute inset-y-4 inset-x-0 overflow-hidden lg:inset-y-6 lg:right-auto lg:w-[78%] lg:[clip-path:polygon(0_0,100%_0,74%_100%,0_100%)]"
      >
        {activeSlide.image && (
          <Image
            src={activeSlide.image}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-[0.16] grayscale"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#13291b]/95 via-[#173121]/88 to-[#173121]/80" />
        <div className="ba-topo-veil absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
        {/* Top Header + Interactive Map link + Category Tabs */}
        <div className="mb-8 pt-6 text-white lg:mb-10 lg:max-w-[56%] lg:pt-8">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <h2
              id="ba-v2-properties"
              className="ba-poster-display text-[32px] leading-[1.08] text-white sm:text-[38px] md:text-[44px]"
            >
              Our Properties
            </h2>
            <a
              href="#property-map-section"
              className="ba-link-gravy inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.11em] text-[#e2c25a] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="ba-link-text">Interactive Map</span>
            </a>
          </div>

          <div
            role="tablist"
            aria-label="Property categories"
            className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-white/20 pb-1 sm:gap-x-7"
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
                  className={`inline-flex min-h-[42px] items-center border-b-2 text-[12px] font-bold uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[13px] ${
                    isActive
                      ? 'border-[#c9a227] text-[#e2c25a]'
                      : 'border-transparent text-white/80 hover:border-white/50 hover:text-white'
                  }`}
                >
                  {g.title}
                </button>
              )
            })}
          </div>
        </div>

        {/* Horizontal slide track (all slides stay mounted in DOM for parity & accessibility) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="w-full overflow-hidden pb-6 lg:pb-10"
        >
          <ul
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
            className="flex w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            {slides.map((slide, i) => {
              const bookingUrl = resolvePropertyBookingUrl(slide.href)
              return (
              <li
                key={slide.href}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${slides.length}: ${slide.name}`}
                className="w-full shrink-0"
              >
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                  {/* Left copy sitting over the slanted dark-forest wall */}
                  <div className="order-2 text-white lg:order-1 lg:col-span-5 lg:pr-4">
                    {slide.state && (
                      <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#e2c25a]">
                        {slide.state}
                      </p>
                    )}
                    <h3 className="ba-poster-display mt-2.5 text-[28px] leading-[1.1] text-white sm:text-[34px] lg:text-[38px]">
                      {slide.name}
                    </h3>
                    {slide.desc && (
                      <p className="mt-4 text-[16.5px] leading-[27px] text-white/90 md:text-[17.5px]">
                        {slide.desc}
                      </p>
                    )}
                    <div className="mt-7 flex flex-wrap items-center gap-3.5">
                      {bookingUrl && (
                        <a
                          href={bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Book ${slide.name}`}
                          className="ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] shadow-[0_8px_22px_rgba(0,0,0,0.22)] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <ModalBookingLabel href={bookingUrl} fallback="Book Now" variant="book-now" />
                          <ActionSymbol href={bookingUrl} className="h-4 w-4 shrink-0" />
                        </a>
                      )}
                      <Link
                        href={slide.href}
                        className={
                          bookingUrl
                            ? 'ba-link-gravy inline-flex min-h-[48px] items-center gap-2 rounded-[5px] border border-white/30 bg-white/10 px-5 text-[13px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:border-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                            : 'ba-cta-gravy inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] shadow-[0_8px_22px_rgba(0,0,0,0.22)] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                        }
                      >
                        <span className={bookingUrl ? 'ba-link-text' : undefined}>Visit {slide.name}</span>
                        <ActionSymbol href={slide.href} className="h-4 w-4 shrink-0" />
                      </Link>
                    </div>
                  </div>

                  {/* Right breakout color photograph straddling the diagonal seam onto the white topo canvas */}
                  <div className="order-1 lg:order-2 lg:col-span-7">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[5px] bg-[#132218] shadow-[0_24px_56px_rgba(10,24,15,0.3)] lg:aspect-[16/11]">
                      {slide.image && (
                        <Image
                          src={slide.image}
                          alt={`${slide.name}${slide.state ? `, ${slide.state}` : ''}`}
                          fill
                          sizes="(min-width: 1024px) 740px, 100vw"
                          className="object-cover"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </li>
              )
            })}
          </ul>
        </div>

        {/* Bottom controls aligned cleanly inside the left dark forest wall */}
        <div className="flex flex-wrap items-center gap-3 pb-4 text-white lg:max-w-[46%]">
          <button
            type="button"
            aria-label="Previous property"
            onClick={() => goTo(activeIndex - 1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[5px] border border-white/40 bg-white/10 text-white transition-colors hover:border-[#c9a227] hover:bg-[#c9a227] hover:text-[#132218] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Arrow dir="prev" />
          </button>
          <button
            type="button"
            aria-label="Next property"
            onClick={() => goTo(activeIndex + 1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[5px] border border-white/40 bg-white/10 text-white transition-colors hover:border-[#c9a227] hover:bg-[#c9a227] hover:text-[#132218] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Arrow dir="next" />
          </button>
          <span aria-live="polite" className="ml-2 text-[14px] font-bold tabular-nums tracking-[0.14em] text-white">
            {counterLabel}
          </span>
          <span aria-hidden="true" className="hidden h-3.5 w-px bg-white/30 sm:inline-block" />
          <span className="hidden text-[12px] font-semibold uppercase tracking-[0.14em] text-[#e2c25a] sm:inline">
            {activeSlide.groupTitle}
          </span>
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

/**
 * Niagara Falls State Park "Plan Your Trip" composition:
 * - Centered bold uppercase Lexend heading on the continuous topographic canvas
 * - Lead guide in Niagara's overlapping wide-photo + offset .ba-dark-topo card (.side-content)
 * - Next two guides in Niagara's 2-column tall photo-top / centered .ba-dark-topo-bottom tiles
 */
export function PlanAndGuides() {
  const [leadGuide, ...pairGuides] = GUIDES

  return (
    <section
      data-ba-v2-section="guides"
      aria-labelledby="ba-v2-guides"
      className="py-20 md:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
          <h2
            id="ba-v2-guides"
            className="ba-poster-display text-[36px] leading-[1.08] text-[#162b1d] sm:text-[42px] md:text-[48px]"
          >
            Plan Your Trip
          </h2>
          <div className="mt-4">
            <Link
              href="/campground-planning-guide"
              className="ba-link-gravy inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold uppercase tracking-[0.1em] text-[#163822] transition-colors hover:text-[#0f2918]"
            >
              <span className="ba-link-text">View All Guides</span>
              <ActionSymbol href="/campground-planning-guide" className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Lead Guide: Niagara overlapping side-content photo + Yosemite asymmetric 28px breakout + dark-topo card */}
        {leadGuide && (
          <article className="relative">
            <div
              data-ba-breakout-photo="left"
              className="relative aspect-[16/10] w-full overflow-hidden bg-[#132218] shadow-[0_18px_44px_rgba(12,26,18,0.16)] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[470px] lg:w-[76%]"
            >
              <Image
                src={leadGuide.image}
                alt={leadGuide.alt}
                fill
                sizes="(min-width: 1280px) 980px, 100vw"
                className="object-cover"
              />
            </div>

            <div className="ba-dark-topo ba-topo-surface relative z-10 mx-3 -mt-10 rounded-[5px] p-7 text-white shadow-[0_24px_54px_rgba(10,24,15,0.26)] sm:mx-6 sm:p-9 lg:-mt-56 lg:ml-auto lg:mr-0 lg:w-[48%] lg:p-11">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#e2c25a]">
                Featured Planning Guide
              </p>
              <h3 className="ba-poster-display mt-2.5 text-[24px] leading-[1.15] text-white sm:text-[28px] lg:text-[30px]">
                {leadGuide.title}
              </h3>
              <PhoneFold tone="dark">
                <p className="mt-4 text-[16px] leading-[26px] text-white/90">
                  {leadGuide.body}
                </p>
              </PhoneFold>
              <div className="mt-7">
                <Link
                  href={leadGuide.href}
                  className="ba-cta-gravy inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Read the Guide</span>
                  <ActionSymbol href={leadGuide.href} className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Pair Guides: Niagara 2-column tall photo-top + centered dark-forest-topo kinetic hover-reveal tiles */}
        <div data-ba-ph-swipe="" className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2 lg:mt-20 lg:gap-14">
          {pairGuides.map((guide) => (
            <article
              key={guide.href}
              data-ba-kinetic-card="guide"
              className="ba-dark-topo ba-topo-surface ba-kinetic-card ba-kinetic-card--guide group flex flex-col overflow-hidden rounded-[6px] text-white shadow-[0_18px_44px_rgba(10,24,15,0.18)]"
            >
              <Link
                href={guide.href}
                className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
              >
                <div className="ba-kinetic-media relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#132218]">
                  <Image
                    src={guide.image}
                    alt={guide.alt}
                    fill
                    loading="eager"
                    sizes="(min-width: 1280px) 660px, (min-width: 768px) 52vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="ba-kinetic-body relative flex flex-1 flex-col items-center px-8 py-8 text-center md:px-10 md:py-9">
                  <span aria-hidden="true" className="ba-kinetic-badge ba-kinetic-badge--gold">
                    <ActionSymbol href={guide.href} className="h-4 w-4 shrink-0" />
                  </span>
                  <p className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#e2c25a]">
                    Planning Guide
                  </p>
                  <h3 className="ba-poster-display text-[23px] leading-[1.15] text-white md:text-[26px]">
                    {guide.title}
                  </h3>
                  <div className="ba-kinetic-reveal w-full">
                    <div className="ba-kinetic-reveal-inner flex flex-col items-center">
                      <p className="mt-4 max-w-md text-[16px] leading-[26px] text-white/90">
                        {guide.body}
                      </p>
                      <span className="pt-6">
                        <span className="ba-cta-gravy inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-7 text-[13.5px] font-bold uppercase tracking-[0.11em] text-[#132218] transition-colors [@media(hover:hover)]:group-hover:bg-[#dcb83a]">
                          <span>Read the Guide</span>
                          <ActionSymbol href={guide.href} className="h-4 w-4 shrink-0" />
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const SOCIAL_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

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
 * Social post photo. Live posts point at signed Instagram/Facebook CDN URLs
 * that expire; a failed or expired image swaps to the bundled local photo
 * instead of showing a broken icon. Also catches errors that fired before
 * hydration (complete with naturalWidth 0).
 */
export function SocialFeedImage({
  src,
  fallbackSrc,
  alt,
  width,
  height,
  className,
}: {
  src: string
  fallbackSrc?: string
  alt: string
  width: number
  height: number
  className?: string
}) {
  const [current, setCurrent] = useState(src)
  const ref = useRef<HTMLImageElement>(null)
  const isRemote = /^https?:\/\//.test(current)
  const swapToFallback = useCallback(() => {
    if (fallbackSrc && current !== fallbackSrc) setCurrent(fallbackSrc)
  }, [current, fallbackSrc])
  useEffect(() => {
    setCurrent(src)
  }, [src])
  useEffect(() => {
    const img = ref.current
    if (!img || !fallbackSrc || current === fallbackSrc) return
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) {
      swapToFallback()
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const scheduleCheck = () => {
      if (timer) clearTimeout(timer)
      // Once the image is in view, a live download sets complete=false and
      // relies on onError; an image that already failed before hydration
      // stays complete=true with naturalWidth=0 (even when currentSrc is "").
      timer = setTimeout(() => {
        if (img.complete && img.naturalWidth === 0) swapToFallback()
      }, 250)
    }
    if (typeof IntersectionObserver === 'undefined') {
      scheduleCheck()
      return () => {
        if (timer) clearTimeout(timer)
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect()
          scheduleCheck()
        }
      },
      { rootMargin: '0px' },
    )
    io.observe(img)
    return () => {
      io.disconnect()
      if (timer) clearTimeout(timer)
    }
  }, [current, fallbackSrc, swapToFallback])
  return (
    <img
      ref={ref}
      src={current}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      referrerPolicy={isRemote ? 'no-referrer' : undefined}
      onError={swapToFallback}
      className={className}
    />
  )
}

/**
 * Niagara Falls "Find Your Inspiration" social strip over continuous topo canvas,
 * with explicit external-link symbols (↗) on every outbound social link.
 */
export function ParkUpdatesGrid({ posts }: { posts: SocialFeedPost[] }) {
  if (!posts || posts.length === 0) return null
  // Cross-posted caption: the first card leads as a wide featured card with
  // the full text; the repeats sit in a row below with a two-line clamp.
  const featured = posts.length > 1 && posts[0].captionRole === 'first'

  return (
    <section
      data-ba-v2-section="updates"
      aria-labelledby="social-feed-heading"
      className="py-20 md:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
          <p className="mb-3 text-[13px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#163822]">
            Live From the Field
          </p>
          <h2
            id="social-feed-heading"
            className="ba-poster-display text-[32px] leading-[1.1] text-[#162b1d] sm:text-[38px] md:text-[44px]"
          >
            Updates From Our Parks &amp; Campgrounds
          </h2>
          <p className="mt-3 text-[17px] font-semibold text-[#343a36]">
            Follow the adventure across our managed parks.
          </p>
          <div className="mt-4">
            <a
              href="https://www.facebook.com/canalbridgecampground"
              target="_blank"
              rel="noopener noreferrer"
              className="ba-link-gravy inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold uppercase tracking-[0.1em] text-[#163822] transition-colors hover:text-[#0f2918]"
            >
              <span className="ba-link-text">Follow Our Parks</span>
              <ActionSymbol href="https://www.facebook.com/canalbridgecampground" className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>

        <div
          data-ba-ph-swipe=""
          className={`grid grid-cols-1 gap-6 lg:gap-7 ${featured ? 'items-start md:grid-cols-3 md:items-stretch' : 'md:grid-cols-2 lg:grid-cols-4'}`}
        >
          {posts.map((post, index) => {
            const isFeatured = featured && index === 0
            const isLetterboxedLogoPost = post.image.includes('post-4')
            const heroSrc = isLetterboxedLogoPost ? '/images/canal-bridge/beach-1.jpg' : post.image
            const heroWidth = isLetterboxedLogoPost ? 2048 : post.width
            const heroHeight = isLetterboxedLogoPost ? 1365 : post.height
            return (
              <article
                key={post.id}
                data-ba-social-featured={isFeatured ? '' : undefined}
                className={`${isFeatured ? 'md:col-span-3 md:flex-row ' : ''}group flex flex-col overflow-hidden rounded-[5px] border border-[#d6dfd9] bg-white shadow-[0_10px_26px_rgba(12,26,18,0.06)] transition-all duration-300 ease-out [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_16px_36px_rgba(12,26,18,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
              >
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View post from ${post.accountName}`}
                  className={`${isFeatured ? 'md:w-[46%] md:shrink-0 md:border-b-0 md:border-r ' : ''}block aspect-[4/3] w-full overflow-hidden border-b border-[#e6ebe8] bg-[#f5f6f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]`}
                >
                  <SocialFeedImage
                    src={heroSrc}
                    fallbackSrc={post.fallbackImage}
                    alt={post.accountName}
                    width={heroWidth}
                    height={heroHeight}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.045] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </a>

                <div className={`flex flex-1 flex-col p-5${isFeatured ? ' md:justify-center md:p-8 lg:px-12 lg:py-10' : ''}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] leading-[18px] text-[#4a544e]">
                    {post.timestamp && (
                      <time dateTime={post.timestamp} className="font-medium tabular-nums tracking-[0.02em] text-[#4a544e]">
                        {formatUpdateDate(post.timestamp)}
                      </time>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#163822]">
                      {isLetterboxedLogoPost && (
                        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-[#d7ddd9] bg-white">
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

                  <h3 className="mt-2.5 font-lake-serif text-[19px] font-semibold leading-[26px] tracking-[-0.01em] text-[#163822] xl:text-[20px]">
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

                  {/* flex-1 sits on the wrapper: a stretched <p> would paint past its line clamp. */}
                  <div className={`mt-2.5 ${isFeatured ? 'md:flex-none' : 'flex-1'}`}>
                    <p
                      className={`text-[15px] leading-[24px] text-[#323234] ${isFeatured ? 'md:text-[16px] md:leading-[27px]' : post.captionRole === 'repeat' ? 'line-clamp-2' : 'line-clamp-3'}`}
                    >
                      {post.caption}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e5eae7] pt-2.5">
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ba-link-gravy inline-flex min-h-[44px] items-center gap-1.5 text-[14.5px] font-semibold text-[#163822] transition-colors [@media(hover:hover)]:hover:text-[#0f2918] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                    >
                      <span className="ba-link-text">View Post</span>
                      <ActionSymbol href={post.permalink} className="h-3.5 w-3.5 shrink-0" />
                    </a>
                    <a
                      href={post.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ba-link-gravy inline-flex min-h-[44px] items-center gap-1 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#4a544e] transition-colors [@media(hover:hover)]:hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                    >
                      <span className="ba-link-text">Follow</span>
                      <ActionSymbol href={post.profileUrl} className="h-3 w-3 shrink-0" />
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

export function UnifiedClosingBanner() {
  return (
    <section
      data-lk-closing=""
      data-ba-v2-section="closing"
      aria-labelledby="ba-v2-closing-heading"
      className="ba-dark-topo ba-topo-surface relative isolate overflow-hidden text-white"
    >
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#112418]/85 via-[#13291b]/70 to-[#13291b]/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/25"
        />
        <div aria-hidden="true" className="ba-topo-veil pointer-events-none absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 sm:px-8 lg:px-12">
        <div className="max-w-[740px]">
          <h2
            id="ba-v2-closing-heading"
            className="ba-poster-display text-[36px] leading-[1.08] text-white [text-shadow:0_3px_20px_rgba(0,0,0,0.38)] sm:text-[44px] md:text-[50px]"
          >
            Ready for Your Next Adventure?
          </h2>
          <p className="mt-5 max-w-[640px] text-[17px] leading-[28px] text-white/90 md:text-[18px]">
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
              className="ba-cta-gravy inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[5px] bg-[#c9a227] px-8 text-[14px] font-bold uppercase tracking-[0.11em] text-[#132218] shadow-[0_8px_22px_rgba(0,0,0,0.22)] transition-colors duration-200 [@media(hover:hover)]:hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Book Now</span>
              <ActionSymbol href="/experiences" className="h-4 w-4 shrink-0" />
            </Link>
            <a
              href="tel:+12073077903"
              className="ba-link-gravy group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold uppercase tracking-[0.08em] text-white transition-colors [@media(hover:hover)]:hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[16px]"
            >
              <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="ba-link-text leading-none">
                Call Us
              </span>
            </a>
          </div>
        </div>

        <ul
          aria-label="Reserve, careers and partnerships"
          className="mt-12 grid grid-cols-1 gap-8 border-t border-white/25 pt-9 md:mt-14 md:grid-cols-3 md:gap-8 md:pt-10"
        >
          {CLOSING_TRIO.map((item) => (
            <li
              key={item.title}
              className="flex flex-col items-start border-b border-white/15 pb-7 text-left last:border-b-0 last:pb-0 md:border-b-0 md:border-l md:border-white/20 md:pb-0 md:pl-8 md:first:border-l-0 md:first:pl-0"
            >
              <p className="text-[12px] font-bold uppercase leading-[18px] tracking-[0.16em] text-[#e2c25a]">
                {item.kicker}
              </p>
              <h3 className="ba-poster-display mt-2 text-[22px] leading-[1.15] text-white md:text-[24px]">
                {item.title}
              </h3>
              <p className="mt-2.5 max-w-[340px] flex-1 text-[15px] leading-[24px] text-white/85">
                {item.sub}
              </p>
              <Link
                href={item.href}
                className="ba-link-gravy group mt-5 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold uppercase tracking-[0.08em] text-[#e2c25a] transition-colors [@media(hover:hover)]:hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="ba-link-text leading-none">
                  {item.label}
                </span>
                <ActionSymbol href={item.href} className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export { UnifiedClosingBanner as BannerTrio }
