import Link from 'next/link'

const linkInk = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'
const linkLight = 'underline decoration-white/40 underline-offset-4 hover:decoration-white'

/**
 * One sentence, two editorial links, so a heading section is not a dead end.
 * Anchor text avoids button words (Book, View, Learn more) so it counts as prose.
 */
export default function SectionBridge({
  heading,
  tone = 'ink',
}: {
  heading?: string
  /** light: on a photo. closing: paper on phones, white on the desktop photo. */
  tone?: 'ink' | 'light' | 'closing'
}) {
  const name = (heading ?? '').trim()
  if (!name) return null
  const link = tone === 'light' ? linkLight : tone === 'closing' ? `${linkInk} md:text-white md:decoration-white/40` : linkInk
  const cls = tone === 'light'
    ? 'mt-4 max-w-[540px] text-[15px] leading-[1.55] text-white/85'
    : tone === 'closing'
      ? 'mt-4 max-w-[680px] text-left text-[15px] leading-[1.65] text-lake-mute md:text-white/90'
      : 'mt-4 max-w-[680px] text-[15px] leading-[1.65] text-lake-mute'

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
