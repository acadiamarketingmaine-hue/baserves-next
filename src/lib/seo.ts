import type { Metadata } from 'next'

/** Canonical site origin (apex, https, no trailing slash). */
export const SITE_URL = 'https://baserves.com'

/** Site-wide OG image, rendered by app/opengraph-image.tsx. */
const OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'BA Services - Recreation Area Management & Outdoor Experiences',
}

/**
 * Per-page Open Graph block. Next.js replaces (not merges) a parent
 * `openGraph` object, so every inner page must supply its own `url`
 * (or it inherits the homepage's og:url from the root layout) and its
 * own image (the file-based opengraph-image only merges at the root).
 * Title/description are inherited from the page's own metadata — pass
 * `title`/`description` explicitly when the page title carries a suffix
 * that should not repeat on the card.
 *
 * `image` lets a route use its own co-located `opengraph-image` route (for
 * example /experiences/categories/[category]/opengraph-image) instead of the
 * site-wide card, so two category pages never share one image. Pass `null` to
 * leave `images` unset entirely and let the co-located special file supply it.
 */
export function og(
  path: string,
  extra: { title?: string; description?: string; image?: string | null } = {},
): NonNullable<Metadata['openGraph']> {
  return {
    url: path,
    siteName: 'BA Services',
    locale: 'en_US',
    type: 'website',
    ...(extra.title ? { title: extra.title } : {}),
    ...(extra.description ? { description: extra.description } : {}),
    ...(extra.image === null ? {} : { images: extra.image ? [{ url: extra.image, width: 1200, height: 630, alt: extra.title ?? OG_IMAGE.alt }] : [OG_IMAGE] }),
  }
}

/**
 * Per-page Twitter card. The root layout sets a site-wide card, and without an
 * override every inner page inherits the homepage's `twitter:title` and
 * `twitter:description` — which is what the Nov 29 audit found on all six
 * category pages. Mirror the page's own title/description. The image follows
 * the page's OG image unless one is passed explicitly (`null` = leave it to a
 * co-located twitter-image file).
 */
export function twitter(
  title: string,
  description: string,
  image: string | null = '/opengraph-image',
): NonNullable<Metadata['twitter']> {
  return {
    card: 'summary_large_image',
    title,
    description,
    ...(image === null ? {} : { images: [image] }),
  }
}
