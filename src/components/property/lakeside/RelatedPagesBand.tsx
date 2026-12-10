import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import Arrow from './Arrow'
import SectionHeader from './SectionHeader'
import type { Photo } from '@/content'
import { bandWhite, body, eyebrow as eyebrowClass, frame, h3 } from './styles'
import './core-phone.css'

export interface RelatedPageLink {
  href: string
  /** Small letterspaced label above the title (topic, region, or section name). */
  meta: string
  title: string
  description: string
  /** Link label under the card. Defaults to "Explore". */
  cta?: string
  /** Phones (v2 core pages) only: a small real photo of the target page leads the row. Hidden elsewhere. */
  image?: Photo
}

export interface RelatedPagesBandProps {
  links: RelatedPageLink[]
  eyebrow?: string
  heading: string
  intro?: ReactNode
  tone?: 'white' | 'paper'
  /** Optional v2-only background alternation hook; never alters ?v=1. */
  v2Tone?: 'white' | 'tint'
}

/**
 * Text-only cross-link band for the core conversion and partnership pages
 * (services, pricing, careers, states, about). Every core page gets a clean
 * path to the other core pages and back to contact, without another photo
 * grid or a second closing CTA.
 *
 * Tone defaults to paper rather than tint: on states and pricing the band
 * follows a tint section, so paper keeps the two apart, and the small caps
 * label keeps its AA contrast on paper in a single step.
 */
export default function RelatedPagesBand({
  links,
  eyebrow = 'Keep exploring',
  heading,
  intro,
  tone = 'paper',
  v2Tone,
}: RelatedPagesBandProps) {
  if (!links.length) return null

  return (
    <section
      aria-label={heading}
      data-ba-related-pages=""
      data-ba-v2-tone={v2Tone}
      className={`${tone === 'white' ? bandWhite : 'bg-lake-paper'} py-14 md:py-20 lg:py-[104px]`}
    >
      <div className={frame}>
        <SectionHeader eyebrow={eyebrow} eyebrowRule heading={heading} intro={intro} />
        <div data-ba-related-grid="" className="mt-10 grid gap-5 md:grid-cols-3 md:gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group flex flex-col rounded-md border border-lake-line bg-white p-6 transition-[box-shadow,border-color] duration-200 ease-out hover:border-lake-spruce/40 hover:shadow-[0_16px_36px_-18px_rgba(20,30,24,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce md:p-7"
            >
              {link.image && (
                <span data-ba-related-photo="" data-ba-core-phone-only="" aria-hidden="true">
                  <Image src={link.image.src} alt="" fill sizes="(max-width: 767px) 136px, 1px" className="object-cover" />
                </span>
              )}
              <span className={`${eyebrowClass} text-lake-moss`}>{link.meta}</span>
              <h3 className={`${h3} mt-2 text-[22px] text-lake-ink md:text-[25px]`}>{link.title}</h3>
              <p className={`${body} mt-2 text-[15px]`}>{link.description}</p>
              <span className="mt-auto inline-flex min-h-[44px] items-center gap-1.5 pt-4 text-[15px] font-medium text-lake-spruce">
                {link.cta ?? 'Explore'}
                <Arrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
