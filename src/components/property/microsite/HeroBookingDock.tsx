'use client'

import { useId, useState } from 'react'
import {
  dispatchOpenUnifiedBooking,
  getDefaultSeasonDates,
  type UnifiedParkId,
} from '@/lib/unified-booking'

export interface HeroBookingOption {
  id: string
  label: string
  href: string
  category?: string
  itemId?: string
}

export interface HeroBookingDockProps {
  /** Short National-Park heading, e.g. "PLAN YOUR WASHINGTON STAY" */
  heading: string
  /** Subtle supporting subtitle, e.g. "De Soto, MO · Instant Confirmation" */
  subline?: string
  /** Target park ID inside UnifiedBookingModal */
  parkId: UnifiedParkId
  /** Activity / stay selector options */
  options: readonly HeroBookingOption[]
  /** CTA label, e.g. "Check Availability" */
  ctaLabel?: string
}

function addDaysIso(iso: string, days: number): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return iso
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days, 12))
  return dt.toISOString().slice(0, 10)
}

/**
 * Yosemite-inspired dark-spruce topographic quick-booking bar docked flush at
 * the bottom edge of a property microsite hero (v2 only — hidden on ?v=1).
 * Submitting opens BA's UnifiedBookingModal pre-loaded with the guest's dates
 * and offering choice while keeping a real FareHarbor <a href> intact in DOM.
 */
export default function HeroBookingDock({
  heading,
  subline,
  parkId,
  options,
  ctaLabel = 'Check Availability',
}: HeroBookingDockProps) {
  const idPrefix = useId()
  const defaults = getDefaultSeasonDates()
  const [selectedId, setSelectedId] = useState(options[0]?.id ?? '')
  const [checkIn, setCheckIn] = useState(defaults.checkIn)
  const [checkOut, setCheckOut] = useState(defaults.checkOut)

  const active = options.find((o) => o.id === selectedId) ?? options[0]
  if (!active) return null

  const handleCheckInChange = (next: string) => {
    setCheckIn(next)
    if (next && (!checkOut || checkOut <= next)) {
      setCheckOut(addDaysIso(next, 2))
    }
  }

  return (
    <div
      data-ba-v2-only=""
      data-ba-hero-dock=""
      className="ba-topo-surface relative z-20 mt-8 w-full border-t-[3px] border-t-[#c9a227] bg-[#132b1d]/96 text-white shadow-[0_-16px_40px_-18px_rgba(0,0,0,0.65)] backdrop-blur-md lg:mt-12"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 py-5 md:px-10 lg:flex-row lg:items-end lg:gap-5 lg:px-10 xl:px-14 lg:py-5">
        {/* Heading lockup */}
        <div className="shrink-0 lg:w-[220px] xl:w-[292px]">
          <p className="ba-park-display text-[19px] uppercase leading-[1.12] tracking-[0.02em] text-white [text-wrap:balance] sm:text-[21px] xl:text-[22px]">
            {heading}
          </p>
          {subline && (
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#e2c25a] xl:text-[11.5px]">
              {subline}
            </p>
          )}
        </div>

        {/* Inputs + Pressed CTA */}
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(180px,1.25fr)_minmax(140px,1fr)_minmax(140px,1fr)_auto] lg:items-end">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${idPrefix}-offering`}
              className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80"
            >
              Stay or Activity
            </label>
            <select
              id={`${idPrefix}-offering`}
              value={active.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-[46px] w-full rounded-[4px] border border-white/20 bg-white px-3 text-[15px] font-semibold text-[#132a1a] focus:border-[#c9a227] focus:outline-none focus:ring-2 focus:ring-[#c9a227]/60"
            >
              {options.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${idPrefix}-checkin`}
              className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80"
            >
              Check-In
            </label>
            <input
              id={`${idPrefix}-checkin`}
              type="date"
              value={checkIn}
              min={defaults.checkIn.slice(0, 4) === '2027' ? '2026-12-10' : defaults.checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="h-[46px] w-full rounded-[4px] border border-white/20 bg-white px-3 text-[15px] font-semibold tabular-nums text-[#132a1a] focus:border-[#c9a227] focus:outline-none focus:ring-2 focus:ring-[#c9a227]/60"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${idPrefix}-checkout`}
              className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/80"
            >
              Check-Out
            </label>
            <input
              id={`${idPrefix}-checkout`}
              type="date"
              value={checkOut}
              min={checkIn || defaults.checkIn}
              onChange={(e) => setCheckOut(e.target.value)}
              className="h-[46px] w-full rounded-[4px] border border-white/20 bg-white px-3 text-[15px] font-semibold tabular-nums text-[#132a1a] focus:border-[#c9a227] focus:outline-none focus:ring-2 focus:ring-[#c9a227]/60"
            />
          </div>

          <a
            href={active.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
              e.preventDefault()
              dispatchOpenUnifiedBooking({
                parkId,
                category: active.category,
                itemId: active.itemId,
                checkIn,
                checkOut,
                sourceUrl: active.href,
              })
            }}
            className="ba-btn-adventure-hdr group inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap px-5 text-[12.5px] font-bold uppercase tracking-[0.09em] sm:col-span-2 lg:col-span-1 lg:px-6"
          >
            <span>{ctaLabel}</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </a>
        </div>
      </div>
    </div>
  )
}
