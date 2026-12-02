import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, ref } from '@/lib/schema'
import {
  CardRow,
  ClosingCta,
  Eyebrow,
  Hero,
  IntroFacts,
  LakesideShell,
  SectionActions,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
  h2 as h2Class,
} from '@/components/property/lakeside'
import { BOOKING_ORIGIN } from '@/lib/booking'

const PAGE_PATH = '/guides/rv-hookups-cabin-rentals-boat-launch-access-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'RV Hookups, Cabins & Boat Launch Guide | BA Services'
const DESCRIPTION =
  'Compare 30A/50A RV hookups, electric-only loops, cabin rentals, and boat launch access across BA Services campgrounds and recreation areas. Reserve online.'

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

const siteTypeOptions = [
  {
    step: '01',
    title: '30/50-Amp Full-Hookup RV Sites',
    description:
      'Ideal for multi-day stays, families, and larger Class A or fifth-wheel rigs. Full-hookup pads pair 30-amp or 50-amp electric pedestals with direct water and sewer connections at the site—eliminating mid-trip dump runs. Bring a surge protector, brass water pressure regulator, and a 50A-to-30A dogbone adapter.',
  },
  {
    step: '02',
    title: 'Electric-Only Loops & Dump Stations',
    description:
      'Many national forest and state park loops provide electric-only or electric-and-water pads with a central potable water fill and sanitary dump station near the entrance. These wooded loops often offer wider spacing and lake proximity while keeping A/C and appliances running.',
  },
  {
    step: '03',
    title: 'Cabin Rentals & Lodge Stays',
    description:
      'Skip towing and tent setup with rustic and modern park cabins at Meramec State Park, Washington State Park, Burlingame State Park, Yankee Springs, and Long Lake Outdoor Center. Cabins keep families dry in shoulder seasons while placing you steps from trails and water.',
  },
  {
    step: '04',
    title: 'Boat Launches & Day-Use Access',
    description:
      'Parks on Lewis Smith Lake, Monroe Lake, Watchaug Pond, and the Meramec River feature paved boat ramps, trailer parking, swimming beaches, and picnic pavilions. Campers can launch at dawn and tie up or trailer back without leaving the recreation area.',
  },
]

const bookingArrivalSteps = [
  {
    step: 'Step 01',
    title: 'Measure Rig Length & Match Hookups',
    description:
      'Measure bumper-to-bumper length including your hitch, bike rack, or towed vehicle before reserving. Confirm whether your pad is 30A or 50A, pull-through or back-in, and whether water and sewer are at the pedestal or at the central entrance station.',
  },
  {
    step: 'Step 02',
    title: 'Verify Cabin Details & Boat Ramp Passes',
    description:
      'For cabins, check bed layouts, kitchenettes, linen requirements, and pet rules on the park page. For trailered boats or kayaks, confirm launch ramp clearance, trailer parking areas, and whether a daily vehicle or boat-launch fee is included with your camping stay.',
  },
  {
    step: 'Step 03',
    title: 'Arrive in Daylight & Respect Quiet Hours',
    description:
      'Check in with the on-site camp host before dusk so backing, leveling, and hookups go smoothly. Follow posted quiet hours (typically 10:00 PM to 6:00 AM or 7:00 AM) for generators and music, and plan departure dump-station stops before the 10:00 AM checkout rush.',
  },
]

const featuredParks = [
  {
    key: 'corinth',
    title: 'Corinth Recreation Area (AL)',
    meta: 'Smith Lake • 52 full-hookup RV sites + boat ramp',
    body: 'Paved full-hookup pads on Lewis Smith Lake in Bankhead National Forest with 30A/50A power, water, sewer, a dedicated boat launch, swimming beach, and group pavilion.',
    photo: {
      src: '/images/Corinth-Camp-2048x1365.jpg',
      alt: 'Paved full-hookup RV pad surrounded by pines at Corinth Recreation Area in Alabama',
    },
    href: '/experiences/corinth-recreation-area',
    linkLabel: 'View Corinth',
  },
  {
    key: 'clear-creek',
    title: 'Clear Creek Recreation Area (AL)',
    meta: 'Bankhead National Forest • 102 sites + launch',
    body: 'Four lakeside camping loops with electric and water hookups, bathhouses, swimming beaches, and easy boat-ramp access along Lewis Smith Lake.',
    photo: {
      src: '/images/clear-creek-swimming.jpg',
      alt: 'Lakeside shoreline and swimming beach at Clear Creek Recreation Area in Alabama',
    },
    href: '/experiences/clear-creek-recreation-area',
    linkLabel: 'View Clear Creek',
  },
  {
    key: 'meramec',
    title: 'Meramec State Park (MO)',
    meta: 'Ozark Highlands • 19 cabins, RV loops & river access',
    body: 'Historic CCC-built cabins, electric RV sites, cave tours, and direct Meramec River float and canoe launches in Sullivan, Missouri.',
    photo: {
      src: '/images/meramec-state-park/cabin-2.jpg',
      alt: 'Wooded cabin rental at Meramec State Park in Sullivan, Missouri',
    },
    href: '/experiences/meramec-state-park',
    linkLabel: 'View Meramec',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park (RI)',
    meta: 'Watchaug Pond • 755 campsites & 20 rustic cabins',
    body: 'Wooded RV and tent loops plus 20 rustic cabins on Watchaug Pond with freshwater boating, kayak rentals, and quick access to Rhode Island beaches.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Watchaug Pond shoreline and forested campground at Burlingame State Park in Rhode Island',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame',
  },
  {
    key: 'hardin-ridge',
    title: 'Hardin Ridge Recreation Area (IN)',
    meta: 'Monroe Lake • 195 campsites, cabins & boat ramp',
    body: 'Lakeside camping on Indiana’s largest lake with electric RV loops, cabin rentals, a full boat launch ramp, swimming beach, and 12+ miles of trails.',
    photo: {
      src: '/images/hardin-ridge/overlook.jpg',
      alt: 'Lake overlook and forested shoreline at Hardin Ridge Recreation Area on Monroe Lake, Indiana',
    },
    href: '/hardin-ridge-recreation-area',
    linkLabel: 'View Hardin Ridge',
  },
  {
    key: 'yankee-springs',
    title: 'Yankee Springs Recreation Area (MI)',
    meta: 'Barry County • 200+ sites, cabins & Gun Lake access',
    body: 'Over 5,200 acres with modern RV loops, hill cabins, boat launches, and 30+ miles of trails across southwest Michigan’s lakes and woods.',
    photo: {
      src: '/images/yankee-springs/hill-cabins.jpg',
      alt: 'Wooded cabins at Yankee Springs Recreation Area in Barry County, Michigan',
    },
    href: '/yankee-springs-recreation-area',
    linkLabel: 'View Yankee Springs',
  },
]

const guideFaqs = [
  {
    q: 'How do I check if my RV length fits a BA Services campground pad?',
    a: 'Measure your total bumper-to-bumper length—including trailer tongue, rear bike racks, and tow vehicle if parking on the same pad—and compare it against the maximum rig length listed on each site during online booking. Pull-through pads simplify overnight stops, while back-in pads often provide deeper wooded privacy.',
  },
  {
    q: 'What is the difference between full-hookup RV sites and electric-only loops?',
    a: 'Full-hookup sites include 30-amp or 50-amp electric, potable water, and sewer right at your pad. Electric-only loops supply a power pedestal at the campsite while providing a central potable water fill spigot and sanitary dump station near the campground entrance.',
  },
  {
    q: 'What are the generator and quiet hours at BA Services campgrounds?',
    a: 'Quiet hours are typically enforced from 10:00 PM to 6:00 AM or 7:00 AM, though individual state and national forest parks may post specific local windows. Generators are not permitted during quiet hours; during daytime hours, use a quiet inverter generator pointed away from neighboring sites.',
  },
  {
    q: 'What should I pack for a BA Services park cabin rental?',
    a: 'Cabin amenities vary by park—some modern cabins include beds, heating/cooling, and kitchenettes while rustic cabins are closer to glamping shelters. Check your park’s listing before arrival and plan to pack pillows, bedding or sleeping bags, towels, cookware, and flashlights unless linens are explicitly listed.',
  },
  {
    q: 'Do overnight campers need a separate boat ramp or day-use pass?',
    a: 'At most BA Services recreation areas, overnight campground and cabin reservations include access to the park’s swimming beach and day-use areas, though select national forest boat ramps or state park day-use gates may charge a separate vehicle or launch fee. Check your specific park page before towing a boat.',
  },
  {
    q: 'How do I reserve RV sites, cabins, or pavilions across BA Services parks?',
    a: 'Start on our Experiences or Campground Rentals page, pick your destination park, and follow the direct online booking link to view real-time site availability, hookup types, cabin capacities, and nightly rates.',
  },
]

export default function RvHookupsCabinRentalsBoatLaunchGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="RV Hookups, Cabins & Boat Launch Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/Corinth-Camp-2048x1365.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/Corinth-Camp-2048x1365.jpg`,
            datePublished: '2026-12-02',
            dateModified: '2026-12-02',
            author: ref(ID.business),
            publisher: ref(ID.business),
            mainEntityOfPage: ref(PAGE_URL),
            inLanguage: 'en-US',
          },
          {
            '@type': 'FAQPage',
            '@id': `${PAGE_URL}#faq`,
            mainEntity: guideFaqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />

      <LakesideShell>
        {/* Band 1: Hook */}
        <Hero
          photo={{
            src: '/images/Corinth-Camp-2048x1365.jpg',
            alt: 'Full-hookup RV pad and pine forest loop at Corinth Recreation Area managed by BA Services',
          }}
          eyebrow="Park Planning & Site Selection Guide"
          title="RV Hookups, Cabin Rentals & Boat Launch Access Across BA Services Parks"
          subhead="Compare 30/50-amp full-hookup RV pads, electric-only forest loops, park cabin rentals, and paved boat-ramp access so you book the right site on the first try."
          subline="Built for RV travelers, cabin families, and boaters visiting BA Services campgrounds and recreation areas."
          booking={{
            title: 'Browse & Reserve Parks',
            text: 'Explore RV-ready campgrounds, cabins, and boat-launch parks with direct online availability.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Browse All Parks', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe / Proof & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="At a Glance"
          heading="Pick the Exact Stay Style Your Trip Calls For"
          lead="Whether you are backing a 35-foot trailer onto a 50-amp pad, unpacking into a lakeside cabin, or launching a bass boat at sunrise, BA Services parks put maintained utilities, clean bathhouses, and shoreline ramps in one place."
          facts={[
            { key: 'rv', value: '30A / 50A', label: 'Full-Hookup & Electric Pads' },
            { key: 'cabins', value: 'Cabins', label: 'Rustic & Modern Park Stays' },
            { key: 'ramps', value: 'Boat Ramps', label: 'Paved Launches & Day-Use' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Browse Campground Rentals', url: '/experiences/categories/campground-rentals', kind: 'internal' }}
            secondary={[
              { label: 'RV Camping Parks', url: '/experiences/categories/rv-camping', kind: 'internal', style: 'link' },
              { label: 'Cabin Rentals', url: '/experiences/categories/cabin-rentals', kind: 'internal', style: 'link' },
              { label: 'Boating & Boat Launches', url: '/experiences/categories/boating-and-boat-launches', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest & Mechanism — Site Types */}
        <section id="site-types" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Choosing Your Site" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>
                Full-Hookup RV Pads, Electric-Only Loops, Cabins &amp; Boat Launch Access
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {siteTypeOptions.map((item) => (
                <div key={item.step} className="rounded-xl border border-lake-line bg-white p-6">
                  <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                  <h3 className="mt-2 font-lake-serif text-[21px] leading-snug text-lake-ink">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-lake-mute">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Visual Proof: Featured Parks */}
        <section id="featured-parks" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Verified BA Services Parks"
              heading="Top Parks for RV Hookups, Cabins, and Boat Launches"
              intro="Explore six flagship recreation areas managed by BA Services—each linking straight to park details and online reservations."
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredParks} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Recreation Areas', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Campground Rentals', url: '/experiences/categories/campground-rentals', kind: 'internal', style: 'link' },
                { label: 'Day-Use & Picnicking', url: '/experiences/categories/day-use-and-picnicking', kind: 'internal', style: 'link' },
                { label: 'Parks by State', url: '/states', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* 3-Step Booking & Arrival Checklist */}
        <section id="booking-checklist" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Before You Roll In"
              heading="Three-Step Booking & Arrival Checklist"
              intro="Follow these three checks before confirming your dates so your rig, cabin group, or boat trailer settles in without a hitch."
            />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {bookingArrivalSteps.map((item) => (
                <div key={item.step} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                  <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                  <h3 className="mt-2 font-lake-serif text-[22px] text-lake-ink">{item.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: Local Specifics & AI-Ready FAQs */}
        <section id="guide-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div className="divide-y divide-lake-line border-t border-b border-lake-line">
                {guideFaqs.map((item) => (
                  <div key={item.q} className="py-6">
                    <h3 className="font-lake-serif text-[21px] text-lake-ink">{item.q}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-sm text-lake-mute">
                Compare parks by activity:{' '}
                <Link
                  href="/experiences/categories/rv-camping"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  RV Camping
                </Link>
                ,{' '}
                <Link
                  href="/experiences/categories/cabin-rentals"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  Cabin Rentals
                </Link>
                ,{' '}
                <Link
                  href="/experiences/categories/boating-and-boat-launches"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  Boating &amp; Boat Launches
                </Link>
                , or{' '}
                <Link
                  href="/experiences/categories/campground-rentals"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  Campground Rentals
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Inspire Frictionless Action */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Forested lakefront and campground shoreline at Burlingame State Park managed by BA Services',
          }}
          heading="Ready to Reserve Your RV Site, Cabin, or Lake Trip?"
          text="Browse all BA Services parks, compare hookups and boat-launch access, and lock in your dates online."
          primary={{ label: 'Browse All Experiences', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Campground Rentals', url: '/experiences/categories/campground-rentals', kind: 'internal' }}
          availability={{ place: 'BA Services campgrounds & cabins', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services campgrounds & cabins"
          siblings={[
            { label: 'RV Camping', href: '/experiences/categories/rv-camping' },
            { label: 'Cabin Rentals', href: '/experiences/categories/cabin-rentals' },
            { label: 'Boat Launches', href: '/experiences/categories/boating-and-boat-launches' },
            { label: 'Contact Us', href: '/contact' },
          ]}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Browse Parks', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
