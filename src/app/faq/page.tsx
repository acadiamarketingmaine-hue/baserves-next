import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ORIGIN } from '@/lib/schema'
import {
  ClosingCta,
  Eyebrow,
  Hero,
  IntroFacts,
  LakesideShell,
  SectionActions,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
  h2 as h2Class,
} from '@/components/property/lakeside'
import { BOOKING_ORIGIN } from '@/lib/booking'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import { PhoneFaqItem } from '@/components/PhoneFold'
import '@/components/property/lakeside/hubs-phone.css'

const TITLE = 'Frequently Asked Questions | BA Services'
const DESCRIPTION =
  'Answers on campground reservations, cabins, check-in, park operations, and government RFP partnerships across 9 states managed by BA Services.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/faq' },
  openGraph: og('/faq', { title: TITLE, description: DESCRIPTION }),
  twitter: twitter(TITLE, DESCRIPTION),
}

interface FaqItem {
  q: string
  a: string
}

interface FaqGroup {
  id: string
  eyebrow: string
  heading: string
  lead: string
  photo: { src: string; alt: string }
  items: FaqItem[]
}

const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'campground-reservations',
    eyebrow: 'For Campers & Guests',
    heading: 'Campground Reservations & Guest Stays',
    lead: 'Booking cabins, full-hookup RV pads, and tent sites across our 12 managed national forest and state park campgrounds.',
    photo: {
      src: '/images/clear-creek-camping.jpg',
      alt: 'Shaded campsites in a wooded loop at Clear Creek Recreation Area in Bankhead National Forest, Alabama',
    },
    items: [
      {
        q: 'How do I reserve a campsite, cabin, or RV pad with BA Services?',
        a: 'Choose your park on our Campground Rentals directory and click Reserve to check live dates and confirm online in minutes. For group stays or phone assistance, call our Bangor office at (207) 307-7903.',
      },
      {
        q: 'What site types and hookups are available?',
        a: 'Depending on the recreation area, BA Services operates full-hookup RV pads (water, electric, and sewer), electric-only sites, primitive tent sites, rustic cabins, group camps, and lakeside lodges.',
      },
      {
        q: 'What are standard check-in, check-out, and quiet hours?',
        a: 'Check-in and check-out windows vary slightly by state park or national forest permit, with most campgrounds opening check-in during the afternoon and enforcing quiet hours overnight. Exact times appear on your reservation confirmation and park page.',
      },
      {
        q: 'How do cancellations, date changes, and refunds work?',
        a: 'Cancellation and refund windows depend on the booking platform and lead time before arrival. Review our Refund & Returns Policy or contact our reservation desk at (207) 307-7903 with your confirmation number.',
      },
      {
        q: 'Are pets, campfires, and extra vehicles allowed?',
        a: 'Leashed pets are welcome at most campgrounds, and campfires are permitted in designated rings unless local fire restrictions are active. Extra vehicle fees and cabin pet rules are listed on each park page.',
      },
    ],
  },
  {
    id: 'park-operations',
    eyebrow: 'On-Site Standards',
    heading: 'Park Operations, Facilities & On-Site Hosts',
    lead: 'Every recreation area is staffed with local hosts and maintenance crews dedicated to clean bathhouses, safe grounds, and responsive guest support.',
    photo: {
      src: '/images/meramec-state-park/overlook-pavilion.jpg',
      alt: 'Timber overlook pavilion framed by Ozark hardwood forest at Meramec State Park, Missouri',
    },
    items: [
      {
        q: 'Are on-site hosts available during my stay?',
        a: 'Yes. Every BA Services recreation area is staffed with trained on-site hosts and maintenance personnel to assist with check-in, bathhouse upkeep, firewood, and park questions.',
      },
      {
        q: 'Which states and public lands does BA Services operate in?',
        a: 'BA Services operates campgrounds, state parks, national forest recreation areas, and highway rest areas across nine states: Alabama, Indiana, Iowa, Maine, Michigan, Missouri, Rhode Island, Utah, and West Virginia.',
      },
      {
        q: 'Do BA Services parks offer watercraft rentals, pavilions, or group lodges?',
        a: 'Yes. Selected locations offer kayak, canoe, and paddleboard rentals, covered picnic pavilions, conference centers, and wedding or retreat lodges such as Long Lake Outdoor Center in Michigan and Meramec State Park in Missouri.',
      },
      {
        q: 'How do I report a maintenance issue or get help during my stay?',
        a: 'Speak directly with the on-site campground host at the gatehouse or call our central operations team at (207) 307-7903 for immediate dispatch.',
      },
    ],
  },
  {
    id: 'agency-rfps',
    eyebrow: 'For Government & Agency Partners',
    heading: 'Government Agency & RFP Partnerships',
    lead: 'Full-service campground concessionaire, state park operations, and DOT highway rest area management since 2001.',
    photo: {
      src: '/images/utah-welcome-sign-1600.jpg',
      alt: 'Welcome to Utah scenic highway rest area managed by BA Services',
    },
    items: [
      {
        q: 'What recreation and DOT facility services does BA Services provide?',
        a: 'We deliver turnkey campground and park operations, 24/7 highway rest area janitorial and maintenance, landscaping and groundskeeping, preventive mechanical and utility repairs, fee collection, and visitor services.',
      },
      {
        q: 'How do federal, state, or DOT agencies request a proposal or capability statement?',
        a: 'Use our Contact page to submit an RFP inquiry or call our Bangor headquarters at (207) 307-7903. Our leadership team responds promptly with past performance references and contract documentation.',
      },
      {
        q: 'Does BA Services manage highway rest areas as well as campgrounds?',
        a: 'Yes. In addition to national forest and state park recreation areas, BA Services manages 28 highway rest areas statewide for the Utah DOT and 2 I-29 rest areas for the Iowa DOT.',
      },
      {
        q: 'How does BA Services handle seasonal staffing, safety, and compliance?',
        a: 'We recruit, train, and supervise local on-site hosts and maintenance technicians under documented inspection checklists, preventive maintenance schedules, and full federal and state agency compliance standards.',
      },
    ],
  },
]

const ALL_FAQS: FaqItem[] = FAQ_GROUPS.flatMap((group) => group.items)

export default function FaqPage() {
  return (
    <main data-ba-faq-page="" data-ba-hubs-phone="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url="/faq"
        routeKey="/faq"
        name={TITLE}
        crumbName="FAQ"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/corinth-boat-ramp.jpg"
        mainEntity={`${ORIGIN}/faq#faq`}
        nodes={[
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/faq#faq`,
            mainEntity: ALL_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />

      <LakesideShell>
        <Hero
          photo={{ src: '/images/corinth-boat-ramp.jpg', alt: 'Corinth Recreation Area boat ramp and lakefront managed by BA Services' }}
          eyebrow="Help & Answers"
          title="Frequently Asked Questions"
          subhead="Campground Reservations, Park Operations & Agency RFPs"
          subline="Answers for campers booking a stay and agencies evaluating BA Services."
          booking={{
            title: 'Need Immediate Help?',
            text: 'Jump straight to reservation answers, browse open campgrounds, or call our Bangor office.',
            availabilityCue: '9 states — 12 campgrounds & 30 DOT rest areas',
            cta: {
              label: 'Browse Campground Rentals',
              url: '/experiences/categories/campground-rentals',
              kind: 'internal',
            },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          heading="Quick Navigation by Topic"
          lead="Select the section that matches your visit or agency inquiry, or contact our team directly in Bangor, Maine."
          phonePhoto={{
            src: '/images/long-lake/fall-aerial.jpg',
            alt: 'Aerial view of Long Lake Outdoor Center cabins and wooded lakeshore in Michigan',
          }}
          facts={[
            { key: 'states', value: '9', label: 'States Served' },
            { key: 'sites', value: '1,400+', label: 'Campsites & Cabins' },
            { key: 'since', value: '2001', label: 'Operating Since' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Campground Reservations', url: '#campground-reservations', kind: 'internal' }}
            secondary={[
              { label: 'Park Operations', url: '#park-operations', kind: 'internal', style: 'link' },
              { label: 'Agency & RFP Questions', url: '#agency-rfps', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {FAQ_GROUPS.map((group, idx) => (
          <section
            key={group.id}
            id={group.id}
            data-ba-faq-group={group.id}
            data-ba-faq-idx={idx}
            className={`py-14 md:py-20 scroll-mt-28 ${idx % 2 === 0 ? bandWhite : bandTint}`}
          >
            <div className={frame}>
              <PhoneLeadPhoto photo={group.photo} />
              <div data-ba-faq-head="" className="max-w-3xl mb-10">
                <Eyebrow label={group.eyebrow} rule className="mb-4" />
                <h2 className={`${h2Class} text-lake-ink`}>{group.heading}</h2>
                <p data-ba-faq-lead="" className="mt-3 text-[16px] leading-[1.6] text-lake-mute">{group.lead}</p>
              </div>
              <div data-ba-faq-grid="" data-ba-hubs-faq="" className="grid gap-6 md:grid-cols-2">
                {group.items.map((item) => (
                  <article key={item.q} data-ba-faq-item="" className="rounded-md border border-lake-line bg-white p-6">
                    <PhoneFaqItem
                      q={item.q}
                      a={<p className="text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>}
                      headingClassName="font-lake-serif text-[20px] leading-snug text-lake-ink mb-2.5"
                    />
                  </article>
                ))}
              </div>
              {group.id === 'campground-reservations' && (
                <div data-ba-faq-actions="" className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/experiences/categories/campground-rentals"
                    data-ba-faq-primary=""
                    className="inline-flex min-h-[44px] items-center rounded-full bg-lake-spruce px-6 text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark"
                  >
                    Reserve / Check Availability
                  </Link>
                  <Link
                    href="/refund_returns"
                    data-ba-faq-secondary=""
                    className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-lake-spruce underline underline-offset-4 hover:text-lake-spruce-dark"
                  >
                    Read Refund &amp; Returns Policy
                  </Link>
                </div>
              )}
              {group.id === 'agency-rfps' && (
                <div data-ba-faq-actions="" className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/contact"
                    data-ba-faq-primary=""
                    className="inline-flex min-h-[44px] items-center rounded-full bg-lake-spruce px-6 text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark"
                  >
                    Request a Proposal
                  </Link>
                  <Link
                    href="/services"
                    data-ba-faq-secondary=""
                    className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-lake-spruce underline underline-offset-4 hover:text-lake-spruce-dark"
                  >
                    Explore Agency Services
                  </Link>
                </div>
              )}
            </div>
          </section>
        ))}

        <ClosingCta
          photo={{ src: '/images/corinth-boat-ramp.jpg', alt: 'BA Services campground and lakefront' }}
          heading="Still Have a Question?"
          text="Book your next stay online or connect with our Bangor operations team for group reservations and agency RFPs."
          primary={{ label: 'Explore Campground Rentals', url: '/experiences/categories/campground-rentals', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services Campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services"
          siblings={[
            { label: 'Campground Rentals', href: '/experiences/categories/campground-rentals' },
            { label: 'Agency Services', href: '/services' },
            { label: 'Pricing & Rates', href: '/pricing' },
          ]}
        />

        <StickyBooking
          name="BA Services Reservations"
          cta={{ label: 'Book Your Stay', url: BOOKING_ORIGIN, kind: 'booking' }}
          phone="+1 207 307-7903"
          v2MobileBar={false}
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
