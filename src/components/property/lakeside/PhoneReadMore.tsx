'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import './property-phone.css'

/**
 * Phones only (v2, 767px and under): the copy inside shows its first few
 * lines, then a real "Read more" button (aria-expanded) opens the rest in
 * place. Every word stays in the server HTML. At 768px and up, and on ?v=1,
 * the copy renders exactly as before and the button is never shown.
 */
export default function PhoneReadMore({
  height,
  label = 'Read more',
  children,
}: {
  /** Visible height on phones in px before the fold (about three lines). */
  height: number
  label?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [needed, setNeeded] = useState(true)
  const body = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    const el = body.current
    if (!el) return
    const check = () => {
      // Only fold when the phone rule is clipping something.
      if (getComputedStyle(el).maxHeight === 'none') return
      setNeeded(el.scrollHeight > el.clientHeight + 8)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <div
      data-ba-readmore=""
      data-open={open || !needed ? '' : undefined}
      style={{ ['--ba-readmore-h' as string]: `${height}px` }}
    >
      <div ref={body} id={id} data-ba-readmore-body="">
        {children}
      </div>
      {needed && (
        <button
          type="button"
          data-ba-readmore-toggle=""
          data-ba-v2-only=""
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Show less' : label}
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={open ? 'M5 12.5 10 7.5l5 5' : 'M5 7.5 10 12.5l5-5'} />
          </svg>
        </button>
      )}
    </div>
  )
}
