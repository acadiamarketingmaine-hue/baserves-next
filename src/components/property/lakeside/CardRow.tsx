import Image from 'next/image'
import type { ReactNode } from 'react'
import type { Photo } from '@/content'
import ActionSymbol, { ModalBookingLabel, isLiveBookingModalHref } from '@/components/ActionSymbol'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import SectionBridge from './SectionBridge'
import PhoneSwipe from './PhoneSwipe'
import './phone-swipe.css'
import { externalProps, eyebrow as eyebrowClass, h3 } from './styles'

export interface CardRowItem {
  key: string
  title?: string
  body?: ReactNode
  /** Small caps line above the title, e.g. "Sleeps 8". */
  meta?: string
  photo?: Photo
  href?: string
  /** Visible link text; the card title is added for screen readers. */
  linkLabel?: string
  /** Optional drive-time readout shown only when a starting location is active. */
  driveTime?: string | null
}

export interface CardRowProps {
  items: CardRowItem[]
  /** Columns at desktop width. */
  columns?: 2 | 3 | 4
  /** Photo shape. Tall suits 3-4 columns, wide suits 2. */
  shape?: 'tall' | 'wide'
  /** Suppress the generic recreation-directory bridge on standalone pages. */
  showBridge?: boolean
  /** Phones (v2): swipe even when there are four cards or fewer. */
  phoneSwipe?: boolean
  /** Resets the phone swipe row to card 1 when active filters change. */
  resetKey?: string
  /** Omit scroll-reveal attributes on dynamically filtered lists so cards never stay hidden. */
  noReveal?: boolean
}

const cols = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 lg:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
}
const sizes = {
  2: '(min-width: 1440px) 612px, (min-width: 768px) 45vw, 100vw',
  3: '(min-width: 1440px) 400px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw',
  4: '(min-width: 1440px) 294px, (min-width: 1024px) 22vw, (min-width: 768px) 45vw, 100vw',
}

/** A row of photo or text cards; photo cards wear the global v2 kinetic hover-reveal interaction UI. */
export default function CardRow({ items, columns = 3, shape = 'tall', showBridge = true, phoneSwipe = false, resetKey, noReveal = false }: CardRowProps) {
  const revealCard = noReveal ? undefined : 'card'
  const revealWipe = noReveal ? undefined : 'wipe'
  const list = (
    <ul data-lk-card-row="" data-lk-card-cols={String(columns)} className={`grid gap-x-6 gap-y-12 ${cols[columns]}`}>
      {items.map((item) => {
        const directModal = item.href ? isLiveBookingModalHref(item.href) : false
        const mappedBookUrl = item.href && !directModal ? resolvePropertyBookingUrl(item.href) : null
        const badgeHref = mappedBookUrl ?? item.href

        if (!item.photo) {
          return (
            <li key={item.key} data-reveal={revealCard} data-lk-card-item="text" className="lk-card flex flex-col">
              {item.meta && <p data-lk-card-meta="" className={`${eyebrowClass} mt-6 text-lake-moss`}>{item.meta}</p>}
              {item.title && (
                <h3 data-lk-card-title="" className={`${h3} ${item.meta ? 'mt-2' : 'mt-5'} text-lake-ink`}>{item.title}</h3>
              )}
              {item.driveTime ? (
                <p data-ba-location-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
                  {item.driveTime}
                </p>
              ) : null}
              {item.body && <p data-lk-card-body="" className="mt-3 text-[15px] leading-[1.6] text-lake-mute md:text-base">{item.body}</p>}
              {showBridge && item.title && typeof item.body === 'string' && item.body.length >= 180 ? <SectionBridge heading={item.title} /> : null}
              {item.href && (
                <a
                  href={item.href}
                  {...externalProps(item.href)}
                  data-lk-card-link=""
                  className="mt-3 inline-flex min-h-[44px] w-fit items-center gap-1.5 text-[15px] font-medium text-lake-ink hover:underline hover:underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  <ModalBookingLabel href={item.href} fallback={item.linkLabel ?? 'Learn more'} variant="book" />
                  {item.title && <span className="sr-only">: {item.title}</span>}
                  <ActionSymbol href={item.href} v2Only className="lk-nudge h-4 w-4 shrink-0" />
                </a>
              )}
            </li>
          )
        }

        const mediaCls = `lk-zoom relative block overflow-hidden rounded-md ${
          shape === 'tall' ? 'aspect-[350/240] md:aspect-[4/5]' : 'aspect-[3/2]'
        }`

        return (
          <li key={item.key} data-reveal={revealCard} data-lk-card-item="photo" className="lk-card flex flex-col">
            {item.href && !directModal ? (
              <a
                href={item.href}
                {...externalProps(item.href)}
                data-reveal={revealWipe}
                data-lk-card-media=""
                tabIndex={-1}
                aria-hidden="true"
                className={mediaCls}
              >
                <Image src={item.photo.src} alt={item.photo.alt} fill loading="lazy" sizes={sizes[columns]} className="object-cover" />
              </a>
            ) : (
              <div data-reveal={revealWipe} data-lk-card-media="" className={mediaCls}>
                <Image src={item.photo.src} alt={item.photo.alt} fill loading="lazy" sizes={sizes[columns]} className="object-cover" />
              </div>
            )}

            <div data-lk-card-content="" className="flex flex-1 flex-col">
              {badgeHref && (
                <span data-ba-v2-only="" data-lk-card-badge="" aria-hidden="true">
                  <ActionSymbol href={badgeHref} className="h-4 w-4 shrink-0" />
                </span>
              )}
              {item.meta && <p data-lk-card-meta="" className={`${eyebrowClass} mt-6 text-lake-moss`}>{item.meta}</p>}
              {item.title && (
                <h3 data-lk-card-title="" className={`${h3} ${item.meta ? 'mt-2' : 'mt-5'} text-lake-ink`}>
                  {item.href && !directModal ? (
                    <a href={item.href} {...externalProps(item.href)} className="hover:underline hover:decoration-lake-line hover:underline-offset-4">
                      {item.title}
                    </a>
                  ) : (
                    item.title
                  )}
                </h3>
              )}
              {item.driveTime ? (
                <p data-ba-location-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
                  {item.driveTime}
                </p>
              ) : null}

              <div data-lk-card-reveal="">
                <div data-lk-card-reveal-inner="">
                  {item.body && <p data-lk-card-body="" className="mt-3 text-[15px] leading-[1.6] text-lake-mute md:text-base">{item.body}</p>}
                  {showBridge && item.title && typeof item.body === 'string' && item.body.length >= 180 ? <SectionBridge heading={item.title} /> : null}
                  {(item.href || mappedBookUrl) && (
                    <div data-lk-card-actions="" className="mt-4 flex flex-wrap items-center gap-3">
                      {mappedBookUrl && (
                        <a
                          href={mappedBookUrl}
                          {...externalProps(mappedBookUrl)}
                          aria-label={item.title ? `Book ${item.title}` : 'Book'}
                          data-ba-v2-only=""
                          data-lk-card-book=""
                          className="ba-cta-gravy inline-flex min-h-[42px] items-center gap-1.5 rounded-[5px] bg-lake-spruce px-5 text-[13px] font-bold uppercase tracking-[0.1em] text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                        >
                          <ModalBookingLabel href={mappedBookUrl} fallback="Book" variant="book" />
                          <ActionSymbol href={mappedBookUrl} className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      )}
                      {item.href && (
                        <a
                          href={item.href}
                          {...externalProps(item.href)}
                          data-lk-card-link=""
                          data-lk-card-book={directModal ? '' : undefined}
                          className={
                            directModal
                              ? 'ba-cta-gravy inline-flex min-h-[44px] w-fit items-center gap-1.5 text-[15px] font-medium text-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'
                              : 'ba-link-gravy inline-flex min-h-[44px] w-fit items-center gap-1.5 text-[15px] font-medium text-lake-ink hover:underline hover:underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce'
                          }
                        >
                          <span className={directModal ? undefined : 'ba-link-text'}>
                            <ModalBookingLabel href={item.href} fallback={item.linkLabel ?? 'Learn more'} variant="book" />
                          </span>
                          {item.title && <span className="sr-only">: {item.title}</span>}
                          <ActionSymbol href={item.href} v2Only className="lk-nudge h-4 w-4 shrink-0" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
  // Phones (v2): more than four cards become one swipe row with the next card peeking.
  return items.length > 4 || (phoneSwipe && items.length > 1) ? (
    <PhoneSwipe count={items.length} label={items.some((i) => i.photo) ? 'cards' : 'items'} resetKey={resetKey}>
      {list}
    </PhoneSwipe>
  ) : (
    list
  )
}
