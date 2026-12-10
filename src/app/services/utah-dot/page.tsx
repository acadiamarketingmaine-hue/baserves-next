import Navigation from '@/components/Navigation'
import SectionBridge from '@/components/property/lakeside/SectionBridge'
import Footer from '@/components/Footer'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { utahRestAreas } from '@/data/utah-rest-areas'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { service, serviceId } from '@/lib/schema'
import Image from 'next/image'
import { ListenButton } from '@/components/reader'
import {
  LakesideShell,
  Eyebrow,
  frame,
  h2 as h2Class,
  pillLight,
  pillGhostLight,
  bandWhite,
  bandTint,
} from '@/components/property/lakeside'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import ServicePhoneFold, { FoldBody } from '@/components/services/ServicePhoneFold'

const RestAreaMap = dynamic(() => import('@/components/RestAreaMap'), { ssr: false })

export const metadata = {
  title: 'Utah DOT Rest Areas: 28 Sites Statewide',
  description: 'BA Services manages 28 Utah rest areas, view areas, and welcome centers for UDOT on I-15, I-80, I-70, and scenic byways, with full facility management.',
  alternates: { canonical: '/services/utah-dot' },
  openGraph: og('/services/utah-dot'),
}

const regionInfo = [
  { id: 1, name: 'Region 1 — Northern Utah', color: 'blue', description: 'Covering the I-15, I-80, and I-84 corridors from the Salt Flats to Bear Lake, including major travel routes through the Wasatch Front.' },
  { id: 2, name: 'Region 2 — Central & Eastern Utah', color: 'orange', description: 'Spanning the I-70 corridor, US-40, and US-191 through canyon country, from Helper to Moab and the Colorado border.' },
  { id: 3, name: 'Region 3 — Southern Utah', color: 'green', description: 'Covering the I-15 corridor and scenic byways through red rock country, from Cedar City to Panguitch and beyond.' },
]

const scopeOfWork = [
  {
    title: 'Full-Service Facility Management',
    description: 'End-to-end management of 28 UDOT Rest Areas, View Areas, and Welcome Centers across all three regions.',
    items: [
      'Daily operations and administration',
      'Facility maintenance and upkeep',
      'Full staffing and workforce management',
      'On-site oversight and quality control',
      'Regulatory and safety compliance',
      'Asset inventory and tracking',
    ],
  },
  {
    title: 'Operations & Staffing',
    description: 'Trained personnel deployed across all sites to maintain continuous, high-quality service.',
    items: [
      'Trained Site Attendants at every location',
      'Maintenance Technicians for repairs',
      'Area Managers for regional oversight',
      'Dedicated Project Manager',
      'Continuous 24/7 operations coverage',
      'Staff training and certification programs',
    ],
  },
  {
    title: 'Janitorial & Sanitation',
    description: 'Rigorous cleaning protocols that maintain a minimum "B" rating across all facilities.',
    items: [
      'Restroom cleaning and disinfecting',
      'Replenishing soap, paper, and supplies',
      'Trash and waste removal',
      'Surface cleaning and sanitization',
      'Minimum "B" cleanliness rating maintained',
      'Odor control and deep cleaning cycles',
    ],
  },
  {
    title: 'Grounds & Site Maintenance',
    description: 'Year-round grounds care adapted to Utah\'s diverse climates and elevations.',
    items: [
      'Lawn mowing, edging, and trimming',
      'Vegetation management and weed control',
      'Irrigation system maintenance',
      'Litter and debris removal',
      'Snow and ice removal',
      'Parking lot and sidewalk upkeep',
    ],
  },
  {
    title: 'Preventive & Corrective Maintenance',
    description: 'Scheduled and responsive maintenance to protect facility infrastructure and extend asset life.',
    items: [
      'Plumbing systems and fixtures',
      'Electrical systems and lighting',
      'HVAC and climate control',
      'Mechanical and structural repairs',
      'Preventive maintenance scheduling',
      'Emergency and corrective repairs',
    ],
  },
  {
    title: 'Utilities & Environmental Systems',
    description: 'Management of all utility systems including water, wastewater, and stormwater compliance.',
    items: [
      'Water systems operation and testing',
      'Wastewater management (septic, sewer, lagoon)',
      'Stormwater compliance and reporting',
      'Utility monitoring and conservation',
      'Environmental regulatory adherence',
      'System inspections and documentation',
    ],
  },
  {
    title: 'Performance Monitoring & Compliance',
    description: 'Continuous performance standards with measurable accountability at every facility.',
    items: [
      '24/7 emergency availability',
      'On-site staffing during operating hours',
      'Uniform and appearance standards',
      'Safety and regulatory compliance',
      'Routine quality inspections',
      'Detailed reporting and documentation',
    ],
  },
  {
    title: 'Customer Experience',
    description: 'Every rest stop delivers a clean, safe, and welcoming experience for Utah travelers.',
    items: [
      'Clean, safe, and welcoming facilities',
      'Staff trained to assist the public',
      'Prompt response to visitor concerns',
      'Professional presence at all locations',
      'Accessibility and ADA compliance',
      'Traveler information and wayfinding support',
    ],
  },
]

export default function UtahDotPage() {
  const regionColorClasses: Record<number, { badge: string; dot: string }> = {
    1: { badge: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
    2: { badge: 'bg-orange-50 text-orange-700', dot: 'bg-orange-500' },
    3: { badge: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  }

  return (
    <main className="min-h-screen" data-ba-svc-phone="">
      <Navigation />
      <PageSchema
        url="/services/utah-dot"
        name={`${metadata.title} | BA Services`}
        crumbName={metadata.title}
        description={metadata.description}
        type="WebPage"
        image="/images/utah-welcome-sign.jpg"
        mainEntity={serviceId('utah-dot')}
        crumbs={[{ name: 'Services', url: '/services' }]}
        dataKeys={['src/data/utah-rest-areas.ts']}
        nodes={[service('utah-dot', { areaServed: ['UT'], subServices: scopeOfWork.map((x) => x.title) })]}
      />

      <LakesideShell>
        <div data-ba-dot-page="">
        {/* Hero */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative pt-32 pb-20 bg-lake-spruce overflow-hidden">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image src="/images/utah-welcome-sign-1600.jpg" alt="Welcome to Utah" fill sizes="100vw" priority className="object-cover opacity-30" />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="badge bg-white/10 text-white mb-4">State DOT Contract</span>
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-6">
                Utah <span className="text-green-400">Rest Area</span> Management
              </h1>
              <p data-ba-hero-subline="" className="text-xl text-white/90 leading-relaxed">
                BA Services partners with the Utah Department of Transportation to maintain 28 rest area facilities across three regions, from the Bonneville Salt Flats in the west to Bear Lake in the north and from the dinosaurs in the east to Bryce Canyon National Park in southern Utah.
              </p>
              <SectionBridge heading="Utah rest area management" tone="light" />
              <div data-ba-hero-cta-group="">
              <div className="mt-8">
                <a href="tel:+12073077903" className={pillLight}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  Call +1 207 307-7903
                </a>
              </div>
              <div className="mb-6">
                <ListenButton variant="light" />
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section data-ba-dot-stats="" className="bg-lake-spruce-dark py-8">
          <div className={frame}>
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              {[
                { value: '28', label: 'Rest Areas' },
                { value: '3', label: 'Regions' },
                { value: '10+', label: 'Highways' },
                { value: 'Statewide', label: 'Coverage' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-white">{stat.value}</div>
                  <div className="text-white/70 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Map */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <h2 className={`${h2Class} text-lake-ink mb-3`}>All 28 Rest Area Locations</h2>
            <p className="text-lake-mute mb-4">Interactive map of every rest area managed by BA Services across Utah. Click any pin for details.</p>
            <div className="flex flex-wrap gap-4 mb-6">
              {regionInfo.map((r) => (
                <div key={r.id} className="flex items-center gap-2 text-sm text-lake-mute">
                  <span className={`w-3 h-3 rounded-full ${regionColorClasses[r.id].dot}`} />
                  {r.name}
                </div>
              ))}
            </div>
            <RestAreaMap
              restAreas={utahRestAreas}
              center={[39.5, -111.5]}
              zoom={6}
              showRegionColors
            />
          </div>
        </section>

        {/* Regions */}
        {regionInfo.map((region) => {
          const areas = utahRestAreas.filter(ra => ra.region === region.id)
          return (
            <section key={region.id} className={`py-16 ${region.id % 2 === 0 ? bandTint : bandWhite}`}>
              <div className={frame}>
                {region.id === 1 && (
                  <div data-ba-svc-lead="">
                    <Image src="/images/utah-welcome-sign-1600.jpg" alt="Welcome to Utah sign along a Utah highway" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover" />
                  </div>
                )}
                <div className="flex items-center gap-3 mb-2">
                  <span className={`w-4 h-4 rounded-full ${regionColorClasses[region.id].dot}`} />
                  <h2 className="font-lake-serif text-[26px] text-lake-ink">{region.name}</h2>
                </div>
                <p className="text-lake-mute mb-8 max-w-3xl">{region.description}</p>
                <ShowAllList total={areas.length} visible={4} noun="rest areas">
                <div data-ba-dot-list="" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {areas.map((ra) => (
                    <div key={`${ra.name}-${ra.direction}`} className="rounded-md border border-lake-line bg-white p-5">
                      <div className="flex items-start justify-between mb-3 gap-2">
                        <h3 className="font-semibold text-lake-ink text-sm">{ra.name}</h3>
                        {ra.direction && (
                          <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full ${regionColorClasses[region.id].badge}`}>
                            {ra.direction}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 text-xs text-lake-mute">
                        <p>{ra.route} &middot; {ra.location}</p>
                        <p>{ra.city}, Utah</p>
                      </div>
                      <a
                        href={ra.googleMapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1 mt-3 text-xs font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                      >
                        Directions
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </a>
                    </div>
                  ))}
                </div>
                </ShowAllList>
              </div>
            </section>
          )
        })}

        {/* Scope of Work */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame}>
            <div className="max-w-3xl mb-12">
              <Eyebrow label="Statement of Work" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>Contract Scope of Services</h2>
              <p data-ba-fold-lead="" className="text-lg text-lake-mute leading-relaxed">
                BA Services provides comprehensive facility management, operations, and maintenance services for 28 UDOT Rest Areas, View Areas, and Welcome Centers across the state.
              </p>
            </div>
            <FoldBody>
            <div data-ba-dot-scope="" className="grid md:grid-cols-2 gap-6">
              {scopeOfWork.map((category) => (
                <div key={category.title} className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[20px] text-lake-ink mb-2">{category.title}</h3>
                  <SectionBridge heading={category.title} />
                  <p className="text-sm text-lake-mute mb-4">{category.description}</p>
                  <ul className="space-y-2">
                    {category.items.map((item) => (
                      <li key={item} className="flex items-start text-sm text-lake-ink">
                        <svg className="w-4 h-4 mr-2 mt-0.5 text-lake-spruce flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* CTA */}
        <section data-ba-dark-closing="" className="py-20 bg-lake-spruce">
          <div className={`${frame} text-center`}>
            <h2 className="font-lake-serif text-[36px] md:text-[44px] leading-[1.08] text-white mb-6">
              Interested in Our DOT Services?
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              Contact us to learn more about our rest area management capabilities and how we can support your transportation infrastructure.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="tel:+12073077903" className={pillLight}>
                Call +1 207 307-7903
              </a>
              <Link href="/services" className={pillGhostLight}>
                All Services
              </Link>
              <Link href="/states/utah" className={pillGhostLight}>
                Utah Rest Areas
              </Link>
            </div>
          </div>
        </section>
        </div>
      </LakesideShell>

      <Footer />
    </main>
  )
}
