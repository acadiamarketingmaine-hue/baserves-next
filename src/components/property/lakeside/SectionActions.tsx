import type { Cta } from '@/content'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { externalProps, pillGhost, pillPrimary, textLink } from './styles'

export interface SectionActionsProps {
  /** The one primary action for this section — spruce, rounded-full. */
  primary: Cta
  /** 0-2 quieter follow-on actions. Every destination must already exist
   * (an existing CTA, a real anchor/tel/maps link) — never invent a URL. */
  secondary?: (Cta & { style?: 'outline' | 'link' })[]
  /** Left-aligns under body copy (default) or centres for a standalone block. */
  align?: 'left' | 'center'
  className?: string
}

/**
 * One primary button plus up to two secondary actions, all ≥44px tall. Drop
 * this at the natural "what next" point in a section — see
 * docs/ux-pass/kit-v2.md for placement guidance (after intro facts, places
 * to stay, groups/events, location, gallery, closing).
 */
export default function SectionActions({ primary, secondary = [], align = 'left', className = '' }: SectionActionsProps) {
  return (
    <div
      data-lk-actions=""
      className={`flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:flex-wrap ${
        align === 'center' ? 'justify-center text-center sm:justify-center' : ''
      } ${className}`}
    >
      <a
        data-lk-action-primary=""
        data-ba-trail-cta="forest"
        href={primary.url}
        aria-label={primary.label.replace(/\s+(on|through)\s+(Recreation\.gov|ReserveAmerica)/i, '')}
        {...externalProps(primary.url)}
        className={pillPrimary}
      >
        <ModalBookingLabel href={primary.url} fallback={primary.label} variant="book-now" />
        <ActionSymbol href={primary.url} v2Only className="h-4 w-4 shrink-0" />
      </a>
      {secondary.slice(0, 2).map((action) =>
        action.style === 'link' ? (
          <a
            key={action.label}
            data-lk-action-link=""
            href={action.url}
            aria-label={action.label.replace(/\s+(on|through)\s+(Recreation\.gov|ReserveAmerica)/i, '')}
            {...externalProps(action.url)}
            className={textLink}
          >
            <ModalBookingLabel href={action.url} fallback={action.label} variant="book" />
            <ActionSymbol href={action.url} v2Only className="h-4 w-4 shrink-0" />
          </a>
        ) : (
          <a
            key={action.label}
            data-lk-action-outline=""
            data-ba-trail-cta="ghost"
            href={action.url}
            aria-label={action.label.replace(/\s+(on|through)\s+(Recreation\.gov|ReserveAmerica)/i, '')}
            {...externalProps(action.url)}
            className={pillGhost}
          >
            <ModalBookingLabel href={action.url} fallback={action.label} variant="book" />
            <ActionSymbol href={action.url} v2Only className="h-4 w-4 shrink-0" />
          </a>
        ),
      )}
    </div>
  )
}
