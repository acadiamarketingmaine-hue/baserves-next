import Image from 'next/image'
import Link from 'next/link'
import { frame } from '@/components/property/lakeside'
import { COLLECTION_LOGO, COLLECTION_TAGLINE, sisterGroups } from './collection-data'

/**
 * The white band for the parent: the BA Services logo and tagline on the
 * left, a divider, and a wall of every sister property. No sister property has
 * a logo file yet, so each is set as a clean text wordmark; when a property
 * gets a logo, add `logo` to its entry and it replaces the wordmark.
 */
export default function CollectionBand({ current }: { current?: string }) {
  const groups = sisterGroups(current)
  return (
    <section aria-label="BA Services properties" className="border-t border-lake-line bg-white py-10 md:py-12">
      <div className={`${frame} grid gap-8 md:grid-cols-[minmax(0,260px)_1px_minmax(0,1fr)] md:gap-10`}>
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <Image src={COLLECTION_LOGO.src} alt={COLLECTION_LOGO.alt} width={COLLECTION_LOGO.width} height={COLLECTION_LOGO.height} className="h-auto w-[150px]" unoptimized loading="eager" />
          <p className="mt-3 text-[13px] leading-[1.5] text-lake-mute">{COLLECTION_TAGLINE}</p>
        </div>
        <div aria-hidden="true" className="hidden bg-lake-ink md:block" />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
          {groups
            .flatMap((g) => g.properties)
            .map((p) => (
              <li key={p.href} className="flex items-center">
                <Link
                  href={p.href}
                  aria-current={p.href === current ? 'page' : undefined}
                  className="inline-flex min-h-[56px] items-center py-1 font-lake-serif text-[14px] uppercase leading-[1.25] tracking-[0.08em] text-lake-ink transition-colors hover:text-lake-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lake-spruce md:text-[16px] md:tracking-[0.12em]"
                >
                  {p.name}
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </section>
  )
}
