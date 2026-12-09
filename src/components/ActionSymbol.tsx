import { parseBookingTargetUrl } from '@/lib/unified-booking'

export type ActionDestinationKind = 'modal' | 'external' | 'internal'

const SITE_ORIGIN = 'https://baserves.com'

/**
 * Classifies a CTA / link href using the exact runtime modal interception rules
 * (UnifiedBookingModal's parseBookingTargetUrl + PdfViewerModal's same-origin
 * .pdf check) so the button's UI symbol always matches what happens on click:
 * - 'modal'    -> opens an on-site modal (UnifiedBookingModal / PdfViewerModal / dialog)
 * - 'external' -> opens an external website in a new tab
 * - 'internal' -> navigates within baserves.com
 */
export function classifyActionHref(
  href: string | undefined,
  opts?: { forceModal?: boolean; directExternal?: boolean },
): ActionDestinationKind {
  if (opts?.forceModal) return 'modal'
  if (!href) return 'internal'
  const trimmed = href.trim()
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('mailto:')
  ) {
    return 'internal'
  }

  let resolved: URL
  try {
    resolved = new URL(trimmed, SITE_ORIGIN)
  } catch {
    return 'internal'
  }

  if (!opts?.directExternal && parseBookingTargetUrl(resolved) !== null) {
    return 'modal'
  }

  if (
    (resolved.origin === SITE_ORIGIN || /^(www\.)?baserves\.com$/i.test(resolved.hostname)) &&
    /\.pdf$/i.test(resolved.pathname)
  ) {
    return 'modal'
  }

  if (
    resolved.origin !== SITE_ORIGIN &&
    !/^(www\.)?baserves\.com$/i.test(resolved.hostname)
  ) {
    return 'external'
  }

  return 'internal'
}

/**
 * True strictly when clicking this href launches the live on-site booking modal
 * (UnifiedBookingModal — Escape, FareHarbor, Recreation.gov, or ReserveAmerica).
 * Returns false for .pdf downloads, internal links, and direct external links.
 */
export function isLiveBookingModalHref(
  href: string | undefined,
  opts?: { forceModal?: boolean; directExternal?: boolean },
): boolean {
  if (opts?.forceModal) return true
  if (opts?.directExternal || !href) return false
  const trimmed = href.trim()
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('mailto:')
  ) {
    return false
  }
  try {
    const resolved = new URL(trimmed, SITE_ORIGIN)
    return parseBookingTargetUrl(resolved) !== null
  } catch {
    return false
  }
}

export interface ModalBookingLabelProps {
  href?: string
  forceModal?: boolean
  directExternal?: boolean
  fallback: string
  /** 'book-now' for primary/hero/dialog/sticky CTAs; 'book' for compact card/row triggers. */
  variant?: 'book-now' | 'book'
}

/**
 * Server-Component-safe label helper that enforces John's rule:
 * anywhere there is a live booking modal in v2, display ONLY "Book" or
 * "Book Now" (preserving legacy copy in `?v=1` untouched).
 */
export function ModalBookingLabel({
  href,
  forceModal = false,
  directExternal = false,
  fallback,
  variant = 'book-now',
}: ModalBookingLabelProps) {
  if (!isLiveBookingModalHref(href, { forceModal, directExternal })) {
    return <>{fallback}</>
  }
  const label = variant === 'book' ? 'Book' : 'Book Now'
  return (
    <>
      <span data-ba-v2-only="">{label}</span>
      <span data-ba-legacy="">{fallback}</span>
    </>
  )
}

export function ModalWindowIcon({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.55}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* On-site modal window frame with top bar and inner quick-view expand prompt */}
      <rect x="1.75" y="2.25" width="12.5" height="11.5" rx="2" />
      <path d="M1.75 5.5h12.5" />
      <path d="M5.75 11.25L10 7M7.25 7H10v2.75" />
    </svg>
  )
}

export function ExternalLinkIcon({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Outbound box with northeast arrow signifying external website */}
      <path d="M12.25 9.25v3.25a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1H7" />
      <path d="M9.5 2.5h4v4" />
      <path d="M13.5 2.5L7.25 8.75" />
    </svg>
  )
}

export function InternalArrowIcon({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

export interface ActionSymbolProps {
  href?: string
  /** Force the on-site modal symbol (e.g. button triggers opening UnifiedBookingModal or StateDialog). */
  forceModal?: boolean
  /** Force the external link symbol (e.g. direct escape hatch links with data-ubm-direct="true"). */
  directExternal?: boolean
  className?: string
  /** When true, keeps the plain horizontal arrow in ?v=1 legacy mode while showing modal/external symbols in v2. */
  v2Only?: boolean
}

/**
 * Renders the appropriate destination UI symbol:
 * - On-site modal -> ModalWindowIcon (with title tooltip)
 * - External site -> ExternalLinkIcon (↗ out of box, with title tooltip)
 * - Internal link -> InternalArrowIcon (→)
 *
 * Server-Component safe (zero client hooks needed).
 */
export default function ActionSymbol({
  href,
  forceModal = false,
  directExternal = false,
  className = 'h-4 w-4 shrink-0',
  v2Only = false,
}: ActionSymbolProps) {
  const kind = classifyActionHref(href, { forceModal, directExternal })
  const title =
    kind === 'modal'
      ? 'Opens on-site modal'
      : kind === 'external'
        ? 'Opens external site in new tab'
        : undefined

  const symbol =
    kind === 'modal' ? (
      <ModalWindowIcon className={className} />
    ) : kind === 'external' ? (
      <ExternalLinkIcon className={className} />
    ) : (
      <InternalArrowIcon className={className} />
    )

  if (v2Only && kind !== 'internal') {
    return (
      <>
        <span
          data-ba-v2-only=""
          data-action-kind={kind}
          title={title}
          className="inline-flex shrink-0 items-center"
        >
          {symbol}
        </span>
        <span data-ba-legacy="" className="inline-flex shrink-0 items-center">
          <InternalArrowIcon className={className} />
        </span>
      </>
    )
  }

  return (
    <span
      data-action-kind={kind}
      title={title}
      className="inline-flex shrink-0 items-center"
    >
      {symbol}
    </span>
  )
}
