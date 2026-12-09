'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { locationsByState, searchIndex } from '@/components/Navigation'
import { frame } from '@/components/property/lakeside'
import { COLLECTION_TAGLINE, sisterGroups } from './collection-data'

/**
 * Home page sections for the collection design preview (?v=2). They follow
 * the way a parent travel collection presents itself: each property is
 * spotlighted in its own group with a photo, a card and one button; guide
 * tiles sit under the properties; a three-column banner closes the page. Every
 * name, line, link and photo here is already on baserves.com.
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

function Arrow({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

/** One group of properties as a row of full-width spotlights with arrows. */
function Spotlight({ title, items }: { title: string; items: { name: string; href: string }[] }) {
  const track = useRef<HTMLUListElement>(null)
  const go = (dir: 1 | -1) => {
    const el = track.current
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const arrow =
    'absolute top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-lake-ink shadow-md hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-ink'
  return (
    <div className="mt-14 first:mt-0">
      <h3 className="mb-5 text-[13px] font-semibold uppercase tracking-[0.18em] text-lake-mute">{title}</h3>
      <div className="relative" role="region" aria-roledescription="carousel" aria-label={title}>
        <ul ref={track} className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((p, i) => {
            const info = infoByHref.get(p.href)
            const place = placeByHref.get(p.href)
            // The kicker already names the state, so a description that opens with it starts at the facts.
            const desc = info?.description.replace(/^([^—]+) — /, (m, lead: string) => (place && lead.includes(place.state) ? '' : m))
            return (
              <li key={p.href} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}: ${p.name}`} className="w-full shrink-0 snap-start">
                <div className="relative">
                  <div className="relative aspect-[4/3] w-full bg-lake-tint sm:aspect-[16/9] md:aspect-[2/1] lg:ml-[18%] lg:w-[82%]">
                    {place && <Image src={place.image} alt={`${p.name}${place.state ? `, ${place.state}` : ''}`} fill sizes="(min-width: 1024px) 80vw, 100vw" className="object-cover" />}
                  </div>
                  <div className="relative z-[1] mx-4 -mt-10 bg-white/95 p-6 shadow-lg sm:mx-8 md:absolute md:left-[4%] md:top-1/2 md:mx-0 md:mt-0 md:w-[400px] md:-translate-y-1/2 md:p-8 lg:left-[3%]">
                    {place && <p className="mb-3 text-[12px] font-medium uppercase tracking-[0.16em] text-lake-ember">{place.state}</p>}
                    <h4 className="border-l-2 border-lake-ink pl-4 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{p.name}</h4>
                    {desc && <p className="mt-4 text-[15px] leading-[1.6] text-lake-mute">{desc.charAt(0).toUpperCase() + desc.slice(1)}</p>}
                    <Link href={p.href} className={`${gold} mt-6`}>
                      Visit {p.name}
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        {items.length > 1 && (
          <>
            <button type="button" aria-label={`Previous ${title} property`} onClick={() => go(-1)} className={`${arrow} right-[68px]`}>
              <Arrow dir="prev" />
            </button>
            <button type="button" aria-label={`Next ${title} property`} onClick={() => go(1)} className={`${arrow} right-4`}>
              <Arrow dir="next" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

/** The properties of the collection, spotlighted group by group, with a button down to the map. */
export function PropertySpotlights() {
  const groups = sisterGroups()
  return (
    <section data-ba-v2-section="properties" aria-labelledby="ba-v2-properties" className="bg-lake-paper py-16 md:py-24">
      <div className={frame}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 id="ba-v2-properties" className="font-lake-serif text-[34px] leading-[1.1] text-lake-ink md:text-[44px]">
            Our Properties
          </h2>
          <a href="#property-map-section" className={gold}>
            Interactive Map
          </a>
        </div>
        {groups.map((g) => (
          <Spotlight key={g.title} title={g.title} items={g.properties.map(({ name, href }) => ({ name, href }))} />
        ))}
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
  },
  {
    href: '/guides/national-forest-camping-etiquette-fire-safety',
    title: 'National Forest Camping Etiquette & Fire Safety Guide',
    image: '/images/Corinth-Camp-2048x1365.jpg',
  },
  {
    href: '/guides/campground-host-work-camper-guide',
    title: 'How to Become a Campground Host or Work Camper',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
  },
]

/** The collection's own line with a link to About, then guide tiles: one large, two small. */
export function PlanAndGuides() {
  const [big, ...small] = GUIDES
  return (
    <>
      <section data-ba-v2-section="tagline" className="bg-white py-16 md:py-24">
        <div className={`${frame} grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center`}>
          <p className="font-lake-serif text-[32px] leading-[1.15] text-lake-ink md:text-[44px]">{COLLECTION_TAGLINE}</p>
          <div>
            <p className="max-w-xl text-[17px] leading-[1.65] text-lake-mute">
              BA Services manages campgrounds, national forests, state parks, and DOT rest areas across 9 states, with well-kept facilities for visitors.
            </p>
            <Link href="/about" className={`${gold} mt-6`}>
              Who We Are
            </Link>
          </div>
        </div>
      </section>
      <section data-ba-v2-section="guides" aria-labelledby="ba-v2-guides" className="bg-lake-paper py-16 md:py-24">
        <div className={frame}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="ba-v2-guides" className="font-lake-serif text-[34px] leading-[1.1] text-lake-ink md:text-[44px]">
              Plan Your Trip
            </h2>
            <Link href="/campground-planning-guide" className={gold}>
              View All Guides
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <Link href={big.href} className="group relative block min-h-[380px] overflow-hidden bg-lake-ink md:row-span-2 md:min-h-[560px]">
              <Image src={big.image} alt="" fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
                <span className="block font-lake-serif text-[28px] leading-[1.15] md:text-[34px]">{big.title}</span>
                <span className="mt-3 block max-w-md text-[15px] leading-[1.55] text-white/90">{big.body}</span>
                <span className={`${gold} mt-5`}>Read the Guide</span>
              </span>
            </Link>
            {small.map((s) => (
              <Link key={s.href} href={s.href} className="group block">
                <span className="relative block aspect-[16/9] overflow-hidden bg-lake-tint">
                  <Image src={s.image} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </span>
                <span className="mt-4 block font-lake-serif text-[24px] leading-[1.2] text-lake-ink">{s.title}</span>
                <span className={`${gold} mt-4`}>Read the Guide</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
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
            <h2 className="mt-3 font-lake-serif text-[30px] leading-[1.15] md:text-[34px]">{t.title}</h2>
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
