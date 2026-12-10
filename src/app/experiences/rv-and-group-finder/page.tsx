import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ORIGIN, faq } from '@/lib/schema'
import {
  ClosingCta,
  Eyebrow,
  Hero,
  LakesideShell,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
  h2 as h2Class,
} from '@/components/property/lakeside'
import { BOOKING_ORIGIN } from '@/lib/booking'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import { COMPATIBILITY_PARKS } from '@/lib/rv-group-finder'
import RvGroupFinderClient from '@/components/pages/experiences/RvGroupFinderClient'
import { siblingsFor } from '@/data/experience-links'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import { PhoneFaqItem } from '@/components/PhoneFold'
import '@/components/property/lakeside/hubs-phone.css'

const PAGE_PATH = '/experiences/rv-and-group-finder'
const TITLE = 'RV & Group Campsite Finder | 7 States | BA Services'
const DESCRIPTION =
  'Filter BA Services campgrounds by tent, campervan, full-size RV, or group site setup plus electric hookups, boat launches, trails, and day-use across 7 states.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/Corinth-Camp-2048x1365.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const planningSteps = [
  {
    step: '01',
    title: 'Select Your Rig or Group Size',
    description:
      'Start with your setup: tent, small RV or campervan, full-size RV or trailer, or a dedicated group site. The finder immediately narrows the list to BA Services parks built for that footprint.',
  },
  {
    step: '02',
    title: 'Filter Hookups and Recreation',
    description:
      'Layer on electric and water hookups, boat launches, hiking trail access, or day-use shelters, then narrow by state or region. Every utility note comes straight from each park page.',
  },
  {
    step: '03',
    title: 'Confirm Dates Directly Online',
    description:
      'Open the park page to review loop maps and dump-station details, or click straight into the live reservation calendar to check open nights and published rates.',
  },
]

const finderFaqs = [
  {
    question: 'Which BA Services campgrounds offer full-hookup RV sites with sewer?',
    answer:
      'Corinth Recreation Area on Lewis Smith Lake in Alabama offers 52 full-hookup sites with water, sewer, and 30/50-amp electric service. Clear Creek, Tipsaw Lake, Hardin Ridge, Indian-Celina Lakes, Stuart, and Seneca Shadows offer electric or electric-and-water loops paired with sanitary dump stations.',
  },
  {
    question: 'Do non-electric campgrounds still accommodate full-size RVs and trailers?',
    answer:
      'Yes. Burlingame State Park in Rhode Island hosts 755 campsites zoned for tents, small trailers, and large RVs or motorhomes with a free septic dump station for registered campers, and Big Bend Campground in West Virginia offers 46 paved-spur sites for tents and RVs with an adjacent dump station.',
  },
  {
    question: 'Where can large groups, scouts, or family reunions camp together?',
    answer:
      'Dedicated group sites and retreat centers include Gatewood and Jess Judy Group Campgrounds and Stuart Recreation Area in West Virginia, Tipsaw Lake (up to 65 per group area) and Hardin Ridge in Indiana, Clear Creek and Corinth Pavilion in Alabama, and Long Lake (up to 120 guests) and Chief Noonday Outdoor Centers in Michigan.',
  },
  {
    question: 'How can I confirm exact pad lengths or seasonal water turn-on dates?',
    answer:
      'Every reservation listing posts pad-by-pad driveway dimensions and seasonal utility dates. Open any matching park page for loop summaries, or call our Bangor office at +1 (207) 307-7903 for help matching your rig or group roster.',
  },
]

export default async function RvAndGroupFinderPage() {
  const parksWithBooking = await Promise.all(
    COMPATIBILITY_PARKS.map(async (park) => ({
      ...park,
      book: await resolveBookingCta(park.href),
    })),
  )

  return (
    <main data-ba-finder-page="" data-ba-hubs-phone="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="RV & Group Site Finder"
        description={DESCRIPTION}
        type="CollectionPage"
        image="/images/Corinth-Camp-2048x1365.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}${PAGE_PATH}#compatible-parks`,
            name: 'BA Services RV, Tent, and Group Campgrounds',
            numberOfItems: COMPATIBILITY_PARKS.length,
            itemListElement: COMPATIBILITY_PARKS.map((park, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'Campground',
                name: park.name,
                description: park.siteSummary,
                url: `${ORIGIN}${park.href}`,
              },
            })),
          },
          faq(PAGE_PATH, finderFaqs),
        ]}
      />

      <LakesideShell>
        <Hero
          carryBridgeToIntro={false}
          photo={{
            src: '/images/Corinth-Camp-2048x1365.jpg',
            alt: 'Shaded full-hookup RV loop at Corinth Recreation Area on Lewis Smith Lake in Alabama',
          }}
          eyebrow="Interactive Site Finder"
          title="RV & Group Campsite Compatibility Finder"
          subhead="Match your tent, campervan, full-size RV, or group gathering to 18 BA Services properties across seven states."
          subline="Filter by setup type, hookups, waterfront access, trails, and region using real park specifications."
          booking={{
            title: 'Filter 18 Managed Parks',
            text: 'Compare full-hookup pads, electric loops, non-electric RV spurs, and dedicated group camps side by side.',
            cta: { label: 'Start Filtering Parks', url: '#compatibility-finder', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Interactive Finder Band */}
        <section id="compatibility-finder" className={`scroll-mt-24 py-14 md:py-24 lg:py-[112px] ${bandWhite}`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Compatibility Filter"
              heading="Match Your Rig or Group to the Right Park"
              intro={
                <>
                  Every match below reflects real hookups and site counts published on each park page. Want deeper hookup notes? Read our{' '}
                  <Link
                    href="/guides/rv-hookup-and-group-camping-guide"
                    className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                  >
                    RV hookup and group camping guide
                  </Link>{' '}
                  or browse the{' '}
                  <Link
                    href="/experiences/categories/rv-camping"
                    className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                  >
                    RV camping category
                  </Link>
                  .
                </>
              }
            />
            <div className="mt-10">
              <RvGroupFinderClient parks={parksWithBooking} />
            </div>
          </div>
        </section>

        {/* Peak Interest & Mechanism — 3 Steps */}
        <section className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/clear-creek-shelter.jpg',
                alt: 'Covered group shelter and shaded campground loop at Clear Creek Recreation Area in Bankhead National Forest, Alabama',
              }}
            />
            <div data-ba-finder-steps-head="" className="max-w-2xl mb-10">
              <Eyebrow label="How It Works" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>How to Pick the Right Site Before You Book</h2>
              <p className="mt-4 text-[16px] leading-[1.65] text-lake-mute">
                Compare published shelter and cabin rates on our{' '}
                <Link
                  href="/pricing"
                  className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                >
                  pricing page
                </Link>{' '}
                or explore destinations by state in the{' '}
                <Link
                  href="/states"
                  className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                >
                  9-state park directory
                </Link>
                .
              </p>
            </div>
            <div data-ba-hubs-steps="" className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {planningSteps.map((item) => (
                <div key={item.step} className="rounded-xl border border-lake-line bg-white p-6">
                  <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-lake-serif text-[22px] text-lake-ink">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI-Ready FAQs */}
        <section className={`py-14 md:py-20 ${bandWhite}`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Corinth-Pavillion-2048x1365.jpg',
                alt: 'Shaded group pavilion and campground grounds at Corinth Recreation Area on Lewis Smith Lake, Alabama',
              }}
            />
            <div className="max-w-3xl">
              <Eyebrow label="Site & Hookup Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>RV Hookup &amp; Group Site Questions</h2>
              <p data-ba-finder-faq-intro="" className="mb-8 text-[15.5px] leading-[1.65] text-lake-mute">
                Planning a multi-state trip? See our{' '}
                <Link
                  href="/campground-planning-guide"
                  className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                >
                  7-state campground planning guide
                </Link>{' '}
                or{' '}
                <Link
                  href="/contact"
                  className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                >
                  contact our operations team
                </Link>{' '}
                with group roster questions.
              </p>
              <div data-ba-hubs-faq="" className="divide-y divide-lake-line border-t border-b border-lake-line">
                {finderFaqs.map((item) => (
                  <PhoneFaqItem
                    key={item.question}
                    q={item.question}
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.answer}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{
            src: '/images/clear-creek-camping.jpg',
            alt: 'Shaded RV and tent loop at Clear Creek Recreation Area in Bankhead National Forest, Alabama',
          }}
          heading="Found Your Match? Lock In Your Dates"
          text="Jump back to the compatibility finder to open live reservation calendars, or call our team for multi-site group stays."
          primary={{ label: 'Filter Compatible Parks', url: '#compatibility-finder', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse All Experiences', url: '/experiences', kind: 'internal' }}
          availability={{ place: 'BA Services campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services campgrounds"
          siblings={siblingsFor(PAGE_PATH)}
        />
        <StickyBooking
          name="RV & Group Site Finder"
          cta={{ label: 'Filter Parks', url: '#compatibility-finder', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
