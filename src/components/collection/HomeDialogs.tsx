'use client'

import Image from 'next/image'
import Link from 'next/link'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import ModalPhotoSlideshow from '@/components/ui/ModalPhotoSlideshow'
import { getParkGalleryByPath } from '@/lib/park-galleries'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import CollectionDialog, { PinIcon, dialogLabel } from './CollectionDialog'

const statLabel = (key: string) => key.replace(/([A-Z])/g, ' $1')

function Stats({ stats }: { stats: Record<string, string | undefined> }) {
  const entries = Object.entries(stats).filter((e): e is [string, string] => e[1] !== undefined)
  if (!entries.length) return null
  return (
    <dl
      className="grid overflow-hidden rounded-[6px] border border-[#d6dfd9] bg-[#f8faf9]"
      style={{ gridTemplateColumns: `repeat(${entries.length}, minmax(0, 1fr))` }}
    >
      {entries.map(([key, value], i) => (
        <div key={key} className={`px-3.5 py-3 ${i > 0 ? 'border-l border-[#d6dfd9]' : ''}`}>
          <dd className="ba-poster-display text-[19px] font-extrabold leading-tight text-[#163822] sm:text-[22px]">
            {value}
          </dd>
          <dt className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.11em] text-[#4b564f]">
            {statLabel(key)}
          </dt>
        </div>
      ))}
    </dl>
  )
}

function Tags({ items }: { items: string[] }) {
  if (!items.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((t) => (
        <li
          key={t}
          className="inline-flex items-center rounded-[4px] border border-[#d6dfd9] bg-[#f4f7f5] px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#163822]"
        >
          {t}
        </li>
      ))}
    </ul>
  )
}

type StateProperty = {
  name: string
  tagline: string
  location: string
  stats: Record<string, string | undefined>
  activities: string[]
  href: string
  image: string
}

export type StateEntry = {
  name: string
  icon: string
  heading: string
  logo?: string
  properties: StateProperty[]
}

/** The "By State" dialog updated to BA Services v2 rounded modal styling with live Book Now CTAs. */
export function StateDialog({ state, onClose }: { state: StateEntry; onClose: () => void }) {
  const many = state.properties.length > 1
  return (
    <CollectionDialog
      onClose={onClose}
      label={many ? `${state.properties.length} places in ${state.name}` : `BA Services in ${state.name}`}
      title={state.name}
      subtitle={state.heading}
      mark={<Image src={state.icon} alt={state.name} fill sizes="56px" className="object-contain brightness-0 invert opacity-85" />}
      aside={
        state.logo && state.logo !== state.icon && !state.logo.includes('michigan-dnr') ? (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[6px] bg-white p-1.5 sm:h-16 sm:w-16">
            <Image src={state.logo} alt={`${state.name} mark`} width={56} height={56} className="h-full w-full object-contain" />
          </div>
        ) : null
      }
    >
      <ul className="divide-y divide-[#e5eae7]">
        {state.properties.map((p) => {
          const bookingUrl = resolvePropertyBookingUrl(p.href)
          return (
            <li
              key={p.name}
              className="grid gap-5 px-5 py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8 sm:px-8 sm:py-7"
            >
              <div className="w-full">
                <ModalPhotoSlideshow
                  slides={getParkGalleryByPath(p.href, p.image)}
                  title={p.name}
                  aspectClassName="aspect-[16/10] sm:aspect-[4/3]"
                  roundedClassName="rounded-[6px]"
                  showThumbnails={false}
                />
              </div>
              <div className="flex min-w-0 flex-col">
                <p className={`${dialogLabel} text-[#163822]`}>{p.tagline}</p>
                <h4 className="ba-poster-display mt-1.5 text-[20px] font-extrabold uppercase leading-[1.18] tracking-[0.01em] text-[#162b1d] sm:text-[23px]">
                  <Link href={p.href} onClick={onClose} className="transition-colors hover:text-[#163822]">
                    {p.name}
                  </Link>
                </h4>
                <p className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-[#4b564f]">
                  <PinIcon className="h-4 w-4 shrink-0 text-[#163822]" />
                  {p.location}
                </p>
                <div className="mt-4">
                  <Stats stats={p.stats} />
                </div>
                <div className="mt-4">
                  <Tags items={p.activities} />
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-auto sm:pt-6">
                  {bookingUrl && (
                    <a
                      href={bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onClose()}
                      aria-label={`Book ${p.name}`}
                      className="ba-cta-gravy inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[5px] bg-[#163822] px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#1f4e30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] sm:flex-initial"
                    >
                      <ModalBookingLabel href={bookingUrl} fallback="Book Now" variant="book-now" />
                      <ActionSymbol href={bookingUrl} className="h-4 w-4 shrink-0" />
                    </a>
                  )}
                  <Link
                    href={p.href}
                    onClick={onClose}
                    className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[5px] px-5 text-[13px] font-bold uppercase tracking-[0.09em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] sm:flex-initial ${
                      bookingUrl
                        ? 'border border-[#163822]/35 bg-white text-[#163822] hover:border-[#163822] hover:bg-[#f4f7f5]'
                        : 'bg-[#c9a227] text-[#132218] hover:bg-[#dcb83a]'
                    }`}
                  >
                    <span>Explore Property</span>
                    <ActionSymbol href={p.href} className="h-4 w-4 shrink-0" />
                  </Link>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </CollectionDialog>
  )
}

export type QuickViewEntry = {
  name: string
  tagline: string
  description: string
  location: string
  features: string[]
  stats: Record<string, string | undefined>
  image: string
  slug: string
}

/** The property quick view dialog updated to BA Services v2 rounded modal styling with live Book Now CTA. */
export function QuickViewDialog({ place, onClose }: { place: QuickViewEntry; onClose: () => void }) {
  const parkHref = `/${place.slug.replace(/^\//, '')}`
  const bookingUrl = resolvePropertyBookingUrl(parkHref)

  return (
    <CollectionDialog onClose={onClose} label={place.tagline} title={place.name} width="max-w-4xl">
      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <div className="flex flex-col justify-center bg-[#f4f7f5] p-4 sm:p-5">
          <ModalPhotoSlideshow
            slides={getParkGalleryByPath(parkHref, place.image)}
            title={place.name}
            aspectClassName="aspect-[16/10] sm:aspect-[4/3]"
            roundedClassName="rounded-[8px]"
          />
        </div>
        <div className="flex flex-col px-5 py-6 sm:px-8 sm:py-7">
          <p className="flex items-center gap-1.5 text-[13.5px] font-semibold uppercase tracking-[0.08em] text-[#163822]">
            <PinIcon className="h-4 w-4 shrink-0 text-[#163822]" />
            {place.location}
          </p>
          <p className="mt-3 text-[15.5px] leading-[1.65] text-[#2c332e]">{place.description}</p>
          <div className="mt-5">
            <Tags items={place.features} />
          </div>
          <div className="mt-5">
            <Stats stats={place.stats} />
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:mt-auto sm:flex-row sm:items-center sm:pt-6">
            {bookingUrl && (
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onClose()}
                aria-label={`Book ${place.name}`}
                className="ba-cta-gravy inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[5px] bg-[#163822] px-6 text-[13px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#1f4e30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
              >
                <ModalBookingLabel href={bookingUrl} fallback="Book Now" variant="book-now" />
                <ActionSymbol href={bookingUrl} className="h-4 w-4 shrink-0" />
              </a>
            )}
            <Link
              href={parkHref}
              onClick={onClose}
              className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[5px] px-5 text-[13px] font-bold uppercase tracking-[0.09em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] ${
                bookingUrl
                  ? 'border border-[#163822]/35 bg-white text-[#163822] hover:border-[#163822] hover:bg-[#f4f7f5]'
                  : 'bg-[#c9a227] text-[#132218] hover:bg-[#dcb83a]'
              }`}
            >
              <span>Explore Property</span>
              <ActionSymbol href={parkHref} className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </CollectionDialog>
  )
}
