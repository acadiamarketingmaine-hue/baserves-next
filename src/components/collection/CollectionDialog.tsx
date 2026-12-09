'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { lakeSans, lakeSerif } from '@/components/property/lakeside/fonts'
import { OPEN_UNIFIED_BOOKING_EVENT } from '@/lib/unified-booking'

/**
 * BA Services v2 dialog shell: rounded architectural panel, deep forest-topo
 * header band with gold 3px crest accent and bold Lexend display title,
 * 5px-rounded controls, and a body that scrolls cleanly under the header.
 * Auto-closes cleanly if the live UnifiedBookingModal is launched from inside.
 */
export const dialogGold =
  'inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[5px] bg-[#c9a227] px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-[#132218] transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]'

export const dialogLabel = 'text-[11px] font-semibold uppercase tracking-[0.18em]'

export function ArrowRight({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="square" strokeWidth={2} d="M5 12h14m-5-5l5 5-5 5" />
    </svg>
  )
}

export function PinIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth={1.75} d="M12 21s-7-7.2-7-12a7 7 0 0114 0c0 4.8-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" strokeWidth={1.75} />
    </svg>
  )
}

type Props = {
  onClose: () => void
  /** Small caps line above the title. */
  label?: ReactNode
  title: ReactNode
  /** One line under the title. */
  subtitle?: ReactNode
  /** Mark on the left of the header (a state outline). */
  mark?: ReactNode
  /** Extra item on the right of the header, before the close control. */
  aside?: ReactNode
  /** Panel width class, e.g. max-w-5xl. */
  width?: string
  children: ReactNode
}

export default function CollectionDialog({ onClose, label, title, subtitle, mark, aside, width = 'max-w-5xl', children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    const onOpenBooking = () => {
      onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_UNIFIED_BOOKING_EVENT, onOpenBooking)
    window.addEventListener('ba:unified-booking-opened', onOpenBooking)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_UNIFIED_BOOKING_EVENT, onOpenBooking)
      window.removeEventListener('ba:unified-booking-opened', onOpenBooking)
      root.style.overflow = prevOverflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return (
    <div className={`${lakeSerif.variable} ${lakeSans.variable} fixed inset-0 z-[10000] flex items-stretch justify-center font-lake-sans sm:items-center sm:p-6`} onClick={onClose}>
      <div className="absolute inset-0 bg-[#0d1c13]/75 backdrop-blur-[2px] motion-safe:animate-[baDialogFade_200ms_ease-out]" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        className={`relative flex h-[100dvh] w-full flex-col overflow-hidden border border-[#163822]/20 bg-white shadow-[0_28px_72px_rgba(8,22,13,0.42)] motion-safe:animate-[baDialogRise_240ms_ease-out] sm:h-auto sm:max-h-[88vh] sm:rounded-[10px] ${width}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ba-dark-topo flex shrink-0 items-center gap-4 border-b-[3px] border-[#c9a227] bg-[#163822] py-4 pl-5 pr-4 text-white sm:gap-6 sm:py-5 sm:pl-8 sm:pr-6">
          {mark && <div className="relative hidden h-14 w-14 shrink-0 sm:block">{mark}</div>}
          <div className="min-w-0 flex-1">
            {label && <p className={`${dialogLabel} mb-1 text-[#e2c25a]`}>{label}</p>}
            <h3 className="ba-poster-display text-[22px] font-extrabold uppercase leading-[1.15] tracking-[0.01em] text-white sm:text-[28px]">{title}</h3>
            {subtitle && <p className="mt-1 text-[14px] leading-snug text-white/85 sm:text-[15px]">{subtitle}</p>}
          </div>
          {aside}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center self-start rounded-[5px] border border-white/25 bg-white/10 text-white transition-colors hover:border-white/60 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:self-center"
          >
            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  )
}
