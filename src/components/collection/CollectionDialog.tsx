'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { lakeSans, lakeSerif } from '@/components/property/lakeside/fonts'

/**
 * The collection design's dialog shell (v2 only). One family for every
 * dialog on baserves.com: square panel, ink header band with a small gold
 * caps label and a serif title, a square close control, and a body that
 * scrolls under a fixed header. On phones it opens as a full-height sheet.
 * Sits above the floating widgets (they are z 9988 to 9990).
 */
export const dialogGold =
  'inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#c9a227] px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-lake-ink transition-colors hover:bg-[#dcb83a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-ink'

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
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      root.style.overflow = prevOverflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return (
    <div className={`${lakeSerif.variable} ${lakeSans.variable} fixed inset-0 z-[10000] flex items-stretch justify-center font-lake-sans sm:items-center sm:p-6`} onClick={onClose}>
      <div className="absolute inset-0 bg-lake-ink/75 motion-safe:animate-[baDialogFade_200ms_ease-out]" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        className={`relative flex h-[100dvh] w-full flex-col bg-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] motion-safe:animate-[baDialogRise_240ms_ease-out] sm:h-auto sm:max-h-[88vh] ${width}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-4 border-b-[3px] border-[#c9a227] bg-lake-ink py-4 pl-5 pr-3 text-white sm:gap-6 sm:py-6 sm:pl-10 sm:pr-5">
          {mark && <div className="relative hidden h-14 w-14 shrink-0 sm:block">{mark}</div>}
          <div className="min-w-0 flex-1">
            {label && <p className={`${dialogLabel} mb-1.5 text-[#e2c25a]`}>{label}</p>}
            <h3 className="font-lake-serif text-[26px] font-light leading-tight tracking-[-0.015em] text-white sm:text-[34px]">{title}</h3>
            {subtitle && <p className="mt-1 text-[14px] leading-snug text-white/80 sm:text-[15px]">{subtitle}</p>}
          </div>
          {aside}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center self-start border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:self-center"
          >
            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="square" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  )
}
