/**
 * Shared types for the 12 experience category pages.
 * PURE: no imports.
 */

export interface CategoryExperienceEntry {
  name: string
  location: string
  duration: string
  price: string
  image: string
  href: string
}

export interface CategoryStep {
  step: string
  title: string
  description: string
}

export interface CategoryFaq {
  q: string
  a: string
}

export interface CategoryFact {
  key: string
  value: string
  label: string
}

export interface ExperienceCategoryDetail {
  eyebrow?: string
  h1?: string
  closingHeading?: string
  closingText?: string
  faqEyebrow?: string
  detailLabel: string
  priceLabel: string
  name: string
  subhead?: string
  description: string
  introLead?: string
  introHeading?: string
  gridHeading?: string
  availabilityCue?: string
  bookingText?: string
  ctaLabel?: string
  seoTitle?: string
  seoDescription?: string
  image: string
  extraFacts?: CategoryFact[]
  steps?: CategoryStep[]
  faqs?: CategoryFaq[]
  experiences: CategoryExperienceEntry[]
}
