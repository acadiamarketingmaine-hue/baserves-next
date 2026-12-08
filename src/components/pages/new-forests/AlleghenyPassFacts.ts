import type { PropertyBrand, PropertyNavLink } from '@/components/collection/PropertyHeader'
import type { PropertyContact } from '@/components/collection/PropertyFooter'

const HUB = '/allegheny-national-forest'

/** The Allegheny property's brand, nav and contact details. Its number and address are its own, not the BA Services office's. */
export const ALLEGHENY_CONTACT = {
  phone: '814-512-2934',
  phoneHref: 'tel:+18145122934',
  phoneDisplay: '814-512-2934',
  email: 'allegheny@baserves.com',
} as const

export const ALLEGHENY_BRAND: PropertyBrand = {
  name: 'Allegheny Recreation Services',
  logo: { src: '/images/allegheny/ars-logo.png', alt: 'Allegheny Recreation Services', width: 628, height: 528 },
  // The wordmark file has its own cream background.
  logoTile: '#fffff7',
  href: HUB,
}

/** Only sections that have real content on the Allegheny pages. */
export const ALLEGHENY_NAV: PropertyNavLink[] = [
  { label: 'About', href: `${HUB}#about` },
  { label: 'Day Use Pass', href: `${HUB}/day-use-pass` },
  { label: 'Campgrounds', href: `${HUB}#campgrounds` },
  { label: 'More Places', href: `${HUB}#more` },
  { label: 'Good to Know', href: `${HUB}#good-to-know` },
]

export const ALLEGHENY_FOOTER_CONTACT: PropertyContact = {
  name: 'Allegheny Recreation Services',
  lines: ['Allegheny National Forest', 'Pennsylvania'],
  phoneDisplay: ALLEGHENY_CONTACT.phoneDisplay,
  phoneHref: ALLEGHENY_CONTACT.phoneHref,
  email: ALLEGHENY_CONTACT.email,
}
