'use client'

/**
 * Exact visual tokens and viewport helpers shared across the uniform
 * search-and-filter bar, matching NationalExplorerMap.tsx pixel-for-pixel.
 */

import { useEffect, useState } from 'react'
import type { DriveTimeInfo } from '@/lib/listing-filter'

export const LISTING_PLAIN_BTN =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-[#cfd6d2] bg-white px-4 text-[14px] font-semibold text-[#1c2520] transition-colors hover:border-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1'

export const LISTING_PRIMARY_BTN =
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[4px] bg-[#163822] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#0f2918] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-2'

export const LISTING_CHIP_BASE =
  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 sm:px-4 h-11 lg:h-9 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1'

export const LISTING_CHIP_OFF = `${LISTING_CHIP_BASE} cursor-pointer border-[#d6dcd8] bg-white text-[#1c2520] hover:border-[#1c2520]`
export const LISTING_CHIP_ON = `${LISTING_CHIP_BASE} cursor-pointer border-[#163822] bg-[#163822] text-white`
export const LISTING_CHIP_DISABLED = `${LISTING_CHIP_BASE} cursor-not-allowed border-[#e5e8e6] bg-[#f7f8f7] text-[#6b746f] opacity-55`

export const LISTING_BADGE_CLASS =
  'flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#163822] px-1 text-[13px] font-semibold leading-none tabular-nums text-white'

export function formatShortOrigin(address: string): string {
  const cleaned = address.replace(/,\s*USA$/i, '').trim()
  if (cleaned.length <= 28) return cleaned
  const parts = cleaned
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    const compact = `${parts[0]}, ${parts[1]}`
    if (compact.length <= 32) return compact
  }
  return parts[0] || cleaned
}

export function formatDriveLabel(dt: DriveTimeInfo | undefined): string | null {
  if (!dt) return null
  return `${dt.estimated ? 'About ' : ''}${dt.durationText} drive`
}

export interface BarViewport {
  isDesktop: boolean
  roomyBar: boolean
  touch: boolean
}

export function useBarViewport(): BarViewport {
  const [vp, setVp] = useState<BarViewport>({
    isDesktop: true,
    roomyBar: true,
    touch: false,
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mqDesk = window.matchMedia('(min-width: 1024px)')
    const mqCoarse = window.matchMedia('(pointer: coarse)')
    const mqNarrow = window.matchMedia('(max-width: 767px)')
    const mqRoomy = window.matchMedia('(min-width: 640px)')
    const all = [mqDesk, mqCoarse, mqNarrow, mqRoomy]
    const sync = () => {
      setVp({
        isDesktop: mqDesk.matches,
        roomyBar: mqRoomy.matches,
        touch: mqCoarse.matches || mqNarrow.matches,
      })
    }
    sync()
    for (const mq of all) mq.addEventListener('change', sync)
    return () => {
      for (const mq of all) mq.removeEventListener('change', sync)
    }
  }, [])

  return vp
}
