import Image from 'next/image'
import type { ReactNode } from 'react'
import type { Cta, Photo } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { externalProps, frame, pillLight, pillPrimary } from '@/components/property/lakeside'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'

/*
 * The section pieces for the Allegheny National Forest page and its Day Use
 * Pass page. The order and layout follow the pattern of a concession's home
 * page and its pass page: a hero with one centred headline and one button, a
 * centred intro, two-column tiles, an angled panel beside a photo, a full-width
 * photo, a card set on a photo, a dark jump-nav band, then ruled sections with
 * photo rows. Words, photos and colours are ours.
 */

const h2c = 'font-lake-serif text-[34px] leading-[1.08] tracking-[-0.01em] text-lake-ink md:text-[48px]'
const copy = 'text-[16px] leading-[1.7] text-lake-mute md:text-[17px]'

/**
 * A photo that fills its (relative) parent. Photos served from this site's own
 * files carry a srcSet, so the browser picks the width that is sharp at its
 * size and pixel density; any other photo goes through next/image.
 */
function Pic({ photo, sizes, priority = false, className = 'object-cover' }: { photo: Photo; sizes: string; priority?: boolean; className?: string }) {
  if (photo.srcSet) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes={sizes}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    )
  }
  return <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={className} />
}

function Button({ cta, light = false, className = '' }: { cta: Cta; light?: boolean; className?: string }) {
  const isHash = cta.url.startsWith('#')
  return (
    <a href={cta.url} {...(isHash ? {} : externalProps(cta.url))} className={`${light ? pillLight : pillPrimary} ${className}`}>
      <ModalBookingLabel href={cta.url} fallback={cta.label} variant="book-now" />
      <ActionSymbol href={cta.url} v2Only className="h-4 w-4 shrink-0" />
    </a>
  )
}

/** Full-bleed photo, one centred headline, one button. `compact` is the inner-page hero (no button). */
export function CenterHero({ photo, title, cta, compact = false }: { photo: Photo; title: string; cta?: Cta; compact?: boolean }) {
  return (
    <section
      data-lk-hero-section=""
      className={`relative isolate flex items-center justify-center overflow-hidden bg-lake-spruce px-5 pb-12 pt-28 text-center text-white ${
        compact ? 'min-h-[360px] md:min-h-[420px]' : 'min-h-[560px] md:min-h-[680px]'
      }`}
    >
      <div data-lk-hero-img="" className="absolute inset-0 -z-10">
        {/* On a phone the hero is taller than it is wide and the photo fills its height, so ask for the width that height needs. */}
        <Pic photo={photo} sizes={compact ? '(max-width: 767px) 560px, 100vw' : '(max-width: 767px) 860px, 100vw'} priority />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/45" />
      <div className="mx-auto max-w-[920px]">
        <h1
          data-lk-hero=""
          data-lk-hero-title=""
          className="font-lake-serif text-[44px] leading-[1.02] tracking-[-0.015em] [text-wrap:balance] md:text-[76px] lg:text-[88px]"
        >
          {title}
        </h1>
        {cta && (
          <div data-lk-hero="" className="mt-8 flex justify-center">
            <Button cta={cta} light />
          </div>
        )}
      </div>
    </section>
  )
}

/** Centred heading over a narrow, left-aligned text column, with an optional centred button. */
export function CenterIntro({
  id,
  heading,
  paragraphs = [],
  cta,
  children,
  centerText = false,
}: {
  id?: string
  heading: string
  paragraphs?: string[]
  cta?: Cta
  children?: ReactNode
  /** Centre the paragraphs too (a short single line under the heading). */
  centerText?: boolean
}) {
  return (
    <section id={id} className="scroll-mt-24 py-14 md:py-20">
      <div className={frame}>
        <div data-reveal="up" className="mx-auto max-w-[720px]">
          <h2 className={`${h2c} text-center [text-wrap:balance]`}>{heading}</h2>
          <div className="mt-8 space-y-5 md:mt-10">
            {paragraphs.map((p) => (
              <p key={p} className={`${copy} ${centerText ? 'text-center' : ''}`}>
                {p}
              </p>
            ))}
          </div>
          {children}
          {cta && (
            <div className="mt-8 flex justify-center">
              <Button cta={cta} className="w-full sm:w-auto" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export interface Tile {
  key: string
  title: string
  body: string
  photo: Photo & { width?: number; height?: number }
  cta: Cta
  /** Serve the photo from this site's own files (the pass art is not on Cloudflare Images). */
  own?: boolean
}

/** A centred heading, then two-column tiles: photo on top, a card with a title, a line and a button. */
export function TileGrid({ id, heading, tiles }: { id?: string; heading: string; tiles: Tile[] }) {
  return (
    <section id={id} className="scroll-mt-24 bg-lake-tint py-14 md:py-20">
      <div className={frame}>
        <h2 data-reveal="up" className={`${h2c} mb-8 text-center md:mb-12`}>
          {heading}
        </h2>
        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          {tiles.map((t) => (
            <article key={t.key} data-reveal="card" data-ba-tile-card="" className="ba-kinetic-card ba-kinetic-card--tile group flex flex-col overflow-hidden rounded-[6px] border border-[#d6dfd9] border-t-[3px] border-t-[#163822] bg-white shadow-[0_10px_28px_rgba(12,26,18,0.06)]">
              <div className="ba-kinetic-media relative aspect-[16/9] w-full overflow-hidden bg-lake-paper">
                {t.own ? (
                  // The pass art is only 480px wide, so it is shown no larger than that.
                  <div className="relative mx-auto h-full w-full max-w-[480px]">
                    <Image src={t.photo.src} alt={t.photo.alt} fill unoptimized sizes="480px" className="object-contain" />
                  </div>
                ) : (
                  <Pic photo={t.photo} sizes="(min-width: 768px) 50vw, 100vw" />
                )}
              </div>
              <div className="ba-kinetic-body relative flex flex-1 flex-col items-center px-6 py-8 text-center md:px-10">
                <span data-ba-v2-only="" aria-hidden="true" className="ba-kinetic-badge ba-kinetic-badge--forest">
                  <ActionSymbol href={t.cta.url} className="h-4 w-4 shrink-0" />
                </span>
                <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{t.title}</h3>
                <div className="ba-kinetic-reveal w-full">
                  <div className="ba-kinetic-reveal-inner flex flex-col items-center">
                    <p className={`${copy} mt-3 max-w-[440px]`}>{t.body}</p>
                    <div className="mt-auto pt-6">
                      <Button cta={t.cta} />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/** A dark panel with a heading, a short text and a button, set against a photo; stacks on phones. */
export function AnglePanel({ heading, text, items, cta, photo }: { heading: string; text: string; items?: string[]; cta: Cta; photo: Photo }) {
  return (
    <section id="things-to-do" className="relative scroll-mt-16 overflow-hidden bg-lake-spruce text-white lg:grid lg:min-h-[520px] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div data-reveal="up" className="relative z-10 flex flex-col justify-center px-5 py-14 md:px-12 lg:py-20 lg:pl-24 lg:pr-16">
        <h2 className="font-lake-serif text-[34px] leading-[1.08] md:text-[46px]">{heading}</h2>
        <p className="mt-5 max-w-[520px] text-[16px] leading-[1.7] text-white/90 md:text-[17px]">{text}</p>
        {items && items.length > 0 && (
          <ul className="mt-5 flex max-w-[520px] flex-wrap gap-2">
            {items.map((i) => (
              <li key={i} className="rounded-full border border-white/40 px-3.5 py-1.5 text-[13px] text-white/95">
                {i}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8">
          <Button cta={cta} light className="w-full sm:w-auto" />
        </div>
      </div>
      <div className="relative aspect-[4/3] w-full lg:aspect-auto lg:[clip-path:polygon(12%_0,100%_0,100%_100%,0_100%)]">
        <Pic photo={photo} sizes="(min-width: 1024px) 55vw, 100vw" />
      </div>
    </section>
  )
}

/** One photo across the full width. */
export function FullImage({ photo }: { photo: Photo }) {
  return (
    <div data-reveal="fade" className="relative aspect-[3/2] w-full md:aspect-[16/7]">
      <Pic photo={photo} sizes="100vw" />
    </div>
  )
}

/** A paper card with a heading, a paragraph and a button, set on a photo; the card drops below it on phones. */
export function CardOnPhoto({ heading, text, cta, photo }: { heading: string; text: string; cta: Cta; photo: Photo }) {
  return (
    <section className="relative isolate md:flex md:min-h-[560px] md:items-center md:justify-end md:px-12 lg:px-24">
      <div className="relative aspect-[3/2] w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto">
        <Pic photo={photo} sizes="100vw" />
      </div>
      <div data-reveal="up" className="bg-lake-tint px-5 py-12 md:my-16 md:max-w-[520px] md:rounded-md md:px-12 md:py-14 md:shadow-[0_20px_60px_-24px_rgba(0,0,0,0.5)]">
        <h2 className="font-lake-serif text-[32px] leading-[1.1] text-lake-ink md:text-[40px]">{heading}</h2>
        <p className={`${copy} mt-5`}>{text}</p>
        <div className="mt-8">
          <Button cta={cta} className="w-full sm:w-auto" />
        </div>
      </div>
    </section>
  )
}

/** The dark band of jump links under the intro. Scrolls sideways on phones. */
export function SubNav({ links }: { links: { label: string; href: string }[] }) {
  return (
    <nav aria-label="On this page" className="bg-lake-spruce text-white">
      <div className={`${frame} flex items-center gap-8 overflow-x-auto whitespace-nowrap py-1 md:justify-center md:gap-12`}>
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="inline-flex min-h-[48px] items-center text-[13px] font-medium uppercase tracking-[0.12em] text-white/90 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  )
}

export interface Row {
  key: string
  title: string
  meta?: string
  body: string
  photo?: Photo
  cta?: Cta
}

/** A centred heading between two hairlines, then rows: photo on the left, text and a button on the right. */
/**
 * Phones (v2) only, optional: `phone="swipe"` turns the rows into one swipe
 * row with the next entry peeking; `phone={{ visible, noun }}` shows that many
 * rows, then "Show all". `phonePhoto` opens the section with a real photo.
 * Without these props, and at 768px and up, the section renders as before.
 */
export function RowEntry({
  row: r,
  driveTime,
  noReveal = false,
}: {
  row: Row
  driveTime?: string | null
  noReveal?: boolean
}) {
  return (
    <article
      data-reveal={noReveal ? undefined : 'card'}
      data-ba-row-entry=""
      className={`grid items-center gap-6 md:gap-10 ${r.photo ? 'md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]' : 'mx-auto max-w-[760px]'}`}
    >
      {r.photo && (
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-md">
          <Pic photo={r.photo} sizes="(min-width: 768px) 42vw, 100vw" />
        </div>
      )}
      <div>
        {r.meta && <p className="text-xs font-medium uppercase tracking-[0.18em] text-lake-ember">{r.meta}</p>}
        <h3 className="mt-2 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[32px]">{r.title}</h3>
        {driveTime ? (
          <p data-ba-location-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
            {driveTime}
          </p>
        ) : null}
        <p className={`${copy} mt-3`}>{r.body}</p>
        {r.cta && (
          <div className="mt-5">
            <Button cta={r.cta} />
          </div>
        )}
      </div>
    </article>
  )
}

export function RowSection({
  id,
  heading,
  intro,
  rows,
  tinted = false,
  phone,
  phonePhoto,
  customList,
}: {
  id: string
  heading: string
  intro?: string
  rows: Row[]
  tinted?: boolean
  phone?: 'swipe' | { visible: number; noun: string }
  phonePhoto?: Photo
  /** Optional custom list renderer (e.g. searchable forest row listing). */
  customList?: ReactNode
}) {
  const list = phone ? (
    <ul role="list" data-ba-row-list="" className="space-y-10 md:space-y-14">
      {rows.map((r) => (
        <li key={r.key}><RowEntry row={r} /></li>
      ))}
    </ul>
  ) : null
  return (
    <section id={id} data-ba-row-section={phone ? '' : undefined} className={`scroll-mt-16 py-14 md:py-20 ${tinted ? 'bg-lake-tint' : ''}`}>
      <div className={frame}>
        {phonePhoto && <PhoneLeadPhoto photo={phonePhoto} />}
        <div data-reveal="up" className="mb-10 flex items-center gap-5 md:mb-14">
          <span aria-hidden="true" className="h-px flex-1 bg-lake-line" />
          <h2 className="text-center font-lake-serif text-[28px] leading-[1.1] text-lake-ink md:text-[38px]">{heading}</h2>
          <span aria-hidden="true" className="h-px flex-1 bg-lake-line" />
        </div>
        {intro && <p className={`${copy} mx-auto -mt-4 mb-10 max-w-[680px] text-center md:-mt-6 md:mb-14`}>{intro}</p>}
        {customList ? (
          customList
        ) : phone === 'swipe' ? (
          <PhoneSwipe count={rows.length} label={heading}>
            {list}
          </PhoneSwipe>
        ) : phone ? (
          <ShowAllList total={rows.length} visible={phone.visible} noun={phone.noun}>
            {list}
          </ShowAllList>
        ) : (
          <div className="space-y-10 md:space-y-14">
            {rows.map((r) => (
              <RowEntry key={r.key} row={r} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/** Photos in a grid: pairs, with every third one full width on phones. */
export function PhotoMosaic({ photos }: { photos: Photo[] }) {
  return (
    <section aria-label="Photos of the Allegheny National Forest" className="grid grid-cols-2 gap-1 md:grid-cols-3">
      {photos.map((p, i) => (
        <div key={p.src} className={`relative overflow-hidden ${i % 3 === 2 ? 'col-span-2 aspect-[3/2] md:col-span-1 md:aspect-[4/3]' : 'aspect-[4/3]'}`}>
          <Pic photo={p} sizes={i % 3 === 2 ? '(min-width: 768px) 34vw, 100vw' : '(min-width: 768px) 34vw, 50vw'} />
        </div>
      ))}
    </section>
  )
}

/**
 * The site-wide cookie banner's buttons and link are 36px and 15px tall. On the
 * Allegheny pages (and only there, because this style is only in their markup)
 * they are raised to 44px tap targets.
 */
export function WidgetTapTargets() {
  return (
    <style>{`
      .psw-cookie .psw-ui { min-height: 44px; }
      .psw-cookie a { display: inline-block; padding: 14px 2px; margin: -14px 0; }
    `}</style>
  )
}

/**
 * The credit line for the real photographs on a page: who made each one, the
 * license, and where it came from. It is part of the page, not hidden.
 */
export function PhotoCreditLine({ credits }: { credits: { what: string; by: string; license: string; source: string }[] }) {
  return (
    <section aria-label="Photo credits" className="bg-white py-8">
      <div className={frame}>
        <p className="mx-auto max-w-[920px] text-center text-[12px] leading-[1.7] text-lake-mute">
          <span className="font-medium text-lake-ink">Photo credits.</span>{' '}
          {credits.map((c, i) => (
            <span key={c.source}>
              {i > 0 && ' '}
              <a href={c.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-lake-ink">
                {c.what}
              </a>
              : {c.by}, {c.license}.
            </span>
          ))}{' '}
          Photos from Wikimedia Commons.
        </p>
      </div>
    </section>
  )
}
