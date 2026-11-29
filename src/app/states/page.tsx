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
} from '@/components/property/lakeside'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import StatesDirectoryClient, { type StateGroup } from '@/components/pages/states/StatesDirectoryClient'

interface RawDestination {
  name: string
  meta: string
  description: string
  image: string
  href: string
  ctaLabel?: string
}

interface RawStateGroup {
  code: string
  name: string
  summary: string
  destinations: RawDestination[]
}

const RAW_STATES: RawStateGroup[] = [
  {
    code: 'AL',
    name: 'Alabama',
    summary: '3 recreation destinations · Bankhead National Forest',
    destinations: [
      {
        name: 'Clear Creek Recreation Area',
        meta: 'Lewis Smith Lake · AL',
        description: '102 lakeside campsites with swimming beach, boat launch, hiking trails, and group camping.',
        image: '/images/clear-creek-swimming.jpg',
        href: '/experiences/clear-creek-recreation-area',
      },
      {
        name: 'Corinth Recreation Area',
        meta: 'Bankhead National Forest · AL',
        description: '52 full-hookup RV sites and 10 tent sites on Lewis Smith Lake with modern bathhouses and boat ramp.',
        image: '/images/corinth-boat-ramp.jpg',
        href: '/experiences/corinth-recreation-area',
      },
      {
        name: 'Bankhead National Forest',
        meta: 'Lawrence, Winston & Franklin Counties · AL',
        description: '180,000+ acres of canyons, waterfalls, old-growth forest trails, and managed recreation areas.',
        image: '/images/bankhead-bicycle-trail.jpg',
        href: '/bankhead-national-forest',
      },
    ],
  },
  {
    code: 'IN',
    name: 'Indiana',
    summary: '4 recreation destinations · Hoosier National Forest',
    destinations: [
      {
        name: 'Hardin Ridge Recreation Area',
        meta: 'Monroe Lake · IN',
        description: '195 campsites on Indiana’s largest lake with sandy beach, boat ramp, cabins, and amphitheater.',
        image: '/images/hardin-ridge/overlook.jpg',
        href: '/hardin-ridge-recreation-area',
      },
      {
        name: 'Tipsaw Lake Recreation Area',
        meta: 'Perry County · IN',
        description: '49 campsites on a 131-acre lake with swimming beach, wooded trails, and group camping.',
        image: '/images/tipsaw-lake/beach-swimming.jpg',
        href: '/tipsaw-lake-recreation-area',
      },
      {
        name: 'Indian-Celina Lakes Recreation Area',
        meta: 'Hoosier National Forest · IN',
        description: 'Two peaceful forest lakes with electric campsites, shoreline fishing, and scenic hiking loops.',
        image: '/images/indian-celina/campsite2.jpg',
        href: '/indian-celina-lakes-recreation-area',
      },
      {
        name: 'Hoosier National Forest',
        meta: 'Southern Indiana · IN',
        description: 'Over 200,000 acres of rolling hardwood hills, lakes, and BA Services-managed campgrounds.',
        image: '/images/DSC_0103-2048x1365.jpg',
        href: '/hoosier-national-forest',
      },
    ],
  },
  {
    code: 'IA',
    name: 'Iowa',
    summary: 'Interstate Rest Area Operations · Iowa DOT',
    destinations: [
      {
        name: 'Iowa DOT Interstate Rest Areas',
        meta: 'Statewide Interstate Corridors · IA',
        description: '24/7 rest area cleaning, groundskeeping, and preventive facility maintenance across Iowa highways.',
        image: '/images/iowa-dot-collage-web.jpg',
        href: '/services/iowa-dot',
        ctaLabel: 'View DOT Operations',
      },
    ],
  },
  {
    code: 'ME',
    name: 'Maine',
    summary: '1 riverside campground · Saco River Valley',
    destinations: [
      {
        name: 'Canal Bridge Campground',
        meta: 'Fryeburg · ME',
        description: '36 riverside campsites on the Saco River with White Mountain views, sandy beach, and paddling access.',
        image: '/images/canal-bridge/beach-1.jpg',
        href: '/experiences/canal-bridge',
      },
    ],
  },
  {
    code: 'MI',
    name: 'Michigan',
    summary: '3 recreation destinations · Yankee Springs & Barry County',
    destinations: [
      {
        name: 'Yankee Springs Recreation Area',
        meta: 'Barry County · MI',
        description: '5,200+ acres with 200+ campsites, 30+ miles of mountain biking and hiking trails, and Gun Lake access.',
        image: '/images/yankee-springs/hill-cabins.jpg',
        href: '/yankee-springs-recreation-area',
      },
      {
        name: 'Long Lake Outdoor Center',
        meta: 'Yankee Springs · MI',
        description: 'Historic 1939 CCC property with 16 cabins, 4 bunkhouses, and a 120-seat dining lodge for retreats and weddings.',
        image: '/images/long-lake/fall-aerial.jpg',
        href: '/long-lake-outdoor-center',
      },
      {
        name: 'Chief Noonday Outdoor Center',
        meta: 'Yankee Springs · MI',
        description: 'Group cabins, private lakefront, and historic gathering hall ideal for camps and family reunions.',
        image: '/images/long-lake/weddings/dining-hall.jpg',
        href: '/chief-noonday-outdoor-center',
      },
    ],
  },
  {
    code: 'MO',
    name: 'Missouri',
    summary: '2 state parks · Ozark foothills & Meramec River',
    destinations: [
      {
        name: 'Meramec State Park',
        meta: 'Sullivan · MO',
        description: '19 cabins, 40+ caves, motel rooms, and river float rentals along the scenic Meramec River.',
        image: '/images/meramec-state-park/cabin-2.jpg',
        href: '/experiences/meramec-state-park',
      },
      {
        name: 'Washington State Park',
        meta: 'De Soto · MO',
        description: '2,157 acres with 11 cabins, historic Thunderbird Lodge, swimming pool, and ancient petroglyphs.',
        image: '/images/washington-thunderbird-lodge.png',
        href: '/washington-state-park',
      },
    ],
  },
  {
    code: 'RI',
    name: 'Rhode Island',
    summary: '1 premier state park · Watchaug Pond',
    destinations: [
      {
        name: 'Burlingame State Park',
        meta: 'Charlestown · RI',
        description: '755 campsites, 20 rustic cabins, and freshwater swimming minutes from Rhode Island’s ocean beaches.',
        image: '/images/Burlingame2-1536x1152.jpg',
        href: '/experiences/burlingame-state-park',
      },
    ],
  },
  {
    code: 'UT',
    name: 'Utah',
    summary: 'Interstate Rest Area Operations · Utah DOT',
    destinations: [
      {
        name: 'Utah DOT Interstate Rest Areas',
        meta: 'Statewide Highway Corridors · UT',
        description: 'Full-service highway rest area sanitation, landscaping, and facility upkeep across Utah corridors.',
        image: '/images/utah-welcome-sign-1600.jpg',
        href: '/services/utah-dot',
        ctaLabel: 'View DOT Operations',
      },
    ],
  },
  {
    code: 'WV',
    name: 'West Virginia',
    summary: 'Monongahela National Forest · 6 managed campgrounds',
    destinations: [
      {
        name: 'Monongahela National Forest',
        meta: 'Eastern West Virginia · WV',
        description: '921,000 acres with Spruce Knob, 800+ miles of trails, and six BA Services-managed mountain campgrounds.',
        image: '/images/monongahela/spruce-knob-panorama.jpg',
        href: '/monongahela-national-forest',
      },
    ],
  },
]

const bookingSteps = [
  {
    step: '01',
    title: 'Pick Your State & Park',
    description: 'Filter all nine states above to compare lakeside campgrounds, national forest loops, cabins, and group lodges.',
  },
  {
    step: '02',
    title: 'Check Live Dates & Rates',
    description: 'Click Reserve on any park card to see live campsite and cabin availability with published rates and instant confirmation.',
  },
  {
    step: '03',
    title: 'Arrive to Ready Facilities',
    description: 'Pull into maintained sites, clean bathhouses, and on-site campground hosts ready to welcome your group.',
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
      'Select your state in the filter bar above and click Reserve on any park card to open its live booking calendar with published nightly rates and immediate confirmation.',
  },
  {
    question: 'Do BA Services parks offer full-hookup RV sites and group cabins?',
    answer:
      'Yes. Depending on the state and park, you can book full-hookup RV pads, tent sites, rustic cabins, historic CCC group lodges, and kayak or pontoon rentals.',
  },
  {
    question: 'Can agencies contact BA Services about park or rest area management in other states?',
    answer:
      'Yes. Federal, state, and municipal agencies can reach our operations team at +1 (207) 307-7903 or through our Contact page to discuss campground concession and rest area contracts nationwide.',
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
    RAW_STATES.map(async (state) => ({
      ...state,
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
    <main className="min-h-screen">
      <Navigation />
      <PageSchema
        url="/states"
        name="Parks & Campgrounds by State | BA Services"
        crumbName="States"
        description={metadata.description}
        type="CollectionPage"
        image="/images/Burlingame1-2048x1365.jpg"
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
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Lakeside campground managed by BA Services across nine states',
          }}
          eyebrow="9-State Directory"
          title="Parks & Campgrounds by State"
          subhead="Nine states of managed campgrounds, national forests, and interstate rest areas."
          subline="Filter by state to compare lakeside campsites, cabins, and full-hookup RV pads — then reserve online in minutes."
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
              heading="Browse All 9 States"
              intro="Select a state below to jump straight to its managed campgrounds, cabins, national forests, or DOT rest area operations."
            />
            <div className="mt-10">
              <StatesDirectoryClient groups={groups} />
            </div>
          </div>
        </section>

        {/* Peak Interest & Mechanism */}
        <section className={`py-14 md:py-24 lg:py-[104px] ${bandTint}`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Simple Booking"
              heading="How Online Campground Booking Works"
            />
            <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {bookingSteps.map((item) => (
                <li
                  key={item.step}
                  className="rounded-md border border-lake-line bg-lake-paper p-7"
                >
                  <Eyebrow>{item.step}</Eyebrow>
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
            <div className="max-w-3xl">
              <Eyebrow>Questions</Eyebrow>
              <h2 className={`${h2Class} mt-3 text-lake-ink`}>Frequently Asked Questions</h2>
              <dl className="mt-8 divide-y divide-lake-line">
                {stateFaqs.map((item) => (
                  <div key={item.question} className="py-6 first:pt-0">
                    <dt>
                      <h3 className="font-serif text-[20px] font-medium leading-[1.35] text-lake-ink">
                        {item.question}
                      </h3>
                    </dt>
                    <dd className="mt-2.5 text-[15px] leading-[1.65] text-lake-mute">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <ClosingCta
          eyebrow="Ready to Camp"
          heading="Reserve Your Campsite or Cabin Today"
          text="Compare campground rentals across all BA Services parks or reach our team for group retreats and agency partnerships."
          primary={{ label: 'View All Campground Rentals', url: '/experiences/categories/campground-rentals', kind: 'internal' }}
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
        />

        <StickyBooking
          label="9 States · Campgrounds & Parks"
          cta={{ label: 'Browse States', url: '#browse-by-state', kind: 'internal' }}
        />
      </LakesideShell>
      <Footer />
    </main>
  )
}
