import type { Cta } from '@/content'
import { getPropertyContent } from '@/content'
import { isLiveBookingModalHref } from '@/components/ActionSymbol'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'

export { resolvePropertyBookingUrl }

/**
 * Resolves the real "Book" destination for any property or national-forest hub
 * href across /experiences, /experiences/categories/*, /states, and the RV &
 * group finder.
 *
 * 1. If a content-layer property defines a live booking hero CTA (Escape,
 *    FareHarbor, Recreation.gov, or ReserveAmerica), use it so CMS overrides
 *    stay live.
 * 2. Otherwise fall back to the canonical `resolvePropertyBookingUrl(href)`
 *    map — covering multi-CTA hubs like /bankhead-national-forest,
 *    /monongahela-national-forest, /hoosier-national-forest,
 *    /yankee-springs-recreation-area, /allegheny-national-forest, and the
 *    bespoke pages (canal-bridge, clear-creek, corinth, burlingame).
 * 3. Only truly non-bookable destinations (e.g. highway rest areas) return
 *    `kind: 'internal'`.
 */
export async function resolveBookingCta(href: string): Promise<Cta> {
  const slug = href.replace(/^\/(experiences\/)?/, '')
  const content = await getPropertyContent(slug)
  const heroCta = content?.ctas.hero
  if (
    heroCta &&
    heroCta.kind === 'booking' &&
    heroCta.url !== href &&
    !heroCta.url.startsWith('#') &&
    isLiveBookingModalHref(heroCta.url)
  ) {
    return { ...heroCta, label: 'Book Now', kind: 'booking' }
  }

  const mappedUrl = resolvePropertyBookingUrl(href)
  if (mappedUrl) {
    return { label: 'Book Now', url: mappedUrl, kind: 'booking' }
  }

  return { label: 'View Details', url: href, kind: 'internal' }
}
