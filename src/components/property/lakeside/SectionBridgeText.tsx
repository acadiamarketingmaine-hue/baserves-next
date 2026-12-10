'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useBaV2 } from '@/lib/ba-preview'

const linkInk = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'
const linkLight = 'underline decoration-white/40 underline-offset-4 hover:decoration-white'

type Tone = 'ink' | 'light' | 'closing' | 'lead'

/**
 * v2 lines: written to stand on their own under any heading, one or two
 * plain-word links each, same destinations as the original sentences.
 */
const V2_LINES: Array<(link: string) => ReactNode> = [
  (link) => (
    <>
      We have operated public parks, campgrounds and rest areas since 2001, and{' '}
      <Link href="/about" className={link}>
        our story
      </Link>{' '}
      explains how our crews care for each one.
    </>
  ),
  (link) => (
    <>
      Our{' '}
      <Link href="/experiences" className={link}>
        recreation directory
      </Link>{' '}
      lists every park, forest and campground we operate, all in one place.
    </>
  ),
  (link) => (
    <>
      Every site we manage is also grouped by state, so the{' '}
      <Link href="/states" className={link}>
        state pages
      </Link>{' '}
      make it easy to see what is close to you.
    </>
  ),
  (link) => (
    <>
      Across our parks, the{' '}
      <Link href="/experiences/categories" className={link}>
        activity guides
      </Link>{' '}
      show what guests come for, from fishing and hiking to paddling and cabin stays.
    </>
  ),
  (link) => (
    <>
      You can see the rest of our portfolio through the{' '}
      <Link href="/states" className={link}>
        parks in each state
      </Link>{' '}
      or the complete{' '}
      <Link href="/experiences" className={link}>
        list of destinations
      </Link>
      .
    </>
  ),
]

function classesFor(tone: Tone) {
  const link = tone === 'light' ? linkLight : tone === 'closing' ? `${linkInk} md:text-white md:decoration-white/40` : linkInk
  const cls = tone === 'light'
    ? 'mt-4 max-w-[540px] text-[15px] leading-[1.55] text-white/85'
    : tone === 'closing'
      ? 'mt-4 max-w-[680px] text-left text-[15px] leading-[1.65] text-lake-mute md:text-white/90'
      : tone === 'lead'
        ? 'mt-4 max-w-[680px] text-[16px] leading-[1.65] text-lake-mute md:text-[18px]'
        : 'mt-4 max-w-[680px] text-[15px] leading-[1.65] text-lake-mute'
  return { link, cls }
}

export default function SectionBridgeText({
  heading,
  tone,
  slot,
  v2Hidden = false,
  v2Only = false,
}: {
  heading: string
  tone: Tone
  /** Position of this bridge on the page (0, 1, 2, ...). */
  slot: number
  /** v2 prints this line elsewhere (the hero line moves to the intro). */
  v2Hidden?: boolean
  /** Only the v2 line; the previous design shows nothing here. */
  v2Only?: boolean
}) {
  const v2 = useBaV2()
  const { link, cls } = classesFor(tone)

  if (v2 && v2Hidden) return null
  if (!v2 && v2Only) return null

  if (v2) {
    // Every other section only, and each line once per page, so no sentence
    // ever repeats on the same page.
    if (slot % 2 !== 0) return null
    const line = V2_LINES[slot / 2]
    if (!line) return null
    return <p className={cls}>{line(link)}</p>
  }

  const name = heading
  if (name.endsWith('?')) {
    return (
      <p className={cls}>
        The same question comes up at the other parks in the{' '}
        <Link href="/experiences" className={link}>
          recreation directory
        </Link>{' '}
        and on the{' '}
        <Link href="/states" className={link}>
          state hubs
        </Link>
        .
      </p>
    )
  }

  const label = name.length > 52 ? 'This section' : name
  const variant = name.length % 2
  return (
    <p className={cls}>
      {variant === 0 ? (
        <>
          {label} is part of the{' '}
          <Link href="/experiences" className={link}>
            recreation directory
          </Link>
          . The{' '}
          <Link href="/states" className={link}>
            state hubs
          </Link>{' '}
          group the rest of the parks.
        </>
      ) : (
        <>
          {label} lines up with the{' '}
          <Link href="/experiences/categories" className={link}>
            activity categories
          </Link>{' '}
          and with{' '}
          <Link href="/about" className={link}>
            how BA Services runs these sites
          </Link>
          .
        </>
      )}
    </p>
  )
}
