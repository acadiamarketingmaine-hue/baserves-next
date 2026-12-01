import Link from 'next/link'

export interface BreadcrumbItem {
  label: string
  /** Omit on the current page — it renders as plain text with aria-current. */
  href?: string
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[]
  /** `light` for breadcrumbs set over a hero photo, `dark` on paper. */
  tone?: 'light' | 'dark'
  className?: string
}

/**
 * The visible breadcrumb trail. Mirrors the BreadcrumbList that PageSchema
 * emits, so the JSON-LD and the page always describe the same path.
 */
export default function Breadcrumb({ items, tone = 'light', className = '' }: BreadcrumbProps) {
  const light = tone === 'light'
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol
        className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium tracking-[0.02em] ${
          light ? 'text-white/85' : 'text-lake-mute'
        }`}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-x-2">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={`underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    light ? 'hover:text-white focus-visible:outline-white' : 'hover:text-lake-ink focus-visible:outline-lake-spruce'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? (light ? 'text-white' : 'text-lake-ink') : undefined}>
                  {item.label}
                </span>
              )}
              {!isLast && (
                <span aria-hidden="true" className={light ? 'text-white/50' : 'text-lake-line'}>
                  /
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
