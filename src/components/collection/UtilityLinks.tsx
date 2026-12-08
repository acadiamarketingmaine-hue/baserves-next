import Link from 'next/link'
import { frame } from '@/components/property/lakeside'
import { UTILITY_LINKS } from './collection-data'

/** The row of utility links between the page and the collection band. */
export default function UtilityLinks() {
  return (
    <nav aria-label="Utility" className="border-t border-lake-line bg-white">
      <ul className={`${frame} flex flex-wrap items-center justify-center gap-x-2 gap-y-0 py-1`}>
        {UTILITY_LINKS.map((l, i) => (
          <li key={l.href} className="flex items-center">
            {i > 0 && <span aria-hidden="true" className="mr-2 text-lake-line">|</span>}
            <Link
              href={l.href}
              className="inline-flex min-h-[44px] items-center text-[13px] text-lake-mute underline-offset-4 hover:text-lake-ink hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
            >
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
