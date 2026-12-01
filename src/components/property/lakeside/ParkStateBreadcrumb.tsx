import { PARK_STATE_HUB } from '@/content/related-parks'
import Breadcrumb from './Breadcrumb'

/**
 * `States / <State> / <Park>` for a park page's hero, using the state hub link
 * that PARK_STATE_HUB already publishes for that slug. Renders nothing for a
 * slug with no state entry, so the page never gains a broken crumb.
 */
export default function ParkStateBreadcrumb({ slug, parkName }: { slug: string; parkName: string }) {
  const state = PARK_STATE_HUB[slug]
  if (!state) {
    return <Breadcrumb items={[{ label: 'States', href: '/states' }, { label: parkName }]} />
  }
  return (
    <Breadcrumb
      items={[
        { label: 'States', href: '/states' },
        { label: state.name, href: state.href },
        { label: parkName },
      ]}
    />
  )
}
