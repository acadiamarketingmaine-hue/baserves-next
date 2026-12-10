'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'

/**
 * Phone-only folds (767px and under). Everything stays in the server HTML and
 * the DOM; on phones the folded part is display:none until its button opens it.
 * At 768px and up nothing is folded and no button is shown, so desktop is unchanged.
 */

const PHONE = '(max-width: 767px)'

function usePhone() {
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const on = () => setPhone(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}

/** Shows `children` everywhere; `more` is hidden on phones behind a "Read more" button. */
export function PhoneReadMore({
  children,
  more,
  label = 'Read more',
  lessLabel = 'Show less',
  className = '',
  moreClassName = '',
}: {
  children?: ReactNode
  more: ReactNode
  label?: string
  lessLabel?: string
  className?: string
  moreClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div data-ba-phone-fold="" className={className}>
      {children}
      <div id={id} data-ba-phone-fold-more="" className={`${moreClassName} ${open ? '' : 'max-md:hidden'}`}>
        {more}
      </div>
      <button
        type="button"
        data-ba-phone-fold-toggle=""
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-lake-spruce underline decoration-lake-line decoration-1 underline-offset-[6px] md:hidden"
      >
        {open ? lessLabel : label}
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    </div>
  )
}

/**
 * One FAQ item. Desktop: question heading and answer, both visible, exactly as before.
 * Phone: the question becomes a button (aria-expanded) that opens the answer in place.
 */
export function PhoneFaqItem({
  q,
  a,
  className = '',
  headingClassName = '',
  answerClassName = '',
  itemProps,
}: {
  q: string
  a: ReactNode
  className?: string
  headingClassName?: string
  answerClassName?: string
  itemProps?: Record<string, string>
}) {
  const phone = usePhone()
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div {...itemProps} data-ba-phone-faq="" data-open={open ? 'true' : 'false'} className={className}>
      <h3 className={headingClassName}>
        {phone ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-[44px] w-full items-start justify-between gap-4 py-1 text-left"
          >
            <span>{q}</span>
            <svg
              className={`mt-1 h-5 w-5 shrink-0 text-lake-spruce transition-transform duration-200 ${open ? 'rotate-45' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeWidth={1.75} d="M12 5v14M5 12h14" />
            </svg>
          </button>
        ) : (
          q
        )}
      </h3>
      <div id={id} className={`${answerClassName} ${open ? '' : 'max-md:hidden'}`}>
        {a}
      </div>
    </div>
  )
}
