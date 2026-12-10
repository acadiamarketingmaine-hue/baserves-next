'use client'

import { useId, useState, type ReactNode } from 'react'
import './property-phone.css'

/**
 * One FAQ card. At 768px and up (and on ?v=1) it renders exactly as before:
 * question and answer always shown. On phones (v2) the question is a row that
 * opens its answer in place; the answer stays in the server HTML.
 */
export default function ParkFaqRow({ question, className, titleClass, answerClass, children }: { question: string; className: string; titleClass: string; answerClass: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div data-lk-faq-row="" data-open={open ? '' : undefined} className={className}>
      <dt>
        <h3 className={titleClass}>{question}</h3>
        <button
          type="button"
          data-lk-faq-toggle=""
          data-ba-v2-only=""
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">
            {open ? 'Hide answer' : 'Show answer'}: {question}
          </span>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M10 4v12M4 10h12" />
          </svg>
        </button>
      </dt>
      <dd id={id} className={answerClass}>
        {children}
      </dd>
    </div>
  )
}
