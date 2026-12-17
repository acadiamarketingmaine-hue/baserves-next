'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReaderButton } from '@/components/reader'
import ActionSymbol from '@/components/ActionSymbol'
import { listedNewForests } from '@/data/new-forests'
import { locationsByState, searchIndex, secondaryNavLinks } from '@/components/navigation-data'
import { COLLECTION_LOGO, COLLECTION_LOGO_WHITE } from './collection-data'
import { getPropertyMicrosite } from '@/data/property-microsites'
import PropertyMicrositeHeader from './PropertyMicrositeHeader'

/**
 * Corporate parent header in the Niagara Falls State Park / Grand Canyon
 * crisp-white menu style: full-color BA Services logo left, generous open
 * whitespace, 4 spacious uppercase Montserrat dropdown pillars with delicate
 * thin downward V-chevrons stacked beneath each label, crisp white connected
 * dropdown & mega-menu panels, a 5px-rounded BOOK NOW button, and a clean
 * search icon far right. Every existing link and control remains in the DOM.
 */

const SERVICES = [
  { name: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
  { name: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
  { name: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
  { name: 'Rest Area Cleaning & Upkeep', href: '/services/rest-area-cleaning-and-upkeep' },
]

const DOT = [
  { name: 'Iowa DOT', href: '/services/iowa-dot', sub: 'I-29 corridor — Sergeant Bluff' },
  { name: 'Utah DOT', href: '/services/utah-dot', sub: '28 rest areas — 3 regions statewide' },
]

const EXPERIENCE_LINKS = [
  { name: 'Campground Rentals', href: '/experiences/categories/campground-rentals' },
  { name: 'Kayak & Watercraft Rentals', href: '/experiences/categories/kayak-and-watercraft-rentals' },
  { name: 'Hiking Trails', href: '/experiences/categories/hiking' },
  { name: 'Scenic Drives', href: '/experiences/categories/scenic-drives' },
  { name: 'Conference Center Rentals', href: '/experiences/categories/conference-center-rentals' },
  { name: 'Swimming & Beaches', href: '/experiences/categories/swimming-and-beaches' },
  { name: 'Boating & Boat Launches', href: '/experiences/categories/boating-and-boat-launches' },
]

const PLAN_LINKS = [
  { name: 'Browse All Locations', href: '/experiences' },
  { name: 'Parks by State', href: '/states' },
  { name: 'Trip Planning Guides', href: '/campground-planning-guide' },
  { name: 'Pricing & Rates', href: '/pricing' },
  { name: '2027 Day-Use Passes', href: '/bankhead-national-forest' },
]

const MANAGED = [
  { name: 'Bankhead National Forest', href: '/bankhead-national-forest' },
  { name: 'Burlingame State Park', href: '/experiences/burlingame-state-park' },
  { name: 'Canal Bridge Campground', href: '/experiences/canal-bridge' },
  { name: 'Hoosier National Forest', href: '/hoosier-national-forest' },
  { name: 'Meramec State Park', href: '/experiences/meramec-state-park' },
  { name: 'Monongahela National Forest', href: '/monongahela-national-forest' },
  { name: 'Washington State Park', href: '/washington-state-park' },
  { name: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area' },
]

type DesktopMenu = 'locations' | 'experiences' | 'services' | 'about' | 'book' | null
type MobileAccordion = 'locations' | 'experiences' | 'services' | 'about' | null

function DownChevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 10"
      className={`mt-[7px] h-[9px] w-[17px] transition-transform duration-200 ${
        open ? 'rotate-180 text-[#163822]' : 'text-[#1a1818]/75 group-hover/nav:text-[#163822]'
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 1.5L9 8.5L16.5 1.5" />
    </svg>
  )
}

const navTriggerBase =
  'group/nav relative inline-flex h-full flex-col items-center justify-center whitespace-nowrap px-3 pt-2 text-[13.5px] font-semibold uppercase leading-none tracking-[0.04em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#163822] xl:px-5 xl:text-[15.5px] 2xl:px-6 2xl:text-[16px]'

const navTriggerClass = (isOpen: boolean, isRouteActive: boolean) =>
  `${navTriggerBase} ${
    isOpen
      ? 'bg-white text-[#163822] z-[52]'
      : isRouteActive
        ? 'text-[#163822]'
        : 'text-[#1a1818] hover:text-[#163822]'
  }`

/** Crisp solid white full-width mega-panel connected seamlessly under the white 110px header. */
const whiteMegaPanel = (isOpen: boolean) =>
  `absolute inset-x-0 top-full z-50 border-t border-[#e8ece9] bg-white text-[#242020] shadow-[0_22px_48px_rgba(16,28,20,0.14)] transition-opacity duration-150 ${
    isOpen ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
  }`

/** Crisp solid white Niagara-style single-column connected dropdown panel. */
const whiteDropdownPanel = (isOpen: boolean) =>
  `absolute left-0 top-full z-50 border-t border-[#e8ece9] bg-white text-[#242020] shadow-[0_20px_42px_rgba(16,28,20,0.14)] transition-opacity duration-150 ${
    isOpen ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
  }`

const primaryButton =
  'inline-flex items-center justify-center rounded-[5px] bg-[#163822] text-white font-bold uppercase tracking-[0.11em] transition-colors hover:bg-[#1f4d30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'

function filterSearchIndex(rawQuery: string) {
  if (!rawQuery.trim()) return []
  const terms = rawQuery.toLowerCase().split(/\s+/)
  return searchIndex
    .map((item) => {
      const haystack = [item.title, item.description, ...item.keywords].join(' ').toLowerCase()
      let score = 0
      for (const term of terms) {
        if (item.title.toLowerCase().includes(term)) score += 3
        else if (item.keywords.some((k) => k.includes(term))) score += 2
        else if (haystack.includes(term)) score += 1
      }
      return { ...item, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
}

export interface ParentHeaderProps {
  ctaLabel?: string
  ctaHref?: string
  phoneHref?: string
  phoneDisplay?: string
}

export default function ParentHeader(props: ParentHeaderProps) {
  const pathname = usePathname()
  const microsite = getPropertyMicrosite(pathname)
  if (microsite) {
    return (
      <PropertyMicrositeHeader
        config={microsite}
        ctaLabel={props.ctaLabel}
        ctaHref={props.ctaHref}
      />
    )
  }
  return <CorporateParentHeader {...props} />
}

function CorporateParentHeader({
  ctaLabel = 'Log In',
  ctaHref = 'https://escape.baserves.com/customer/login',
  phoneHref = 'tel:+12073077903',
  phoneDisplay = '+1 207 307-7903',
}: ParentHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSection, setMobileSection] = useState<MobileAccordion>(null)
  const [mobileQuery, setMobileQuery] = useState('')
  const [openMenu, setOpenMenu] = useState<DesktopMenu>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuCloseRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const mobileSectionRefs = useRef<Record<'locations' | 'experiences' | 'services' | 'about', HTMLDivElement | null>>({
    locations: null,
    experiences: null,
    services: null,
    about: null,
  })
  const router = useRouter()
  const pathname = usePathname()

  const isRouteActive = useCallback(
    (href: string) => {
      if (!pathname) return false
      if (href === '/') return false
      return pathname === href || pathname.startsWith(`${href}/`)
    },
    [pathname],
  )

  useEffect(() => {
    if (!mobileSection) return
    const target = mobileSectionRefs.current[mobileSection]
    if (!target) return
    const id = requestAnimationFrame(() => {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' })
    })
    return () => cancelAnimationFrame(id)
  }, [mobileSection])

  const closeDesktopMenu = useCallback(() => {
    setOpenMenu(null)
    const el = document.activeElement as HTMLElement | null
    if (el?.closest('[data-ba-parent-header] [data-ba-panel-host]')) el.blur()
  }, [])

  const clearHeaderNavFocusOnHover = useCallback(() => {
    const el = document.activeElement as HTMLElement | null
    if (el?.closest('[data-ba-parent-header] nav[aria-label="Main"]')) el.blur()
  }, [])

  useEffect(() => {
    setOpenMenu(null)
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) {
      setMobileQuery('')
      setMobileSection(null)
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [menuOpen])

  const results = useMemo(() => filterSearchIndex(query), [query])
  const mobileResults = useMemo(() => filterSearchIndex(mobileQuery), [mobileQuery])

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 50)
    else setQuery('')
  }, [searchOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false)
        closeDesktopMenu()
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpenMenu(null)
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closeDesktopMenu])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    menuCloseRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeMenu()
      } else if (e.key === 'Tab' && drawerRef.current) {
        const f = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute('disabled'))
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || !drawerRef.current.contains(active))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (active === last || !drawerRef.current.contains(active))) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen, closeMenu])

  const handleResultClick = (href: string) => {
    setSearchOpen(false)
    setMenuOpen(false)
    if (href.startsWith('http')) window.open(href, '_blank')
    else router.push(href)
  }

  const handleGoHome = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      setOpenMenu(null)
      setMenuOpen(false)
      setSearchOpen(false)
      if (typeof window === 'undefined') return
      const html = document.documentElement
      const prev = html.style.scrollBehavior
      html.style.scrollBehavior = 'auto'
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      } catch {
        window.scrollTo(0, 0)
      }
      html.scrollTop = 0
      if (document.body) document.body.scrollTop = 0
      requestAnimationFrame(() => {
        html.style.scrollBehavior = prev
      })
      if (pathname === '/') {
        e.preventDefault()
        if (window.location.hash) {
          window.history.replaceState(null, '', '/')
        }
      }
    },
    [pathname],
  )

  const managed = useMemo(
    () => [
      ...MANAGED,
      ...listedNewForests().map((f) => ({ name: f.name, href: f.href })),
    ],
    [],
  )

  const locationColumns = useMemo(() => {
    const cols: (typeof locationsByState)[] = [[], [], []]
    locationsByState.forEach((group, i) => {
      if (i < 2) cols[0].push(group)
      else if (i < 5) cols[1].push(group)
      else cols[2].push(group)
    })
    return cols
  }, [])

  const bookLinks = useMemo(
    () => [
      { name: 'Browse All Locations', href: '/experiences', external: false },
      ...secondaryNavLinks
        .filter((l) => l.name !== 'Book')
        .map((l) => ({
          name: l.name,
          href: l.href,
          external: Boolean((l as { external?: boolean }).external),
        })),
    ],
    [],
  )

  return (
    <header
      data-ba-parent-header=""
      data-ba-corporate-header="1"
      className="fixed inset-x-0 top-0 z-50 bg-white text-[#1a1818] shadow-[0_2px_14px_rgba(0,0,0,0.08)]"
    >
      <div
        data-ba-hdr-bar=""
        className="relative z-10 mx-auto flex h-[76px] w-full max-w-[1440px] items-stretch px-4 sm:px-6 lg:h-[110px] lg:px-10 xl:px-14"
      >
        {/* Left: Original full-color BA Services logo with open breathing room.
            At the top of a hero page the white cut of the same mark shows instead
            (globals.css, "Collection header"); both share one box, so nothing moves. */}
        <Link
          href="/"
          aria-label="BA Services home"
          onClick={handleGoHome}
          data-ba-hdr-logo=""
          className="my-auto flex shrink-0 items-center py-1 pr-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
        >
          <span className="relative block aspect-[1080/695] h-[44px] lg:h-[54px] xl:h-[60px]">
            <Image
              src={COLLECTION_LOGO.src}
              alt="BA Services"
              width={186}
              height={62}
              data-ba-logo="color"
              className="absolute inset-0 h-full w-full object-contain"
            />
            <Image
              src={COLLECTION_LOGO_WHITE.src}
              alt=""
              aria-hidden="true"
              width={186}
              height={62}
              loading="eager"
              data-ba-logo="white"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            />
          </span>
        </Link>

        {/* Right-aligned Niagara Falls / Grand Canyon menu cluster */}
        <div className="ml-auto flex items-stretch gap-2 lg:gap-4 xl:gap-6">
          <nav
            aria-label="Main"
            className="hidden items-stretch lg:flex"
            onMouseEnter={clearHeaderNavFocusOnHover}
          >
            <ul className="flex h-full items-stretch gap-0.5 xl:gap-2 2xl:gap-4">
              {/* 1. LOCATIONS — Grand Canyon 4-column crisp white mega-menu */}
              <li
                data-ba-panel-host="locations"
                className="static flex h-full items-stretch"
                onMouseEnter={() => setOpenMenu('locations')}
                onMouseLeave={() => setOpenMenu((cur) => (cur === 'locations' ? null : cur))}
                onFocus={(e) => {
                  if (e.target.matches(':focus-visible')) setOpenMenu('locations')
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpenMenu((cur) => (cur === 'locations' ? null : cur))
                  }
                }}
              >
                <Link
                  href="/experiences"
                  aria-current={pathname === '/experiences' ? 'page' : undefined}
                  aria-expanded={openMenu === 'locations'}
                  onClick={closeDesktopMenu}
                  data-ba-hdr-nav=""
                  className={navTriggerClass(
                    openMenu === 'locations',
                    openMenu === null && (isRouteActive('/experiences') || isRouteActive('/states')),
                  )}
                >
                  <span>Locations</span>
                  <DownChevron open={openMenu === 'locations'} />
                </Link>
                <div className={whiteMegaPanel(openMenu === 'locations')}>
                  <div className="mx-auto max-w-[1320px] px-8 py-9 xl:px-12">
                    <div className="grid max-h-[calc(100vh-12rem)] grid-cols-4 gap-8 overflow-y-auto xl:gap-10">
                      {locationColumns.map((column, ci) => (
                        <div key={ci} className="space-y-6">
                          {column.map((group) => (
                            <div key={group.state}>
                              <p className="mb-2 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                                {group.state}
                              </p>
                              <div className="space-y-1">
                                {group.locations.map((loc) => (
                                  <div key={loc.href}>
                                    <Link
                                      href={loc.href}
                                      onClick={closeDesktopMenu}
                                      className="block py-0.5 text-[16px] font-medium leading-[28px] text-[#242020] transition-colors hover:text-[#163822] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                                    >
                                      {loc.name}
                                    </Link>
                                    {loc.blurb ? (
                                      <p data-ba-loc-blurb="" className="-mt-0.5 pb-1 text-[13px] leading-[18px] text-[#5a625b]">
                                        {loc.blurb}
                                      </p>
                                    ) : null}
                                    {loc.children?.length ? (
                                      <div className="mt-1 space-y-0.5 border-l border-[#e1e6e2] pl-3">
                                        {loc.children.map((child) => (
                                          <Link
                                            key={child.href}
                                            href={child.href}
                                            onClick={closeDesktopMenu}
                                            className="block py-0.5 text-[15px] leading-[26px] text-[#4b534e] transition-colors hover:text-[#163822] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                                          >
                                            {child.name}
                                          </Link>
                                        ))}
                                      </div>
                                    ) : null}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}

                      {/* Column 4: Grand Canyon FEATURED spotlight card */}
                      <div className="flex flex-col">
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Featured
                        </p>
                        <Link
                          href="/bankhead-national-forest"
                          onClick={closeDesktopMenu}
                          className="group/feat block overflow-hidden rounded-[5px] bg-[#f5f6f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <Image
                              src="/images/bankhead-bicycle-trail.jpg"
                              alt="Bankhead National Forest in Alabama"
                              fill
                              sizes="280px"
                              className="object-cover transition-transform duration-300 group-hover/feat:scale-[1.04]"
                            />
                          </div>
                        </Link>
                        <p className="ba-park-display mt-3.5 text-[22px] uppercase leading-[1.15] text-[#1a1818]">
                          Bankhead National Forest
                        </p>
                        <p className="mt-1 text-[14px] leading-[22px] text-[#4b534e]">
                          Waterfalls, Sipsey Wilderness, and Lewis Smith Lake camping.
                        </p>
                        <div className="mt-4">
                          <Link
                            href="/bankhead-national-forest"
                            onClick={closeDesktopMenu}
                            className={`${primaryButton} h-[42px] px-5 text-[12.5px]`}
                          >
                            Learn More
                          </Link>
                        </div>
                        <div className="mt-6 space-y-2 border-t border-[#e8ece9] pt-4 text-[14px]">
                          <Link
                            href="/experiences/categories/campground-rentals"
                            onClick={closeDesktopMenu}
                            className="block font-semibold text-[#163822] hover:underline"
                          >
                            Browse Campgrounds &rarr;
                          </Link>
                          <Link
                            href="/experiences"
                            onClick={closeDesktopMenu}
                            className="block font-semibold text-[#163822] hover:underline"
                          >
                            View All Locations &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              {/* 2. EXPERIENCES — Crisp white mega-menu */}
              <li
                data-ba-panel-host="experiences"
                className="static flex h-full items-stretch"
                onMouseEnter={() => setOpenMenu('experiences')}
                onMouseLeave={() => setOpenMenu((cur) => (cur === 'experiences' ? null : cur))}
                onFocus={(e) => {
                  if (e.target.matches(':focus-visible')) setOpenMenu('experiences')
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpenMenu((cur) => (cur === 'experiences' ? null : cur))
                  }
                }}
              >
                <Link
                  href="/experiences/categories"
                  aria-current={pathname === '/experiences/categories' ? 'page' : undefined}
                  aria-expanded={openMenu === 'experiences'}
                  onClick={closeDesktopMenu}
                  data-ba-hdr-nav=""
                  className={navTriggerClass(
                    openMenu === 'experiences',
                    openMenu === null && (isRouteActive('/experiences/categories') || isRouteActive('/campground-planning-guide') || isRouteActive('/guides')),
                  )}
                >
                  <span>Experiences</span>
                  <DownChevron open={openMenu === 'experiences'} />
                </Link>
                <div className={whiteMegaPanel(openMenu === 'experiences')}>
                  <div className="mx-auto max-w-[1320px] px-8 py-9 xl:px-12">
                    <div className="grid grid-cols-3 gap-10">
                      <div>
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Outdoor Activities
                        </p>
                        <div className="space-y-1">
                          {EXPERIENCE_LINKS.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={closeDesktopMenu}
                              className="block py-0.5 text-[16px] leading-[30px] text-[#343434] transition-colors hover:text-[#163822] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                            >
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Plan &amp; Passes
                        </p>
                        <div className="space-y-1">
                          {PLAN_LINKS.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={closeDesktopMenu}
                              className="block py-0.5 text-[16px] leading-[30px] text-[#343434] transition-colors hover:text-[#163822] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                            >
                              {item.name}
                            </Link>
                          ))}
                          <a
                            href={ctaHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={closeDesktopMenu}
                            className="inline-flex items-center gap-1.5 py-0.5 text-[16px] font-medium leading-[30px] text-[#163822] transition-colors hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                          >
                            <span>My Reservations ({ctaLabel})</span>
                            <ActionSymbol href={ctaHref} className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-col">
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Featured Stay
                        </p>
                        <Link
                          href="/washington-state-park"
                          onClick={closeDesktopMenu}
                          className="group/feat block overflow-hidden rounded-[5px] bg-[#f5f6f5]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <Image
                              src="/images/washington-thunderbird-lodge.png"
                              alt="Washington State Park in Missouri"
                              fill
                              sizes="320px"
                              className="object-cover transition-transform duration-300 group-hover/feat:scale-[1.04]"
                            />
                          </div>
                        </Link>
                        <p className="ba-park-display mt-3.5 text-[22px] uppercase leading-[1.15] text-[#1a1818]">
                          Washington State Park
                        </p>
                        <p className="mt-1 text-[14px] leading-[22px] text-[#4b534e]">
                          Historic Ozark cabins, swimming pool, petroglyphs, and Big River trails.
                        </p>
                        <div className="mt-4">
                          <Link
                            href="/washington-state-park"
                            onClick={closeDesktopMenu}
                            className={`${primaryButton} h-[42px] px-5 text-[12.5px]`}
                          >
                            Explore Park
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              {/* 3. SERVICES — Crisp white mega-menu */}
              <li
                data-ba-panel-host="services"
                className="static flex h-full items-stretch"
                onMouseEnter={() => setOpenMenu('services')}
                onMouseLeave={() => setOpenMenu((cur) => (cur === 'services' ? null : cur))}
                onFocus={(e) => {
                  if (e.target.matches(':focus-visible')) setOpenMenu('services')
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpenMenu((cur) => (cur === 'services' ? null : cur))
                  }
                }}
              >
                <Link
                  href="/services"
                  aria-current={pathname === '/services' ? 'page' : undefined}
                  aria-expanded={openMenu === 'services'}
                  onClick={closeDesktopMenu}
                  data-ba-hdr-nav=""
                  className={navTriggerClass(
                    openMenu === 'services',
                    openMenu === null && isRouteActive('/services'),
                  )}
                >
                  <span>Services</span>
                  <DownChevron open={openMenu === 'services'} />
                </Link>
                <div className={whiteMegaPanel(openMenu === 'services')}>
                  <div className="mx-auto max-w-[1320px] px-8 py-9 xl:px-12">
                    <div className="grid grid-cols-4 gap-8 xl:gap-10">
                      <div>
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Core Services
                        </p>
                        <div className="space-y-1">
                          {SERVICES.map((s) => (
                            <Link
                              key={s.href}
                              href={s.href}
                              onClick={closeDesktopMenu}
                              className="block py-0.5 text-[16px] leading-[29px] text-[#343434] transition-colors hover:text-[#163822] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                            >
                              {s.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          DOT Rest Areas
                        </p>
                        <div className="space-y-3">
                          {DOT.map((d) => (
                            <Link
                              key={d.href}
                              href={d.href}
                              onClick={closeDesktopMenu}
                              className="group/item block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                            >
                              <span className="block text-[16px] font-medium leading-[26px] text-[#242020] group-hover/item:text-[#163822] group-hover/item:underline">
                                {d.name}
                              </span>
                              <span className="block text-[13px] leading-[20px] text-[#5a625b]">
                                {d.sub}
                              </span>
                            </Link>
                          ))}
                        </div>
                        <div className="mt-6 space-y-1 border-t border-[#e8ece9] pt-4">
                          <Link
                            href="/services#verified-credentials"
                            onClick={closeDesktopMenu}
                            className="block py-0.5 text-[15px] font-medium leading-[26px] text-[#163822] hover:underline"
                          >
                            Agency Partnerships &amp; RFPs
                          </Link>
                          <Link
                            href="/contact?topic=partnership"
                            onClick={closeDesktopMenu}
                            className="block py-0.5 text-[15px] font-medium leading-[26px] text-[#163822] hover:underline"
                          >
                            Partnership Inquiries
                          </Link>
                        </div>
                      </div>

                      <div>
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Managed Parks
                        </p>
                        <div className="space-y-1">
                          {managed.map((p) => (
                            <Link
                              key={p.href}
                              href={p.href}
                              onClick={closeDesktopMenu}
                              className="block py-0.5 text-[15.5px] leading-[28px] text-[#343434] transition-colors hover:text-[#163822] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                            >
                              {p.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col">
                        <p className="mb-3 text-[14px] font-bold uppercase tracking-[0.04em] text-[#163822]">
                          Operations
                        </p>
                        <Link
                          href="/services/utah-dot"
                          onClick={closeDesktopMenu}
                          className="group/feat block overflow-hidden rounded-[5px] bg-[#f5f6f5]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <Image
                              src="/images/utah-welcome-sign-1600.jpg"
                              alt="Utah DOT rest area operations"
                              fill
                              sizes="280px"
                              className="object-cover transition-transform duration-300 group-hover/feat:scale-[1.04]"
                            />
                          </div>
                        </Link>
                        <p className="ba-park-display mt-3.5 text-[22px] uppercase leading-[1.15] text-[#1a1818]">
                          Public Lands &amp; Highways
                        </p>
                        <p className="mt-1 text-[14px] leading-[22px] text-[#4b534e]">
                          Turnkey operations for national forests, state parks, and DOT rest areas.
                        </p>
                        <div className="mt-4">
                          <Link
                            href="/services"
                            onClick={closeDesktopMenu}
                            className={`${primaryButton} h-[42px] px-5 text-[12.5px]`}
                          >
                            View All Services
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              {/* 4. ABOUT — Crisp Niagara Falls single-column white connected dropdown */}
              <li
                data-ba-panel-host="about"
                className="relative flex h-full items-stretch"
                onMouseEnter={() => setOpenMenu('about')}
                onMouseLeave={() => setOpenMenu((cur) => (cur === 'about' ? null : cur))}
                onFocus={(e) => {
                  if (e.target.matches(':focus-visible')) setOpenMenu('about')
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpenMenu((cur) => (cur === 'about' ? null : cur))
                  }
                }}
              >
                <Link
                  href="/about"
                  aria-current={pathname === '/about' ? 'page' : undefined}
                  aria-expanded={openMenu === 'about'}
                  onClick={closeDesktopMenu}
                  data-ba-hdr-nav=""
                  className={navTriggerClass(
                    openMenu === 'about',
                    openMenu === null && (isRouteActive('/about') || isRouteActive('/pricing') || isRouteActive('/careers') || isRouteActive('/contact')),
                  )}
                >
                  <span>About</span>
                  <DownChevron open={openMenu === 'about'} />
                </Link>
                <div className={whiteDropdownPanel(openMenu === 'about')}>
                  <ul className="w-[260px] py-4">
                    {[
                      { label: 'About BA Services', href: '/about' },
                      { label: 'Pricing & Rates', href: '/pricing' },
                      { label: 'Careers', href: '/careers' },
                      { label: 'Contact Us', href: '/contact' },
                      { label: 'Home', href: '/' },
                    ].map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeDesktopMenu}
                          className="block px-6 py-2.5 text-[16.5px] font-normal leading-[24px] text-[#343434] transition-colors hover:bg-[#f5f7f5] hover:text-[#163822] focus-visible:bg-[#f5f7f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                    <li className="mt-1 border-t border-[#ecefed] pt-1">
                      <a
                        href={ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDesktopMenu}
                        className="inline-flex w-full items-center justify-between px-6 py-2.5 text-[15.5px] font-semibold leading-[24px] text-[#163822] transition-colors hover:bg-[#f5f7f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
                      >
                        <span>{ctaLabel}</span>
                        <ActionSymbol href={ctaHref} className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </li>
                  </ul>
                </div>
              </li>
            </ul>
          </nav>

          {/* Right Action Cluster: 5px-rounded BOOK NOW + Listen + Magnifying Glass Search */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3">
            <div
              data-ba-panel-host="book"
              className="relative flex h-full items-center"
              onMouseEnter={() => setOpenMenu('book')}
              onMouseLeave={() => setOpenMenu((cur) => (cur === 'book' ? null : cur))}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) setOpenMenu('book')
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setOpenMenu((cur) => (cur === 'book' ? null : cur))
                }
              }}
            >
              <Link
                href="/experiences"
                aria-label="Book Now"
                aria-expanded={openMenu === 'book'}
                onClick={closeDesktopMenu}
                className={`${primaryButton} h-[44px] px-3.5 text-[12px] lg:h-[44px] lg:px-5 lg:text-[13px] xl:px-6 xl:text-[13.5px]`}
              >
                Book Now
              </Link>
              <div
                className={`absolute right-0 top-full z-50 hidden border-t border-[#e8ece9] bg-white text-[#242020] shadow-[0_20px_42px_rgba(16,28,20,0.14)] transition-opacity duration-150 lg:block ${
                  openMenu === 'book' ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
                }`}
              >
                <ul className="w-[256px] py-3">
                  {bookLinks.map((l) => (
                    <li key={l.name}>
                      {l.external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={closeDesktopMenu}
                          className="flex items-center justify-between gap-2 px-6 py-2.5 text-[15.5px] font-normal text-[#343434] transition-colors hover:bg-[#f5f7f5] hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
                        >
                          <span>{l.name}</span>
                          <ActionSymbol href={l.href} className="h-3.5 w-3.5 shrink-0 text-[#163822]" />
                        </a>
                      ) : (
                        <Link
                          href={l.href}
                          onClick={closeDesktopMenu}
                          className="block px-6 py-2.5 text-[15.5px] font-normal text-[#343434] transition-colors hover:bg-[#f5f7f5] hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822]"
                        >
                          {l.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              <ReaderButton compact className="!text-[#1a1818] hover:!text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]" />
              <button
                type="button"
                aria-label="Search"
                data-ba-hdr-icon=""
                onClick={() => {
                  setOpenMenu(null)
                  setSearchOpen(true)
                }}
                className="inline-flex h-[44px] w-[44px] items-center justify-center text-[#1a1818] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <svg aria-hidden="true" className="h-[23px] w-[23px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
                </svg>
              </button>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              data-ba-hdr-icon=""
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#1a1818] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] lg:hidden"
            >
              <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
              {menuOpen ? (
                <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
                  <path d="M6 6l16 16M22 6L6 22" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 28 24" className="h-6 w-7" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
                  <line x1="2" y1="6" x2="26" y2="6" />
                  <line x1="2" y1="12" x2="26" y2="12" />
                  <line x1="2" y1="18" x2="26" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Crisp white mobile navigation drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal={menuOpen}
        aria-label="Mobile menu"
        aria-hidden={!menuOpen}
        data-ba-menu-open={menuOpen ? 'true' : undefined}
        {...((!menuOpen ? { inert: '' } : {}) as Record<string, unknown>)}
        className={`fixed inset-0 z-[70] flex flex-col bg-white text-[#1a1818] transition-opacity duration-200 lg:hidden ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#e5eae7] bg-white px-5">
          <Link
            href="/"
            aria-label="BA Services home"
            onClick={handleGoHome}
            className="flex min-h-[44px] items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
          >
            <Image src={COLLECTION_LOGO.src} alt="BA Services" width={180} height={60} className="h-[42px] w-auto" />
          </Link>
          <button
            ref={menuCloseRef}
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="inline-flex h-[44px] w-[44px] items-center justify-center text-[#1a1818] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
          >
            <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
              <path d="M6 6l16 16M22 6L6 22" />
            </svg>
          </button>
        </div>

        <div className="shrink-0 bg-[#f7f8f6] px-5 py-4">
          <div className="flex h-[46px] w-full items-center rounded-[5px] border border-[#d6ddd8] bg-white pl-4 pr-2 text-[#1a1818]">
            <input
              type="search"
              aria-label="Search the site"
              placeholder="Search parks, cabins & services..."
              value={mobileQuery}
              onChange={(e) => setMobileQuery(e.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#1a1818] placeholder:text-[#5a625b] focus:outline-none sm:text-[15.5px] [&::-webkit-search-cancel-button]:hidden"
            />
            {mobileQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setMobileQuery('')}
                className="inline-flex h-[40px] w-[36px] shrink-0 items-center justify-center text-[#5a625b] hover:text-[#1a1818]"
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            <span aria-hidden="true" className="inline-flex h-[40px] w-[36px] shrink-0 items-center justify-center text-[#163822]">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {mobileQuery.trim() ? (
            <div className="px-5 pb-6">
              {mobileResults.length === 0 ? (
                <p className="py-6 text-center text-[15px] text-[#5a625b]">No results for &ldquo;{mobileQuery}&rdquo;</p>
              ) : (
                <div className="divide-y divide-[#e5eae7] border-y border-[#e5eae7]">
                  {mobileResults.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => handleResultClick(item.href)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:bg-[#f5f7f5]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#163822]">{item.category}</span>
                        <span className="mt-0.5 block text-[16px] font-medium text-[#1a1818]">{item.title}</span>
                        <span className="mt-0.5 block truncate text-[13px] text-[#5a625b]">{item.description}</span>
                      </div>
                      <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-[#5a625b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeWidth={1.75} d="M5 12h14m-5-5l5 5-5 5" />
                      </svg>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <nav aria-label="Mobile navigation" className="divide-y divide-[#e5eae7] border-t border-[#e5eae7] px-5 pb-8">
              {/* LOCATIONS accordion */}
              <div ref={(el) => { mobileSectionRefs.current.locations = el }}>
                <div className="flex min-h-[58px] items-center justify-between gap-2">
                  <Link href="/experiences" onClick={() => setMenuOpen(false)} className="flex min-h-[58px] flex-1 items-center text-[16px] font-semibold uppercase tracking-[0.04em] text-[#1a1818]">
                    Locations
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileSection === 'locations'}
                    aria-controls="mobile-nav-locations"
                    aria-label={mobileSection === 'locations' ? 'Collapse Locations' : 'Expand Locations'}
                    onClick={() => setMobileSection((cur) => (cur === 'locations' ? null : 'locations'))}
                    className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#163822]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 18 10" className={`h-3 w-4 transition-transform ${mobileSection === 'locations' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 1.5L9 8.5L16.5 1.5" />
                    </svg>
                  </button>
                </div>
                {mobileSection === 'locations' && (
                  <div id="mobile-nav-locations" className="space-y-4 pb-5 pl-2">
                    {locationsByState.map((group) => (
                      <div key={group.state}>
                        <p className="mb-1 text-[12px] font-bold uppercase tracking-[0.08em] text-[#163822]">{group.state}</p>
                        <div className="space-y-0.5">
                          {group.locations.map((loc) => (
                            <div key={loc.href}>
                              <Link href={loc.href} onClick={() => setMenuOpen(false)} className="flex min-h-[42px] flex-col justify-center py-1 text-[15px] font-medium text-[#242020]">
                                <span>{loc.name}</span>
                                {loc.blurb ? (
                                  <span data-ba-loc-blurb="" className="text-[13px] font-normal leading-[18px] text-[#5a625b]">{loc.blurb}</span>
                                ) : null}
                              </Link>
                              {loc.children?.length ? (
                                <div className="ml-2 border-l border-[#dce2de] pl-3">
                                  {loc.children.map((child) => (
                                    <Link key={child.href} href={child.href} onClick={() => setMenuOpen(false)} className="flex min-h-[40px] items-center text-[14px] text-[#4b534e]">
                                      {child.name}
                                    </Link>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* EXPERIENCES accordion */}
              <div ref={(el) => { mobileSectionRefs.current.experiences = el }}>
                <div className="flex min-h-[58px] items-center justify-between gap-2">
                  <Link href="/experiences/categories" onClick={() => setMenuOpen(false)} className="flex min-h-[58px] flex-1 items-center text-[16px] font-semibold uppercase tracking-[0.04em] text-[#1a1818]">
                    Experiences
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileSection === 'experiences'}
                    aria-controls="mobile-nav-experiences"
                    aria-label={mobileSection === 'experiences' ? 'Collapse Experiences' : 'Expand Experiences'}
                    onClick={() => setMobileSection((cur) => (cur === 'experiences' ? null : 'experiences'))}
                    className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#163822]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 18 10" className={`h-3 w-4 transition-transform ${mobileSection === 'experiences' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 1.5L9 8.5L16.5 1.5" />
                    </svg>
                  </button>
                </div>
                {mobileSection === 'experiences' && (
                  <div id="mobile-nav-experiences" className="space-y-0.5 pb-4 pl-2">
                    {[...EXPERIENCE_LINKS, ...PLAN_LINKS].map((item) => (
                      <Link key={item.href + item.name} href={item.href} onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">
                        {item.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* SERVICES accordion */}
              <div ref={(el) => { mobileSectionRefs.current.services = el }}>
                <div className="flex min-h-[58px] items-center justify-between gap-2">
                  <Link href="/services" onClick={() => setMenuOpen(false)} className="flex min-h-[58px] flex-1 items-center text-[16px] font-semibold uppercase tracking-[0.04em] text-[#1a1818]">
                    Services
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileSection === 'services'}
                    aria-controls="mobile-nav-services"
                    aria-label={mobileSection === 'services' ? 'Collapse Services' : 'Expand Services'}
                    onClick={() => setMobileSection((cur) => (cur === 'services' ? null : 'services'))}
                    className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#163822]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 18 10" className={`h-3 w-4 transition-transform ${mobileSection === 'services' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 1.5L9 8.5L16.5 1.5" />
                    </svg>
                  </button>
                </div>
                {mobileSection === 'services' && (
                  <div id="mobile-nav-services" className="space-y-3 pb-4 pl-2">
                    <div className="space-y-0.5">
                      {SERVICES.map((s) => (
                        <Link key={s.href} href={s.href} onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">
                          {s.name}
                        </Link>
                      ))}
                      {DOT.map((d) => (
                        <Link key={d.href} href={d.href} onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">
                          {d.name}
                        </Link>
                      ))}
                      <Link href="/contact?topic=partnership" onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] font-semibold text-[#163822]">
                        Partnership Inquiries &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* ABOUT & COMPANY links */}
              <div ref={(el) => { mobileSectionRefs.current.about = el }}>
                <div className="flex min-h-[58px] items-center justify-between gap-2">
                  <Link href="/about" onClick={() => setMenuOpen(false)} className="flex min-h-[58px] flex-1 items-center text-[16px] font-semibold uppercase tracking-[0.04em] text-[#1a1818]">
                    About
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileSection === 'about'}
                    aria-controls="mobile-nav-about"
                    aria-label={mobileSection === 'about' ? 'Collapse About' : 'Expand About'}
                    onClick={() => setMobileSection((cur) => (cur === 'about' ? null : 'about'))}
                    className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#163822]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 18 10" className={`h-3 w-4 transition-transform ${mobileSection === 'about' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 1.5L9 8.5L16.5 1.5" />
                    </svg>
                  </button>
                </div>
                {mobileSection === 'about' && (
                  <div id="mobile-nav-about" className="space-y-0.5 pb-4 pl-2">
                    <Link href="/" onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">Home</Link>
                    <Link href="/about" onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">About BA Services</Link>
                    <Link href="/pricing" onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">Pricing &amp; Rates</Link>
                    <Link href="/careers" onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">Careers</Link>
                    <Link href="/contact" onClick={() => setMenuOpen(false)} className="flex min-h-[42px] items-center text-[15px] text-[#343434]">Contact Us</Link>
                  </div>
                )}
              </div>
            </nav>
          )}
        </div>

        {/* Bottom actions: 5px-rounded BOOK NOW + Log In + corporate phone */}
        <div className="mt-auto shrink-0 space-y-2.5 border-t border-[#e5eae7] bg-[#f7f8f6] px-5 py-4">
          <Link
            href="/experiences"
            onClick={() => setMenuOpen(false)}
            className={`${primaryButton} min-h-[46px] w-full text-[13.5px]`}
          >
            Book Now
          </Link>
          <div className="flex items-center justify-between gap-3 pt-1">
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center text-[13.5px] font-semibold uppercase tracking-[0.06em] text-[#163822]"
            >
              {ctaLabel}
            </a>
            <a
              href={phoneHref}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-[#343434]"
            >
              <svg aria-hidden="true" className="h-4 w-4 text-[#163822]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* Full-width top search overlay */}
      {searchOpen && (
        <div data-ba-search-open="true" className="fixed inset-0 z-[100]" onClick={() => setSearchOpen(false)}>
          <div className="absolute inset-0 bg-black/45" />
          <div className="fixed inset-x-0 top-0 z-[101] bg-white text-[#1a1818] shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center gap-3 px-5 sm:gap-4 lg:h-[92px] lg:px-10 xl:px-14">
              <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-[#5a625b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Search the site"
                placeholder="Search parks, cabins, campgrounds & services..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#1a1818] placeholder:text-[#5a625b]/80 focus:outline-none sm:text-[18px]"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#1a1818] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
              >
                <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {query.trim() && (
              <div className="border-t border-[#e5eae7] bg-white shadow-2xl">
                <div className="mx-auto max-h-[calc(100vh-92px)] max-w-4xl overflow-y-auto overscroll-contain px-5 lg:px-10">
                  {results.length === 0 ? (
                    <div className="py-10 text-center text-[15px] text-[#5a625b]">No results for &ldquo;{query}&rdquo;</div>
                  ) : (
                    <div className="divide-y divide-[#e5eae7]">
                      {results.map((item) => (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => handleResultClick(item.href)}
                          className="group flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-[#f5f7f5] focus-visible:bg-[#f5f7f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822] sm:px-3"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#163822]">{item.category}</span>
                            <div className="mt-0.5 text-[17px] font-medium leading-snug text-[#1a1818]">{item.title}</div>
                            <p className="mt-0.5 truncate text-[13px] text-[#5a625b]">{item.description}</p>
                          </div>
                          <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-[#5a625b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#163822]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeWidth={2} d="M5 12h14m-5-5l5 5-5 5" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
