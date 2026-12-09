'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ReaderButton } from '@/components/reader'
import { locationsByState, searchIndex } from '@/components/Navigation'
import type { PropertyMicrositeConfig } from '@/data/property-microsites'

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

function PineMark({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2L6.5 10h2.8L5 16.5h4.2L6.8 20h4.2v2h2v-2h4.2l-2.4-3.5H19L14.7 10h2.8L12 2z" />
    </svg>
  )
}

function CrestMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className={className} fill="none">
      <path d="M4 21L10.5 10L15 17L18.5 12.5L24 21H4Z" fill="#c9a227" fillOpacity="0.92" />
      <path d="M7 21L12 13L16 19L19.2 15L22.5 21" stroke="#163822" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19.5" cy="7.5" r="2.2" fill="#e2c25a" />
      <path d="M3 23.5C7 22 10.5 24.5 14 23C17.5 21.5 21 24.5 25 23" stroke="#e2c25a" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export interface PropertyMicrositeHeaderProps {
  config: PropertyMicrositeConfig
  ctaLabel?: string
  ctaHref?: string
  phoneHref?: string
  phoneDisplay?: string
}

export default function PropertyMicrositeHeader({
  config,
  ctaHref = 'https://escape.baserves.com/customer/login',
}: PropertyMicrositeHeaderProps) {
  // Never fall back to BA Services' Bangor corporate phone (207-307-7903) on park pages.
  const localPhoneHref =
    config.phoneHref && !config.phoneHref.replace(/\D/g, '').endsWith('2073077903')
      ? config.phoneHref
      : undefined
  const localPhoneDisplay = localPhoneHref ? config.phoneDisplay : undefined
  const [parksOpen, setParksOpen] = useState(false)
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

  const results = useMemo(() => filterSearchIndex(query), [query])
  const mobileResults = useMemo(() => filterSearchIndex(mobileQuery), [mobileQuery])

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

  useEffect(() => {
    setParksOpen(false)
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
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setParksOpen(false)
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

  const isExternalBook = /^https?:\/\//.test(config.bookHref)

  return (
    <header
      data-ba-parent-header=""
      data-ba-property-header="1"
      className="fixed inset-x-0 top-0 z-50 bg-[#14281d] text-white shadow-[0_2px_18px_rgba(0,0,0,0.22)]"
    >
      {/* TIER 1: Thin 32px Top Collection Bar ("← Back to Main Site" + All BA Parks switcher + utilities) */}
      <div className="ba-microsite-topbar relative z-20 h-[32px] border-b border-white/12 bg-[#0c1b12]/90">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 lg:px-4 xl:px-8 2xl:px-10">
          {/* Left: Back to Main Site + All BA Parks switcher */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="group inline-flex h-[32px] items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.09em] text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] sm:text-[11.5px]"
            >
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-150 group-hover:-translate-x-0.5"
              >
                &larr;
              </span>
              <PineMark className="hidden h-3 w-3 shrink-0 text-[#c9a227] sm:inline-block" />
              <span>Back to Main Site</span>
            </Link>

            <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-white/20" />

            <div ref={parksHostRef} className="static sm:relative">
              <button
                type="button"
                aria-expanded={parksOpen}
                aria-controls="ba-all-parks-switcher"
                onClick={() => setParksOpen((v) => !v)}
                className={`inline-flex h-[32px] items-center gap-1 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] sm:text-[11.5px] ${
                  parksOpen ? 'text-[#e2c25a]' : 'text-white/85 hover:text-[#e2c25a]'
                }`}
              >
                <span>All BA Parks</span>
                <svg
                  aria-hidden="true"
                  className={`h-3 w-3 shrink-0 transition-transform duration-150 ${parksOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {parksOpen && (
                <div
                  id="ba-all-parks-switcher"
                  className="ba-topo-surface fixed inset-x-0 top-[32px] z-[65] max-h-[calc(100vh-48px)] overflow-y-auto border-b border-white/15 border-t-2 border-t-[#c9a227] bg-[#102418]/98 text-white shadow-2xl backdrop-blur-md"
                >
                  <div className="mx-auto max-w-[1320px] px-5 py-6 lg:px-10 lg:py-7">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3.5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e2c25a]">
                          BA Services Park &amp; Recreation Collection
                        </p>
                        <p className="mt-0.5 text-[14px] text-white/80">
                          Jump to another BA Services destination or return to the main company site.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href="/"
                          onClick={() => setParksOpen(false)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-white/30 px-3.5 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-white transition-colors hover:border-[#c9a227] hover:text-[#e2c25a]"
                        >
                          &larr; BA Services Main Site
                        </Link>
                        <Link
                          href="/experiences"
                          onClick={() => setParksOpen(false)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#c9a227] px-3.5 text-[11.5px] font-bold uppercase tracking-[0.09em] text-[#132a1a] transition-colors hover:bg-[#dcb83a]"
                        >
                          Browse All Locations &rarr;
                        </Link>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                      {locationColumns.map((column, ci) => (
                        <div key={ci} className="space-y-5">
                          {column.map((group) => (
                            <div key={group.state}>
                              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
                                {group.state}
                              </p>
                              <div className="space-y-2.5">
                                {group.locations.map((loc) => {
                                  const isCurrent = pathname === loc.href
                                  return (
                                    <div key={loc.href}>
                                      <Link
                                        href={loc.href}
                                        onClick={() => setParksOpen(false)}
                                        className={`group/item block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] ${
                                          isCurrent ? 'text-[#e2c25a]' : 'text-white'
                                        }`}
                                      >
                                        <span className="block text-[14px] font-semibold leading-snug transition-colors group-hover/item:text-[#e2c25a]">
                                          {loc.name}
                                        </span>
                                        {loc.blurb ? (
                                          <span className="block text-[11.5px] leading-snug text-white/65">
                                            {loc.blurb}
                                          </span>
                                        ) : null}
                                      </Link>
                                      {loc.children?.length ? (
                                        <div className="mt-1.5 space-y-1 border-l border-white/15 pl-3">
                                          {loc.children.map((child) => (
                                            <Link
                                              key={child.href}
                                              href={child.href}
                                              onClick={() => setParksOpen(false)}
                                              className={`block text-[12.5px] leading-snug transition-colors hover:text-[#e2c25a] ${
                                                pathname === child.href ? 'font-semibold text-[#e2c25a]' : 'text-white/75'
                                              }`}
                                            >
                                              {child.name}
                                            </Link>
                                          ))}
                                        </div>
                                      ) : null}
                                    </div>
                                  )
                                })}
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

          {/* Right: Region location tag + Listen + Search + My Reservations */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
            <span className="hidden items-center gap-1.5 whitespace-nowrap text-[11px] font-medium tracking-[0.05em] text-white/75 md:inline-flex">
              <svg aria-hidden="true" className="h-3 w-3 shrink-0 text-[#c9a227]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21s-6-5.2-6-10a6 6 0 1112 0c0 4.8-6 10-6 10z" />
                <circle cx="12" cy="11" r="2" />
              </svg>
              {config.regionLabel}
            </span>

            <span aria-hidden="true" className="hidden h-3 w-px bg-white/20 md:inline-block" />

            <div className="hidden h-[32px] items-center sm:flex [&_button]:!inline-flex [&_button]:!h-[30px] [&_button]:!min-h-[30px] [&_button]:!items-center [&_button]:!gap-1 [&_button]:!border-0 [&_button]:!bg-transparent [&_button]:!px-1 [&_button]:!py-0 [&_button]:!text-[11px] [&_button]:!font-semibold [&_button]:!uppercase [&_button]:!tracking-[0.08em] [&_svg]:!h-3.5 [&_svg]:!w-3.5">
              <ReaderButton
                className="!text-white/90 hover:!text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227]"
              />
            </div>

            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setParksOpen(false)
                setSearchOpen(true)
              }}
              className="hidden h-[30px] items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90 transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] sm:inline-flex"
            >
              <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
              <span className="hidden lg:inline">Search</span>
            </button>

            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-[30px] items-center whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90 transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227] sm:inline-flex"
            >
              My Reservations
            </a>
          </div>
        </div>
      </div>

      {/* TIER 2: Distinct Playful Property Destination Header (70px desktop / 58px mobile) */}
      <div className="relative z-10 h-[58px] lg:h-[70px]">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5 lg:gap-3 lg:px-4 xl:px-8 2xl:px-10">
          {/* Left: Yosemite Off-Key Hanging Property Badge Tab (+18px overhang at y=0, tucks flush on scroll) */}
          <div className="relative flex h-full shrink-0 items-start">
            <Link
              href={config.href}
              aria-label={`${config.name} home`}
              className="ba-microsite-badge group relative flex flex-col justify-center overflow-hidden bg-[#163822] px-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] sm:px-3.5 xl:px-5"
            >
              {/* Subtle topographic watermark lines inside badge */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 92"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full text-white opacity-[0.09]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <path d="M-10 22 C40 6, 95 36, 155 18 C185 8, 205 16, 230 12" />
                <path d="M-10 48 C48 30, 108 62, 165 42 C192 34, 210 40, 230 38" />
                <path d="M-10 74 C55 58, 120 84, 180 68 C202 62, 215 68, 230 66" />
              </svg>
              <div className="relative z-10 flex items-center gap-2 xl:gap-2.5">
                <CrestMark className="h-6 w-6 shrink-0 xl:h-7 xl:w-7" />
                <div className="min-w-0 leading-none">
                  <span className="ba-park-display block whitespace-nowrap text-[13.5px] font-normal uppercase tracking-[0.03em] text-white transition-colors group-hover:text-[#f6e3a1] sm:text-[15px] lg:text-[14.5px] xl:text-[17px]">
                    {config.badgeLine1}
                  </span>
                  <span className="mt-0.5 block whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.14em] text-[#e2c25a] sm:text-[9.5px] xl:text-[10px] xl:tracking-[0.16em]">
                    {config.badgeLine2}
                  </span>
                </div>
              </div>
              <span className="ba-microsite-badge-sub relative z-10 hidden whitespace-nowrap text-[8.5px] font-semibold uppercase tracking-[0.14em] text-white/75 xl:block">
                {config.subline}
              </span>
            </Link>
          </div>

          {/* Center: Property-Specific Destination Nav (desktop >=1024px) */}
          <nav
            aria-label={`${config.name} navigation`}
            className="hidden min-w-0 flex-1 items-center justify-center overflow-hidden px-1 lg:flex xl:px-4"
          >
            <ul className="flex items-center gap-0.5 lg:gap-1 xl:gap-3.5 2xl:gap-5">
              {config.navItems.map((item) => {
                const isAnchor = item.href.startsWith('#')
                const isActive = !isAnchor && pathname === item.href
                const cls = `ba-microsite-navlink relative inline-flex h-[44px] items-center whitespace-nowrap px-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] xl:px-2.5 xl:text-[13px] xl:tracking-[0.07em] ${
                  isActive ? 'text-[#e2c25a]' : 'text-white/95 hover:text-[#e2c25a]'
                }`
                const labelNode = item.shortLabel ? (
                  <>
                    <span className="xl:hidden">{item.shortLabel}</span>
                    <span className="hidden xl:inline">{item.label}</span>
                  </>
                ) : (
                  item.label
                )
                return (
                  <li key={item.href + item.label} className="shrink-0">
                    {isAnchor ? (
                      <a href={item.href} className={cls}>
                        {labelNode}
                      </a>
                    ) : (
                      <Link href={item.href} className={cls}>
                        {labelNode}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right: Playful Tactile Pressed Adventure CTA + Mobile Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {isExternalBook ? (
              <a
                href={config.bookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ba-btn-adventure-hdr group inline-flex h-[38px] items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[11.5px] font-bold uppercase tracking-[0.07em] sm:px-4 lg:h-[42px] lg:px-3.5 lg:text-[11.5px] xl:h-[44px] xl:px-5 xl:text-[12.5px] xl:tracking-[0.08em]"
              >
                <span className="sm:hidden">{config.bookLabelMobile ?? 'Book'}</span>
                <span className="hidden lg:inline xl:hidden">
                  {config.bookLabelLg ?? config.bookLabelMobile ?? config.bookLabel}
                </span>
                <span className="hidden sm:inline lg:hidden xl:inline">{config.bookLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </a>
            ) : (
              <Link
                href={config.bookHref}
                className="ba-btn-adventure-hdr group inline-flex h-[38px] items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[11.5px] font-bold uppercase tracking-[0.07em] sm:px-4 lg:h-[42px] lg:px-3.5 lg:text-[11.5px] xl:h-[44px] xl:px-5 xl:text-[12.5px] xl:tracking-[0.08em]"
              >
                <span className="sm:hidden">{config.bookLabelMobile ?? 'Book'}</span>
                <span className="hidden lg:inline xl:hidden">
                  {config.bookLabelLg ?? config.bookLabelMobile ?? config.bookLabel}
                </span>
                <span className="hidden sm:inline lg:hidden xl:inline">{config.bookLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </Link>
            )}

            <button
              type="button"
              aria-label="Search site"
              onClick={() => {
                setParksOpen(false)
                setSearchOpen(true)
              }}
              className="inline-flex h-[42px] w-[40px] items-center justify-center text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] sm:hidden"
            >
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] lg:hidden"
            >
              <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
              {menuOpen ? (
                <svg aria-hidden="true" viewBox="0 0 28 28" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
                  <path d="M6 6l16 16M22 6L6 22" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 28 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="square">
                  <line x1="2" y1="6.5" x2="26" y2="6.5" />
                  <line x1="8" y1="12.5" x2="26" y2="12.5" />
                  <line x1="2" y1="18.5" x2="26" y2="18.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Topographic Property Mobile Navigation Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal={menuOpen}
        aria-label={`${config.name} menu`}
        aria-hidden={!menuOpen}
        data-ba-menu-open={menuOpen ? 'true' : undefined}
        {...((!menuOpen ? { inert: '' } : {}) as Record<string, unknown>)}
        className={`ba-topo-surface fixed inset-0 z-[75] flex flex-col bg-[#0f2217] text-white transition-opacity duration-200 lg:hidden ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Top bar inside drawer: Back to Main Site + Close */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/15 bg-[#0a1710] px-4 py-2.5">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-[44px] items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#e2c25a] hover:text-white"
          >
            <span aria-hidden="true">&larr;</span>
            <PineMark className="h-3.5 w-3.5 text-[#c9a227]" />
            <span>Back to Main Site</span>
          </Link>
          <button
            ref={menuCloseRef}
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="inline-flex h-[44px] w-[44px] items-center justify-center text-white transition-colors hover:text-[#e2c25a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227]"
          >
            <svg aria-hidden="true" viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
              <path d="M6 6l16 16M22 6L6 22" />
            </svg>
          </button>
        </div>

        {/* Property identity + search */}
        <div className="shrink-0 px-5 pb-4 pt-4">
          <div className="flex items-center gap-2.5">
            <CrestMark className="h-7 w-7 shrink-0" />
            <div>
              <p className="ba-park-display text-[20px] uppercase leading-tight text-white">
                {config.name}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e2c25a]">
                {config.regionLabel}
              </p>
            </div>
          </div>

          <div className="mt-4 flex h-[46px] w-full items-center rounded-sm bg-white pl-3.5 pr-2 text-gray-900">
            <input
              type="search"
              aria-label="Search BA Services"
              placeholder="Search parks, cabins, trails..."
              value={mobileQuery}
              onChange={(e) => setMobileQuery(e.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-gray-900 placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {mobileQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setMobileQuery('')}
                className="inline-flex h-[40px] w-[36px] shrink-0 items-center justify-center text-gray-500"
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable property sections + All BA Parks accordion */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          {mobileQuery.trim() ? (
            mobileResults.length === 0 ? (
              <p className="border-t border-white/15 py-6 text-center text-[15px] text-white/70">
                No results for &ldquo;{mobileQuery}&rdquo;
              </p>
            ) : (
              <div className="divide-y divide-white/15 border-y border-white/15">
                {mobileResults.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleResultClick(item.href)}
                    className="flex min-h-[54px] w-full items-center justify-between gap-3 py-3 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e2c25a]">
                        {item.category}
                      </span>
                      <span className="mt-0.5 block text-[15.5px] font-medium text-white">{item.title}</span>
                    </div>
                    <span aria-hidden="true" className="text-white/60">&rarr;</span>
                  </button>
                ))}
              </div>
            )
          ) : (
            <nav aria-label={`${config.name} mobile navigation`} className="divide-y divide-white/15 border-t border-white/15">
              {config.navItems.map((item) => {
                const isAnchor = item.href.startsWith('#')
                const cls =
                  'flex min-h-[54px] items-center justify-between text-[16px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:text-[#e2c25a]'
                return isAnchor ? (
                  <a key={item.href + item.label} href={item.href} onClick={() => setMenuOpen(false)} className={cls}>
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[#c9a227]">&rarr;</span>
                  </a>
                ) : (
                  <Link key={item.href + item.label} href={item.href} onClick={() => setMenuOpen(false)} className={cls}>
                    <span>{item.label}</span>
                    <span aria-hidden="true" className="text-[#c9a227]">&rarr;</span>
                  </Link>
                )
              })}

              {/* All BA Parks Accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileParksOpen}
                  onClick={() => setMobileParksOpen((v) => !v)}
                  className="flex min-h-[54px] w-full items-center justify-between text-left text-[15px] font-semibold uppercase tracking-[0.08em] text-[#e2c25a]"
                >
                  <span>All BA Parks &amp; Properties</span>
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 transition-transform ${mobileParksOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {mobileParksOpen && (
                  <div className="space-y-4 pb-4 pl-2 pt-1">
                    {locationsByState.map((group) => (
                      <div key={group.state}>
                        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
                          {group.state}
                        </p>
                        <div className="space-y-0.5">
                          {group.locations.map((loc) => (
                            <Link
                              key={loc.href}
                              href={loc.href}
                              onClick={() => setMenuOpen(false)}
                              className="flex min-h-[44px] items-center text-[15px] text-white/90 hover:text-[#e2c25a]"
                            >
                              {loc.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          )}
        </div>

        {/* Bottom Drawer Footer: Pressed Gold Book CTA + My Reservations + Back to Main Site */}
        <div className="mt-auto shrink-0 space-y-2.5 border-t border-white/15 bg-[#0a1710] px-5 py-4">
          {isExternalBook ? (
            <a
              href={config.bookHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="ba-btn-adventure-hdr flex min-h-[48px] w-full items-center justify-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em]"
            >
              <span>{config.bookLabel}</span>
              <span aria-hidden="true">&rarr;</span>
            </a>
          ) : (
            <Link
              href={config.bookHref}
              onClick={() => setMenuOpen(false)}
              className="ba-btn-adventure-hdr flex min-h-[48px] w-full items-center justify-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em]"
            >
              <span>{config.bookLabel}</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px]">
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-semibold uppercase tracking-[0.08em] text-white/90 hover:text-[#e2c25a]"
            >
              My Reservations
            </a>
            {localPhoneHref && localPhoneDisplay && (
              <a
                href={localPhoneHref}
                className="inline-flex min-h-[44px] items-center text-white/80 hover:text-white"
              >
                {localPhoneDisplay}
              </a>
            )}
          </div>
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-white/25 text-[12px] font-semibold uppercase tracking-[0.1em] text-white/95 hover:border-[#c9a227] hover:text-[#e2c25a]"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Main Site (BA Services)</span>
          </Link>
        </div>
      </div>

      {/* Full-Width Top Search Overlay */}
      {searchOpen && (
        <div data-ba-search-open="true" className="fixed inset-0 z-[100]" onClick={() => setSearchOpen(false)}>
          <div className="absolute inset-0 bg-black/45" />
          <div
            className="fixed inset-x-0 top-0 z-[101] bg-white text-[#1c2520] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center gap-3 px-5 sm:gap-4 lg:px-10 xl:px-14">
              <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-[#5a625b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.2-5.2m1.7-4.8a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                aria-label="Search the site"
                placeholder="Search locations, cabins, campgrounds & services..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#1c2520] placeholder:text-[#5a625b]/80 focus:outline-none sm:text-[18px]"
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
                    <div className="py-10 text-center text-[15px] text-[#5a625b]">
                      No results for &ldquo;{query}&rdquo;
                    </div>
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
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#163822]">
                              {item.category}
                            </span>
                            <div className="mt-0.5 text-[17px] font-medium leading-snug text-[#1c2520]">
                              {item.title}
                            </div>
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
