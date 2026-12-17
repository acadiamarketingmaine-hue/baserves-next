'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import './phone-swipe.css'

/**
 * Phones only (v2, 767px and under): the card list inside becomes one
 * scroll-snap swipe row with the next card peeking, plus an "n of N" count
 * and 44px previous/next arrows. Every card stays in the DOM; at 768px and
 * up (and on ?v=1) the list renders exactly as its own grid.
 */
export default function PhoneSwipe({
  count,
  label,
  resetKey,
  children,
}: {
  count: number
  label: string
  /** When this changes (e.g. active filters), the swipe row scrolls back to card 1. */
  resetKey?: string
  children: ReactNode
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(1)

  const list = useCallback(() => wrap.current?.querySelector<HTMLElement>(':scope > ul, :scope > ol') ?? null, [])

  useEffect(() => {
    setIndex(1)
    const ul = list()
    if (ul) ul.scrollTo({ left: 0, behavior: 'auto' })
  }, [resetKey, count, list])

  useEffect(() => {
    const ul = list()
    if (!ul) return
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const first = ul.children[0] as HTMLElement | undefined
        if (!first) return
        const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(ul).columnGap || '0')
        const atEnd = ul.scrollLeft + ul.clientWidth >= ul.scrollWidth - 4
        const i = atEnd ? count : Math.min(count, Math.max(1, Math.round(ul.scrollLeft / Math.max(1, step)) + 1))
        setIndex(i)
      })
    }
    ul.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(raf)
      ul.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [count, list])

  const go = (dir: -1 | 1) => {
    const ul = list()
    if (!ul) return
    const target = ul.children[Math.min(count, Math.max(1, index + dir)) - 1] as HTMLElement | undefined
    if (!target) return
    const pad = parseFloat(getComputedStyle(ul).scrollPaddingLeft || '0') || 0
    ul.scrollTo({ left: target.offsetLeft - ul.offsetLeft - pad, behavior: 'smooth' })
  }

  return (
    <div ref={wrap} data-ba-swipe="" data-ba-swipe-count={count}>
      {children}
      <div data-ba-swipe-controls="" data-ba-v2-only="" role="group" aria-label={`${label}: ${count} cards, swipe to see more`}>
        <p data-ba-swipe-count-label="" aria-live="polite">
          {index} of {count}
        </p>
        <div data-ba-swipe-arrows="">
          <button type="button" onClick={() => go(-1)} disabled={index <= 1} aria-label={`Previous ${label}`}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.5 4.5 7 10l5.5 5.5" />
            </svg>
          </button>
          <button type="button" onClick={() => go(1)} disabled={index >= count} aria-label={`Next ${label}`}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7.5 4.5 13 10l-5.5 5.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
