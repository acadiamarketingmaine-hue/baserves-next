import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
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
  RelatedPagesBand,
} from '@/components/property/lakeside'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import { BOOKING_ORIGIN } from '@/lib/booking'
import StatesDirectoryClient, { type StateGroup } from '@/components/pages/states/StatesDirectoryClient'
import { STATE_GROUPS } from '@/content/state-directory'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import ParkFaqRow from '@/components/property/lakeside/ParkFaqRow'
import '@/components/property/lakeside/hubs-phone.css'

const bookingSteps = [
  {
    step: '01',
    title: 'Pick Your State & Park',
    description: 'Filter all nine states above to compare lakeside campgrounds, national forest loops, cabins, and group lodges.',
  },
  {
    step: '02',
    title: 'Check Your Dates',
    description: 'Reserve opens the booking calendar for that property, where you can check campsite and cabin dates and rates.',
  },
  {
    step: '03',
    title: 'Arrive to Ready Facilities',
    description: 'Read the park page for check-in times, site details, and maps, then pack up and head for the water or the woods.',
  },
]

const stateFaqs = [
  {
    question: 'Which nine states does BA Services operate in?',
    answer:
      'BA Services manages campgrounds, cabins, and outdoor recreation areas in Alabama, Indiana, Maine, Michigan, Missouri, Rhode Island, and West Virginia, plus interstate rest area operations for Iowa DOT and Utah DOT.',
  },
  {
    question: 'How do I reserve a campsite or cabin in my chosen state?',
    answer:
      'Select your state in the filter bar above, then click Reserve on a park card to open its booking calendar. Cards without a Reserve button link to the park page with booking details for each campground.',
  },
  {
    question: 'Do BA Services parks offer full-hookup RV sites and group cabins?',
    answer:
      'Yes. Depending on the state and park, you can book full-hookup RV pads, tent sites, rustic cabins, historic CCC group lodges, and kayak or pontoon rentals.',
  },
  {
    question: 'Can agencies contact BA Services about park or rest area management in other states?',
    answer:
      'Yes. Federal, state, and municipal agencies can reach our operations team at +1 (207) 307-7903 or through our Contact page to discuss campground concession and rest area contracts.',
  },
]

export const metadata = {
  title: { absolute: 'Parks & Campgrounds by State | 9 States | BA Services' },
  description:
    'Browse BA Services campgrounds, national forests, state parks, and DOT rest areas across 9 states: AL, IN, IA, ME, MI, MO, RI, UT, and WV.',
  alternates: {
    canonical: '/states',
  },
  openGraph: og('/states'),
}

export default async function StatesPage() {
  const groups: StateGroup[] = await Promise.all(
    STATE_GROUPS.map(async (state) => ({
      code: state.code,
      name: state.name,
      summary: state.summary,
      href: state.slug ? `/states/${state.slug}` : undefined,
      destinations: await Promise.all(
        state.destinations.map(async (dest) => ({
          ...dest,
          book: await resolveBookingCta(dest.href),
        })),
      ),
    })),
  )

  const allDestinations = groups.flatMap((g) => g.destinations)

  return (
    <main data-ba-states-page="" data-ba-hubs-phone="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url="/states"
        name="Parks & Campgrounds by State | BA Services"
        crumbName="States"
        description={metadata.description}
        type="CollectionPage"
        image="/images/meramec-state-park/float-takeout.jpg"
        nodes={[
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}/states#directory`,
            name: 'BA Services Parks, Campgrounds & Facilities Across 9 States',
            numberOfItems: allDestinations.length,
            itemListElement: allDestinations.map((dest, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'Park',
                name: dest.name,
                description: dest.description,
                url: `${ORIGIN}${dest.href}`,
              },
            })),
          },
          faq('/states', stateFaqs),
        ]}
      />

      <LakesideShell>
        <Hero
          carryBridgeToIntro={false}
          photo={{
            src: '/images/meramec-state-park/float-takeout.jpg',
            alt: 'River float take-out below a wooded bank at Meramec State Park, Missouri',
          }}
          eyebrow="9-State Directory"
          title="Parks & Campgrounds by State"
          subhead="Lakeside sites, forest loops, riverside camps, and historic cabins across nine states."
          subline="Pick your state, compare parks, and reserve your dates online."
          booking={{
            title: 'Find Your State',
            text: 'Filter 9 states of BA Services campgrounds, state parks, national forests, and DOT rest areas.',
            cta: { label: 'Browse All 9 States', url: '#browse-by-state', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Interactive 9-State Directory */}
        <section id="browse-by-state" className={`scroll-mt-24 py-14 md:py-24 lg:py-[112px] ${bandWhite}`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="State Directory"
              heading="Find Your Park by State"
              intro={
                <>
                  Choose a state to see its campgrounds, cabins, national forests, or DOT rest area operations. Comparing rig sizes or group camps? Use our{' '}
                  <Link
                    href="/experiences/rv-and-group-finder"
                    className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                  >
                    RV and group site compatibility finder
                  </Link>
                  .
                </>
              }
            />
            <div className="mt-10">
              <StatesDirectoryClient groups={groups} />
            </div>
          </div>
        </section>

        {/* Peak Interest & Mechanism */}
        <section className={`py-14 md:py-24 lg:py-[104px] ${bandTint}`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/meramec-state-park/watercraft-rentals.jpg',
                alt: 'Kayaks and canoes lined up along the Meramec River at Meramec State Park, Missouri',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Simple Booking"
              heading="How Online Campground Booking Works"
              intro={
                <>
                  Prefer one list to nine tabs? See{' '}
                  <Link href="/experiences" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                    every recreation area in the Experiences directory
                  </Link>
                  , then come back here by state.
                </>
              }
            />
            <ol data-ba-hubs-steps="" className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {bookingSteps.map((item) => (
                <li
                  key={item.step}
                  className="rounded-md border border-lake-line bg-lake-paper p-7"
                >
                  <Eyebrow label={item.step} />
                  <h3 className="mt-3 font-serif text-[22px] font-medium leading-[1.25] text-lake-ink">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.6] text-lake-mute">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* AI-Ready FAQs */}
        <section className={`py-14 md:py-24 lg:py-[104px] ${bandWhite}`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/lake-through-trees.jpg',
                alt: 'Sunlit Long Lake viewed through tall pines at Yankee Springs Recreation Area, Michigan',
              }}
            />
            <div className="max-w-3xl">
              <Eyebrow label="Questions" />
              <h2 className={`${h2Class} mt-3 text-lake-ink`}>Frequently Asked Questions</h2>
              <dl data-ba-hubs-dl-faq="" className="mt-8 divide-y divide-lake-line">
                {stateFaqs.map((item) => (
                  <ParkFaqRow
                    key={item.question}
                    question={item.question}
                    className="py-6 first:pt-0"
                    titleClass="font-serif text-[20px] font-medium leading-[1.35] text-lake-ink"
                    answerClass="mt-2.5 text-[15px] leading-[1.65] text-lake-mute"
                  >
                    {item.answer}
                  </ParkFaqRow>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Band 4b — Cross-links: rates, services, hiring */}
        <RelatedPagesBand
          v2Tone="tint"
          eyebrow="Keep planning"
          heading="Know the rate, the management, and the crew"
          intro="Nine states of parks are only half the story; these are the pages that answer the rest."
          links={[
            {
              href: '/pricing',
              meta: 'Published rates',
              title: 'Cabins, campsites & rental rates',
              description: 'Every published rate for these parks — cabins, motel rooms, watercraft, range passes, shelters, and weddings.',
              cta: 'See the rate board',
              image: { src: '/images/meramec-state-park/cabin-2.jpg', alt: 'Cabin at Meramec State Park, Missouri' },
            },
            {
              href: '/services',
              meta: 'What we manage',
              title: 'Facility & grounds management',
              description: 'How BA Services staffs, maintains, and reports on federal forests, state parks, and DOT rest areas.',
              cta: 'See the services',
              image: { src: '/images/utah-welcome-sign-1600.jpg', alt: 'Welcome to Utah rest area managed by BA Services' },
            },
            {
              href: '/careers',
              meta: 'Jobs outdoors',
              title: 'Careers with BA Services',
              description: 'Seasonal and full-time roles at the campgrounds, parks, and rest areas in this directory.',
              cta: 'See open roles',
              image: { src: '/images/long-lake/lodge-porch.jpg', alt: 'Historic dining lodge porch at Long Lake Outdoor Center, Michigan' },
            },
          ]}
        />

        <ClosingCta
          photo={{ src: '/images/monongahela/spruce-knob-panorama.jpg', alt: 'Spruce Knob panorama in the Monongahela National Forest, West Virginia' }}
          heading="Pick Your Park and Reserve Your Dates"
          text="Compare campground rentals across BA Services parks, or call us about group stays and agency partnerships."
          primary={{ label: 'View Campground Rentals', url: '/experiences/categories/campground-rentals', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services Campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services"
        />

        <StickyBooking
          name="Parks in 9 States"
          cta={{ label: 'Choose a State', url: '#browse-by-state', kind: 'internal' }}
          phone="+1 207 307-7903"
          v2MobileBar={false}
        />
      </LakesideShell>
      <Footer />
    </main>
  )
}
