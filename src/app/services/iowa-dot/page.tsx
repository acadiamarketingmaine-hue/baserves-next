import Navigation from '@/components/Navigation'
import SectionBridge from '@/components/property/lakeside/SectionBridge'
import Footer from '@/components/Footer'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { iowaRestAreas } from '@/data/iowa-rest-areas'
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
} from '@/components/property/lakeside'
import ServicePhoneFold, { FoldBody } from '@/components/services/ServicePhoneFold'

const RestAreaMap = dynamic(() => import('@/components/RestAreaMap'), { ssr: false })

export const metadata = {
  title: 'Iowa DOT Rest Area Management',
  description: 'BA Services manages 2 rest areas along I-29 in Sergeant Bluff, Iowa for the Iowa DOT — 24/7 janitorial, grounds maintenance, and facility management.',
  alternates: { canonical: '/services/iowa-dot' },
  openGraph: og('/services/iowa-dot'),
}

const sowSections = [
  {
    title: 'Continuous Staffing & Operational Responsibility',
    description: 'Ensuring rest areas are professionally staffed and operational throughout all designated service hours.',
    items: [
      'Trained attendants on-site during all operating hours',
      'Full-duration staffing coverage with no service gaps',
      'Continuously staffed facilities for traveler assistance',
      'Professionally trained and uniformed personnel',
    ],
  },
  {
    title: 'Interior Janitorial Services',
    description: 'Comprehensive cleaning and sanitation of all interior spaces to maintain the highest standards of hygiene.',
    items: [
      'Continuous restroom cleaning and sanitization',
      'Scheduled deep cleaning of all interior areas',
      'Maintenance of fixtures, floors, ceilings, walls, vents, and windows',
      'ADA-compliant restroom upkeep and accessibility maintenance',
      'Regular floor scrubbing and refinishing',
      'Immediate spill response and cleanup',
    ],
  },
  {
    title: 'Exterior Janitorial & Grounds',
    description: 'Maintaining clean, attractive, and well-kept exterior spaces and surrounding grounds.',
    items: [
      'Daily litter removal across all exterior areas',
      'Trash receptacle servicing and replacement',
      'Sweeping and washing of sidewalks and walkways',
      'Kiosk and picnic area cleaning and upkeep',
      'Landscaping, watering, and weeding of grounds',
    ],
  },
  {
    title: 'Waste Management & Sanitation Control',
    description: 'Efficient and hygienic waste handling to keep facilities clean and odor-free year-round.',
    items: [
      'Timely trash removal on scheduled rotations',
      'Cleaning and sanitizing of all waste receptacles',
      'Proper waste disposal in compliance with regulations',
      'Seasonal adjustments to waste management schedules',
    ],
  },
  {
    title: 'Facility Monitoring & Public Safety',
    description: 'Proactive monitoring to protect facilities and ensure a safe environment for all travelers.',
    items: [
      'Monitoring for vandalism, damage, and safety hazards',
      'Prompt reporting of maintenance and repair issues',
      'Assisting travelers with facility information and directions',
      'Maintaining daily logs and incident reports',
    ],
  },
  {
    title: 'Maintenance Support & Coordination',
    description: 'Hands-on maintenance and coordination with Iowa DOT to keep all systems running smoothly.',
    items: [
      'Routine facility inspections and walkthroughs',
      'Minor repairs and preventive maintenance tasks',
      'Reporting major equipment issues to Iowa DOT',
      'Detailed documentation of all maintenance activities',
    ],
  },
  {
    title: 'Compliance, Reporting & Quality Assurance',
    description: 'Meeting and exceeding Iowa DOT standards through rigorous reporting and continuous improvement.',
    items: [
      'Full compliance with Iowa DOT specifications and standards',
      'Staffing logs and attendance documentation',
      'Regular performance reviews and quality audits',
      'Ongoing employee training and certification programs',
    ],
  },
]

export default function IowaDotPage() {
  return (
    <main className="min-h-screen" data-ba-svc-phone="">
      <Navigation />
      <PageSchema
        url="/services/iowa-dot"
        name={`${metadata.title} | BA Services`}
        crumbName={metadata.title}
        description={metadata.description}
        type="WebPage"
        image="/images/iowa-dot-collage.png"
        mainEntity={serviceId('iowa-dot')}
        crumbs={[{ name: 'Services', url: '/services' }]}
        dataKeys={['src/data/iowa-rest-areas.ts']}
        nodes={[service('iowa-dot', { areaServed: ['IA'], subServices: sowSections.map((x) => x.title) })]}
      />

      <LakesideShell>
        <div data-ba-dot-page="">
        {/* Hero */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative pt-32 pb-20 bg-lake-spruce overflow-hidden">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image src="/images/iowa-dot-collage-web.jpg" alt="Iowa DOT Rest Areas" fill sizes="100vw" priority className="object-cover opacity-30" />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="badge bg-white/10 text-white mb-4">State DOT Contract</span>
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-6">
                Iowa <span className="text-green-400">Rest Area</span> Management
              </h1>
              <p data-ba-hero-subline="" className="text-xl text-white/90 leading-relaxed">
                BA Services partners with the Iowa Department of Transportation to maintain safe, clean, and welcoming rest areas along the I-29 corridor in western Iowa.
              </p>
              <SectionBridge heading="Iowa rest area management" tone="light" />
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
                { value: '2', label: 'Rest Areas' },
                { value: 'I-29', label: 'Corridor' },
                { value: '24/7', label: 'Service' },
                { value: 'Iowa DOT', label: 'Contract' },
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
            <h2 className={`${h2Class} text-lake-ink mb-3`}>Rest Area Locations</h2>
            <p className="text-lake-mute mb-8">Both facilities are located at Sergeant Bluff along Interstate 29, serving northbound and southbound travelers.</p>
            <RestAreaMap
              restAreas={iowaRestAreas}
              center={[42.375, -96.354]}
              zoom={13}
            />
          </div>
        </section>

        {/* Rest Areas List */}
        <section className="py-16 bg-lake-tint">
          <div className={frame}>
            <div data-ba-svc-lead="">
              <Image src="/images/iowa-dot-collage-web.jpg" alt="Iowa DOT rest area facilities managed by BA Services" fill sizes="(max-width: 767px) 100vw, 1px" className="object-cover" />
            </div>
            <h2 className={`${h2Class} text-lake-ink mb-8`}>Managed Facilities</h2>
            <div data-ba-dot-list="stack" className="grid md:grid-cols-2 gap-6">
              {iowaRestAreas.map((ra) => (
                <div key={`${ra.name}-${ra.direction}`} className="rounded-md border border-lake-line bg-white p-6">
                  <div className="flex items-start justify-between mb-4 gap-4">
                    <div>
                      <h3 className="font-lake-serif text-[20px] text-lake-ink">{ra.name}</h3>
                      <p className="text-sm text-lake-mute">{ra.city}, Iowa</p>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 bg-lake-spruce/10 text-lake-spruce text-xs font-semibold rounded-full">
                      {ra.direction}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm text-lake-mute">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-lake-moss" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                      Route: {ra.route} {ra.direction}
                    </div>
                  </div>
                  <a
                    href={ra.googleMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 mt-4 text-sm font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                  >
                    View on Google Maps
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Statement of Work */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame}>
            <div className="max-w-3xl mb-12">
              <Eyebrow label="Statement of Work" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>Scope of Services</h2>
              <p data-ba-fold-lead="" className="text-lg text-lake-mute leading-relaxed">
                BA Services provides comprehensive janitorial and facility support services for 2 interstate rest areas operated by the Iowa Department of Transportation, ensuring facilities remain clean, safe, fully operational, and welcoming to the traveling public.
              </p>
              <SectionBridge heading="Scope of Services" />
            </div>
            <FoldBody>
            <div data-ba-dot-scope="" className="grid md:grid-cols-2 gap-6">
              {sowSections.map((section) => (
                <div key={section.title} className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[20px] text-lake-ink mb-2">{section.title}</h3>
                  <SectionBridge heading={section.title} />
                  <p className="text-sm text-lake-mute mb-4">{section.description}</p>
                  <ul className="space-y-2">
                    {section.items.map((item) => (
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
              <Link href="/states/iowa" className={pillGhostLight}>
                Iowa Rest Areas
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
