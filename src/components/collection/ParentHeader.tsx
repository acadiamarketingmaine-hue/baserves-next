'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReaderButton } from '@/components/reader'
import { listedNewForests } from '@/data/new-forests'
import { locationsByState, searchIndex, secondaryNavLinks, topNavLinks } from '@/components/Navigation'
import { COLLECTION_LOGO } from './collection-data'
import { lakeSerif } from '@/components/property/lakeside/fonts'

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
  'bg-[#c9a227] text-lake-ink transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

type DesktopMenu = 'services' | 'locations' | 'book' | null

const navLink =
  'inline-flex h-full items-center whitespace-nowrap border-b-4 border-transparent text-[14px] font-medium uppercase leading-none tracking-[0.04em] text-white/95 transition-colors hover:border-[#c9a227] hover:text-[#e0be4c] focus-visible:border-[#c9a227] focus-visible:text-[#e0be4c] focus-visible:outline-none xl:text-[15px] 2xl:text-[16px]'

const navLinkActive = (isOpen: boolean) =>
  isOpen ? `${navLink} !border-[#c9a227] !text-[#e0be4c]` : navLink

/** Full-width dark translucent mega-bar docked flush beneath the 96px header; stays out of tab/pointer order while closed. */
const megaBarClasses = (isOpen: boolean) =>
  `absolute inset-x-0 top-full z-50 border-t border-white/10 bg-[#121915]/95 text-white shadow-2xl backdrop-blur-md transition-opacity duration-150 ${
    isOpen ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
  }`

function Thumb({ src, alt, size = 40 }: { src: string; alt: string; size?: number }) {
  return (
    <div className="relative shrink-0 overflow-hidden bg-lake-tint" style={{ width: size, height: size }}>
      <Image src={src} alt={alt} fill sizes={`${size}px`} className="object-cover" />
    </div>
  )
}

export default function ParentHeader({
  ctaLabel = 'Log In',
  ctaHref = 'https://escape.baserves.com/customer/login',
  phoneHref = 'tel:+12073077903',
  phoneDisplay = '+1 207 307-7903',
}: {
  ctaLabel?: string
  ctaHref?: string
  phoneHref?: string
  phoneDisplay?: string
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<DesktopMenu>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuCloseRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const pathname = usePathname()

  const closeDesktopMenu = useCallback(() => {
    setOpenMenu(null)
    const el = document.activeElement as HTMLElement | null
    if (el?.closest('[data-ba-parent-header] [data-ba-panel-host]')) el.blur()
  }, [])

  useEffect(() => {
    setOpenMenu(null)
  }, [pathname])

  const results = useMemo(() => {
    if (!query.trim()) return []
    const terms = query.toLowerCase().split(/\s+/)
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
  }, [query])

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
    <header data-ba-parent-header="" className="fixed inset-x-0 top-0 z-50 bg-lake-ink text-white shadow-[0_1px_0_rgba(255,255,255,0.1)]">
      <div className="relative flex h-[72px] items-stretch lg:h-[96px]">
        {/* Wordmark, top left — pure white directly on dark bar, no white box or halo */}
        <Link href="/" aria-label="BA Services home" className="flex shrink-0 items-center pl-4 pr-3 lg:pl-6 xl:pl-10 min-[1400px]:pl-14 2xl:pl-20">
          <Image src={COLLECTION_LOGO.src} alt="BA Services" width={180} height={60} className="h-[40px] w-auto mix-blend-screen [filter:invert(1)_grayscale(1)_brightness(2.4)] lg:h-[44px] xl:h-[50px] min-[1400px]:h-[54px]" priority />
        </Link>

        {/* Primary uppercase nav — full 96px hit height, 4px gold bottom border on hover/focus/open, zero pipes or chevrons */}
        <nav aria-label="Main" className="hidden flex-1 items-stretch justify-center px-3 lg:flex xl:px-6">
          <ul className="flex h-full items-stretch gap-4 xl:gap-6 min-[1400px]:gap-8 2xl:gap-10">
            {topNavLinks
              .filter((l) => l.name === 'Home' || l.name === 'About')
              .map((l) => (
                <li key={l.href} className="relative flex h-full items-stretch">
                  <Link href={l.href} className={navLink}>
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
                aria-expanded={openMenu === 'services'}
                onClick={closeDesktopMenu}
                className={navLinkActive(openMenu === 'services')}
              >
                Services
              </Link>
              <div className={megaBarClasses(openMenu === 'services')}>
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
                aria-expanded={openMenu === 'locations'}
                onClick={closeDesktopMenu}
                className={navLinkActive(openMenu === 'locations')}
              >
                Locations
              </Link>
              <div className={megaBarClasses(openMenu === 'locations')}>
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
              <Link href="/pricing" className={navLink}>
                Pricing
              </Link>
            </li>
            {topNavLinks
              .filter((l) => l.name === 'Careers' || l.name === 'Contact Us')
              .map((l) => (
                <li key={l.href} className="relative flex h-full items-stretch">
                  <Link href={l.href} className={navLink}>
                    {l.name}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        {/* Right side: Listen, Search, Log In, refined vertically centered Book CTA */}
        <div className="ml-auto flex shrink-0 items-stretch gap-1 pr-2 lg:ml-0 lg:gap-2 lg:pr-6 xl:pr-10 min-[1400px]:pr-12">
          <div className="flex items-center gap-0.5 lg:gap-1">
            <ReaderButton compact className="!text-white hover:!text-[#e0be4c]" />
            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setOpenMenu(null)
                setSearchOpen(true)
              }}
              className="inline-flex h-[44px] w-[44px] items-center justify-center text-white transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
            </button>
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-[44px] items-center whitespace-nowrap px-2 text-[14px] font-medium uppercase leading-none tracking-[0.04em] text-white/95 transition-colors hover:text-[#e0be4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white lg:inline-flex xl:px-3"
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
              className={`${accentBlock} inline-flex h-[44px] items-center justify-center whitespace-nowrap px-4 text-[13px] font-bold uppercase leading-none tracking-[0.08em] xl:px-5`}
            >
              <span className="xl:hidden">Book</span>
              <span className="hidden xl:inline">Book Your Adventure</span>
            </Link>
            <div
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
                        className="block px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-white/95 transition-colors hover:bg-white/5 hover:text-[#e0be4c] focus-visible:bg-white/5 focus-visible:text-[#e0be4c] focus-visible:outline-none"
                      >
                        {l.name}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        onClick={closeDesktopMenu}
                        className="block px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-white/95 transition-colors hover:bg-white/5 hover:text-[#e0be4c] focus-visible:bg-white/5 focus-visible:text-[#e0be4c] focus-visible:outline-none"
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
            className="inline-flex min-h-[44px] min-w-[48px] items-center justify-center text-white lg:hidden"
          >
            <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'} transition-opacity duration-300`}
        aria-hidden={!menuOpen}
        {...((!menuOpen ? { inert: '' } : {}) as Record<string, unknown>)}
      >
        <div className="absolute inset-0 bg-black/50" onClick={closeMenu} />
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal={menuOpen}
          aria-label="Mobile menu"
          className={`absolute right-0 top-0 flex h-full w-80 max-w-[88vw] flex-col bg-white text-lake-ink shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className="border-b-[3px] border-[#c9a227] bg-lake-ink text-white">
            <div className="flex items-center justify-between px-5 py-3">
              <Link href="/" aria-label="BA Services home" onClick={() => setMenuOpen(false)} className="flex min-h-[44px] items-center bg-white px-3">
                <Image src={COLLECTION_LOGO.src} alt="BA Services" width={120} height={40} className="h-8 w-auto" />
              </Link>
              <button ref={menuCloseRef} onClick={closeMenu} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/25 text-white transition-colors hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" aria-label="Close menu">
                <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-2 px-5 pb-4">
              <a href={ctaHref} target="_blank" rel="noopener noreferrer" className={`${accentBlock} block w-full py-3 text-center text-[13px] font-extrabold uppercase tracking-[0.12em]`}>
                {ctaLabel}
              </a>
              <a href={phoneHref} className="flex min-h-[44px] items-center justify-center gap-2 py-1.5 text-sm text-white/85">
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {phoneDisplay}
              </a>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-3">
              {topNavLinks.map((item) => (
                <div key={item.name}>
                  <Link href={item.href} onClick={() => setMenuOpen(false)} className="flex min-h-[48px] items-center border-b border-lake-line text-[13px] font-semibold uppercase tracking-[0.1em] text-lake-ink">
                    {item.name}
                  </Link>
                  {item.name === 'Services' &&
                    [...SERVICES, ...DOT].map((s) => (
                      <Link key={s.href} href={s.href} onClick={() => setMenuOpen(false)} className="flex min-h-[44px] items-center border-b border-lake-line/60 pl-4 text-sm text-lake-mute">
                        {s.name}
                      </Link>
                    ))}
                </div>
              ))}
            </div>

            <div className="bg-lake-paper px-5 py-5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-lake-ember">Locations</p>
              {locationsByState.map((group) => (
                <div key={group.state}>
                  <div className="flex items-center gap-2 pb-1 pt-3">
                    <Image src={group.icon} alt={group.state} width={16} height={16} className="opacity-70" />
                    <span className="text-xs font-bold uppercase tracking-wider text-lake-ink">{group.state}</span>
                  </div>
                  {group.locations.map((loc) => (
                    <div key={loc.href}>
                      <Link href={loc.href} onClick={() => setMenuOpen(false)} className="flex min-h-[44px] items-center gap-3 py-1.5 pl-1 text-sm text-lake-ink">
                        <Thumb src={loc.image} alt={loc.name} size={28} />
                        {loc.name}
                      </Link>
                      {loc.children?.map((child) => (
                        <Link key={child.href} href={child.href} onClick={() => setMenuOpen(false)} className="flex min-h-[44px] items-center gap-3 py-1 pl-6 text-sm text-lake-mute">
                          <Thumb src={child.image} alt={child.name} size={20} />
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
              <Link href="/experiences" onClick={() => setMenuOpen(false)} className="flex min-h-[44px] items-center pt-3 text-[12.5px] font-bold uppercase tracking-[0.1em] text-lake-ink">
                View All Locations &rarr;
              </Link>
            </div>

            <div className="px-5 py-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-lake-ember">Quick Links</p>
              {secondaryNavLinks.map((item) =>
                (item as { external?: boolean }).external ? (
                  <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center text-sm text-lake-ink">
                    {item.name}
                  </a>
                ) : (
                  <Link key={item.name} href={item.href} onClick={() => setMenuOpen(false)} className="flex min-h-[44px] items-center text-sm text-lake-ink">
                    {item.name}
                  </Link>
                ),
              )}
            </div>

            <div className="px-5 pb-8 pt-2">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  setTimeout(() => setSearchOpen(true), 200)
                }}
                className="flex min-h-[48px] w-full items-center gap-3 border border-lake-line bg-white px-4 py-3 text-sm text-lake-mute"
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search the site...
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width top search bar (Delaware North pattern) */}
      {searchOpen && (
        <div className={`${lakeSerif.variable} fixed inset-0 z-[100]`} onClick={() => setSearchOpen(false)}>
          <div className="absolute inset-0 bg-black/45" />
          <div className="fixed inset-x-0 top-0 z-[101] bg-white text-lake-ink shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center gap-4 px-5 lg:px-10 xl:px-14">
              <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-lake-mute" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Search the site"
                placeholder="Search locations, services, experiences..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-[18px] text-lake-ink placeholder:text-lake-mute/75 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-lake-ink transition-colors hover:text-lake-spruce focus-visible:outline focus-visible:outline-2 focus-visible:outline-lake-ink"
              >
                <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {query.trim() && (
              <div className="border-t border-lake-line bg-white shadow-2xl">
                <div className="mx-auto max-h-[calc(100vh-88px)] max-w-4xl overflow-y-auto overscroll-contain px-5 lg:px-10">
                  {results.length === 0 ? (
                    <div className="py-10 text-center text-[15px] text-lake-mute">No results for &ldquo;{query}&rdquo;</div>
                  ) : (
                    <div className="divide-y divide-lake-line">
                      {results.map((item) => (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => handleResultClick(item.href)}
                          className="group flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-lake-paper focus-visible:bg-lake-paper focus-visible:outline-none sm:px-3"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lake-ember">{item.category}</span>
                            <div className="mt-0.5 font-lake-serif text-[18px] leading-snug text-lake-ink">{item.title}</div>
                            <p className="mt-0.5 truncate text-[13px] text-lake-mute">{item.description}</p>
                          </div>
                          <svg aria-hidden="true" className="h-4 w-4 shrink-0 text-lake-mute transition-transform group-hover:translate-x-0.5 group-hover:text-lake-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
