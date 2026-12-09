'use client'

import Image from 'next/image'
import Link from 'next/link'
import CollectionDialog, { ArrowRight, PinIcon, dialogGold, dialogLabel } from './CollectionDialog'

const statLabel = (key: string) => key.replace(/([A-Z])/g, ' $1')

function Stats({ stats }: { stats: Record<string, string | undefined> }) {
  const entries = Object.entries(stats).filter((e): e is [string, string] => e[1] !== undefined)
  return (
    <dl className="grid border-y border-lake-line" style={{ gridTemplateColumns: `repeat(${entries.length}, minmax(0, 1fr))` }}>
      {entries.map(([key, value], i) => (
        <div key={key} className={`px-3 py-3 first:pl-0 ${i > 0 ? 'border-l border-lake-line' : ''}`}>
          <dd className="font-lake-serif text-[19px] font-medium leading-tight text-lake-spruce sm:text-[21px]">{value}</dd>
          <dt className={`mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-lake-mute`}>{statLabel(key)}</dt>
        </div>
      ))}
    </dl>
  )
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-2 text-[14px] text-lake-ink">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-[#c9a227]" />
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

/** The "By State" dialog in the collection design. Same content as before. */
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
          <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-white p-1.5 sm:h-16 sm:w-16">
            <Image src={state.logo} alt={`${state.name} mark`} width={56} height={56} className="h-full w-full object-contain" />
          </div>
        ) : null
      }
    >
      <ul className="divide-y divide-lake-line">
        {state.properties.map((p) => (
          <li key={p.name} className="grid gap-5 px-5 py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-8 sm:px-10 sm:py-8">
            <Link href={p.href} onClick={onClose} tabIndex={-1} aria-hidden="true" className="group relative block aspect-[16/10] overflow-hidden bg-lake-tint sm:aspect-[4/3]">
              <Image src={p.image} alt={p.name} fill sizes="(min-width: 640px) 400px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </Link>
            <div className="flex min-w-0 flex-col">
              <p className={`${dialogLabel} text-lake-ember`}>{p.tagline}</p>
              <h4 className="mt-2 font-lake-serif text-[22px] font-medium leading-tight tracking-[-0.01em] text-lake-ink sm:text-[26px]">{p.name}</h4>
              <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-lake-mute">
                <PinIcon className="h-4 w-4 shrink-0 text-lake-moss" />
                {p.location}
              </p>
              <div className="mt-4">
                <Stats stats={p.stats} />
              </div>
              <div className="mt-4">
                <Tags items={p.activities} />
              </div>
              <div className="mt-6 sm:mt-auto sm:pt-6">
                <Link href={p.href} onClick={onClose} className={`${dialogGold} w-full sm:w-auto`}>
                  View Details
                  <ArrowRight />
                </Link>
              </div>
            </div>
          </li>
        ))}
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

/** The property quick view in the collection design. Same content as before. */
export function QuickViewDialog({ place, onClose }: { place: QuickViewEntry; onClose: () => void }) {
  return (
    <CollectionDialog onClose={onClose} label={place.tagline} title={place.name} width="max-w-4xl">
      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative aspect-[16/10] bg-lake-tint sm:aspect-auto sm:min-h-[420px]">
          <Image src={place.image} alt={place.name} fill sizes="(min-width: 640px) 448px, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col px-5 py-6 sm:px-9 sm:py-8">
          <p className="flex items-center gap-1.5 text-[14px] text-lake-mute">
            <PinIcon className="h-4 w-4 shrink-0 text-lake-moss" />
            {place.location}
          </p>
          <p className="mt-3 text-[16px] leading-relaxed text-lake-ink">{place.description}</p>
          <div className="mt-5">
            <Tags items={place.features} />
          </div>
          <div className="mt-5">
            <Stats stats={place.stats} />
          </div>
          <div className="mt-6 sm:mt-auto sm:pt-6">
            <Link href={`/${place.slug}`} onClick={onClose} className={`${dialogGold} w-full`}>
              Go to Property
              <ArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </CollectionDialog>
  )
}
