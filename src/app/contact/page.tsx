import { Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import ContactForm from '@/components/ContactForm'
import { og } from '@/lib/seo'
import { ORIGIN } from '@/lib/schema'
import { PageSchema } from '@/components/SchemaMarkup'
import { ListenButton } from '@/components/reader'
import { PhoneFaqItem } from '@/components/PhoneFold'
import {
  LakesideShell,
  ClosingCta,
  SectionActions,
  Eyebrow,
  bandTint,
  frame,
  h2 as h2Class,
  body as bodyClass,
  pillLight,
  pillGhostLight,
  StickyBooking,
  RelatedPagesBand,
} from '@/components/property/lakeside'

const contactPaths = [
  {
    eyebrow: 'Visitor Reservations',
    title: 'Campground & Cabin Reservations',
    description:
      'Reserve campsites, lakeside cabins, pavilions, and watercraft directly online across our managed parks.',
    primary: { label: 'Browse All Parks', href: '/experiences' },
    links: [
      { label: 'Campground Rentals', href: '/experiences/categories/campground-rentals' },
      { label: 'Meramec State Park', href: '/experiences/meramec-state-park' },
      { label: 'Long Lake Outdoor Center', href: '/long-lake-outdoor-center' },
    ],
  },
  {
    eyebrow: 'Public Agencies',
    title: 'Agency & Municipal Partnerships',
    description:
      'Federal, state, and DOT leaders can request a concession, campground, or rest area management proposal.',
    primary: { label: 'Start Partnership Inquiry', href: '#inquiry-form' },
    links: [
      { label: 'Management Services', href: '/services' },
      { label: 'About BA Services', href: '/about' },
    ],
  },
  {
    eyebrow: 'Team & Feedback',
    title: 'Careers & Rest Area Feedback',
    description:
      'Apply for seasonal or year-round site roles across nine states, or send feedback directly to a facility manager.',
    primary: { label: 'Apply for Careers', href: '/careers' },
    links: [
      { label: 'Leave Rest Area Feedback', href: '/leave-a-review' },
    ],
  },
]

const contactFaqs = [
  {
    q: 'How do I book or modify a campsite, cabin, or watercraft reservation?',
    a: 'Select your park on our Experiences directory to reserve online in minutes, or call our Bangor office at (207) 307-7903 Monday through Friday, 9:00 AM to 5:00 PM ET for booking support.',
  },
  {
    q: 'How can a federal, state, or municipal agency request a management proposal?',
    a: 'Use the partnership inquiry form on this page or email andrew@baserves.com with your facility location, agency name, and operational scope. Our leadership team responds promptly from Bangor, Maine.',
  },
  {
    q: 'Where do I submit feedback about a highway rest area or campground stay?',
    a: 'Use our Leave a Review page to select the specific rest area or park so your note routes directly to the responsible area manager.',
  },
  {
    q: 'How do I apply for seasonal campground host or maintenance positions?',
    a: 'Complete our online employment application on the Careers page or email your resume to OfficeManager@BAServes.com.',
  },
]

/* Phone space (767px and under, v2 only): tighter ruled paths, plain ruled text instead of boxes. */
const phoneCss = `
@media (max-width: 767px) {
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-phone-lead-photo] { display: block; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-phone-faq-answer][data-closed] { display: none; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] section[data-ba-contact-routing] { padding-top: 40px; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-head].mb-10 { margin-bottom: 24px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] section[data-ba-contact-form-band] { padding-top: 0; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] section[data-ba-contact-faqs] { padding-top: 0; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] section[data-ba-contact-faqs] h2.mb-8 { margin-bottom: 20px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-faq-item] [data-ba-phone-faq-answer] { padding-bottom: 12px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] section[data-lk-closing] h2.font-lake-serif { font-size: 34px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-lead] { font-size: 16px; line-height: 1.55; padding-left: 16px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-row] { padding: 18px 0 14px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-eyebrow] { margin-bottom: 6px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-row] h3 { font-size: 21px; margin-bottom: 6px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-row] > div > p:not([data-ba-contact-routing-eyebrow]) { font-size: 15px; line-height: 1.55; margin-bottom: 4px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-links] { display: flex; flex-wrap: wrap; column-gap: 20px; row-gap: 0; margin-bottom: 2px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-routing-links] > li { margin-top: 0; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] div[data-ba-contact-hq],
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] div[data-ba-contact-hq].border-lake-line { margin-top: 40px; padding-top: 32px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-hq-grid] { background: transparent; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-hq-item] { padding: 14px 0; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-faqs-grid] { gap: 0; border-bottom: 1px solid #d7ddd9; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-faq-item] { padding: 8px 0; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-faq-item] h3 { font-size: 19px; margin-bottom: 0; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-ba-contact-faq-item] p { font-size: 15px; line-height: 1.6; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] section[data-ba-related-pages] { padding-top: 40px; padding-bottom: 40px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] section[data-ba-related-pages] .grid { margin-top: 20px; gap: 0; border-top: 1px solid #d7ddd9; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] section[data-ba-related-pages] .grid > a.group.rounded-md { border: 0; border-bottom: 1px solid #d7ddd9; border-radius: 0; background: transparent; box-shadow: none; padding: 16px 0 4px; }
  html[data-ba-v2="1"] main[data-ba-page="contact"] [data-lakeside] section[data-ba-related-pages] .grid > a.group.rounded-md > span:last-child { padding-top: 4px; }
}
`

export const metadata = {
  title: { absolute: 'Contact BA Services | Bangor, Maine Office' },
  description: 'Reach BA Services for campground reservations, career opportunities, partnership inquiries, or rest area feedback. Call +1-207-307-7903 from Bangor, Maine.',
  alternates: { canonical: '/contact' },
  openGraph: og('/contact'),
}

export default function ContactPage() {
  return (
    <main className="min-h-screen" data-ba-page="contact">
      <style dangerouslySetInnerHTML={{ __html: phoneCss }} />
      <Navigation />
      <PageSchema
        url="/contact"
        name="Contact BA Services in Bangor, Maine"
        crumbName="Contact Us"
        description="Reach BA Services for career opportunities, partnership inquiries, or rest area feedback. Call +1-207-307-7903 or email us from Bangor, Maine."
        type="ContactPage"
        image="/images/long-lake/weddings/lake-dock-wide.jpg"
        nodes={[
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/contact#faq`,
            mainEntity: contactFaqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />

      <LakesideShell>
        {/* Band 1: Hook */}
        <section data-lk-hero-section="" data-ba-inner-hero="utility" className="relative pt-32 pb-16 bg-lake-spruce overflow-hidden">
          {/* CSS background keeps the lakeside wash without a priority fill Image as LCP */}
          <Image
            src="/images/long-lake/lake.jpg"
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
                Speak Directly With BA Services
              </h1>
              <h2 data-ba-hero-subhead="" className="text-xl md:text-2xl font-medium text-white/95 mb-5 leading-snug">
                Agency RFP partnerships, campground reservations support, and careers across nine states.
              </h2>
              <p data-ba-hero-subline="" className="text-base md:text-lg text-white/85 leading-relaxed max-w-2xl">
                Connect directly with our Bangor, Maine headquarters for federal, state, and municipal management proposals or visitor assistance.
              </p>
              <div data-ba-hero-cta-group="">
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a href="#inquiry-form" className={pillLight}>
                    Request Proposal / RFP
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </a>
                  <Link href="/experiences" className={pillGhostLight}>
                    Browse Campgrounds
                  </Link>
                  <a href="tel:+12073077903" className={pillGhostLight}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Call +1 207 307-7903
                  </a>
                </div>
                <div className="mt-6">
                  <ListenButton variant="light" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Direct Park Reservation & Agency Paths */}
        <section data-ba-contact-routing="" className={`py-14 md:py-20 ${bandTint}`}>
          <div className={frame}>
            <div data-ba-contact-routing-head="" className="max-w-3xl mb-10">
              <Eyebrow label="Fast Routing" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>Choose the Fastest Path for Your Request</h2>
              <p data-ba-contact-lead="" className={bodyClass}>
                Whether you are reserving a weekend campsite, evaluating a public-land management
                partner, or joining our field crew, start directly with the right team.
              </p>
            </div>
            <div data-ba-contact-routing-grid="" className="grid gap-6 md:grid-cols-3">
              {contactPaths.map((path) => (
                <div key={path.title} data-ba-contact-routing-row="" className="lk-card flex flex-col justify-between rounded-md border border-lake-line bg-white p-6">
                  <div>
                    <p data-ba-contact-routing-eyebrow="" className="hidden">
                      {path.eyebrow}
                    </p>
                    <h3 className="font-lake-serif text-[22px] leading-snug text-lake-ink mb-3">
                      {path.title}
                    </h3>
                    <p className="text-[15px] leading-[1.6] text-lake-mute mb-5">
                      {path.description}
                    </p>
                    <ul data-ba-contact-routing-links="" className="space-y-2 mb-6">
                      {path.links.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="text-sm font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[5px] hover:decoration-lake-ink"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={path.primary.href}
                    data-ba-contact-routing-primary=""
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-lake-spruce px-6 text-sm font-medium text-lake-paper hover:bg-lake-spruce-dark transition-colors"
                  >
                    {path.primary.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3: Peak Interest & Frictionless Inquiry Form */}
        <section id="inquiry-form" data-ba-contact-form-band="" className="scroll-mt-28 py-14 md:py-24 lg:py-[112px]">
          <div data-ba-contact-form-inner="" className={`${frame} max-w-4xl`}>
            {/* Phone only (v2): one real photo above the form; hidden by default, shown by the v2 phone CSS */}
            <div data-ba-phone-lead-photo="" className="relative -mx-5 mb-8 hidden aspect-[16/9] overflow-hidden">
              <Image
                src="/images/long-lake/weddings/lake-dock-wide.jpg"
                alt="Dock on the lake at Long Lake Outdoor Center in Michigan, managed by BA Services"
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
            <Suspense fallback={<div className="text-center py-8 text-lake-mute">Loading...</div>}>
              <ContactForm />
            </Suspense>

            {/* Business address and contact details — Bar Harbor Bank card-brand review */}
            <div data-lk-closing="" data-ba-contact-hq="" className="mt-16 pt-12 border-t border-lake-line">
              <Eyebrow label="Direct Channels" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-6`}>Headquarters &amp; Office Hours</h2>
              <div data-ba-contact-hq-grid="" className="grid sm:grid-cols-3 gap-6">
                <div data-ba-contact-hq-item="" className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[18px] text-lake-ink">Mailing Address</h3>
                  <p className="text-lake-mute mt-1 text-sm leading-relaxed">
                    BA Services, Inc.<br />
                    1257 Hammond Street<br />
                    Bangor, ME 04401
                  </p>
                </div>
                <div data-ba-contact-hq-item="" className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[18px] text-lake-ink">Phone</h3>
                  <p className="text-lake-mute mt-1 text-sm">
                    <a href="tel:+12073077903" className="inline-flex items-center min-h-[44px] text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">+1 207 307-7903</a>
                  </p>
                  <p className="text-lake-mute mt-2 text-xs">Monday to Friday, 9:00 AM to 5:00 PM ET</p>
                </div>
                <div data-ba-contact-hq-item="" className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[18px] text-lake-ink">Email</h3>
                  <p className="text-lake-mute mt-1 text-sm break-words">
                    <a href="mailto:andrew@baserves.com" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">andrew@baserves.com</a>
                  </p>
                </div>
              </div>
            </div>

            <SectionActions
              className="mt-10"
              primary={{ label: 'Call +1 207 307-7903', url: 'tel:+12073077903', kind: 'external' }}
              secondary={[
                { label: 'Explore Locations', url: '/experiences', kind: 'internal' },
                { label: 'Email us', url: 'mailto:andrew@baserves.com', kind: 'external' },
              ]}
            />
          </div>
        </section>

        {/* Band 4: Authority & Common Questions */}
        <section data-ba-contact-faqs="" className={`py-14 md:py-20 ${bandTint}`}>
          <div className={frame}>
            {/* Phone only (v2): real photo opens the questions; hidden by default, shown by the v2 phone CSS */}
            <div data-ba-phone-lead-photo="" className="relative -mx-5 mb-8 hidden aspect-[16/9] overflow-hidden">
              <Image
                src="/images/long-lake/lodge-porch.jpg"
                alt="Lodge and picnic tables under the pines at Long Lake Outdoor Center in Michigan"
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
            <div className="max-w-3xl">
              <Eyebrow label="Common Questions" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Contact Questions</h2>
            </div>
            <div data-ba-contact-faqs-grid="" className="grid gap-6 md:grid-cols-2">
              {contactFaqs.map((item) => (
                <PhoneFaqItem
                  key={item.q}
                  q={item.q}
                  itemProps={{ 'data-ba-contact-faq-item': '' }}
                  className="rounded-md border border-lake-line bg-white p-6"
                  headingClassName="font-lake-serif text-[20px] leading-snug text-lake-ink mb-2"
                  a={<p className="text-[15px] leading-[1.6] text-lake-mute">{item.a}</p>}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Band 4b — Cross-links: the pages visitors ask about next */}
        <RelatedPagesBand
          tone="white"
          eyebrow="Before you write"
          heading="Most questions are answered on these three pages"
          intro="The parks we operate, the rates they print, and the services public agencies contract for."
          links={[
            {
              href: '/states',
              meta: '9-state directory',
              title: 'Parks & campgrounds by state',
              description: 'Filter all nine states to find the campground, cabin, state park, or DOT rest area you are asking about.',
              cta: 'Browse the directory',
            },
            {
              href: '/pricing',
              meta: 'Published rates',
              title: 'Cabin, campground & wedding rates',
              description: 'Every published rate, printed the same way on each park page so you can read it before you call.',
              cta: 'See the rate board',
            },
            {
              href: '/services',
              meta: 'What we manage',
              title: 'Recreation facility management',
              description: 'Campground operations, landscaping, rest area cleaning, and preventive repairs for federal, state, and DOT partners.',
              cta: 'See the services',
            },
          ]}
        />

        {/* Band 5: Inspire Frictionless Action */}
        <ClosingCta
          photo={{ src: '/images/monongahela/spruce-knob-panorama.jpg', alt: 'Spruce Knob panorama in Monongahela National Forest managed by BA Services' }}
          heading="Ready to Reserve a Stay or Partner With BA Services?"
          text="Explore our managed campgrounds and parks across nine states, or call our Bangor headquarters directly."
          primary={{ label: 'Explore Locations', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'View Services', url: '/services', kind: 'internal' }}
        />

        {/* Sticky CTA keeps the booking door open while the form is being filled. */}
        <StickyBooking
          name="BA Services"
          mobileBar={false}
          cta={{ label: 'Book Your Adventure', url: '/experiences', kind: 'booking' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
