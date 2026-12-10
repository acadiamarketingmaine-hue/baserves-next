import { cache } from 'react'
import SectionBridgeText from './SectionBridgeText'

/**
 * One counter per page render (React cache is scoped to a single server
 * request), so each bridge on a page knows its position. The v2 design uses
 * that position to show a bridge on every other section only and to rotate
 * its sentence, so two neighbouring bridges never read the same.
 */
const pageBridgeCounter = cache(() => ({ n: 0 }))

/**
 * A short editorial line with links, so a heading section is not a dead end.
 * Anchor text avoids button words (Book, View, Learn more) so it counts as prose.
 * The previous design (?v=1) keeps its original sentence under every heading.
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
  const slot = pageBridgeCounter().n++
  return <SectionBridgeText heading={name} tone={tone} slot={slot} />
}
