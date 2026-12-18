'use client'

import { useId, useState, type ReactNode } from 'react'
import './phone-swipe.css'

/**
 * Phones only (v2, 767px and under): shows the first `visible` items of the
 * list inside, then a real "Show all" button (aria-expanded). Every item is
 * in the server HTML; at 768px and up (and on ?v=1) the whole list shows.
 */
export default function ShowAllList({
  total,
  visible = 5,
  noun,
  expanded,
  children,
}: {
  total: number
  visible?: number
  noun: string
  /** Force all items visible (e.g. while search or filters are active). */
  expanded?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const hidden = total - visible
  const isOpen = expanded === true || open
  return (
    <div data-ba-showall="" data-ba-showall-visible={visible} data-open={isOpen ? '' : undefined} id={id}>
      {children}
      {!expanded && hidden > 0 && (
        <button
          type="button"
          data-ba-showall-toggle=""
          data-ba-v2-only=""
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? `Show fewer ${noun}` : `Show all ${total} ${noun}`}
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={open ? 'M5 12.5 10 7.5l5 5' : 'M5 7.5 10 12.5l5-5'} />
          </svg>
        </button>
      )}
    </div>
  )
}
