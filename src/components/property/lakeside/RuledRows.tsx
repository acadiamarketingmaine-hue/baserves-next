import Image from 'next/image'
import type { Photo } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import SectionBridge from './SectionBridge'
import ShowAllList from './ShowAllList'
import './property-phone.css'
import { externalProps, eyebrow as eyebrowClass } from './styles'

export interface RuledRow {
  key: string
  title?: string
  body?: string
  /** Right-hand value on the title line, e.g. "Sleeps 8". */
  meta?: string
  /** A small note under the body, e.g. "Private bathroom". */
  badge?: string
  /** Makes the whole row a link (e.g. a PDF). */
  href?: string
  /** Text after the body on a linked row, e.g. "Download PDF". */
  linkLabel?: string
  /**
   * A small photo at the start of the row (the accent that separates one row
   * from the next). Use a real photo that matches the row's meaning — never
   * a stock or invented image. Omit it and the row reads as plain text, as
   * before.
   */
  image?: Photo
}

export interface RuledRowsProps {
  rows: RuledRow[]
  /** Two columns from md up. */
  twoUp?: boolean
  /** Heading level for row titles. */
  as?: 'h3' | 'h4'
  /** Suppress the generic recreation-directory bridge on standalone pages. */
  showBridge?: boolean
  /**
   * Phones (v2) only: show this many rows, then a "Show all" button; every row
   * stays in the HTML. Defaults to 4 for download lists (every row a
   * "Download PDF" link) longer than four rows; 0 turns it off.
   */
  phoneVisible?: number
  /** Word for the "Show all N …" button. */
  phoneNoun?: string
}

/** Hairline-ruled rows: serif title, value on the right, one line of detail.
 * A row with an `image` gets a small rounded photo at its start — the accent
 * that makes each row read as its own thing, not just another line in a
 * list. */
export default function RuledRows({ rows, twoUp = true, as: Title = 'h3', showBridge = true, phoneVisible, phoneNoun = 'downloads' }: RuledRowsProps) {
  const isDownloadList = rows.length > 0 && rows.every((r) => r.href && r.linkLabel === 'Download PDF')
  const fold = phoneVisible ?? (isDownloadList ? 4 : 0)
  const list = (
    <ul data-lk-ruled-rows="" data-lk-ruled-layout={twoUp ? 'two-up' : 'single'} className={`grid border-t border-lake-line ${twoUp ? 'md:grid-cols-2 md:gap-x-12' : ''}`}>
      {rows.map((row) => {
        const bridge =
          showBridge && Title === 'h3' && row.title && (row.body?.length ?? 0) >= 180 ? <SectionBridge heading={row.title} /> : null
        const text = (
          <>
            <div data-lk-ruled-head="" className="flex items-baseline justify-between gap-4">
              {row.title && <Title data-lk-ruled-title="" className="font-lake-serif text-[26px] leading-tight text-lake-ink">{row.title}</Title>}
              {row.meta && <span data-lk-ruled-meta="" className={`${eyebrowClass} shrink-0 text-lake-moss`}>{row.meta}</span>}
            </div>
            {row.body && <p data-lk-ruled-body="" className="mt-2 text-[15px] leading-[1.6] text-lake-mute md:text-base">{row.body}</p>}
            {row.badge && <p data-lk-ruled-badge="" className={`${eyebrowClass} mt-3 text-lake-ember`}>{row.badge}</p>}
            {row.href && row.linkLabel && (
              <span data-lk-ruled-link="" className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-medium text-lake-ink group-hover:underline group-hover:underline-offset-4">
                <ModalBookingLabel href={row.href} fallback={row.linkLabel} variant="book" />
                <ActionSymbol href={row.href} v2Only className="lk-nudge h-4 w-4 shrink-0" />
              </span>
            )}
          </>
        )
        const inner = row.image ? (
          <div className="flex items-start gap-4 md:gap-5">
            <div
              data-reveal="wipe"
              data-lk-ruled-media=""
              className="lk-zoom relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl md:h-[104px] md:w-[104px] lg:h-[120px] lg:w-[120px]"
            >
              <Image
                src={row.image.src}
                alt={row.image.alt}
                fill
                loading="eager"
                sizes="(min-width: 1024px) 120px, (min-width: 768px) 104px, 72px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">{text}</div>
          </div>
        ) : (
          text
        )
        return (
          <li key={row.key} data-lk-ruled-item="" className="border-b border-lake-line">
            {row.href ? (
              <div className="py-6">
                <a
                  href={row.href}
                  {...externalProps(row.href)}
                  className="lk-card group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  {inner}
                </a>
                {bridge}
              </div>
            ) : (
              <div className="py-6">
                {inner}
                {bridge}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
  // Phones (v2): long lists show four rows, then "Show all".
  return fold > 0 && rows.length > fold ? (
    <ShowAllList total={rows.length} visible={fold} noun={phoneNoun}>
      {list}
    </ShowAllList>
  ) : (
    list
  )
}
