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
 * The property hero's bridge in v2 (the company line, slot 0) is held back so
 * the phone hero stays H1 + one line + buttons, and IntroFacts (the first
 * section under the hero) prints it instead, word for word with its link.
 * Same request scope as the counter.
 */
const heroBridgeCarry = cache(() => ({ pending: false }))

/**
 * A short editorial line with links, so a heading section is not a dead end.
 * Anchor text avoids button words (Book, View, Learn more) so it counts as prose.
 * The previous design (?v=1) keeps its original sentence under every heading.
 */
export default function SectionBridge({
  heading,
  tone = 'ink',
  carryToIntro = false,
}: {
  heading?: string
  /** light: on a photo. closing: paper on phones, white on the desktop photo. */
  tone?: 'ink' | 'light' | 'closing'
  /** Hero only: in v2, hand this line to the IntroFacts section below. */
  carryToIntro?: boolean
}) {
  const name = (heading ?? '').trim()
  if (!name) return null
  const slot = pageBridgeCounter().n++
  if (carryToIntro && slot === 0) {
    heroBridgeCarry().pending = true
    return <SectionBridgeText heading={name} tone={tone} slot={slot} v2Hidden />
  }
  return <SectionBridgeText heading={name} tone={tone} slot={slot} />
}

/**
 * Prints the hero's held-back company line (v2 only) at the top of the first
 * section under the hero. Renders nothing when the hero kept its own line.
 */
export function HeroBridgeCarry() {
  const carry = heroBridgeCarry()
  if (!carry.pending) return null
  carry.pending = false
  return <SectionBridgeText heading="carried" tone="ink" slot={0} v2Only />
}
