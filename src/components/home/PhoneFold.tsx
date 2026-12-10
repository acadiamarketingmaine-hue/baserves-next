'use client'

import { useId, useState, type ReactNode } from 'react'

/**
 * Phone-only "Read more" fold (v2 home, 767px and under).
 * The full text is always rendered (server HTML, DOM, screen readers); on a phone
 * the body is clamped to a few lines and a real button opens it in place.
 * On tablets and desktop the button is hidden and nothing is clamped.
 */
export default function PhoneFold({
  children,
  lines = 3,
  tone = 'light',
  className = '',
}: {
  children: ReactNode
  lines?: 2 | 3 | 4
  tone?: 'light' | 'dark'
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div
      className={`ba-ph-fold ${className}`}
      data-open={open ? '1' : '0'}
      data-lines={lines}
      data-tone={tone}
    >
      <div id={id} className="ba-ph-fold__body">
        {children}
      </div>
      <button
        type="button"
        className="ba-ph-fold__btn"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'Show less' : 'Read more'}
      </button>
    </div>
  )
}
