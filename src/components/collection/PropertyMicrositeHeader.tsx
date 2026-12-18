'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReaderButton } from '@/components/reader'
import ActionSymbol, { isLiveBookingModalHref } from '@/components/ActionSymbol'
import { locationsByState, searchIndex } from '@/components/Navigation'
import { COLLECTION_LOGO } from './collection-data'
import type { PropertyMicrositeConfig } from '@/data/property-microsites'

/**
 * Playful Property Destination Header in the Niagara Falls State Park /
 * Grand Canyon crisp-white menu style + thin 32px "← Back to Main Site"
 * collection strip on top.
 *
 * - Zero clip-art vector mountain/sun/pine icons.
 * - Crisp white Tier-2 header bar with bold Bree Serif park typographic lockup,
 *   3 spacious uppercase Montserrat dropdown pillars with delicate thin downward
 *   V-chevrons stacked beneath each label, crisp white connected dropdown panels,
 *   a 5px-rounded BOOK NOW CTA, and a clean magnifying-glass search icon.
 * - Never displays BA Services' Bangor corporate phone number.
 */

interface DropdownLink {
  label: string
  href: string
  external?: boolean
}

interface MenuPillar {
  id: 'stay' | 'explore' | 'info'
  label: string
  href: string
  links: DropdownLink[]
}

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

function buildPillars(config: PropertyMicrositeConfig, ctaHref: string): MenuPillar[] {
  const isExternalBook = /^https?:\/\//.test(config.bookHref)
  const bookLinkLabel = isLiveBookingModalHref(config.bookHref) ? 'Book Now' : config.bookLabel

  if (config.href === '/washington-state-park') {
    return [
      {
        id: 'stay',
        label: 'Cabins & Stay',
        href: '#lodging',
        links: [
          { label: 'Cabins & Lodging', href: '#lodging' },
          { label: isLiveBookingModalHref(config.bookHref) ? 'Book Now' : 'Reserve Online', href: config.bookHref, external: isExternalBook },
          { label: 'Pricing & Rates', href: '/pricing' },
          { label: 'My Reservations', href: ctaHref, external: true },
        ],
      },
      {
        id: 'explore',
        label: 'Park Attractions',
        href: '#recreation',
        links: [
          { label: 'Ancient Petroglyphs', href: '#petroglyphs' },
          { label: 'Recreation & Swimming Pool', href: '#recreation' },
          { label: 'Fish of the Big River Guides', href: '#fish-guides' },
          { label: 'Outdoor Activities', href: '/experiences/categories' },
        ],
      },
      {
        id: 'info',
        label: 'Park Information',
        href: '#overview',
        links: [
          { label: 'Park Overview', href: '#overview' },
          { label: 'Visitor FAQs & Map', href: '#faq-map' },
          { label: 'Meramec State Park', href: '/experiences/meramec-state-park' },
          { label: 'All Missouri Parks', href: '/states/missouri' },
        ],
      },
    ]
  }

  const primaryItems = config.navItems.map((i) => ({ label: i.label, href: i.href }))
  const splitIdx = Math.max(1, Math.ceil(primaryItems.length / 2))
  const firstHalf = primaryItems.slice(0, splitIdx)
  const secondHalf = primaryItems.slice(splitIdx)

  return [
    {
      id: 'stay',
      label: 'Explore Park',
      href: firstHalf[0]?.href ?? config.href,
      links: [
        ...firstHalf,
        { label: bookLinkLabel, href: config.bookHref, external: isExternalBook },
      ],
    },
    {
      id: 'explore',
      label: 'Things To Do',
      href: secondHalf[0]?.href ?? '/experiences/categories',
      links: [
        ...(secondHalf.length ? secondHalf : [{ label: 'Campground Rentals', href: '/experiences/categories/campground-rentals' }]),
        { label: 'Hiking Trails', href: '/experiences/categories/hiking' },
        { label: 'Kayak & Watercraft', href: '/experiences/categories/kayak-and-watercraft-rentals' },
      ],
    },
    {
      id: 'info',
      label: 'Park Information',
      href: '/campground-planning-guide',
      links: [
        { label: 'Trip Planning Guides', href: '/campground-planning-guide' },
        { label: 'Pricing & Rates', href: '/pricing' },
        { label: 'My Reservations', href: ctaHref, external: true },
        { label: 'All BA Services Parks', href: '/experiences' },
      ],
    },
  ]
}

export interface PropertyMicrositeHeaderProps {
  config: PropertyMicrositeConfig
  ctaLabel?: string
  ctaHref?: string
}

export default function PropertyMicrositeHeader({
  config,
  ctaHref = 'https://escape.baserves.com/customer/login',
}: PropertyMicrositeHeaderProps) {
  const [parksOpen, setParksOpen] = useState(false)
  const [openPillar, setOpenPillar] = useState<MenuPillar['id'] | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileParksOpen, setMobileParksOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [mobileQuery, setMobileQuery] = useState('')

  const parksHostRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuCloseRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  const pathname = usePathname()
  const router = useRouter()

  const pillars = useMemo(() => buildPillars(config, ctaHref), [config, ctaHref])
  const results = useMemo(() => filterSearchIndex(query), [query])
  const mobileResults = useMemo(() => filterSearchIndex(mobileQuery), [mobileQuery])

  const locationColumns = useMemo(() => {
    const cols: (typeof locationsByState)[] = [[], [], [], []]
    locationsByState.forEach((group, i) => {
      if (i < 2) cols[0].push(group)
      else if (i < 4) cols[1].push(group)
      else if (i < 6) cols[2].push(group)
      else cols[3].push(group)
    })
    return cols
  }, [])

  useEffect(() => {
    setParksOpen(false)
    setOpenPillar(null)
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!parksOpen) return
    const onOutside = (e: MouseEvent) => {
      if (parksHostRef.current && !parksHostRef.current.contains(e.target as Node)) {
        setParksOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [parksOpen])

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 50)
    else setQuery('')
  }, [searchOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setParksOpen(false)
        setOpenPillar(null)
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setParksOpen(false)
        setOpenPillar(null)
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!menuOpen) {
      setMobileQuery('')
      setMobileParksOpen(false)
      return
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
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
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, closeMenu])

  const handleResultClick = (href: string) => {
    setSearchOpen(false)
    setMenuOpen(false)
    if (href.startsWith('http')) window.open(href, '_blank')
    else router.push(href)
  }

  const handleGoHome = useCallback(() => {
    setParksOpen(false)
    setOpenPillar(null)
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
  }, [])

  const isExternalBook = /^https?:\/\//.test(config.bookHref)

  return (
    <header
      data-ba-parent-header=""
      data-ba-property-header="1"
      className="fixed inset-x-0 top-0 z-50 bg-white text-[#1a1818] shadow-[0_2px_14px_rgba(0,0,0,0.08)]"
    >
      {/* TIER 1: 38px Top Collection Strip with Flush-Left BA Services Logo + Back Icon + "Main Site" */}
      <div
        data-ba-dark-panel="1"
        className="relative z-20 flex h-[38px] w-full items-stretch bg-[#163822] text-white"
      >
        <Link
          href="/"
          onClick={handleGoHome}
          data-ba-main-site-tab=""
          aria-label="Back to BA Services Main Site"
          className="group inline-flex h-full shrink-0 items-center gap-2 border-b border-r border-[#d8e0db] bg-[#f5f7f6] px-3 text-[#163822] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#163822] sm:px-4"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5 shrink-0 text-[#163822] transition-transform duration-150 group-hover:-translate-x-0.5"
          >
            <path d="M13 8H3M7 4L3 8l4 4" />
          </svg>
          <Image
            src={COLLECTION_LOGO.src}
            alt="BA Services"
            width={78}
            height={26}
            className="h-[21px] w-auto shrink-0 object-contain sm:h-[23px]"
          />
          <span className="whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.09em] text-[#163822] sm:text-[11.5px]">
            Main Site
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div ref={parksHostRef} className="static sm:relative">
              <button
                type="button"
                aria-expanded={parksOpen}
                aria-controls="ba-all-parks-switcher"
                onClick={() => {
                  setOpenPillar(null)
                  setParksOpen((v) => !v)
                }}
                className={`inline-flex h-[38px] items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] ${
                  parksOpen ? 'text-[#e2c25a]' : 'text-white/90 hover:text-[#e2c25a]'
                }`}
              >
                <span>All Parks</span>
                <svg
                  aria-hidden="true"
                  className={`h-3 w-3 shrink-0 transition-transform duration-150 ${parksOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {parksOpen && (
                <div
                  id="ba-all-parks-switcher"
                  className="fixed inset-x-0 top-[38px] z-[65] max-h-[calc(100vh-48px)] overflow-y-auto border-b border-[#e5eae7] bg-white text-[#1a1818] shadow-[0_22px_48px_rgba(16,28,20,0.16)]"
                >
                  <div className="mx-auto max-w-[1320px] px-6 py-7 lg:px-12">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5eae7] pb-4">
                      <div>
                        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#163822]">
                          BA Services Park Collection
                        </p>
                        <p className="mt-0.5 text-[14px] text-[#4b534e]">
                          Switch to another BA Services destination or return to the main company site.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href="/"
                          onClick={handleGoHome}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[5px] border border-[#163822] px-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#163822] transition-colors hover:bg-[#163822] hover:text-white"
                        >
                          &larr; Main Site
                        </Link>
                        <Link
                          href="/experiences"
                          onClick={() => setParksOpen(false)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[5px] bg-[#163822] px-4 text-[12px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#1f4d30]"
                        >
                          All Locations &rarr;
                        </Link>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                      {locationColumns.map((column, ci) => (
                        <div key={ci} className="space-y-5">
                          {column.map((group) => (
                            <div key={group.state}>
                              <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.05em] text-[#163822]">
                                {group.state}
                              </p>
                              <div className="space-y-1.5">
                                {group.locations.map((loc) => (
                                  <div key={loc.href}>
                                    <Link
                                      href={loc.href}
                                      onClick={() => setParksOpen(false)}
                                      className={`block py-0.5 text-[15px] font-medium leading-[26px] transition-colors hover:text-[#163822] hover:underline ${
                                        pathname === loc.href ? 'font-bold text-[#163822]' : 'text-[#242020]'
                                      }`}
                                    >
                                      {loc.name}
                                    </Link>
                                    {loc.children?.length ? (
                                      <div className="mt-0.5 space-y-0.5 border-l border-[#e1e6e2] pl-3">
                                        {loc.children.map((child) => (
                                          <Link
                                            key={child.href}
                                            href={child.href}
                                            onClick={() => setParksOpen(false)}
                                            className={`block py-0.5 text-[14px] leading-[24px] transition-colors hover:text-[#163822] hover:underline ${
                                              pathname === child.href ? 'font-semibold text-[#163822]' : 'text-[#4b534e]'
                                            }`}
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
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden text-[11px] font-medium tracking-[0.04em] text-white/80 md:inline">
              {config.regionLabel}
            </span>
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-[32px] items-center gap-1.5 whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/95 transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] sm:inline-flex"
            >
              <span>My Reservations</span>
              <ActionSymbol href={ctaHref} className="h-3 w-3 shrink-0" />
            </a>
          </div>
        </div>
      </div>

      {/* TIER 2: Crisp White Niagara Falls / Grand Canyon Playful Park Header (38+62=100px mobile, 38+82=120px desktop) */}
      <div data-ba-hdr-bar="" className="relative z-10 h-[62px] bg-white lg:h-[82px]">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-stretch px-4 sm:px-6 lg:px-10 xl:px-14">
          {/* Left: Playful National-Park typographic destination wordmark (zero clip-art icons) */}
          <Link
            href={config.href}
            aria-label={`${config.name} home`}
            data-ba-hdr-logo=""
            className="group my-auto flex shrink-0 flex-col justify-center py-1 pr-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] sm:pr-4"
          >
            {/* At the top of the page this hangs on a cream tab from the bottom of the
                collection strip (globals.css, "Logo tab"). Its height (line sizes + mt-1)
                must match --ba-logo-h there. */}
            <span data-ba-logo-tab="" className="relative isolate block">
              <span className="ba-park-display block whitespace-nowrap text-[17.5px] font-normal uppercase leading-none tracking-[0.02em] text-[#163822] transition-colors group-hover:text-[#1f4d30] sm:text-[23px] lg:text-[26px]">
                {config.badgeLine1}
              </span>
              <span className="mt-1 block whitespace-nowrap text-[9.5px] font-bold uppercase leading-none tracking-[0.15em] text-[#3a4a40] sm:text-[10.5px] sm:tracking-[0.22em] lg:text-[11px]">
                {config.badgeLine2}
              </span>
            </span>
          </Link>

          {/* Right-aligned Niagara / Grand Canyon menu cluster */}
          <div className="ml-auto flex items-stretch gap-2 lg:gap-4 xl:gap-6">
            <nav aria-label={`${config.name} navigation`} className="hidden items-stretch lg:flex">
              <ul className="flex h-full items-stretch gap-1 xl:gap-3 2xl:gap-5">
                {pillars.map((pillar) => {
                  const isOpen = openPillar === pillar.id
                  const isAnchor = pillar.href.startsWith('#')
                  const triggerCls = `group/nav relative inline-flex h-full flex-col items-center justify-center whitespace-nowrap px-3.5 pt-2 text-[14px] font-semibold uppercase leading-none tracking-[0.04em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#163822] xl:px-5 xl:text-[15.5px] ${
                    isOpen ? 'bg-white text-[#163822]' : 'text-[#1a1818] hover:text-[#163822]'
                  }`

                  return (
                    <li
                      key={pillar.id}
                      data-ba-panel-host={pillar.id}
                      className="relative flex h-full items-stretch"
                      onMouseEnter={() => {
                        setParksOpen(false)
                        setOpenPillar(pillar.id)
                      }}
                      onMouseLeave={() => setOpenPillar((cur) => (cur === pillar.id ? null : cur))}
                      onFocus={(e) => {
                        if (e.target.matches(':focus-visible')) {
                          setParksOpen(false)
                          setOpenPillar(pillar.id)
                        }
                      }}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setOpenPillar((cur) => (cur === pillar.id ? null : cur))
                        }
                      }}
                    >
                      {isAnchor ? (
                        <a
                          href={pillar.href}
                          aria-expanded={isOpen}
                          onClick={() => setOpenPillar(null)}
                          data-ba-hdr-nav=""
                          className={triggerCls}
                        >
                          <span>{pillar.label}</span>
                          <DownChevron open={isOpen} />
                        </a>
                      ) : (
                        <Link
                          href={pillar.href}
                          aria-expanded={isOpen}
                          onClick={() => setOpenPillar(null)}
                          data-ba-hdr-nav=""
                          className={triggerCls}
                        >
                          <span>{pillar.label}</span>
                          <DownChevron open={isOpen} />
                        </Link>
                      )}

                      <div
                        className={`absolute left-0 top-full z-50 border-t border-[#e8ece9] bg-white text-[#242020] shadow-[0_20px_42px_rgba(16,28,20,0.14)] transition-opacity duration-150 ${
                          isOpen ? 'visible pointer-events-auto opacity-100' : 'invisible pointer-events-none opacity-0'
                        }`}
                      >
                        <ul className="w-[268px] py-4">
                          {pillar.links.map((item) => (
                            <li key={item.href + item.label}>
                              {item.external ? (
                                <a
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setOpenPillar(null)}
                                  className="flex items-center justify-between gap-2 px-6 py-2.5 text-[16px] font-normal leading-[24px] text-[#343434] transition-colors hover:bg-[#f5f7f5] hover:text-[#163822]"
                                >
                                  <span>{item.label}</span>
                                  <ActionSymbol href={item.href} className="h-3.5 w-3.5 shrink-0 text-[#163822]" />
                                </a>
                              ) : item.href.startsWith('#') ? (
                                <a
                                  href={item.href}
                                  onClick={() => setOpenPillar(null)}
                                  className="block px-6 py-2.5 text-[16px] font-normal leading-[24px] text-[#343434] transition-colors hover:bg-[#f5f7f5] hover:text-[#163822]"
                                >
                                  {item.label}
                                </a>
                              ) : (
                                <Link
                                  href={item.href}
                                  onClick={() => setOpenPillar(null)}
                                  className="block px-6 py-2.5 text-[16px] font-normal leading-[24px] text-[#343434] transition-colors hover:bg-[#f5f7f5] hover:text-[#163822]"
                                >
                                  {item.label}
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </nav>

            {/* Right: 5px-rounded BOOK NOW + Listen + Magnifying Glass Search */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3">
              {isExternalBook ? (
                <a
                  href={config.bookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] bg-[#163822] px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#1f4d30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] sm:gap-2 sm:px-3.5 sm:text-[12px] sm:tracking-[0.11em] lg:h-[44px] lg:px-5 lg:text-[13px] xl:px-6 xl:text-[13.5px]"
                >
                  <span>Book Now</span>
                  <ActionSymbol href={config.bookHref} className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <Link
                  href={config.bookHref}
                  className="inline-flex h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] bg-[#163822] px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#1f4d30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] sm:gap-2 sm:px-3.5 sm:text-[12px] sm:tracking-[0.11em] lg:h-[44px] lg:px-5 lg:text-[13px] xl:px-6 xl:text-[13.5px]"
                >
                  <span>Book Now</span>
                  <ActionSymbol href={config.bookHref} className="h-3.5 w-3.5 shrink-0" />
                </Link>
              )}

              <div className="flex items-center gap-0.5">
                <span className="hidden sm:inline-flex">
                  <ReaderButton
                    compact
                    className="!text-[#1a1818] hover:!text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                  />
                </span>
                <button
                  type="button"
                  aria-label="Search"
                  data-ba-hdr-icon=""
                  onClick={() => {
                    setParksOpen(false)
                    setOpenPillar(null)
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
      </div>

      {/* Crisp white mobile drawer (zero BA corporate phone number) */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal={menuOpen}
        aria-label={`${config.name} menu`}
        aria-hidden={!menuOpen}
        data-ba-menu-open={menuOpen ? 'true' : undefined}
        {...((!menuOpen ? { inert: '' } : {}) as Record<string, unknown>)}
        className={`fixed inset-0 z-[70] flex flex-col bg-white text-[#1a1818] transition-opacity duration-200 lg:hidden ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex h-[38px] shrink-0 items-stretch justify-between bg-[#163822] pr-4 text-white">
          <Link
            href="/"
            onClick={handleGoHome}
            data-ba-main-site-tab=""
            aria-label="Back to BA Services Main Site"
            className="inline-flex h-full items-center gap-2 border-r border-[#d8e0db] bg-[#f5f7f6] px-3 text-[#163822]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 shrink-0 text-[#163822]"
            >
              <path d="M13 8H3M7 4L3 8l4 4" />
            </svg>
            <Image
              src={COLLECTION_LOGO.src}
              alt="BA Services"
              width={72}
              height={24}
              className="h-[20px] w-auto shrink-0 object-contain"
            />
            <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#163822]">
              Main Site
            </span>
          </Link>
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90"
          >
            My Reservations
          </a>
        </div>

        <div className="flex h-[66px] shrink-0 items-center justify-between border-b border-[#e5eae7] bg-white px-5">
          <Link href={config.href} onClick={() => setMenuOpen(false)} className="flex flex-col justify-center">
            <span className="ba-park-display text-[20px] uppercase leading-none text-[#163822]">
              {config.badgeLine1}
            </span>
            <span className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#3a4a40]">
              {config.badgeLine2}
            </span>
          </Link>
          <button
            ref={menuCloseRef}
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="inline-flex h-[44px] w-[44px] items-center justify-center text-[#1a1818]"
          >
            <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
              <path d="M6 6l16 16M22 6L6 22" />
            </svg>
          </button>
        </div>

        <div className="shrink-0 bg-[#f7f8f6] px-5 py-4">
          <div className="flex h-[46px] w-full items-center rounded-[5px] border border-[#d6ddd8] bg-white pl-4 pr-2">
            <input
              type="search"
              aria-label="Search parks and amenities"
              placeholder="Search parks & amenities..."
              value={mobileQuery}
              onChange={(e) => setMobileQuery(e.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#1a1818] placeholder:text-[#5a625b] focus:outline-none sm:text-[15.5px] [&::-webkit-search-cancel-button]:hidden"
            />
            {mobileQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setMobileQuery('')}
                className="inline-flex h-[40px] w-[36px] shrink-0 items-center justify-center text-[#5a625b]"
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
          {mobileQuery.trim() ? (
            mobileResults.length === 0 ? (
              <p className="py-6 text-center text-[15px] text-[#5a625b]">No results for &ldquo;{mobileQuery}&rdquo;</p>
            ) : (
              <div className="divide-y divide-[#e5eae7] border-y border-[#e5eae7]">
                {mobileResults.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleResultClick(item.href)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 py-3 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#163822]">{item.category}</span>
                      <span className="mt-0.5 block text-[16px] font-medium text-[#1a1818]">{item.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : (
            <nav aria-label={`${config.name} mobile navigation`} className="divide-y divide-[#e5eae7] border-t border-[#e5eae7]">
              {pillars.map((pillar) => (
                <div key={pillar.id} className="py-3">
                  <p className="mb-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#163822]">
                    {pillar.label}
                  </p>
                  <div className="space-y-0.5">
                    {pillar.links.map((item) =>
                      item.external ? (
                        <a
                          key={item.href + item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-[42px] items-center text-[15.5px] text-[#242020]"
                        >
                          {item.label}
                        </a>
                      ) : item.href.startsWith('#') ? (
                        <a
                          key={item.href + item.label}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-[42px] items-center text-[15.5px] text-[#242020]"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          key={item.href + item.label}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="flex min-h-[42px] items-center text-[15.5px] text-[#242020]"
                        >
                          {item.label}
                        </Link>
                      ),
                    )}
                  </div>
                </div>
              ))}

              <div>
                <button
                  type="button"
                  aria-expanded={mobileParksOpen}
                  onClick={() => setMobileParksOpen((v) => !v)}
                  className="flex min-h-[54px] w-full items-center justify-between text-left text-[15px] font-semibold uppercase tracking-[0.06em] text-[#163822]"
                >
                  <span>All BA Parks</span>
                  <svg aria-hidden="true" viewBox="0 0 18 10" className={`h-3 w-4 transition-transform ${mobileParksOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M1.5 1.5L9 8.5L16.5 1.5" />
                  </svg>
                </button>
                {mobileParksOpen && (
                  <div className="space-y-3 pb-4 pl-2">
                    {locationsByState.map((group) => (
                      <div key={group.state}>
                        <p className="mb-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#163822]">{group.state}</p>
                        {group.locations.map((loc) => (
                          <Link key={loc.href} href={loc.href} onClick={() => setMenuOpen(false)} className="flex min-h-[40px] items-center text-[14.5px] text-[#343434]">
                            {loc.name}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          )}
        </div>

        <div className="mt-auto shrink-0 border-t border-[#e5eae7] bg-[#f7f8f6] px-5 py-4">
          {isExternalBook ? (
            <a
              href={config.bookHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[46px] w-full items-center justify-center rounded-[5px] bg-[#163822] text-[13.5px] font-bold uppercase tracking-[0.11em] text-white"
            >
              Book Now
            </a>
          ) : (
            <Link
              href={config.bookHref}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[46px] w-full items-center justify-center rounded-[5px] bg-[#163822] text-[13.5px] font-bold uppercase tracking-[0.11em] text-white"
            >
              Book Now
            </Link>
          )}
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
                aria-label="Search parks and amenities"
                placeholder={`Search ${config.name} or all BA parks...`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#1a1818] placeholder:text-[#5a625b]/80 focus:outline-none sm:text-[18px]"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-[#1a1818] hover:text-[#163822]"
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
                          className="group flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-[#f5f7f5] sm:px-3"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#163822]">{item.category}</span>
                            <div className="mt-0.5 text-[17px] font-medium text-[#1a1818]">{item.title}</div>
                            <p className="mt-0.5 truncate text-[13px] text-[#5a625b]">{item.description}</p>
                          </div>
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
