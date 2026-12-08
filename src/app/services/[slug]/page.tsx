import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CampgroundParkMaintenancePage from './pages/campground-park-maintenance'
import LandscapingGroundskeepingPage from './pages/landscaping-and-groundskeeping'
import RestAreaCleaningUpkeepPage from './pages/rest-area-cleaning-and-upkeep'
import PreventiveMaintenanceRepairsPage from './pages/preventive-maintenance-and-repairs'
import { og } from '@/lib/seo'

const META: Record<string, { name: string; description: string; image: string; seoTitle?: string; seoDescription?: string }> = {
  'campground-park-maintenance': {
    name: 'Campground & Park Maintenance',
    description: 'Daily inspections, grounds care, building repairs, utilities, and seasonal prep that keep BA Services campgrounds and parks ready for visitors.',
    image: '/images/DSC_0001-2048x1365.jpg',
  },
  'landscaping-and-groundskeeping': {
    name: 'Landscaping & Groundskeeping',
    description: 'Trail clearing, tree care, erosion control, and native plant work that keep BA Services recreation areas safe and looking like the forest around them.',
    image: '/images/DSC_0103-2048x1365.jpg',
  },
  'rest-area-cleaning-and-upkeep': {
    name: 'Rest Area Cleaning & Upkeep',
    description: 'Restroom cleaning, trash collection, shelter care, and supply restocking that keep BA Services rest areas comfortable for travelers.',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
    seoTitle: 'Rest Area Cleaning & Upkeep Services | BA Services',
    seoDescription: 'Restroom cleaning, trash collection, shelter care and supply restocking for BA Services rest areas and welcome centers. Call (207) 307-7903.',
  },
  'preventive-maintenance-and-repairs': {
    name: 'Preventive Maintenance & Repairs',
    description: 'Scheduled inspections of HVAC, plumbing, electrical, playgrounds, docks, and fire equipment before a breakdown reaches BA Services visitors.',
    image: '/images/Burlingame1-2048x1365.jpg',
    seoTitle: 'Preventive Maintenance & Repairs for Parks | BA Services',
    seoDescription: 'Scheduled inspections and repairs of HVAC, plumbing, electrical, playgrounds, docks and fire equipment at BA Services sites. Call (207) 307-7903.',
  },
}

const PAGES: Record<string, () => JSX.Element> = {
  'campground-park-maintenance': CampgroundParkMaintenancePage,
  'landscaping-and-groundskeeping': LandscapingGroundskeepingPage,
  'rest-area-cleaning-and-upkeep': RestAreaCleaningUpkeepPage,
  'preventive-maintenance-and-repairs': PreventiveMaintenanceRepairsPage,
}

// Unknown slugs are answered by Next's own 404 path (root layout + not-found.tsx in the
// server HTML). A notFound() thrown from the page instead serves an empty
// <html id="__next_error__"> shell until JavaScript runs.
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const meta = META[params.slug]
  if (!meta) {
    return {
      title: { absolute: 'Service Not Found | BA Services' },
      alternates: { canonical: `/services/${params.slug}` },
      openGraph: og(`/services/${params.slug}`),
    }
  }
  return {
    title: { absolute: meta.seoTitle ?? `${meta.name} | BA Services` },
    description: meta.seoDescription ?? meta.description,
    alternates: { canonical: `/services/${params.slug}` },
    openGraph: og(`/services/${params.slug}`),
  }
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const Page = PAGES[params.slug]
  if (!Page) notFound()
  return <Page />
}
