'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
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

/** The accent for the booking block (BA's existing gold, ink text on it is 6.6:1). */
const accentBlock =
  'bg-[#c9a227] text-lake-ink transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-lake-ink'

const navLink =
  'inline-flex min-h-[44px] items-center px-3 text-[13px] font-medium uppercase tracking-[0.1em] text-white/95 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white 2xl:px-4'

/** Dropdown panels open on hover and on keyboard focus, and stay out of the tab order and the reading order while closed. */
const panelShell =
  'invisible absolute top-full z-50 pt-0 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'

function Chevron() {
  return (
    <svg aria-hidden="true" className="ml-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
    </svg>
  )
}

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
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuCloseRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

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
        const el = document.activeElement as HTMLElement | null
        if (el?.closest('[data-ba-parent-header] [data-ba-panel-host]')) el.blur()
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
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
  const bookLinks = [
    { name: 'Browse All Locations', href: '/experiences', external: false },
    ...secondaryNavLinks.filter((l) => l.name !== 'Book' && l.name !== 'Pricing').map((l) => ({ name: l.name, href: l.href, external: Boolean((l as { external?: boolean }).external) })),
  ]

  return (
    <header data-ba-parent-header="" className="fixed inset-x-0 top-0 z-50 bg-lake-ink text-white shadow-[0_1px_0_rgba(255,255,255,0.08)]">
      <div className="relative flex h-[56px] items-stretch xl:h-[80px]">
        {/* Wordmark, top left */}
        <Link href="/" aria-label="BA Services home" className="flex shrink-0 items-center bg-white px-3 xl:px-7">
          <Image src={COLLECTION_LOGO.src} alt="BA Services" width={140} height={47} className="h-9 w-auto xl:h-[54px]" priority />
        </Link>

        {/* Uppercase nav with pipes */}
        <nav aria-label="Main" className="hidden flex-1 items-center justify-end pr-2 xl:flex">
          <ul className="flex items-center">
            {topNavLinks
              .filter((l) => l.name === 'Home' || l.name === 'About')
              .map((l, i) => (
                <li key={l.href} className={`relative ${i > 0 ? 'before:absolute before:left-0 before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-white/45' : ''}`}>
                  <Link href={l.href} className={navLink}>
                    {l.name}
                  </Link>
                </li>
              ))}

            <li data-ba-panel-host="" className="group relative before:absolute before:left-0 before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-white/45">
              <Link href="/services" className={`${navLink} !pr-3`}>
                Services
                <Chevron />
              </Link>
              <div className={`${panelShell} left-1/2 -translate-x-1/3`}>
                <div className="w-[700px] max-w-[calc(100vw-2rem)] border-t-[3px] border-[#c9a227] bg-white p-7 text-lake-ink shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-lake-ember">Government · DOT Rest Areas</p>
                      <div className="space-y-1">
                        {DOT.map((d) => (
                          <Link key={d.href} href={d.href} className="group/item flex items-center gap-3 px-2 py-2 hover:bg-lake-paper">
                            <Thumb src={d.image} alt={d.name.replace(' DOT', '')} />
                            <span>
                              <span className="block text-sm font-semibold text-lake-ink group-hover/item:text-lake-spruce">{d.name}</span>
                              <span className="block text-xs text-lake-mute">{d.sub}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-4 border-t border-lake-line pt-3">
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-lake-ember">Services</p>
                        {SERVICES.map((s) => (
                          <Link key={s.href} href={s.href} className="block px-2 py-1.5 text-sm text-lake-mute hover:bg-lake-paper hover:text-lake-spruce">
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-lake-ember">Concessions · Recreation Management</p>
                      <div className="space-y-1">
                        {managed.map((p) => (
                          <Link key={p.href} href={p.href} className="group/item flex items-center gap-3 px-2 py-1.5 hover:bg-lake-paper">
                            <Thumb src={p.image} alt={p.name} />
                            <span>
                              <span className="block text-sm font-semibold text-lake-ink group-hover/item:text-lake-spruce">{p.name}</span>
                              <span className="block text-xs text-lake-mute">{p.sub}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-lake-line pt-4">
                    <Link href="/services" className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-lake-ink underline-offset-4 hover:underline">
                      View All Services &rarr;
                    </Link>
                    <Link href="/contact?topic=partnership" className={`${accentBlock} inline-flex min-h-[44px] items-center px-5 text-[12.5px] font-bold uppercase tracking-[0.1em]`}>
                      Partnership Inquiries
                    </Link>
                  </div>
                </div>
              </div>
            </li>

            <li data-ba-panel-host="" className="group relative before:absolute before:left-0 before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-white/45">
              <Link href="/experiences" className={`${navLink} !pr-3`}>
                Locations
                <Chevron />
              </Link>
              <div className={`${panelShell} right-0`}>
                <div className="w-[680px] max-w-[calc(100vw-2rem)] border-t-[3px] border-[#c9a227] bg-white p-6 text-lake-ink shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
                  <div className="grid max-h-[calc(100vh-12rem)] grid-cols-2 gap-6 overflow-y-auto">
                    {[locationsByState.slice(0, 4), locationsByState.slice(4)].map((column, ci) => (
                      <div key={ci} className="space-y-4">
                        {column.map((group) => (
                          <div key={group.state}>
                            <div className="mb-1.5 flex items-center gap-2 px-2">
                              <Image src={group.icon} alt={group.state} width={14} height={14} className="opacity-60" />
                              <span className="text-xs font-bold uppercase tracking-wider text-lake-mute">{group.state}</span>
                            </div>
                            {group.locations.map((loc) => (
                              <div key={loc.href}>
                                <Link href={loc.href} className="group/item flex items-center gap-3 px-2 py-2 hover:bg-lake-paper">
                                  <Thumb src={loc.image} alt={loc.name} />
                                  <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-lake-ink group-hover/item:text-lake-spruce">{loc.name}</span>
                                    {loc.blurb ? <span className="block truncate text-xs text-lake-mute">{loc.blurb}</span> : null}
                                  </span>
                                </Link>
                                {loc.children?.length ? (
                                  <div className="mb-1 ml-[3.25rem] border-l border-lake-line pl-2">
                                    {loc.children.map((child) => (
                                      <Link key={child.href} href={child.href} className="block px-2 py-1 text-sm text-lake-mute hover:bg-lake-paper hover:text-lake-spruce">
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
                  <div className="mt-4 flex items-center justify-between border-t border-lake-line pt-4">
                    <Link href="/experiences/categories/campground-rentals" className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-lake-ink underline-offset-4 hover:underline">
                      Browse Campgrounds &rarr;
                    </Link>
                    <Link href="/experiences" className={`${accentBlock} inline-flex min-h-[44px] items-center px-5 text-[12.5px] font-bold uppercase tracking-[0.1em]`}>
                      View All Locations
                    </Link>
                  </div>
                </div>
              </div>
            </li>

            <li className="relative before:absolute before:left-0 before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-white/45">
              <Link href="/pricing" className={navLink}>
                Pricing
              </Link>
            </li>
            {topNavLinks
              .filter((l) => l.name === 'Careers' || l.name === 'Contact Us')
              .map((l) => (
                <li key={l.href} className="relative before:absolute before:left-0 before:top-1/2 before:h-4 before:w-px before:-translate-y-1/2 before:bg-white/45">
                  <Link href={l.href} className={navLink}>
                    {l.name}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        {/* Right side: tools, then the booking block */}
        <div className="ml-auto flex items-stretch xl:ml-0">
          <div className="flex items-center xl:pl-2">
            <ReaderButton compact className="!text-white hover:!text-white/80" />
            <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-white hover:text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <a href={ctaHref} target="_blank" rel="noopener noreferrer" className="hidden min-h-[44px] items-center px-3 text-[13px] font-medium uppercase tracking-[0.1em] text-white/95 hover:text-white xl:inline-flex">
              {ctaLabel}
            </a>
          </div>

          <div data-ba-panel-host="" className="group relative flex items-stretch">
            <Link href="/experiences" aria-label="Book your adventure" className={`${accentBlock} flex items-center justify-center px-4 text-[13px] font-extrabold uppercase leading-[1.15] tracking-[0.12em] xl:min-w-[150px] xl:px-7 xl:text-[15px]`}>
              <span className="xl:hidden">Book</span>
              <span className="hidden text-center xl:block">
                Book Your
                <br />
                Adventure
              </span>
            </Link>
            <div className={`${panelShell} right-0 hidden xl:block`}>
              <ul className="w-[240px] border-t-[3px] border-[#c9a227] bg-white py-2 text-lake-ink shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
                {bookLinks.map((l) => (
                  <li key={l.name}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="block px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] hover:bg-lake-paper">
                        {l.name}
                      </a>
                    ) : (
                      <Link href={l.href} className="block px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] hover:bg-lake-paper">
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
            className="inline-flex min-h-[44px] min-w-[52px] items-center justify-center text-white xl:hidden"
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
        className={`fixed inset-0 z-50 xl:hidden ${menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'} transition-opacity duration-300`}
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

      {/* Search */}
      {searchOpen && (
        <div className={`${lakeSerif.variable} fixed inset-0 z-[100]`} onClick={() => setSearchOpen(false)}>
          <div className="absolute inset-0 bg-lake-ink/75" />
          <div className="relative mx-auto mt-16 max-w-2xl px-4 sm:mt-24" onClick={(e) => e.stopPropagation()}>
            <div className="overflow-hidden bg-white text-lake-ink shadow-[0_24px_60px_rgba(0,0,0,0.35)] motion-safe:animate-[baDialogRise_220ms_ease-out]">
              <div className="flex items-center gap-3 border-b-[3px] border-[#c9a227] bg-lake-ink px-5 py-4 sm:px-6 sm:py-5">
                <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-[#e2c25a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  aria-label="Search the site"
                  placeholder="Search locations, services, experiences..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[17px] text-white placeholder-white/55 outline-none sm:text-lg"
                />
                <button onClick={() => setSearchOpen(false)} className="inline-flex min-h-[36px] items-center border border-white/30 px-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  ESC
                </button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto overscroll-contain">
                {query.trim() && results.length === 0 && <div className="px-6 py-10 text-center text-[15px] text-lake-mute">No results for &ldquo;{query}&rdquo;</div>}
                {results.length > 0 && (
                  <div className="divide-y divide-lake-line">
                    {results.map((item) => (
                      <button key={item.href} onClick={() => handleResultClick(item.href)} className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-lake-paper focus-visible:bg-lake-paper focus-visible:outline-none sm:px-6">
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
          </div>
        </div>
      )}
    </header>
  )
}
