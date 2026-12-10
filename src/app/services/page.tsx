import Link from 'next/link'
import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import ServiceAccordion from '@/components/ServiceAccordion'
import VerifiedCredentialsBand from '@/components/VerifiedCredentialsBand'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { faq } from '@/lib/schema'
import { ListenButton } from '@/components/reader'
import { PhoneFaqItem } from '@/components/PhoneFold'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneReadMore from '@/components/property/lakeside/PhoneReadMore'
import '@/components/property/lakeside/core-phone.css'
import {
  LakesideShell,
  Eyebrow,
  SplitFeature,
  IconChipList,
  frame,
  bandTint,
  h2 as h2Class,
  pillLight,
  pillGhostLight,
  StickyBooking,
  RelatedPagesBand,
} from '@/components/property/lakeside'

const services = [
  {
    name: 'Campground & Park Maintenance',
    slug: 'campground-park-maintenance',
    description: 'Comprehensive maintenance services ensuring pristine facilities and grounds year-round for recreation areas of all sizes.',
    features: [
      'Facility inspections and repairs',
      'Utility system maintenance',
      'Road and trail upkeep',
      'Equipment maintenance',
      'Emergency response services',
    ],
    image: '/images/long-lake/fall-foliage.jpg',
  },
  {
    name: 'Landscaping & Groundskeeping',
    slug: 'landscaping-and-groundskeeping',
    description: 'Professional landscaping services maintaining natural beauty and visitor safety across recreation areas.',
    features: [
      'Lawn care and mowing',
      'Tree and shrub maintenance',
      'Native plant management',
      'Erosion control',
      'Seasonal cleanup',
    ],
    image: '/images/Burlingame1-2048x1365.jpg',
  },
  {
    name: 'Rest Area Cleaning & Upkeep',
    slug: 'rest-area-cleaning-and-upkeep',
    description: 'Thorough cleaning and upkeep of rest areas ensuring visitor comfort, hygiene, and satisfaction.',
    features: [
      'Restroom sanitization',
      'Trash removal and recycling',
      'Picnic area maintenance',
      'Water fountain upkeep',
      'Signage maintenance',
    ],
    image: '/images/DSC_0103-2048x1365.jpg',
  },
  {
    name: 'Preventive Maintenance & Repairs',
    slug: 'preventive-maintenance-and-repairs',
    description: 'Proactive maintenance and repairs preventing issues before they impact visitors or facilities.',
    features: [
      'Scheduled inspections',
      'Preventive repairs',
      'System upgrades',
      'Safety compliance',
      'Documentation and reporting',
    ],
    image: '/images/monongahela/spruce-knob-panorama.jpg',
  },
]

const operatingSteps = [
  {
    step: '01',
    title: 'Site Assessment & Mobilization',
    body: 'We audit utilities, grounds, bathhouses, and seasonal traffic patterns before opening day so crews arrive equipped for the exact demands of each park or rest area.',
  },
  {
    step: '02',
    title: 'Daily Grounds, Facilities & Visitor Operations',
    body: 'On-site managers and field technicians handle daily cleaning, landscaping, camper support, and rapid repairs without waiting on distant contractors.',
  },
  {
    step: '03',
    title: 'Compliance Reporting & Preventive Upkeep',
    body: 'Structured inspection logs, safety documentation, and preventive maintenance protect public infrastructure and keep agency partners informed all season.',
  },
]

const rfpFaqs = [
  {
    question: 'What types of public contracts does BA Services manage?',
    answer: 'BA Services operates U.S. Forest Service recreation concessions, state park campgrounds, and state DOT interstate rest area contracts across the United States, including statewide networks for Utah DOT and corridor contracts for Iowa DOT.',
  },
  {
    question: 'How does BA Services mobilize for a new federal or state facility contract?',
    answer: 'Before opening day, our operations team completes a full site assessment of utilities, bathhouses, grounds, and seasonal traffic patterns, then stages equipment and onboards local on-site managers and field technicians.',
  },
  {
    question: 'Does BA Services provide continuous staffing and compliance reporting?',
    answer: 'Yes. We provide uniformed on-site attendants, maintenance technicians, and regional area managers backed by daily inspection logs, safety documentation, and structured agency compliance reports.',
  },
  {
    question: 'Can BA Services manage both multi-site regional portfolios and individual parks?',
    answer: 'Yes. Our operating model scales from single national forest campgrounds and state parks to 28-site statewide DOT rest area networks.',
  },
  {
    question: 'How can an agency request a capability statement or RFP response?',
    answer: 'Agency contracting officers and park partners can submit a partnership inquiry online at /contact?topic=partnership or call our operations team directly at +1 207 307-7903.',
  },
]

const PAGE_DESCRIPTION =
  'Campground maintenance, landscaping, rest area cleaning, and preventive repairs for federal forests, state parks, and DOT facilities nationwide.'

export const metadata = {
  title: { absolute: 'Campground and Rest Area Maintenance | BA Services' },
  description: 'Campground maintenance, landscaping, rest area cleaning, and preventive repairs for federal forests, state parks, and DOT facilities nationwide.',
  alternates: {
    canonical: '/services',
  },
  openGraph: og('/services'),
}

export default function ServicesPage() {
  return (
    <main data-ba-core-phone="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url="/services"
        name="Recreation Facility Management Services"
        crumbName="Services"
        description={PAGE_DESCRIPTION}
        type="CollectionPage"
        image="/images/services-hero.jpg"
        nodes={[faq('/services', rfpFaqs)]}
      />

      <LakesideShell>
        {/* Band 1: Hook — Clean Above-the-Fold Hero */}
        <section data-lk-hero-section="" data-ba-inner-hero="photo" className="relative pt-32 pb-20 bg-lake-spruce overflow-hidden">
          <Image
            src="/images/services-hero.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-20"
            aria-hidden="true"
          />
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-4">
                Recreation Facility &amp; Campground Management
              </h1>
              <h2 data-ba-hero-subhead="" className="text-xl md:text-2xl font-medium text-white/95 mb-5 leading-snug">
                Full-service operations for federal forests, state parks, and interstate rest areas.
              </h2>
              <p data-ba-hero-subline="" className="text-base md:text-lg text-white/85 leading-relaxed max-w-2xl">
                BA Services staffs, maintains, and protects public recreation and transportation facilities nationwide with dedicated on-site crews.
              </p>
              <div data-ba-hero-actions="" className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/contact?topic=partnership" className={pillLight}>
                  Request Proposal / RFP
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <a href="tel:+12073077903" className={pillGhostLight}>
                  Call +1 207 307-7903
                </a>
              </div>
              <div data-ba-hero-subactions="" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link
                  href="/experiences"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-white/95 underline decoration-white/40 decoration-1 underline-offset-[6px] hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Planning a visit? Browse campgrounds &amp; parks
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <ListenButton variant="light" />
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Visual Awe & Management Portfolio */}
        <section className="py-16 md:py-20 bg-white">
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/utah-welcome-sign-1600.jpg', alt: 'The Welcome to Utah highway sign, on the state where BA Services runs the statewide rest area contract' }} />
            <div className="max-w-3xl mb-10">
              <Eyebrow label="Management Portfolio" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>Active Contracts &amp; Scope of Services</h2>
              <PhoneReadMore height={78}>
              <p className="text-lg md:text-xl text-lake-mute leading-relaxed">
                From U.S. Forest Service concessions to state DOT rest area contracts, we manage a diverse portfolio of public properties across America. Explore our active contracts below. Procurement teams comparing a handover can read the{' '}
                <Link href="/government-concession-rfp-partner-guide" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">government concession RFP partner guide</Link>.
                {' '}For a season-one handoff, see the <Link href="/guides/federal-recreation-concession-mobilization-transition-guide" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">concession mobilization and transition guide</Link>.
                {' '}To define measurable daily standards, use the <Link href="/guides/park-and-rest-area-operations-maintenance-sla-guide" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">park and rest area operations SLA guide</Link>.
              </p>
              </PhoneReadMore>
            </div>
            <ServiceAccordion />
          </div>
        </section>

        {/* Band 3: Peak Interest & Concrete Operating Mechanism */}
        <section className={`py-16 md:py-24 ${bandTint}`}>
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/long-lake/grounds.jpg', alt: 'Mowed grounds and cabins under the trees at Long Lake Outdoor Center' }} />
            <div className="max-w-3xl mb-12">
              <Eyebrow label="How We Operate" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>
                How BA Services Keeps Public Sites Ready Every Day
              </h2>
              <p className="text-lg text-lake-mute leading-relaxed">
                Public recreation areas and highway rest stops face heavy seasonal demand. Our three-part operating model pairs local crews with disciplined preventive care—see the evaluation breakdown in our{' '}
                <Link href="/guides/municipal-state-park-campground-management-partner-guide" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">municipal and state park campground management guide</Link>.
              </p>
            </div>
            <div data-ba-core-steps="" className="grid md:grid-cols-3 gap-6">
              {operatingSteps.map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-lake-line rounded-md p-6 md:p-8 flex flex-col"
                >
                  <span className="text-xs font-semibold tracking-widest text-lake-spruce uppercase mb-3">
                    <span data-ba-step-word="">Step </span>{item.step}
                  </span>
                  <h3 className="font-lake-serif text-2xl text-lake-ink mb-3">
                    {item.title}
                  </h3>
                  <p className="text-lake-mute leading-relaxed text-[15px]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: Authority & Core Capabilities */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <div className="max-w-3xl mb-14 md:mb-20">
              <Eyebrow label="Core Capabilities" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>
                Dedicated Divisions for Every Recreation Asset
              </h2>
              <p className="text-lg text-lake-mute leading-relaxed">
                Whether your agency needs full-season campground operations or 24/7 highway rest area sanitation, each division is staffed and equipped for the field. <Link href="/about" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Learn more about BA Services</Link>.
              </p>
            </div>
            <div className="space-y-16 md:space-y-24">
              {services.map((service, index) => (
                <SplitFeature
                  key={service.slug}
                  reverse={index % 2 === 1}
                  photo={{ src: service.image, alt: service.name }}
                  heading={service.name}
                  paragraphs={[service.description]}
                >
                  <IconChipList items={service.features} className="mt-6" />
                  <div className="mt-8">
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                    >
                      More about {service.name}
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                  </div>
                </SplitFeature>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4a: Verified Federal & State Credentials Ledger */}
        <VerifiedCredentialsBand id="verified-credentials" tone="tint" />

        {/* Band 4b: Government & Agency Procurement FAQ */}
        <section data-ba-services-rfp-faq="" className={`py-16 md:py-24 ${bandTint}`}>
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/iowa-dot-collage-web.jpg', alt: 'Lewis and Clark historical relief panels at Iowa DOT I-29 rest area facilities managed by BA Services' }} />
            <div className="max-w-3xl mb-12">
              <Eyebrow label="Agency Procurement & RFP FAQ" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>
                Common Questions from Public Agencies &amp; Contracting Officers
              </h2>
              <p className="text-lg text-lake-mute leading-relaxed">
                Straight answers on how BA Services mobilizes, staffs, and reports across federal, state, and DOT facility contracts.
              </p>
            </div>
            <div data-ba-core-faq="" className="grid md:grid-cols-2 gap-6">
              {rfpFaqs.map((item) => (
                <PhoneFaqItem
                  key={item.question}
                  className="bg-white border border-lake-line rounded-md p-6 md:p-8"
                  headingClassName="font-lake-serif text-xl text-lake-ink mb-3"
                  q={item.question}
                  a={
                    <p className="text-lake-mute leading-relaxed text-[15px]">
                      {item.answer}
                    </p>
                  }
                />
              ))}
            </div>
          </div>
        </section>

        {/* Band 4c: Cross-links to the other core pages */}
        <RelatedPagesBand
          tone="white"
          v2Tone="tint"
          eyebrow="Keep exploring"
          heading="Rates, parks, and the crew behind the contract"
          intro="Everything else an agency partner or a visitor needs, one click from here."
          links={[
            {
              href: '/pricing',
              meta: 'Published rates',
              title: 'Pricing & rates',
              description: 'Cabin, motel, watercraft, range, shelter, and wedding rates exactly as each park page prints them.',
              cta: 'See the rate board',
              image: { src: '/images/meramec-state-park/cabin-2.jpg', alt: 'A stone-and-timber cabin at Meramec State Park' },
            },
            {
              href: '/states',
              meta: '9-state directory',
              title: 'Parks by state',
              description: 'Filter all nine states to compare campgrounds, state parks, national forests, and DOT rest areas.',
              cta: 'Browse the directory',
              image: { src: '/images/meramec-state-park/float-takeout.jpg', alt: 'River float take-out below a wooded bank at Meramec State Park, Missouri' },
            },
            {
              href: '/careers',
              meta: 'Jobs outdoors',
              title: 'Careers with BA Services',
              description: 'Seasonal and full-time campground hosts, maintenance technicians, and program coordinators, hired locally.',
              cta: 'See open roles',
              image: { src: '/images/long-lake/fall-aerial.jpg', alt: 'Aerial view of autumn foliage at Long Lake Outdoor Center' },
            },
          ]}
        />

        {/* Band 5: Inspire Frictionless Action */}
        <section data-lk-closing="" className="relative isolate overflow-hidden py-16 md:py-24 bg-lake-spruce text-white">
          <div
            className="absolute inset-0 -z-10 bg-cover bg-center opacity-25"
            style={{ backgroundImage: "url('/images/monongahela/spruce-knob-panorama.jpg')" }}
            aria-hidden="true"
          />
          <div className={`${frame} text-center`}>
            <h2 className="font-lake-serif text-[36px] leading-[1.08] tracking-[-0.01em] md:text-[52px] lg:text-[60px] text-white">
              Need Professional Facility Management?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-[1.6] text-white/90 md:mt-6 md:text-[18px]">
              <Link href="/contact" className="underline decoration-1 underline-offset-[6px] hover:decoration-white">Contact our operations team</Link> to discuss your recreation area or agency contract. Looking to work outdoors? Explore our <Link href="/careers" className="underline decoration-1 underline-offset-[6px] hover:decoration-white">career opportunities</Link>.
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 md:flex-row md:items-center md:justify-center md:gap-4">
              <a href="tel:+12073077903" className={pillLight}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call +1 207 307-7903
              </a>
              <Link href="/contact?topic=partnership" className={pillGhostLight}>
                Request Partnership Info
              </Link>
            </div>
          </div>
        </section>
        {/* Sticky booking CTA on the funnel page, same bar as the property pages. */}
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Partnership Inquiries', url: '/contact?topic=partnership', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
