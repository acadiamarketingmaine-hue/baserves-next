import Image from 'next/image'
import Link from 'next/link'
import { getPropertyContent } from '@/content'
import { PARK_STATE_HUB, RELATED_PARKS } from '@/content/related-parks'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { resolvePropertyBookingUrl } from '@/lib/property-booking-links'
import Arrow from './Arrow'
import SectionHeader from './SectionHeader'
import { bandTint, bandWhite, body, externalProps, eyebrow as eyebrowClass, frame, h3 } from './styles'

export interface RelatedParksBandProps {
  /** Current park slug, looked up in RELATED_PARKS. */
  currentSlug: string
  eyebrow?: string
  heading?: string
  intro?: string
  tone?: 'white' | 'tint'
}

/**
 * Nearby-park and related-recreation cross-link cards wearing the global v2
 * kinetic hover-reveal interaction UI + live Book buttons.
 */
export default async function RelatedParksBand({
  currentSlug,
  eyebrow = 'Keep exploring',
  heading = 'Nearby parks & related recreation',
  intro = 'Compare campgrounds, lake access, and historic cabins across nearby BA Services recreation areas.',
  tone = 'white',
}: RelatedParksBandProps) {
  const refs = RELATED_PARKS[currentSlug]
  if (!refs?.length) return null

  const resolved = await Promise.all(
    refs.map(async (ref) => {
      const content = await getPropertyContent(ref.slug)
      if (!content) return null
      return {
        href: ref.href,
        name: content.name,
        location: content.locationLine,
        tagline: content.tagline,
        photo: content.hero,
        bookingUrl: resolvePropertyBookingUrl(ref.href),
      }
    }),
  )

  const cards = resolved.filter((item): item is NonNullable<typeof item> => item !== null)
  if (!cards.length) return null
  const stateHub = PARK_STATE_HUB[currentSlug]

  return (
    <section
      aria-label={heading}
      data-ba-related-parks=""
      className={`${tone === 'white' ? bandWhite : bandTint} py-14 md:py-24 lg:py-[112px]`}
    >
      <div className={frame}>
        <SectionHeader eyebrow={eyebrow} eyebrowRule heading={heading} intro={intro} />
        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-8">
          {cards.map((park) => (
            <article
              key={park.href}
              data-ba-related-park-card=""
              className="group flex flex-col overflow-hidden rounded-2xl border border-lake-line bg-lake-paper transition-shadow duration-200 hover:shadow-[0_16px_36px_-18px_rgba(20,30,24,0.35)]"
            >
              <Link
                href={park.href}
                data-ba-related-media=""
                tabIndex={-1}
                aria-hidden="true"
                className="relative block aspect-[16/10] w-full overflow-hidden bg-lake-tint"
              >
                <Image
                  src={park.photo.src}
                  alt={park.photo.alt}
                  fill
                  loading="eager"
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </Link>
              <div data-ba-related-content="" className="relative flex flex-1 flex-col p-6">
                <span data-ba-v2-only="" data-ba-related-badge="" aria-hidden="true">
                  <ActionSymbol href={park.bookingUrl ?? park.href} className="h-4 w-4 shrink-0" />
                </span>
                {park.location && (
                  <p data-ba-related-meta="" className={`${eyebrowClass} text-lake-mute`}>{park.location}</p>
                )}
                <h3 data-ba-related-title="" className={`${h3} mt-2 text-[24px] text-lake-ink md:text-[26px]`}>
                  <Link href={park.href} className="hover:underline hover:decoration-lake-line hover:underline-offset-4">
                    {park.name}
                  </Link>
                </h3>
                <div data-ba-related-reveal="">
                  <div data-ba-related-reveal-inner="">
                    {park.tagline && (
                      <p data-ba-related-body="" className={`${body} mt-2 line-clamp-2 text-[15px]`}>{park.tagline}</p>
                    )}
                    <div data-ba-related-actions="" className="mt-4 flex flex-wrap items-center gap-3 pt-1">
                      {park.bookingUrl && (
                        <a
                          href={park.bookingUrl}
                          {...externalProps(park.bookingUrl)}
                          aria-label={`Book ${park.name}`}
                          data-ba-v2-only=""
                          data-ba-related-book=""
                          className="ba-cta-gravy inline-flex min-h-[42px] items-center gap-1.5 rounded-[5px] bg-lake-spruce px-5 text-[13px] font-bold uppercase tracking-[0.1em] text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                        >
                          <ModalBookingLabel href={park.bookingUrl} fallback="Book" variant="book" />
                          <ActionSymbol href={park.bookingUrl} className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      )}
                      <Link
                        href={park.href}
                        data-ba-related-explore=""
                        className="ba-link-gravy inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-medium text-lake-spruce focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                      >
                        <span className="ba-link-text">Explore park</span>
                        <ActionSymbol href={park.href} v2Only className="h-4 w-4 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
        {stateHub && (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-lake-line pt-6 text-[15px] font-medium">
            <Link
              href={stateHub.href}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-lake-spruce underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
            >
              Explore all {stateHub.name} parks &amp; campgrounds
              <Arrow className="h-4 w-4" />
            </Link>
            {stateHub.href !== '/states' && (
              <Link
                href="/states"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-lake-mute underline-offset-4 hover:text-lake-ink hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
              >
                Browse parks across all 9 states
                <Arrow className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
