'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'

export interface PropertyBrand {
  name: string
  /** The property's own wordmark. */
  logo: { src: string; alt: string; width: number; height: number }
  /** The wordmark's own background, when it is not transparent (a tile is set behind it). */
  logoTile?: string
  href: string
}

export interface PropertyNavLink {
  label: string
  href: string
}

const linkClass =
  'inline-flex min-h-[44px] items-center px-3 text-[13px] font-medium uppercase tracking-[0.1em] text-white/95 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/**
 * A property's own header: its wordmark top left, its own nav, and one large
 * Buy or Book block flush right. The collection (BA Services) is not in the
 * header; it sits in the collection band and the footer. Phones get the
 * wordmark, the block and a menu button.
 */
export default function PropertyHeader({ brand, links, cta }: { brand: PropertyBrand; links: PropertyNavLink[]; cta: Cta }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="absolute inset-x-0 top-0 z-40 bg-gradient-to-b from-black/70 to-transparent" data-collection-header="">
      <div className="flex min-h-[64px] items-stretch justify-between gap-3 pl-3 md:min-h-[88px] md:pl-8">
        <Link
          href={brand.href}
          aria-label={`${brand.name} home`}
          className="my-2 flex shrink-0 items-center self-center rounded-sm px-1.5 py-1 md:px-2"
          style={brand.logoTile ? { backgroundColor: brand.logoTile } : undefined}
        >
          <Image src={brand.logo.src} alt={brand.logo.alt} width={brand.logo.width} height={brand.logo.height} unoptimized priority className="h-[44px] w-auto md:h-[68px]" />
        </Link>

        <nav aria-label={`${brand.name} sections`} className="ml-auto hidden items-center lg:flex">
          <ul className="flex items-center">
            {links.map((l, i) => (
              <li key={l.href + l.label} className={i > 0 ? 'border-l border-white/40' : ''}>
                <Link href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-stretch lg:ml-6">
          <a
            href={cta.url}
            className="inline-flex min-h-[44px] items-center gap-2 bg-lake-ember px-5 text-[13px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#7d4220] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:px-8 md:text-[14px]"
          >
            <ModalBookingLabel href={cta.url} fallback={cta.label} variant="book-now" />
            <ActionSymbol href={cta.url} v2Only className="h-4 w-4 shrink-0" />
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="property-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-[44px] min-w-[52px] items-center justify-center text-white lg:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="property-menu" aria-label={`${brand.name} sections`} className="bg-lake-ink/95 lg:hidden">
          <ul className="divide-y divide-white/15 px-5 pb-3">
            {links.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-[48px] items-center text-[14px] font-medium uppercase tracking-[0.1em] text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
