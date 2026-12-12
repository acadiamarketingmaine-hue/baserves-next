'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ReaderButton } from '@/components/reader'
import { listedNewForests } from '@/data/new-forests'
import { useBaV2 } from '@/lib/ba-preview'
import ParentHeader from '@/components/collection/ParentHeader'
import {
  topNavLinks,
  secondaryNavLinks,
  locationsByState,
  searchIndex,
  type SearchItem,
} from '@/components/navigation-data'

export { topNavLinks, secondaryNavLinks, locationsByState, searchIndex }
export type { SearchItem }

export default function Navigation({
  ctaLabel = 'Log In',
  ctaHref = 'https://escape.baserves.com/customer/login',
  phoneHref = 'tel:+12073077903',
  phoneDisplay = '+1 207 307-7903',
}: {
  ctaLabel?: string
  ctaHref?: string
  /** A property page shows its own number here instead of the BA Services office line. */
  phoneHref?: string
  phoneDisplay?: string
} = {}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [locationsOpen, setLocationsOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const locationsRef = useRef<HTMLDivElement>(null)
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileMenuCloseRef = useRef<HTMLButtonElement>(null)
  const mobileMenuDrawerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const v2 = useBaV2()

  const results = useMemo(() => {
    if (!query.trim()) return []
    const terms = query.toLowerCase().split(/\s+/)
    return searchIndex
      .map((item) => {
        const haystack = [item.title, item.description, ...item.keywords].join(' ').toLowerCase()
        let score = 0
        for (const term of terms) {
          if (item.title.toLowerCase().includes(term)) score += 3
          else if (item.keywords.some(k => k.includes(term))) score += 2
          else if (haystack.includes(term)) score += 1
        }
        return { ...item, score }
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
  }, [query])

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
    } else {
      setQuery('')
    }
  }, [searchOpen])

  // Close on Escape, open on Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSearchOpen(false); setLocationsOpen(false) }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false)
    mobileMenuButtonRef.current?.focus()
  }, [])

  // Mobile drawer: closed state is `inert` (see the wrapper below) so it's out
  // of the tab order entirely. While open, focus moves into it, Tab is
  // trapped inside, and Escape closes it and returns focus to the hamburger.
  useEffect(() => {
    if (!mobileMenuOpen) return
    mobileMenuCloseRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeMobileMenu()
      } else if (e.key === 'Tab' && mobileMenuDrawerRef.current) {
        const f = Array.from(
          mobileMenuDrawerRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute('disabled'))
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || !mobileMenuDrawerRef.current.contains(active))) {
          e.preventDefault(); last.focus()
        } else if (!e.shiftKey && (active === last || !mobileMenuDrawerRef.current.contains(active))) {
          e.preventDefault(); first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileMenuOpen, closeMobileMenu])

  const handleResultClick = (href: string) => {
    setSearchOpen(false)
    setMobileMenuOpen(false)
    if (href.startsWith('http')) {
      window.open(href, '_blank')
    } else {
      router.push(href)
    }
  }

  const categoryColors: Record<string, string> = {
    Pages: 'bg-gray-100 text-gray-600',
    Services: 'bg-blue-100 text-blue-700',
    Locations: 'bg-green-100 text-green-700',
    Experiences: 'bg-amber-100 text-amber-700',
    Booking: 'bg-purple-100 text-purple-700',
  }

  if (v2) return <ParentHeader ctaLabel={ctaLabel} ctaHref={ctaHref} phoneHref={phoneHref} phoneDisplay={phoneDisplay} />

  return (
    <header data-ba-legacy="" className="fixed top-0 left-0 right-0 z-50">
      {/* Top Bar - White */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between h-14 px-6">
            {/* Logo + Primary Nav */}
            <div className="flex items-center gap-8">
              <Link href="/" aria-label="BA Services home" className="flex items-center min-h-[44px] min-w-[44px]">
                <Image
                  src="/images/logo.png"
                  alt="BA Services"
                  width={140}
                  height={47}
                  className="h-9 w-auto"
                  priority
                />
              </Link>

              {/* Primary Nav Links */}
              <nav className="hidden lg:flex items-center gap-1">
                {topNavLinks.map((item) => (
                  item.name === 'Services' ? (
                    <div key={item.name} className="relative"
                      onMouseEnter={() => setServicesOpen(true)}
                      onMouseLeave={() => setServicesOpen(false)}
                    >
                      <Link
                        href={item.href}
                        className="flex items-center gap-1 px-4 py-2 text-forest-DEFAULT hover:text-forest-dark font-medium text-sm transition-colors"
                      >
                        {item.name}
                        <svg className={`w-3.5 h-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </Link>
                      <div className={`absolute top-full -left-20 pt-2 z-50 transition-all duration-300 ease-out ${
                        servicesOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
                      }`}>
                        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 w-[700px]">
                          <div className="grid grid-cols-2 gap-6">
                            {/* DOT / Government */}
                            <div>
                              <div className="flex items-center gap-2 mb-3">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Government</span>
                                <span className="text-sm font-bold text-gray-900">DOT Rest Areas</span>
                              </div>
                              <div className="space-y-1">
                                <Link href="/services/iowa-dot" onClick={() => setServicesOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group">
                                  <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                    <Image src="/images/iowa-dot-collage-web.jpg" alt="Iowa" fill sizes="40px" className="object-cover" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-semibold text-gray-900 group-hover:text-forest-DEFAULT">Iowa DOT</div>
                                    <div className="text-xs text-gray-500">I-29 corridor — Sergeant Bluff</div>
                                  </div>
                                </Link>
                                <Link href="/services/utah-dot" onClick={() => setServicesOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors group">
                                  <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                    <Image src="/images/utah-welcome-sign-1600.jpg" alt="Utah" fill sizes="40px" className="object-cover" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-semibold text-gray-900 group-hover:text-forest-DEFAULT">Utah DOT</div>
                                    <div className="text-xs text-gray-500">28 rest areas — 3 regions statewide</div>
                                  </div>
                                </Link>
                              </div>
                              <div className="mt-4 pt-3 border-t border-gray-100">
                                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Services</div>
                                <div className="space-y-1">
                                  {[
                                    { name: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
                                    { name: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
                                    { name: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
                                    { name: 'Rest Area Cleaning & Upkeep', href: '/services/rest-area-cleaning-and-upkeep' },
                                  ].map((s) => (
                                    <Link key={s.href} href={s.href} onClick={() => setServicesOpen(false)} className="block px-3 py-1.5 text-sm text-gray-600 hover:text-forest-DEFAULT hover:bg-gray-50 rounded-lg transition-colors">
                                      {s.name}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Recreation Management */}
                            <div>
                              <div className="flex items-center gap-2 mb-3">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700">Concessions</span>
                                <span className="text-sm font-bold text-gray-900">Recreation Management</span>
                              </div>
                              <div className="space-y-1">
                                {[
                                  { name: 'Bankhead National Forest', href: '/bankhead-national-forest', image: '/images/bankhead-bicycle-trail.jpg', sub: 'Alabama — 2 Recreation Areas' },
                                  { name: 'Burlingame State Park', href: '/experiences/burlingame-state-park', image: '/images/Burlingame2-1536x1152.jpg', sub: 'Rhode Island — 755 sites, 20 cabins' },
                                  { name: 'Canal Bridge Campground', href: '/experiences/canal-bridge', image: '/images/canal-bridge/beach-1.jpg', sub: 'Maine — 36 sites on the Saco River' },
                                  { name: 'Hoosier National Forest', href: '/hoosier-national-forest', image: '/images/indian-celina/fall-road.jpg', sub: 'Indiana — 3 recreation areas' },
                                  { name: 'Meramec State Park', href: '/experiences/meramec-state-park', image: '/images/meramec-state-park/cabin-2.jpg', sub: 'Missouri — lodging, dining, watercraft' },
                                  { name: 'Monongahela National Forest', href: '/monongahela-national-forest', image: '/images/monongahela/spruce-knob-panorama.jpg', sub: 'West Virginia — 6 campgrounds' },
                                  { name: 'Washington State Park', href: '/washington-state-park', image: '/images/washington-thunderbird-lodge.png', sub: 'Missouri — cabins, pool, trails' },
                                  { name: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area', image: '/images/yankee-springs/hill-cabins.jpg', sub: 'Michigan — 200+ sites, 30+ miles of trails' },
                                  ...listedNewForests().map((f) => ({ name: f.name, href: f.href, image: f.image, sub: `${f.state} — ${f.blurb}` })),
                                ].map((p) => (
                                  <Link key={p.href} href={p.href} onClick={() => setServicesOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors group">
                                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                      <Image src={p.image} alt={p.name} fill sizes="40px" className="object-cover" />
                                    </div>
                                    <div>
                                      <div className="text-sm font-semibold text-gray-900 group-hover:text-forest-DEFAULT">{p.name}</div>
                                      <div className="text-xs text-gray-500">{p.sub}</div>
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                            <Link href="/services" onClick={() => setServicesOpen(false)} className="text-sm font-semibold text-forest-DEFAULT hover:underline">
                              View All Services &rarr;
                            </Link>
                            <Link href="/contact?topic=partnership" onClick={() => setServicesOpen(false)} className="text-sm font-semibold text-white bg-forest-DEFAULT px-4 py-2 rounded-lg hover:bg-forest-dark transition-colors">
                              Partnership Inquiries
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="px-4 py-2 text-forest-DEFAULT hover:text-forest-dark font-medium text-sm transition-colors"
                    >
                      {item.name}
                    </Link>
                  )
                ))}
              </nav>
            </div>

            {/* Right Side - Search, Sign In, Log In Button */}
            <div className="hidden lg:flex items-center gap-2">
              {/* Listen to this page (Reader) */}
              <ReaderButton />

              {/* Search Button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-gray-500 hover:text-forest-DEFAULT border border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="hidden xl:inline text-gray-500">Search</span>
                <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-xs font-mono bg-gray-100 rounded-lg text-gray-500">⌘K</kbd>
              </button>

              <a
                href={ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 px-5 py-2 bg-forest-DEFAULT text-white font-semibold text-sm rounded-lg hover:bg-forest-dark transition-colors"
              >
                {ctaLabel}
              </a>
            </div>

            {/* Mobile: Listen + Search + Menu */}
            <div className="flex lg:hidden items-center gap-1">
              <ReaderButton compact />
              <button
                onClick={() => setSearchOpen(true)}
                className="p-3 text-gray-700"
                aria-label="Search"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              <button
                ref={mobileMenuButtonRef}
                type="button"
                className="p-2.5 text-gray-700"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <span className="sr-only">{mobileMenuOpen ? 'Close menu' : 'Open menu'}</span>
                {mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Bar - Green */}
      <div className="hidden lg:block bg-forest-DEFAULT">
        <div className="max-w-7xl mx-auto">
          {/* relative: the Locations panel is placed against this bar (right-aligned), not the button, so the 680px panel never runs off screen at 1024px */}
          <div className="relative flex items-center justify-between h-12 px-6">
            {/* Branding */}
            <span className="text-white font-bold text-sm tracking-wide">EXPERIENCES</span>

            {/* Secondary Nav Links */}
            <nav className="flex items-center gap-1">
              {/* Locations Dropdown */}
              <div ref={locationsRef} className="h-12 flex items-center" onMouseEnter={() => setLocationsOpen(true)} onMouseLeave={() => setLocationsOpen(false)}>
                <button
                  className="flex items-center gap-1 px-4 py-2 text-white/90 hover:text-white font-medium text-sm transition-colors"
                >
                  Locations
                  <svg className={`w-3.5 h-3.5 transition-transform ${locationsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                  <div className={`absolute top-full right-6 pt-2 z-50 transition-all duration-200 ease-out ${
                    locationsOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
                  }`}><div className="w-[680px] bg-white rounded-2xl shadow-2xl border border-gray-200 p-5">
                    {/* Two columns, split so both run about the same height: AL/IN/ME/MI | MO/RI/WV */}
                    <div className="grid grid-cols-2 gap-6 max-h-[calc(100vh-12rem)] overflow-y-auto">
                      {[locationsByState.slice(0, 4), locationsByState.slice(4)].map((column, ci) => (
                        <div key={ci} className="space-y-4">
                          {column.map((group) => (
                            <div key={group.state}>
                              <div className="flex items-center gap-2 px-3 mb-1.5">
                                <Image src={group.icon} alt={group.state} width={14} height={14} className="opacity-60" />
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{group.state}</span>
                              </div>
                              {group.locations.map((loc) => (
                                <div key={loc.href}>
                                  <Link
                                    href={loc.href}
                                    onClick={() => setLocationsOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors group"
                                  >
                                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                      <Image src={loc.image} alt={loc.name} fill sizes="40px" className="object-cover" />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-sm font-semibold text-gray-900 group-hover:text-forest-DEFAULT">{loc.name}</div>
                                      {loc.blurb ? <div className="text-xs text-gray-500 truncate">{loc.blurb}</div> : null}
                                    </div>
                                  </Link>
                                  {loc.children?.length ? (
                                    <div className="ml-[3.25rem] mb-1 border-l border-gray-100 pl-2">
                                      {loc.children.map((child) => (
                                        <Link
                                          key={child.href}
                                          href={child.href}
                                          onClick={() => setLocationsOpen(false)}
                                          className="block px-2 py-1 text-sm text-gray-600 rounded-lg hover:bg-gray-50 hover:text-forest-DEFAULT transition-colors"
                                        >
                                          {child.name}
                                        </Link>
                                      ))}
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <Link href="/experiences/categories/campground-rentals" onClick={() => setLocationsOpen(false)} className="text-sm font-semibold text-forest-DEFAULT hover:underline">
                        Browse Campgrounds &rarr;
                      </Link>
                      <Link href="/experiences" onClick={() => setLocationsOpen(false)} className="text-sm font-semibold text-white bg-forest-DEFAULT px-4 py-2 rounded-lg hover:bg-forest-dark transition-colors">
                        View All Locations
                      </Link>
                    </div>
                  </div></div>
              </div>
              {secondaryNavLinks.map((item) => (
                item.external ? (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 text-white/90 hover:text-white font-medium text-sm transition-colors"
                  >
                    {item.name}
                  </a>
                ) : (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="px-4 py-2 text-white/90 hover:text-white font-medium text-sm transition-colors"
                  >
                    {item.name}
                  </Link>
                )
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Mobile menu - slide out drawer. Closed = inert + aria-hidden so its
          content (and the invisible backdrop/panel) are fully out of the tab
          order; a sighted-mouse user never notices since it's already
          opacity-0/pointer-events-none. */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
        {...((!mobileMenuOpen ? { inert: '' } : {}) as Record<string, unknown>)}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/40"
          onClick={closeMobileMenu}
        />

        {/* Drawer */}
        <div
          ref={mobileMenuDrawerRef}
          role="dialog"
          aria-modal={mobileMenuOpen}
          aria-label="Mobile menu"
          className={`absolute top-0 right-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl transition-transform duration-300 ease-out flex flex-col ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Fixed Top - Header + Log In + Phone */}
          <div className="bg-stone-100 border-b border-stone-200">
            <div className="flex items-center justify-between px-6 py-4">
              <Link href="/" aria-label="BA Services home" onClick={() => setMobileMenuOpen(false)} className="flex items-center min-h-[44px] min-w-[44px]">
                <Image
                  src="/images/logo.png"
                  alt="BA Services"
                  width={120}
                  height={40}
                  className="h-8 w-auto"
                />
              </Link>
              <button
                ref={mobileMenuCloseRef}
                onClick={closeMobileMenu}
                className="p-2.5 text-gray-500 hover:text-gray-700 transition-colors"
                aria-label="Close menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="px-6 pb-4 space-y-2">
              <a
                href={ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-3 bg-forest-DEFAULT text-white font-semibold rounded-lg hover:bg-forest-dark transition-colors"
              >
                {ctaLabel}
              </a>
              <a
                href={phoneHref}
                className="min-h-[44px] flex items-center justify-center gap-2 py-1.5 text-gray-500 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {phoneDisplay}
              </a>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <div className="px-6 py-4 space-y-1">
              {/* Primary Links */}
              {topNavLinks.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center justify-between py-3 text-gray-900 font-medium border-b border-gray-50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                  <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>

            {/* Locations Section */}
            <div className="px-6 py-4 bg-gray-50">
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-3">Locations</p>
              <div className="space-y-0">
                {locationsByState.map((group) => (
                  <div key={group.state}>
                    <div className="pt-3 pb-1.5">
                      <span className="inline-flex items-center gap-2 px-2.5 py-1 bg-gray-200 rounded-full">
                        <Image src={group.icon} alt={group.state} width={18} height={18} className="opacity-70" />
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">{group.state}</span>
                      </span>
                    </div>
                    {group.locations.map((loc) => (
                      <div key={loc.href}>
                        <Link
                          href={loc.href}
                          className="min-h-[44px] flex items-center gap-3 py-2 pl-2 text-gray-600 text-sm"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <div className="relative w-7 h-7 rounded-full overflow-hidden flex-shrink-0">
                            <Image src={loc.image} alt={loc.name} fill sizes="28px" className="object-cover" />
                          </div>
                          {loc.name}
                        </Link>
                        {loc.children?.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="min-h-[44px] flex items-center gap-3 py-1.5 pl-6 text-gray-500 text-sm"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <div className="relative w-5 h-5 rounded-full overflow-hidden flex-shrink-0">
                              <Image src={child.image} alt={child.name} fill sizes="20px" className="object-cover" />
                            </div>
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
                <Link
                  href="/experiences"
                  className="flex items-center justify-between pt-4 pb-2 text-forest-DEFAULT text-sm font-semibold"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  View All Locations
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Experiences Section */}
            <div className="px-6 py-4">
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-3">Quick Links</p>
              <div className="space-y-1">
                {secondaryNavLinks.map((item) => (
                  item.external ? (
                    <a
                      key={item.name}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] flex items-center justify-between py-2.5 text-gray-600 text-sm"
                    >
                      {item.name}
                      <svg className="w-3.5 h-3.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  ) : (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="min-h-[44px] flex items-center justify-between py-2.5 text-gray-600 text-sm"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                      <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  )
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="px-6 py-4">
              <button
                onClick={() => { setMobileMenuOpen(false); setTimeout(() => setSearchOpen(true), 200) }}
                className="flex items-center gap-3 w-full py-3 px-4 bg-gray-100 rounded-lg text-gray-500 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search the site...
              </button>
            </div>
          </div>

          {/* Bottom safe area padding */}
          <div className="pb-6" />
        </div>
      </div>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100]" onClick={() => setSearchOpen(false)}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          {/* Search Modal */}
          <div className="relative max-w-xl mx-auto mt-20 px-4" onClick={(e) => e.stopPropagation()}>
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
              {/* Search Input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
                <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search locations, services, experiences..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 text-sm text-gray-900 placeholder-gray-400 outline-none bg-transparent"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="text-xs text-gray-500 border border-gray-200 rounded-lg px-1.5 py-0.5 hover:text-gray-600"
                >
                  ESC
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto">
                {query.trim() && results.length === 0 && (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    No results for &ldquo;{query}&rdquo;
                  </div>
                )}

                {results.length > 0 && (
                  <div className="py-2">
                    {results.map((item) => (
                      <button
                        key={item.href}
                        onClick={() => handleResultClick(item.href)}
                        className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 text-left transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">{item.title}</span>
                            <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${categoryColors[item.category] || 'bg-gray-100 text-gray-600'}`}>
                              {item.category}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{item.description}</p>
                        </div>
                        <svg className="w-4 h-4 text-gray-300 mt-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    ))}
                  </div>
                )}

                {!query.trim() && (
                  <div className="py-3 px-4">
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Quick Links</p>
                    {[
                      { title: 'All Locations', href: '/experiences' },
                      { title: 'Book a Reservation', href: '/experiences#all-recreation-areas' },
                      { title: 'Careers', href: '/careers' },
                      { title: 'Contact Us', href: '/contact' },
                    ].map((item) => (
                      <button
                        key={item.href}
                        onClick={() => handleResultClick(item.href)}
                        className="w-full flex items-center justify-between py-2 text-sm text-gray-600 hover:text-forest-DEFAULT transition-colors"
                      >
                        {item.title}
                        <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
