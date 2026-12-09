'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReaderButton } from '@/components/reader'
import { listedNewForests } from '@/data/new-forests'
import { locationsByState, searchIndex, secondaryNavLinks, topNavLinks } from '@/components/Navigation'
import { COLLECTION_LOGO } from './collection-data'
import { getPropertyMicrosite } from '@/data/property-microsites'
import PropertyMicrositeHeader from './PropertyMicrositeHeader'

/**
 * The BA Services (parent) header for the collection design preview: the
 * wordmark top left, an uppercase nav with pipe separators, and one large
 * accent booking block flush right that leads into the properties. Every
 * link, menu, search and sign-in the current header carries is here too.
 */

const SERVICES = [
  { name: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
  { name: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
  { name: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
  { name: 'Rest Area Cleaning & Upkeep', href: '/services/rest-area-cleaning-and-upkeep' },
]

const DOT = [
  { name: 'Iowa DOT', href: '/services/iowa-dot', image: '/images/iowa-dot-collage-web.jpg', sub: 'I-29 corridor — Sergeant Bluff' },
  { name: 'Utah DOT', href: '/services/utah-dot', image: '/images/utah-welcome-sign-1600.jpg', sub: '28 rest areas — 3 regions statewide' },
]

const MANAGED = [
  { name: 'Bankhead National Forest', href: '/bankhead-national-forest', image: '/images/bankhead-bicycle-trail.jpg', sub: 'Alabama — 2 Recreation Areas' },
  { name: 'Burlingame State Park', href: '/experiences/burlingame-state-park', image: '/images/Burlingame2-1536x1152.jpg', sub: 'Rhode Island — 755 sites, 20 cabins' },
  { name: 'Canal Bridge Campground', href: '/experiences/canal-bridge', image: '/images/canal-bridge/beach-1.jpg', sub: 'Maine — 36 sites on the Saco River' },
  { name: 'Hoosier National Forest', href: '/hoosier-national-forest', image: '/images/indian-celina/fall-road.jpg', sub: 'Indiana — 3 recreation areas' },
  { name: 'Meramec State Park', href: '/experiences/meramec-state-park', image: '/images/meramec-state-park/cabin-2.jpg', sub: 'Missouri — lodging, dining, watercraft' },
  { name: 'Monongahela National Forest', href: '/monongahela-national-forest', image: '/images/monongahela/spruce-knob-panorama.jpg', sub: 'West Virginia — 6 campgrounds' },
  { name: 'Washington State Park', href: '/washington-state-park', image: '/images/washington-thunderbird-lodge.png', sub: 'Missouri — cabins, pool, trails' },
  { name: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area', image: '/images/yankee-springs/hill-cabins.jpg', sub: 'Michigan — 200+ sites, 30+ miles of trails' },
]

/** The accent for the booking CTA (BA's existing gold, ink text on it is 6.6:1). */
const accentBlock =
  'bg-[#c9a227] text-[#121a15] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'

type DesktopMenu = 'services' | 'locations' | 'book' | null

const navLink =
  'inline-flex h-full items-center whitespace-nowrap border-b-4 border-transparent px-2 text-[12.5px] font-semibold uppercase leading-none tracking-[0.04em] text-[#1c2520] transition-colors hover:border-[#163822] hover:text-[#163822] focus-visible:border-[#163822] focus-visible:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#163822] xl:px-2.5 xl:text-[14px] 2xl:text-[15px]'

const navLinkActive = (isHighlighted: boolean) =>
  isHighlighted ? `${navLink} !border-[#163822] !text-[#163822]` : navLink

/** Full-width dark translucent mega-bar docked flush beneath the 96px header; stays out of tab/pointer order while closed. */
const megaBarClasses = (isOpen: boolean) =>
  `absolute inset-x-0 top-full z-50 border-t border-white/10 bg-[#121915]/95 text-white shadow-2xl backdrop-blur-md transition-opacity duration-150 ${
    isOpen ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
  }`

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

type MobileAccordion = 'services' | 'locations' | 'quick' | null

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
        phoneHref={props.phoneHref}
        phoneDisplay={props.phoneDisplay}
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
  const mobileSectionRefs = useRef<Record<'services' | 'locations' | 'quick', HTMLDivElement | null>>({
    services: null,
    locations: null,
    quick: null,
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

  // Escape closes search and lets go of an open menu; Cmd/Ctrl+K opens search.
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

  // Drawer: focus moves in, Tab is trapped inside, Escape closes and returns focus.
  useEffect(() => {
    if (!menuOpen) return
    menuCloseRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeMenu()
      } else if (e.key === 'Tab' && drawerRef.current) {
        const f = Array.from(drawerRef.current.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])')).filter((el) => !el.hasAttribute('disabled'))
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

  const managed = [...MANAGED, ...listedNewForests().map((f) => ({ name: f.name, href: f.href, image: f.image, sub: `${f.state} — ${f.blurb}` }))]
  const locationColumns = useMemo(() => {
    const cols: (typeof locationsByState)[] = [[], [], [], []]
    locationsByState.forEach((group, i) => {
      if (i < 2) cols[0].push(group)
      else if (i < 4) cols[1].push(group)
      else if (i < 6) cols[2].push(group)
      else if (i === 6) cols[3].push(group)
      else cols[(i - 7) % 4].push(group)
    })
    return cols
  }, [])
  const bookLinks = [
    { name: 'Browse All Locations', href: '/experiences', external: false },
    ...secondaryNavLinks.filter((l) => l.name !== 'Book' && l.name !== 'Pricing').map((l) => ({ name: l.name, href: l.href, external: Boolean((l as { external?: boolean }).external) })),
  ]

  return (
    <header
      data-ba-parent-header=""
      data-ba-corporate-header="1"
      className="fixed inset-x-0 top-0 z-50 bg-white text-[#1c2520] shadow-[0_1px_0_rgba(22,56,34,0.10),0_4px_18px_rgba(16,28,20,0.06)]"
    >
      <div className="relative z-10 flex h-[72px] items-stretch lg:h-[96px]">
        {/* Original full-color BA Services logo on crisp white header */}
        <Link href="/" aria-label="BA Services home" className="my-auto flex shrink-0 items-center py-1 pl-4 pr-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] lg:pl-6 xl:pl-10 min-[1400px]:pl-14 2xl:pl-20">
          <Image src={COLLECTION_LOGO.src} alt="BA Services" width={180} height={60} className="h-[42px] w-auto lg:h-[48px] xl:h-[52px] min-[1400px]:h-[56px]" priority />
        </Link>

        {/* Primary uppercase nav — full 96px hit height, 4px gold bottom border on hover/focus/open, zero pipes or chevrons */}
        <nav aria-label="Main" className="hidden flex-1 items-stretch justify-center px-2 lg:flex xl:px-4" onMouseEnter={clearHeaderNavFocusOnHover}>
          <ul className="flex h-full items-stretch gap-0 xl:gap-1 min-[1400px]:gap-3 2xl:gap-5">
            {topNavLinks
              .filter((l) => l.name === 'Home' || l.name === 'About')
              .map((l) => (
                <li key={l.href} className="relative flex h-full items-stretch">
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? 'page' : undefined}
                    className={navLinkActive(openMenu === null && isRouteActive(l.href))}
                  >
                    {l.name}
                  </Link>
                </li>
              ))}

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
                className={navLinkActive(openMenu === 'services' || (openMenu === null && isRouteActive('/services')))}
              >
                Services
              </Link>
              <div data-ba-dark-panel="1" className={megaBarClasses(openMenu === 'services')}>
                <div className="mx-auto max-w-[1320px] px-6 py-8 xl:px-8">
                  <div className="grid grid-cols-4 gap-6 xl:gap-8">
                    <div>
                      <p className="mb-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                        Government · DOT Rest Areas
                      </p>
                      <div className="space-y-3.5">
                        {DOT.map((d) => (
                          <Link
                            key={d.href}
                            href={d.href}
                            onClick={closeDesktopMenu}
                            className="group/item block py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
                          >
                            <span className="block text-[15px] font-semibold leading-snug text-white transition-colors group-hover/item:text-[#e0be4c]">
                              {d.name}
                            </span>
                            <span className="mt-0.5 block text-[12px] leading-snug text-white/65">
                              {d.sub}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                        Core Services
                      </p>
                      <div className="space-y-2.5">
                        {SERVICES.map((s) => (
                          <Link
                            key={s.href}
                            href={s.href}
                            onClick={closeDesktopMenu}
                            className="block text-[16px] leading-[26px] text-white/95 transition-colors hover:text-[#e0be4c] focus-visible:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
                          >
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-2">
                      <p className="mb-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                        Concessions · Recreation Management
                      </p>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                        {managed.map((p) => (
                          <Link
                            key={p.href}
                            href={p.href}
                            onClick={closeDesktopMenu}
                            className="group/item block py-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
                          >
                            <span className="block text-[15px] font-semibold leading-snug text-white transition-colors group-hover/item:text-[#e0be4c]">
                              {p.name}
                            </span>
                            <span className="mt-0.5 block text-[12px] leading-snug text-white/65">
                              {p.sub}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.12] pt-5">
                    <Link
                      href="/services"
                      onClick={closeDesktopMenu}
                      className="inline-flex min-h-[44px] items-center text-[13px] font-bold uppercase tracking-[0.1em] text-white/95 transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
                    >
                      View All Services &rarr;
                    </Link>
                    <Link
                      href="/contact?topic=partnership"
                      onClick={closeDesktopMenu}
                      className={`${accentBlock} inline-flex min-h-[44px] items-center px-5 text-[12.5px] font-bold uppercase tracking-[0.1em]`}
                    >
                      Partnership Inquiries
                    </Link>
                  </div>
                </div>
              </div>
            </li>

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
                className={navLinkActive(openMenu === 'locations' || (openMenu === null && isRouteActive('/experiences')))}
              >
                Locations
              </Link>
              <div data-ba-dark-panel="1" className={megaBarClasses(openMenu === 'locations')}>
                <div className="mx-auto max-w-[1320px] px-6 py-8 xl:px-8">
                  <div className="grid max-h-[calc(100vh-12rem)] grid-cols-4 gap-6 overflow-y-auto xl:gap-8">
                    {locationColumns.map((column, ci) => (
                      <div key={ci} className="space-y-6">
                        {column.map((group) => (
                          <div key={group.state}>
                            <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                              {group.state}
                            </p>
                            <div className="space-y-3">
                              {group.locations.map((loc) => (
                                <div key={loc.href}>
                                  <Link
                                    href={loc.href}
                                    onClick={closeDesktopMenu}
                                    className="group/item block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
                                  >
                                    <span className="block text-[15px] font-medium leading-snug text-white transition-colors group-hover/item:text-[#e0be4c]">
                                      {loc.name}
                                    </span>
                                    {loc.blurb ? (
                                      <span className="mt-0.5 block text-[12px] leading-snug text-white/60">
                                        {loc.blurb}
                                      </span>
                                    ) : null}
                                  </Link>
                                  {loc.children?.length ? (
                                    <div className="mt-2 space-y-1.5 border-l border-white/15 pl-3">
                                      {loc.children.map((child) => (
                                        <Link
                                          key={child.href}
                                          href={child.href}
                                          onClick={closeDesktopMenu}
                                          className="block text-[13px] leading-snug text-white/75 transition-colors hover:text-white focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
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
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.12] pt-5">
                    <Link
                      href="/experiences/categories/campground-rentals"
                      onClick={closeDesktopMenu}
                      className="inline-flex min-h-[44px] items-center text-[13px] font-bold uppercase tracking-[0.1em] text-white/95 transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
                    >
                      Browse Campgrounds &rarr;
                    </Link>
                    <Link
                      href="/experiences"
                      onClick={closeDesktopMenu}
                      className={`${accentBlock} inline-flex min-h-[44px] items-center px-5 text-[12.5px] font-bold uppercase tracking-[0.1em]`}
                    >
                      View All Locations
                    </Link>
                  </div>
                </div>
              </div>
            </li>

            <li className="relative flex h-full items-stretch">
              <Link
                href="/pricing"
                aria-current={pathname === '/pricing' ? 'page' : undefined}
                className={navLinkActive(openMenu === null && isRouteActive('/pricing'))}
              >
                Pricing
              </Link>
            </li>
            {topNavLinks
              .filter((l) => l.name === 'Careers' || l.name === 'Contact Us')
              .map((l) => (
                <li key={l.href} className="relative flex h-full items-stretch">
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? 'page' : undefined}
                    className={navLinkActive(openMenu === null && isRouteActive(l.href))}
                  >
                    {l.name}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        {/* Right side: Listen, Search, Log In, refined vertically centered Book CTA */}
        <div className="ml-auto flex shrink-0 items-stretch gap-1 pr-2 lg:ml-0 lg:gap-2 lg:pr-6 xl:pr-10 min-[1400px]:pr-12">
          <div className="flex items-center gap-0.5 lg:gap-1">
            <ReaderButton compact className="!text-[#1c2520] hover:!text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]" />
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setOpenMenu(null)
                setSearchOpen(true)
              }}
              className="inline-flex h-[44px] w-[44px] items-center justify-center text-[#1c2520] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
            >
              <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
            </button>
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-[44px] items-center whitespace-nowrap px-2 text-[12.5px] font-semibold uppercase leading-none tracking-[0.04em] text-[#1c2520] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] lg:inline-flex xl:px-3 xl:text-[14px]"
            >
              {ctaLabel}
            </a>
          </div>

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
              aria-label="Book your adventure"
              aria-expanded={openMenu === 'book'}
              onClick={closeDesktopMenu}
              className={`${accentBlock} inline-flex h-[38px] items-center justify-center whitespace-nowrap px-3.5 text-[12px] font-bold uppercase leading-none tracking-[0.08em] lg:h-[44px] lg:px-4 lg:text-[13px] xl:px-5`}
            >
              <span className="xl:hidden">Book</span>
              <span className="hidden xl:inline">Book Your Adventure</span>
            </Link>
            <div
              data-ba-dark-panel="1"
              className={`absolute right-0 top-full z-50 hidden transition-opacity duration-150 lg:block ${
                openMenu === 'book' ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
              }`}
            >
              <ul className="w-[248px] border-t-2 border-[#c9a227] bg-[#121915]/95 py-2 text-white shadow-2xl backdrop-blur-md">
                {bookLinks.map((l) => (
                  <li key={l.name}>
                    {l.external ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDesktopMenu}
                        className="block px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-white/95 transition-colors hover:bg-white/5 hover:text-[#e0be4c] focus-visible:bg-white/5 focus-visible:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227]"
                      >
                        {l.name}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        onClick={closeDesktopMenu}
                        className="block px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-white/95 transition-colors hover:bg-white/5 hover:text-[#e0be4c] focus-visible:bg-white/5 focus-visible:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227]"
                      >
                        {l.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center self-center text-[#1c2520] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] lg:hidden"
          >
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            {menuOpen ? (
              <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                <path d="M6 6l16 16M22 6L6 22" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 28 24" className="h-6 w-7" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="square">
                <line x1="2" y1="8.5" x2="26" y2="8.5" />
                <line x1="12" y1="15.5" x2="26" y2="15.5" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Full-screen mobile navigation overlay with crisp white original-logo top bar */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal={menuOpen}
        aria-label="Mobile menu"
        aria-hidden={!menuOpen}
        data-ba-menu-open={menuOpen ? 'true' : undefined}
        data-ba-dark-panel="1"
        {...((!menuOpen ? { inert: '' } : {}) as Record<string, unknown>)}
        className={`fixed inset-0 z-[70] flex flex-col bg-[#0d1310] text-white transition-opacity duration-200 lg:hidden ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Top row: crisp white header strip with original full-color BA Services logo */}
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-[#e3e8e5] bg-white px-5 text-[#1c2520]">
          <Link
            href="/"
            aria-label="BA Services home"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-[44px] items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
          >
            <Image
              src={COLLECTION_LOGO.src}
              alt="BA Services"
              width={180}
              height={60}
              className="h-[40px] w-auto"
            />
          </Link>
          <button
            ref={menuCloseRef}
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="inline-flex h-[44px] w-[44px] items-center justify-center text-[#1c2520] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
          >
            <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
              <path d="M6 6l16 16M22 6L6 22" />
            </svg>
          </button>
        </div>

        {/* Full-width white search bar */}
        <div className="shrink-0 px-5 pb-5">
          <div className="flex h-[48px] w-full items-center bg-white pl-4 pr-2 text-gray-900">
            <input
              type="search"
              aria-label="Search the site"
              placeholder="Search..."
              value={mobileQuery}
              onChange={(e) => setMobileQuery(e.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-gray-900 placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {mobileQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setMobileQuery('')}
                className="inline-flex h-[40px] w-[36px] shrink-0 items-center justify-center text-gray-500 transition-colors hover:text-gray-900"
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            <span aria-hidden="true" className="inline-flex h-[40px] w-[36px] shrink-0 items-center justify-center text-gray-800">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
            </span>
          </div>
        </div>

        {/* Scrollable body: inline search results (when typing) + accordion navigation rows */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {mobileQuery.trim() ? (
            <div className="px-5 pb-6">
              {mobileResults.length === 0 ? (
                <p className="border-t border-white/15 py-6 text-center text-[15px] text-white/65">
                  No results for &ldquo;{mobileQuery}&rdquo;
                </p>
              ) : (
                <div className="divide-y divide-white/15 border-y border-white/15">
                  {mobileResults.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => handleResultClick(item.href)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c9a227]">
                          {item.category}
                        </span>
                        <span className="mt-0.5 block text-[16px] font-medium leading-snug text-white">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] text-white/65">
                          {item.description}
                        </span>
                      </div>
                      <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-white/55" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="square" strokeWidth={1.75} d="M5 12h14m-5-5l5 5-5 5" />
                      </svg>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <nav aria-label="Mobile navigation" className="divide-y divide-white/15 border-t border-white/15 px-5 pb-10">
              {/* HOME */}
              <Link
                href="/"
                aria-current={pathname === '/' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[60px] items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                  pathname === '/' ? 'text-[#e0be4c]' : 'text-white'
                }`}
              >
                Home
              </Link>

              {/* ABOUT */}
              <Link
                href="/about"
                aria-current={pathname === '/about' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[60px] items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                  pathname === '/about' ? 'text-[#e0be4c]' : 'text-white'
                }`}
              >
                About
              </Link>

              {/* SERVICES accordion */}
              <div ref={(el) => { mobileSectionRefs.current.services = el }}>
                <div className="flex min-h-[60px] items-center justify-between gap-2">
                  <Link
                    href="/services"
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[60px] flex-1 items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                      mobileSection === 'services' || pathname?.startsWith('/services') ? 'text-[#e0be4c]' : 'text-white'
                    }`}
                  >
                    Services
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileSection === 'services'}
                    aria-controls="mobile-nav-services"
                    aria-label={mobileSection === 'services' ? 'Collapse Services' : 'Expand Services'}
                    onClick={() => setMobileSection((cur) => (cur === 'services' ? null : 'services'))}
                    className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                      mobileSection === 'services' ? 'text-[#e0be4c]' : 'text-white'
                    }`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <line x1="3" y1="10" x2="17" y2="10" />
                      {mobileSection !== 'services' && <line x1="10" y1="3" x2="10" y2="17" />}
                    </svg>
                  </button>
                </div>
                {mobileSection === 'services' && (
                  <div id="mobile-nav-services" className="space-y-4 pb-5 pl-3 pt-1">
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                        Core Services
                      </p>
                      <div className="space-y-0.5">
                        {SERVICES.map((s) => (
                          <Link
                            key={s.href}
                            href={s.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-[44px] items-center text-[15px] text-white/90 transition-colors hover:text-[#e0be4c]"
                          >
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                        Government · DOT Rest Areas
                      </p>
                      <div className="space-y-1">
                        {DOT.map((d) => (
                          <Link
                            key={d.href}
                            href={d.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-[44px] flex-col justify-center py-1 transition-colors hover:text-[#e0be4c]"
                          >
                            <span className="text-[15px] text-white/90">{d.name}</span>
                            <span className="text-[12px] text-white/55">{d.sub}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 border-t border-white/10 pt-3">
                      <Link
                        href="/services"
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center text-[13px] font-semibold uppercase tracking-[0.1em] text-[#e0be4c]"
                      >
                        View All Services &rarr;
                      </Link>
                      <Link
                        href="/contact?topic=partnership"
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center text-[13px] font-semibold uppercase tracking-[0.1em] text-white/90 hover:text-[#e0be4c]"
                      >
                        Partnership Inquiries
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* LOCATIONS accordion */}
              <div ref={(el) => { mobileSectionRefs.current.locations = el }}>
                <div className="flex min-h-[60px] items-center justify-between gap-2">
                  <Link
                    href="/experiences"
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[60px] flex-1 items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                      mobileSection === 'locations' || pathname?.startsWith('/experiences') ? 'text-[#e0be4c]' : 'text-white'
                    }`}
                  >
                    Locations
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileSection === 'locations'}
                    aria-controls="mobile-nav-locations"
                    aria-label={mobileSection === 'locations' ? 'Collapse Locations' : 'Expand Locations'}
                    onClick={() => setMobileSection((cur) => (cur === 'locations' ? null : 'locations'))}
                    className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                      mobileSection === 'locations' ? 'text-[#e0be4c]' : 'text-white'
                    }`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <line x1="3" y1="10" x2="17" y2="10" />
                      {mobileSection !== 'locations' && <line x1="10" y1="3" x2="10" y2="17" />}
                    </svg>
                  </button>
                </div>
                {mobileSection === 'locations' && (
                  <div id="mobile-nav-locations" className="space-y-4 pb-5 pl-3 pt-1">
                    {locationsByState.map((group) => (
                      <div key={group.state}>
                        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c9a227]">
                          {group.state}
                        </p>
                        <div className="space-y-0.5">
                          {group.locations.map((loc) => (
                            <div key={loc.href}>
                              <Link
                                href={loc.href}
                                onClick={() => setMenuOpen(false)}
                                className="flex min-h-[44px] items-center text-[15px] font-medium text-white/95 transition-colors hover:text-[#e0be4c]"
                              >
                                {loc.name}
                              </Link>
                              {loc.children?.length ? (
                                <div className="mb-1 ml-1 border-l border-white/15 pl-3.5">
                                  {loc.children.map((child) => (
                                    <Link
                                      key={child.href}
                                      href={child.href}
                                      onClick={() => setMenuOpen(false)}
                                      className="flex min-h-[44px] items-center text-[14px] text-white/75 transition-colors hover:text-white"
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
                    <div className="border-t border-white/10 pt-3">
                      <Link
                        href="/experiences"
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-[44px] items-center text-[13px] font-semibold uppercase tracking-[0.1em] text-[#e0be4c]"
                      >
                        View All Locations &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* PRICING */}
              <Link
                href="/pricing"
                aria-current={pathname === '/pricing' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[60px] items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                  pathname === '/pricing' ? 'text-[#e0be4c]' : 'text-white'
                }`}
              >
                Pricing
              </Link>

              {/* CAREERS */}
              <Link
                href="/careers"
                aria-current={pathname === '/careers' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[60px] items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                  pathname === '/careers' ? 'text-[#e0be4c]' : 'text-white'
                }`}
              >
                Careers
              </Link>

              {/* CONTACT US */}
              <Link
                href="/contact"
                aria-current={pathname === '/contact' ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[60px] items-center text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                  pathname === '/contact' ? 'text-[#e0be4c]' : 'text-white'
                }`}
              >
                Contact Us
              </Link>

              {/* QUICK LINKS accordion */}
              <div ref={(el) => { mobileSectionRefs.current.quick = el }}>
                <button
                  type="button"
                  aria-expanded={mobileSection === 'quick'}
                  aria-controls="mobile-nav-quick"
                  onClick={() => setMobileSection((cur) => (cur === 'quick' ? null : 'quick'))}
                  className={`flex min-h-[60px] w-full items-center justify-between gap-2 text-left text-[18px] font-normal uppercase tracking-[0.04em] transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227] ${
                    mobileSection === 'quick' ? 'text-[#e0be4c]' : 'text-white'
                  }`}
                >
                  <span>Quick Links</span>
                  <span className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center">
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <line x1="3" y1="10" x2="17" y2="10" />
                      {mobileSection !== 'quick' && <line x1="10" y1="3" x2="10" y2="17" />}
                    </svg>
                  </span>
                </button>
                {mobileSection === 'quick' && (
                  <div id="mobile-nav-quick" className="space-y-0.5 pb-4 pl-3">
                    {secondaryNavLinks
                      .filter((item) => item.name !== 'Pricing')
                      .map((item) =>
                        (item as { external?: boolean }).external ? (
                          <a
                            key={item.name}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-[44px] items-center text-[15px] text-white/90 transition-colors hover:text-[#e0be4c]"
                          >
                            {item.name}
                          </a>
                        ) : (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-[44px] items-center text-[15px] text-white/90 transition-colors hover:text-[#e0be4c]"
                          >
                            {item.name}
                          </Link>
                        ),
                      )}
                  </div>
                )}
              </div>
            </nav>
          )}
        </div>

        {/* Bottom utility bar: full-width gold Log In + centered phone */}
        <div className="mt-auto shrink-0 space-y-3 border-t border-white/15 px-5 py-5">
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${accentBlock} flex min-h-[48px] w-full items-center justify-center text-[13px] font-bold uppercase tracking-[0.12em]`}
          >
            {ctaLabel}
          </a>
          <a
            href={phoneHref}
            className="flex min-h-[44px] items-center justify-center gap-2 text-[14px] text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a227]"
          >
            <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            {phoneDisplay}
          </a>
        </div>
      </div>

      {/* Full-width top search bar (Delaware North pattern) */}
      {searchOpen && (
        <div data-ba-search-open="true" className="fixed inset-0 z-[100]" onClick={() => setSearchOpen(false)}>
          <div className="absolute inset-0 bg-black/45" />
          <div className="fixed inset-x-0 top-0 z-[101] bg-white text-[#1c2520] shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center gap-3 px-5 sm:gap-4 lg:px-10 xl:px-14">
              <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-[#5a625b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Search the site"
                placeholder="Search locations & services..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-[15.5px] text-[#1c2520] placeholder:text-[#5a625b]/80 focus:outline-none sm:text-[18px]"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#1c2520] transition-colors hover:text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
              >
                <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {query.trim() && (
              <div className="border-t border-[#d7ddd9] bg-white shadow-2xl">
                <div className="mx-auto max-h-[calc(100vh-88px)] max-w-4xl overflow-y-auto overscroll-contain px-5 lg:px-10">
                  {results.length === 0 ? (
                    <div className="py-10 text-center text-[15px] text-[#5a625b]">No results for &ldquo;{query}&rdquo;</div>
                  ) : (
                    <div className="divide-y divide-[#d7ddd9]">
                      {results.map((item) => (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => handleResultClick(item.href)}
                          className="group flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-[#f5f6f5] focus-visible:bg-[#f5f6f5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822] sm:px-3"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#163822]">{item.category}</span>
                            <div className="mt-0.5 text-[17px] font-medium leading-snug text-[#1c2520]">{item.title}</div>
                            <p className="mt-0.5 truncate text-[13px] text-[#5a625b]">{item.description}</p>
                          </div>
                          <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-[#5a625b] transition-transform group-hover:translate-x-0.5 group-hover:text-[#163822]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="square" strokeWidth={2} d="M5 12h14m-5-5l5 5-5 5" />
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
