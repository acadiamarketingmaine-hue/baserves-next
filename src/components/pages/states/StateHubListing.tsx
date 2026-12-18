'use client'

import { useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { eyebrow as eyebrowClass, h3 } from '@/components/property/lakeside'
import { useBaV2 } from '@/lib/ba-preview'
import { PlaceListing, type EnrichedPlaceItem, type PlaceCardInput } from '@/components/listing'
import { normalizePlaceHref } from '@/lib/place-directory'

export interface StateHubCard {
  name: string
  meta: string
  description: string
  image: string
  imageAlt: string
  href: string
  book: Cta
  season?: string
}

export interface StateHubListingProps {
  stateSlug: string
  stateName: string
  cards: readonly StateHubCard[]
}

export default function StateHubListing({ stateSlug, stateName, cards }: StateHubListingProps) {
  const v2 = useBaV2()
  const seasonByHref = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of cards) {
      if (c.season) map.set(normalizePlaceHref(c.href), c.season)
    }
    return map
  }, [cards])

  const items = useMemo<PlaceCardInput[]>(
    () =>
      cards.map((card) => ({
        key: card.href,
        href: card.href,
        title: card.name,
        meta: card.meta,
        body: card.description,
        photo: { src: card.image, alt: card.imageAlt },
        book: card.book,
        ...(card.season ? { extraSearchText: [card.season] } : {}),
      })),
    [cards],
  )

  const preset = useMemo(() => ({ state: stateSlug }), [stateSlug])

  const renderCard = (entry: EnrichedPlaceItem, driveTime: string | null) => {
    const { card } = entry
    const hasRealBooking = card.book.kind === 'booking' && Boolean(card.book.url) && card.book.url !== card.href
    const season = seasonByHref.get(normalizePlaceHref(card.href))

    return (
      <li key={card.key ?? card.href} data-ba-state-card="" className="lk-card flex flex-col">
        <Link
          href={card.href}
          data-ba-state-media=""
          className="lk-zoom relative block aspect-[3/2] overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
        >
          <Image
            src={card.photo.src}
            alt={card.photo.alt}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
            className="object-cover"
          />
        </Link>
        <div data-ba-state-content="" className="flex flex-1 flex-col">
          <span data-ba-v2-only="" data-ba-state-badge="" aria-hidden="true">
            <ActionSymbol href={hasRealBooking ? card.book.url : card.href} className="h-4 w-4 shrink-0" />
          </span>
          {card.meta ? (
            <p data-ba-state-meta="" className={`${eyebrowClass} mt-5 text-lake-moss`}>{card.meta}</p>
          ) : null}
          <h3 data-ba-state-card-title="" className={`${h3} mt-2 text-[24px] text-lake-ink md:text-[26px]`}>
            <Link
              href={card.href}
              className="hover:underline hover:decoration-lake-line hover:underline-offset-4"
            >
              {card.title}
            </Link>
          </h3>
          {driveTime ? (
            <p data-ba-location-drive-time="" className="mt-1.5 text-[13px] font-semibold text-[#163822]">
              {driveTime}
            </p>
          ) : null}
          <div data-ba-state-reveal="">
            <div data-ba-state-reveal-inner="">
              {card.body ? (
                <p data-ba-state-card-body="" className="mt-2.5 text-[15px] leading-[1.6] text-lake-mute">
                  {card.body}
                </p>
              ) : null}
              {season ? (
                <p className="mt-2 text-[13.5px] leading-[1.45] text-lake-mute">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-lake-moss">
                    Season
                  </span>{' '}
                  {season}
                </p>
              ) : null}
              <div data-ba-state-card-actions="" className="mt-4 flex flex-wrap items-center gap-3 pt-1">
                {hasRealBooking && (
                  <a
                    href={card.book.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Book ${card.title}`}
                    data-ba-state-reserve=""
                    className="ba-cta-gravy inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lake-spruce px-5 text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                  >
                    <ModalBookingLabel href={card.book.url} fallback="Reserve" variant="book" />
                    <ActionSymbol href={card.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
                  </a>
                )}
                <Link
                  href={card.href}
                  data-ba-state-explore=""
                  className="ba-link-gravy inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                >
                  <span className="ba-link-text">Explore park</span>
                  <ActionSymbol href={card.href} v2Only className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </li>
    )
  }

  return (
    <PlaceListing
      syncUrl
      showCompanyPhone
      includeRestAreas
      preset={preset}
      swipeLabel={`${stateName} parks`}
      gridClassName={
        v2
          ? 'grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3'
          : 'mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:mt-14 md:grid-cols-2 lg:grid-cols-3'
      }
      items={items}
      renderCard={renderCard}
    />
  )
}
