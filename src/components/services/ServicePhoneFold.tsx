'use client'

import Image from 'next/image'
import { useId, useState, type ReactNode } from 'react'
import './service-phone.css'

/**
 * Service and DOT pages, phones only (v2, 767px and under).
 *
 * A section opens with a real photo at full width, then its heading and the
 * first three lines of its intro; everything else in the section waits behind
 * a real "Read more" button (aria-expanded) and opens in place. Every word,
 * link and photo stays in the server HTML. At 768px and up, and on ?v=1, the
 * wrapper is a plain block, the photo and the button are hidden, and the
 * section renders exactly as before.
 *
 * Inside the fold:
 * - wrap the part that waits in <FoldBody> (a plain block on desktop), or
 *   mark single elements with data-ba-fold-hide;
 * - the section intro ([data-lk-section-intro]), the split lead
 *   ([data-lk-split-lead]) or any element marked data-ba-fold-lead shows its
 *   first three lines while closed.
 */
export default function ServicePhoneFold({
  photo,
  children,
  label = 'Read more',
  className = '',
}: {
  /** A real BA photo that opens the section on phones. */
  photo?: { src: string; alt: string }
  children: ReactNode
  label?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div id={id} data-ba-svc-fold="" data-open={open ? '' : undefined} className={className}>
      {photo && (
        <div data-ba-svc-lead="">
          <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover" />
        </div>
      )}
      {children}
      <button
        type="button"
        data-ba-svc-fold-toggle=""
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? 'Show less' : label}
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={open ? 'M5 12.5 10 7.5l5 5' : 'M5 7.5 10 12.5l5-5'} />
        </svg>
      </button>
    </div>
  )
}

/** The part of a folded section that waits behind "Read more" on phones. */
export function FoldBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div data-ba-svc-fold-body="" className={className}>
      {children}
    </div>
  )
}
