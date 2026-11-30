import Image from 'next/image'
import Link from 'next/link'
import { getPropertyContent } from '@/content'
import { PARK_STATE_HUB, RELATED_PARKS } from '@/content/related-parks'
import Arrow from './Arrow'
import SectionHeader from './SectionHeader'
import { bandTint, bandWhite, body, eyebrow as eyebrowClass, frame, h3 } from './styles'

export interface RelatedParksBandProps {
  /** Current park slug, looked up in RELATED_PARKS. */
  currentSlug: string
  eyebrow?: string
  heading?: string
  intro?: string
  tone?: 'white' | 'tint'
}

/**
 * Nearby-park and related-recreation cross-link cards. Pulls each linked
 * park's canonical hero photo, name, location line, and tagline from the
 * content layer so cards never drift or break.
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
      }
    }),
  )

  const cards = resolved.filter((item): item is NonNullable<typeof item> => item !== null)
  if (!cards.length) return null
  const stateHub = PARK_STATE_HUB[currentSlug]

  return (
    <section
      aria-label={heading}
      className={`${tone === 'white' ? bandWhite : bandTint} py-14 md:py-24 lg:py-[112px]`}
    >
      <div className={frame}>
        <SectionHeader eyebrow={eyebrow} eyebrowRule heading={heading} intro={intro} />
        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-8">
          {cards.map((park) => (
            <Link
              key={park.href}
              href={park.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-lake-line bg-lake-paper transition-shadow duration-200 hover:shadow-[0_16px_36px_-18px_rgba(20,30,24,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-lake-tint">
                <Image
                  src={park.photo.src}
                  alt={park.photo.alt}
                  fill
                  loading="eager"
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                {park.location && (
                  <p className={`${eyebrowClass} text-lake-mute`}>{park.location}</p>
                )}
                <h3 className={`${h3} mt-2 text-[24px] text-lake-ink md:text-[26px]`}>
                  {park.name}
                </h3>
                {park.tagline && (
                  <p className={`${body} mt-2 line-clamp-2 text-[15px]`}>{park.tagline}</p>
                )}
                <span className="mt-auto inline-flex min-h-[44px] items-center gap-1.5 pt-4 text-[15px] font-medium text-lake-spruce">
                  Explore park
                  <Arrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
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
