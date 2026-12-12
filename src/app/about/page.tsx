import Image from 'next/image'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import VerifiedCredentialsBand from '@/components/VerifiedCredentialsBand'
import { og } from '@/lib/seo'
import { ORIGIN } from '@/lib/schema'
import { PageSchema } from '@/components/SchemaMarkup'
import { ListenButton } from '@/components/reader'
import { PhoneFaqItem, PhoneReadMore } from '@/components/PhoneFold'
import {
  LakesideShell,
  ClosingCta,
  Eyebrow,
  Mosaic,
  SectionActions,
  StickyBooking,
  bandTint,
  frame,
  h2 as h2Class,
  body as bodyClass,
  pillLight,
  pillGhostLight,
  RelatedPagesBand,
} from '@/components/property/lakeside'

const PropertyMap = dynamic(() => import('@/components/PropertyMap'), { ssr: false })

const values = [
  {
    title: 'Environmental Stewardship',
    description: 'We are committed to preserving and protecting the natural environments we manage for future generations.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Visitor Experience',
    description: 'Every decision we make is guided by our commitment to providing exceptional experiences for our visitors.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Community Partnership',
    description: 'We work hand-in-hand with local communities to ensure our recreation areas benefit everyone.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    title: 'Excellence in Service',
    description: 'We maintain the highest standards in facility management, safety, and customer service.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
  },
]

const stats = [
  { number: '15+', label: 'Recreation Areas Managed' },
  { number: '10+', label: 'Years of Experience' },
  { number: '10K+', label: 'Happy Visitors Annually' },
  { number: '100+', label: 'Dedicated Team Members' },
]

const operationSteps = [
  {
    step: '01',
    title: 'Daily Site & Facility Readiness',
    description: 'On-site hosts inspect campsites, cabins, bathhouses, and boat ramps every morning so arrivals are clean and stocked.',
  },
  {
    step: '02',
    title: 'Direct Online & Phone Reservations',
    description: 'Guests book verified campsites, cabins, and watercraft online in minutes or call our Bangor team for group and park guidance.',
  },
  {
    step: '03',
    title: 'Agency Accountability & Stewardship',
    description: 'We report maintenance, safety, and visitor metrics directly to federal, state, and DOT partners across nine states.',
  },
]

const aboutFaqs = [
  {
    q: 'What types of properties does BA Services manage?',
    a: 'BA Services manages 15+ federal, state, and local recreation areas, including national forest campgrounds, state park cabins, watercraft rentals, and DOT highway rest areas across nine states.',
  },
  {
    q: 'Where is BA Services headquartered?',
    a: 'BA Services, Inc. is headquartered in Bangor, Maine, with on-site campground hosts, maintenance crews, and area managers stationed at every managed property.',
  },
  {
    q: 'How do I reserve a campsite, cabin, or boat rental?',
    a: 'Browse our Experiences directory to choose your park and reserve online, or call our Bangor office at (207) 307-7903 for booking assistance.',
  },
  {
    q: 'How can a public agency partner with BA Services?',
    a: 'Federal, state, and municipal agencies can reach our operations leadership through the Contact Us page or by calling (207) 307-7903 to discuss concession and facility management contracts.',
  },
]

/**
 * Phone-only photo (767px and under, v2 only) that opens a section full width before its words.
 * Real BA photos from public/images only. Hidden by default; the v2 phone CSS below shows it,
 * so desktop and ?v=1 are unchanged.
 */
function PhoneLeadPhoto({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div data-ba-phone-lead-photo="" className={`relative -mx-5 hidden overflow-hidden ${/aspect-/.test(className) ? '' : 'aspect-[3/2]'} ${className}`}>
      <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
    </div>
  )
}

/* Phone space (767px and under, v2 only): bands shown as plain ruled text instead of boxes. */
const phoneCss = `
/* Small laptops (v2 only): four value cards are too narrow for "Environmental" at 22px, so they sit 2 x 2. */
@media (min-width: 1024px) and (max-width: 1279px) {
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-values] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-phone-lead-photo] { display: block; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-phone-fold-more][data-closed],
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-phone-faq-answer][data-closed] { display: none; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-phone-fold-toggle] { display: inline-flex; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-mosaic] { padding-top: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-mosaic] > div:first-child { margin-bottom: 24px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-mission] { padding-top: 40px; padding-bottom: 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-steps] { margin-top: 24px; grid-template-columns: minmax(0, 1fr); gap: 0; border-bottom: 1px solid #d7ddd9; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-steps] > div { border-radius: 0; border: 0; border-top: 1px solid #d7ddd9; background: transparent; padding: 16px 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-values-band] { padding-top: 0; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-about-values-band] .text-center.mb-16 { margin-bottom: 32px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-values] { gap: 0; border-bottom: 1px solid #d7ddd9; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] [data-ba-about-values] > [data-ba-about-value] { display: block; border-radius: 0; border: 0; border-top: 1px solid #d7ddd9; background: transparent; padding: 20px 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-value-num] { margin-bottom: 10px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-value-num] > span:last-child { display: none; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] [data-ba-about-value] > [data-ba-about-value-icon].w-16.h-16 { width: 40px; height: 40px; margin-bottom: 0; flex-shrink: 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] [data-ba-about-value] h3.font-lake-serif { margin-bottom: 6px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-faqs] { padding-top: 0; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-about-faqs] h2.mb-8 { margin-bottom: 20px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-faq-grid] { gap: 0; border-bottom: 1px solid #d7ddd9; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-faq-grid] > [data-ba-phone-faq] { border-radius: 0; border: 0; border-top: 1px solid #d7ddd9; background: transparent; padding: 8px 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-faq-grid] > [data-ba-phone-faq] h3 { margin-bottom: 0; font-size: 18px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-faq-grid] [data-ba-phone-faq-answer] { padding-bottom: 12px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-lk-closing] h2.font-lake-serif { font-size: 34px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) { padding-top: 20px; padding-bottom: 20px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 0; border-bottom: 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) .grid > div,
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) .grid > div:nth-child(even) { padding: 2px 6px 2px 8px; border-bottom: 0; border-left: 1px solid rgba(255, 255, 255, 0.2); }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) .grid > div:first-child { border-left: 0; padding-left: 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) .grid > div > div:first-child { font-size: 26px; margin-bottom: 4px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-stats].py-16.bg-lake-spruce:has(> div > .grid.grid-cols-2.md\\:grid-cols-4) .grid > div > div:last-child { font-size: 10.5px; line-height: 1.3; letter-spacing: 0.02em; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-mosaic] { padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-about-mission] [data-ba-about-mission-grid] { gap: 2rem; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] { padding-top: 40px; padding-bottom: 40px; border-top: 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] > div { padding-left: 20px; padding-right: 20px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] > div > div:first-child { margin-bottom: 24px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] h2 { font-size: 30px; line-height: 34px; margin-bottom: 16px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] > div > div:last-child { border-left: 0; border-right: 0; border-bottom: 0; background: transparent; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] article { padding: 20px 0; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] article > p { margin-top: 12px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-v2-section="verified-credentials"] > div > div:last-child > div:last-child { background: transparent; padding: 16px 0 0; gap: 4px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-value] { box-shadow: none; transform: none; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-ba-about-value-icon] svg { width: 22px; height: 22px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] [data-ba-about-value] h3.font-lake-serif { font-size: 19px; line-height: 25px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-related-pages] { padding-top: 40px; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] section[data-ba-related-pages] .grid { margin-top: 20px; gap: 0; border-top: 1px solid #d7ddd9; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-related-pages] .grid > a.group.rounded-md { border: 0; border-bottom: 1px solid #d7ddd9; border-radius: 0; background: transparent; box-shadow: none; padding: 16px 0 4px; }
  html[data-ba-v2="1"] main[data-ba-page="about"] [data-lakeside] section[data-ba-related-pages] .grid > a.group.rounded-md > span:last-child { padding-top: 4px; }
}
`

export const metadata = {
  title: { absolute: 'About BA Services | Campground and Park Management' },
  description: 'BA Services, Inc. manages 15+ campgrounds, national forests, state parks, and DOT rest areas across 9 states with 100+ team members.',
  alternates: {
    canonical: '/about',
  },
  openGraph: og('/about'),
}

export default function AboutPage() {
  return (
    <main className="min-h-screen" data-ba-page="about">
      <style dangerouslySetInnerHTML={{ __html: phoneCss }} />
      <Navigation />
      <PageSchema
        url="/about"
        name="About BA Services Recreation Management"
        crumbName="About Us"
        description="BA Services, Inc. manages 15+ campgrounds, national forests, state parks, and DOT rest areas across 9 states with 100+ dedicated team members."
        type="AboutPage"
        image="/images/monongahela/spruce-knob-panorama.jpg"
        nodes={[
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/about#faq`,
            mainEntity: aboutFaqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />

      <LakesideShell>
        {/* Band 1: Hook */}
        <section data-lk-hero-section="" data-ba-inner-hero="photo" className="relative pt-24 pb-16 md:pt-32 md:pb-20">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image
              src="/images/monongahela/spruce-knob-panorama.jpg"
              alt="Spruce Knob panorama in Monongahela National Forest managed by BA Services"
              fill
              sizes="100vw"
              priority
              unoptimized
              className="object-cover"
            />
            <div data-ba-hero-scrim="" className="absolute inset-0 bg-black/60" />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="badge bg-white/10 text-white mb-4">About BA Services</span>
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-5">
                Connecting People with Nature Across America&apos;s Public Lands
              </h1>
              <h2 data-ba-hero-subhead="" className="font-lake-serif text-[22px] leading-snug text-white md:text-[28px]">
                15+ campgrounds, national forests, state parks, and DOT rest areas across 9 states.
              </h2>
              <p data-ba-hero-subline="" className="mt-4 max-w-2xl text-[17px] text-white/90 leading-relaxed">
                From the rockbound coast of Maine to the high ridges of West Virginia and the
                scenic corridors of Utah, our on-site teams keep public recreation areas clean,
                stocked, and ready for effortless <Link href="/" className="underline hover:text-white transition-colors">outdoor stays</Link>.
              </p>
              <div data-ba-hero-cta-group="">
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href="/experiences" className={pillLight}>
                    Explore Campgrounds &amp; Parks
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                  <a href="tel:+12073077903" className={pillGhostLight}>
                    Call (207) 307-7903
                  </a>
                  <Link href="/contact?topic=partnership" className={pillGhostLight}>
                    Partner With Us
                  </Link>
                </div>
                <div className="mt-6">
                  <ListenButton variant="light" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Visual Awe & Scale Proof */}
        <section data-ba-about-stats="" className="py-16 bg-lake-spruce">
          <div className={frame}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                  <div className="text-white/80 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section data-ba-about-mosaic="" className="pt-14 md:pt-20">
          <div className="mx-auto mb-8 w-full max-w-[1440px] px-5 md:mb-10 md:px-12 lg:px-24">
            <div className="max-w-2xl">
              <Eyebrow label="Across Nine States" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Public Lands Kept Ready for Every Season</h2>
            </div>
          </div>
          <Mosaic
            photos={[
              { src: '/images/long-lake/dock.jpg', alt: 'Wooden dock overlooking calm water at Long Lake Outdoor Center in Michigan' },
              { src: '/images/clear-creek-swimming.jpg', alt: 'Swimming beach on Lewis Smith Lake at Clear Creek Recreation Area in Alabama' },
              { src: '/images/meramec-state-park/cabin-2.jpg', alt: 'Stone-and-timber cabin nestled in the trees at Meramec State Park in Missouri' },
            ]}
            caption="Lakeside campgrounds, national forest trailheads, and highway rest areas staffed by local BA Services crews."
          />
        </section>

        {/* Band 3: Peak Interest & How We Operate */}
        <section data-ba-about-mission="" className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <div data-ba-about-mission-grid="" className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <div>
                <Eyebrow label="Our Mission" rule className="mb-4" />
                <h2 className={`${h2Class} text-lake-ink`}>How We Keep Public Recreation Areas Ready Every Day</h2>
                <PhoneReadMore
                  className="mt-6 space-y-4"
                  more={
                    <>
                      <div className="space-y-4">
                        <p className={bodyClass}>
                          Our on-site teams handle reservations, groundskeeping, trail readiness, utility
                          inspections, and visitor support across nine states so families arrive to clean
                          sites, working amenities, and clear local guidance. Contracting officers reviewing
                          a concession handover can start with the{' '}
                          <Link href="/government-concession-rfp-partner-guide" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">government concession RFP partner guide</Link>.
                          {' '}See the <Link href="/guides/federal-recreation-concession-mobilization-transition-guide" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">mobilization guide</Link> for the transition work behind season opening.
                        </p>
                        <p className={bodyClass}>
                          Whether you are booking a lakeside cabin, launching a kayak, or stopping at a
                          highway welcome center, we stand behind every stay and invite guests to{' '}
                          <Link href="/leave-a-review" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">share your experience</Link> after visiting.
                        </p>
                      </div>
                      <div data-ba-about-steps="" className="mt-8 grid gap-4 sm:grid-cols-3">
                        {operationSteps.map((item) => (
                          <div key={item.step} className="rounded-md border border-lake-line bg-white p-4">
                            <span className="text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                            <h3 className="mt-1 font-lake-serif text-[18px] leading-snug text-lake-ink">{item.title}</h3>
                            <p className="mt-2 text-[14px] leading-[1.55] text-lake-mute">{item.description}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  }
                >
                  <p className={bodyClass}>
                    Public lands thrive when daily operations match the beauty of the landscape.
                    BA Services partners with federal, state, and local agencies to deliver full-service
                    campground hosting, preventive facility maintenance, and responsive{' '}
                    <Link href="/services" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">recreation area management</Link>.
                  </p>
                </PhoneReadMore>
                <SectionActions
                  className="mt-8"
                  primary={{ label: 'Explore Locations', url: '/experiences', kind: 'internal' }}
                  secondary={[{ label: 'Request Agency RFP', url: '/contact?topic=partnership', kind: 'internal' }]}
                />
              </div>
              <div data-ba-about-map-wrap="" className="relative aspect-square overflow-hidden rounded-md">
                <PropertyMap />
              </div>
            </div>
            <PhoneLeadPhoto
              className="mt-10"
              src="/images/monongahela/spruce-treetops.jpg"
              alt="Red spruce treetops at Spruce Knob in Monongahela National Forest, West Virginia"
            />
          </div>
        </section>

        {/* Band 3b: Verified Federal & State Credentials Ledger */}
        <VerifiedCredentialsBand id="verified-credentials" tone="white" />

        {/* Band 4: Local & Stewardship Proof */}
        <section data-ba-about-values-band="" className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <div className={frame}>
            <PhoneLeadPhoto
              className="mb-8"
              src="/images/long-lake/lake-through-trees.jpg"
              alt="Lake seen through the trees at Long Lake Outdoor Center in Michigan"
            />
            <div className="text-center mb-16">
              <Eyebrow label="Stewardship Standards" className="mb-4 flex flex-col items-center" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>What Guides Every Property We Manage</h2>
              <p className={`${bodyClass} max-w-2xl mx-auto`}>
                Headquartered in Bangor, Maine since 2001, our standards protect natural resources
                while raising the bar for visitor hospitality and agency accountability.
              </p>
            </div>

            <div data-ba-about-values="" className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <div key={value.title} data-ba-about-value="" className="lk-card rounded-md border border-lake-line bg-white p-8">
                  <div data-ba-about-value-icon="" data-ba-legacy="" className="w-16 h-16 rounded-full bg-lake-spruce/10 text-lake-spruce flex items-center justify-center mb-6">
                    {value.icon}
                  </div>
                  <div data-ba-v2-only="" data-ba-about-value-num="" aria-hidden="true" className="mb-6 flex items-center gap-3">
                    <span className="font-[Montserrat,Inter,system-ui,sans-serif] text-[13px] font-semibold leading-none tracking-[0.18em] text-lake-spruce">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="h-px flex-1 bg-lake-line" />
                  </div>
                  <div>
                    <h3 className="font-lake-serif text-[22px] leading-tight text-lake-ink mb-3">{value.title}</h3>
                    <p className="text-[15px] leading-[1.6] text-lake-mute">{value.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4b: Frequently Asked Questions */}
        <section data-ba-about-faqs="" className="py-14 md:py-20 bg-white">
          <div className={frame}>
            <PhoneLeadPhoto
              className="mb-8 aspect-[16/9]"
              src="/images/clear-creek-overview.jpg"
              alt="Clear Creek Recreation Area entrance sign in Bankhead National Forest, Alabama"
            />
            <div className="max-w-3xl">
              <Eyebrow label="Common Questions" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions About BA Services</h2>
            </div>
            <div data-ba-about-faq-grid="" className="grid gap-6 md:grid-cols-2">
              {aboutFaqs.map((item) => (
                <PhoneFaqItem
                  key={item.q}
                  q={item.q}
                  className="rounded-md border border-lake-line bg-lake-paper/40 p-6"
                  headingClassName="font-lake-serif text-[20px] leading-snug text-lake-ink mb-2"
                  a={<p className="text-[15px] leading-[1.6] text-lake-mute">{item.a}</p>}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Band 4c — Cross-links to the rest of the site */}
        <RelatedPagesBand
          v2Tone="tint"
          eyebrow="Keep exploring"
          heading="Where to go next"
          intro="The parks we manage, the rates they print, and the services that keep them ready."
          links={[
            {
              href: '/services',
              meta: 'What we manage',
              title: 'Facility & grounds management',
              description: 'Campground operations, landscaping, rest area cleaning, and preventive maintenance across nine states.',
              cta: 'See the services',
            },
            {
              href: '/states',
              meta: '9-state directory',
              title: 'Parks by state',
              description: 'Filter the campgrounds, state parks, national forests, and DOT rest areas in every state we operate.',
              cta: 'Browse the directory',
            },
            {
              href: '/pricing',
              meta: 'Published rates',
              title: 'Cabin & campground rates',
              description: 'Cabin, motel, watercraft, shelter, range, and wedding rates, printed on each park page before you book.',
              cta: 'See the rate board',
            },
          ]}
        />

        {/* Band 5: Inspire Frictionless Action */}
        <ClosingCta
          photo={{ src: '/images/bankhead-bicycle-trail.jpg', alt: 'Paved recreation trail beside a lake in Bankhead National Forest' }}
          heading="Ready to Plan Your Next Stay or Partnership?"
          text="Browse our managed campgrounds and parks across nine states, or speak directly with our Bangor headquarters."
          primary={{ label: 'Explore Locations', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Join Our Team', url: '/careers', kind: 'internal' }}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Book Your Stay', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
