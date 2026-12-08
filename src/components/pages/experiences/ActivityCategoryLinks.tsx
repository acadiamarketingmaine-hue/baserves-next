import Link from 'next/link'
import { activityCategoriesFor } from '@/data/experience-categories'

/**
 * One line of activity links on an area page — the way a guest who arrived at
 * "fishing near Long Lake" reaches the fishing category, and the way the
 * category pages get real internal links back from the water they describe.
 *
 * Only renders categories this property's own `features` list names, so a park
 * without a beach never links the beach page. Server component: no JS shipped.
 */
export default function ActivityCategoryLinks({
  features,
  text,
  className = '',
}: {
  features: readonly string[]
  /** The page's own prose, when its feature chips are lodging-focused but its copy names the activity. */
  text?: string
  className?: string
}) {
  const categories = activityCategoriesFor(text ? [...features, text] : features).slice(0, 2)
  if (categories.length === 0) return null

  const linkClass = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'
  const link = (category: (typeof categories)[number]) => (
    <Link href={`/experiences/categories/${category.slug}`} className={linkClass}>
      {category.name}
    </Link>
  )

  return (
    <p className={`text-[15px] leading-[1.6] text-lake-mute ${className}`}>
      {categories.length === 1 ? (
        <>The {link(categories[0])} page lists every other BA Services area with the same option.</>
      ) : (
        <>
          The {link(categories[0])} and {link(categories[1])} pages list every other BA Services area with the same
          options.
        </>
      )}
    </p>
  )
}
