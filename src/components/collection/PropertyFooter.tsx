import Link from 'next/link'
import { frame } from '@/components/property/lakeside'
import { COLLECTION_NAME, COLLECTION_TAGLINE, sisterGroups } from './collection-data'

export interface PropertyContact {
  /** The property's name as its brand sets it. */
  name: string
  /** Optional extra lines under the name (address); leave out what is not known. */
  lines?: string[]
  phoneDisplay: string
  phoneHref: string
  email: string
}

/**
 * The dark footer: contact info for this property only, the parent line, the
 * sister properties in their groups, and an "Authorized Concessioner" mark set
 * as text (no agency insignia).
 */
export default function PropertyFooter({ contact, current }: { contact: PropertyContact; current?: string }) {
  const groups = sisterGroups(current)
  const linkClass =
    'inline-flex min-h-[44px] items-center text-[15px] text-white/80 underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:min-h-0 lg:py-1.5'
  return (
    <footer className="bg-lake-ink text-white" data-collection-footer="">
      <div className={`${frame} grid gap-12 py-14 md:py-16 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)_minmax(0,180px)]`}>
        <div>
          <h2 className="text-[15px] font-medium uppercase tracking-[0.1em]">Contact info</h2>
          <address className="mt-5 space-y-1 text-[15px] not-italic leading-[1.6] text-white/85">
            <p className="uppercase">{contact.name}</p>
            {contact.lines?.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <p className="pt-3">
              Phone:{' '}
              <a href={contact.phoneHref} className="underline-offset-4 hover:underline">
                {contact.phoneDisplay}
              </a>
            </p>
            <p>
              <a href={`mailto:${contact.email}`} className="underline-offset-4 hover:underline">
                {contact.email}
              </a>
            </p>
            <p className="pt-3">Copyright {new Date().getFullYear()}</p>
            <p>All Rights Reserved</p>
          </address>
        </div>

        <div>
          <p className="text-[15px] font-medium uppercase tracking-[0.06em]">
            {COLLECTION_NAME} <span aria-hidden="true">|</span> <span className="normal-case tracking-normal text-white/85">{COLLECTION_TAGLINE}</span>
          </p>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {groups.map((g) => (
              <div key={g.title}>
                <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em]">{g.title}</h3>
                <ul className="mt-3">
                  {g.properties.map((p) => (
                    <li key={p.href}>
                      <Link href={p.href} className={linkClass}>
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:text-right">
          <p className="inline-block border-y border-white/40 py-2 font-lake-serif text-[13px] uppercase tracking-[0.2em] text-white/90">
            Authorized
            <br />
            Concessioner
          </p>
        </div>
      </div>
    </footer>
  )
}
