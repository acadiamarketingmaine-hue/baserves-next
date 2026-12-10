'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import { useBaV2 } from '@/lib/ba-preview'

/**
 * Phone-only folds (767px and under, v2 only). Everything stays in the server HTML
 * and the DOM. The page's v2 phone CSS hides `[data-closed]` parts and shows the
 * toggle; it must carry these rules (see PHONE_FOLD_CSS in the pages that use this):
 *   html[data-ba-v2="1"] [data-ba-phone-fold-more][data-closed],
 *   html[data-ba-v2="1"] [data-ba-phone-faq-answer][data-closed] { display: none }
 *   html[data-ba-v2="1"] [data-ba-phone-fold-toggle] { display: inline-flex }
 * At 768px and up, and under ?v=1, nothing is folded and no button shows.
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
      <div id={id} data-ba-phone-fold-more="" data-closed={open ? undefined : ''} className={moreClassName || undefined}>
        {more}
      </div>
      <button
        type="button"
        data-ba-phone-fold-toggle=""
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="mt-1 hidden min-h-[44px] items-center gap-2 text-[15px] font-semibold text-lake-spruce underline decoration-lake-line decoration-1 underline-offset-[6px]"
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
  const v2 = useBaV2()
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div {...itemProps} data-ba-phone-faq="" data-open={open ? 'true' : 'false'} className={className}>
      <h3 className={headingClassName}>
        {phone && v2 ? (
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
      <div id={id} data-ba-phone-faq-answer="" data-closed={open ? undefined : ''} className={answerClassName || undefined}>
        {a}
      </div>
    </div>
  )
}
