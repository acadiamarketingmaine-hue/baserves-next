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
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const PAGE_PATH = '/guides/rv-camping-hookups-site-selection-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'RV Camping, Hookups & Site Selection Guide | BA Services'
const DESCRIPTION =
  'Plan RV camping at managed parks: 30A vs. 50A electric, water and dump stations, pull-through vs. back-in pad lengths, generator hours, and booking tips.'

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

const L = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const rvPlanningPillars = [
  {
    step: '01',
    title: '30-Amp vs. 50-Amp Electric Hookups',
    description: (
      <>
        A 30-amp pedestal supplies 120V (3,600W)—ideal for travel trailers, Class C rigs, and single air-conditioning units. Larger fifth wheels and Class A coaches running dual A/C units, microwaves, and electric water heaters should book 50-amp (240V / 12,000W) pads across our{' '}
        <Link href="/experiences/categories/rv-camping" className={L}>RV camping parks</Link>{' '}
        and pack a surge protector plus a 50A-to-30A dogbone adapter.
      </>
    ),
  },
  {
    step: '02',
    title: 'Water, Sewer & Dump Station Planning',
    description: (
      <>
        Many public-land loops—like{' '}
        <Link href="/tipsaw-lake-recreation-area" className={L}>Tipsaw Lake Recreation Area</Link>{' '}
        —offer electric-only or electric-and-water pads with a central potable water fill and sanitary dump station near the entrance. Carry a brass water pressure regulator, a 25-foot drinking-water hose, and a clean sewer kit so arrival fill-ups and departure dumps move smoothly.
      </>
    ),
  },
  {
    step: '03',
    title: 'Pull-Through vs. Back-In Pad Lengths',
    description: (
      <>
        Always measure total rig length bumper-to-bumper—including the trailer tongue, rear bike rack, or towed vehicle—and confirm slide-out and awning clearance in our{' '}
        <Link href="/experiences/rv-and-group-finder" className={L}>RV and group site finder</Link>{' '}
        before booking. Pull-through sites speed up overnight stops, while back-in pads offer deeper wooded privacy and waterfront views.
      </>
    ),
  },
  {
    step: '04',
    title: 'Generator Hours & Quiet-Time Etiquette',
    description: (
      <>
        On non-electric loops, follow posted campground quiet hours (typically 10:00 PM to 6:00 AM or 7:00 AM) and review our{' '}
        <Link href="/guides/national-forest-camping-etiquette-fire-safety" className={L}>national forest camping etiquette guide</Link>. Use a quiet inverter generator positioned away from neighboring picnic tables, never run exhaust toward adjacent tents, and charge house batteries during permitted daytime windows.
      </>
    ),
  },
]

const featuredRvCampgrounds = [
  {
    key: 'corinth',
    title: 'Corinth Recreation Area (AL)',
    meta: 'Bankhead National Forest • Full & electric RV loops',
    body: 'Spacious lakeside loops on Smith Lake with paved pads, electric and water hookups, boat launch access, and a dedicated dump station for big-rig and family road trips.',
    photo: {
      src: '/images/Corinth-Camp-2048x1365.jpg',
      alt: 'Wooded RV campground loop and paved pad at Corinth Recreation Area in Alabama',
    },
    href: '/experiences/corinth-recreation-area',
    linkLabel: 'View Corinth',
  },
  {
    key: 'clear-creek',
    title: 'Clear Creek Recreation Area (AL)',
    meta: 'Lewis Smith Lake • 102 wooded campsites',
    body: 'Multi-loop lakeside camping with electric and water sites, swimming beaches, bathhouses, and easy trailer access along Smith Lake in northern Alabama.',
    photo: {
      src: '/images/clear-creek-swimming.jpg',
      alt: 'Lakeside shoreline and recreation area at Clear Creek in Alabama',
    },
    href: '/experiences/clear-creek-recreation-area',
    linkLabel: 'View Clear Creek',
  },
  {
    key: 'tipsaw-lake',
    title: 'Tipsaw Lake Recreation Area (IN)',
    meta: 'Hoosier National Forest • Electric & non-electric loops',
    body: 'Well-spaced forest RV pads with electric hookups, central water and dump station access, swimming beach, and miles of lakefront trails in southern Indiana.',
    photo: {
      src: '/images/tipsaw-lake/beach-swimming.jpg',
      alt: 'Tipsaw Lake shoreline and wooded campground setting in Hoosier National Forest, Indiana',
    },
    href: '/tipsaw-lake-recreation-area',
    linkLabel: 'View Tipsaw Lake',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park (RI)',
    meta: 'Watchaug Pond • Large-scale wooded campground',
    body: 'Over 700 wooded campsites near Rhode Island beaches and Watchaug Pond, offering easy coastal access for travel trailers, pop-ups, and family road trips.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Forested shoreline and campground setting at Burlingame State Park in Rhode Island',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame',
  },
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (ME)',
    meta: 'Saco River • Fryeburg, Maine',
    body: 'Pine-shaded riverfront sites in western Maine suited to vans, pop-ups, and smaller travel trailers looking for direct Saco River paddling and White Mountain access.',
    photo: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Saco River shoreline and tall pines at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'meramec',
    title: 'Meramec State Park (MO)',
    meta: 'Ozark Highlands • Electric & basic RV sites',
    body: 'River-valley camping along the Meramec River with electric hookups, paved pads, cave tours, and boat access across one of Missouri’s flagship state parks.',
    photo: {
      src: '/images/meramec-state-park/cabin-2.jpg',
      alt: 'Wooded hillside and park setting at Meramec State Park in Missouri',
    },
    href: '/experiences/meramec-state-park',
    linkLabel: 'View Meramec',
  },
]

const siteSelectionChecklist = [
  {
    title: 'Measure Total Length, Width & Overhead Clearance',
    summary: 'Confirm pad length before you reserve—not at the entrance gate.',
    details: (
      <>
        Add your hitch, bumper-mounted racks, and tow vehicle if parking on the same pad. Check site descriptions at full-hookup destinations like{' '}
        <Link href="/experiences/corinth-recreation-area" className={L}>Corinth Recreation Area</Link>{' '}
        for maximum trailer length, tree-canopy clearance, and whether slide-outs open toward the utility pedestal or picnic table.
      </>
    ),
  },
  {
    title: 'Verify Utility Pedestal Side & Cord Reach',
    summary: 'Public-land pedestals are not always right next to your bay.',
    details: (
      <>
        Pack a 25-foot heavy-duty 30A or 50A extension cord, a surge protector, and a 25-foot drinking-water hose. Shared water spigots on forest loops at{' '}
        <Link href="/hoosier-national-forest" className={L}>Hoosier National Forest</Link>{' '}
        are spaced between sites, so filling your fresh tank at the entrance spigot saves trips.
      </>
    ),
  },
  {
    title: 'Book Early for Peak Weekends & Big-Rig Pads',
    summary: '50-amp and pull-through pads are the first to fill.',
    details: (
      <>
        Reserve holiday weekends, summer lake stays, and fall foliage trips early using our{' '}
        <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={L}>reservation timing guide</Link>. Midweek arrivals (Sunday through Thursday) open up far more pull-through and waterfront pad choices for road trippers.
      </>
    ),
  },
  {
    title: 'Plan Your Arrival, Leveling & Departure Dump',
    summary: 'Arrive in daylight and check in with the camp host.',
    details: (
      <>
        Carry leveling blocks and wheel chocks for gently sloped forest pads, and review our{' '}
        <Link href="/campground-planning-guide" className={L}>7-state campground planning guide</Link>{' '}
        for check-in tips. On departure morning, beat the 10:00 AM dump-station rush by emptying tanks right after breakfast before rolling out.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'What is the difference between 30-amp and 50-amp RV hookups?',
    a: 'A 30-amp hookup delivers 120 volts (up to 3,600 watts), which powers one air conditioner and standard appliances in most travel trailers and smaller motorhomes. A 50-amp hookup delivers two 120-volt legs (up to 12,000 watts), allowing larger fifth wheels and Class A coaches to run dual air conditioners, microwaves, and electric water heaters simultaneously.',
    rich: (
      <>
        A 30-amp hookup delivers 120 volts (up to 3,600 watts), which powers one air conditioner and standard appliances in most travel trailers and smaller motorhomes. A 50-amp hookup delivers two 120-volt legs (up to 12,000 watts) for dual A/C rigs—compare hookup tiers across our{' '}
        <Link href="/guides/rv-hookup-and-group-camping-guide" className={L}>RV hookup and group camping guide</Link>.
      </>
    ),
  },
  {
    q: 'Can I plug a 50-amp RV into a 30-amp campground pedestal?',
    a: 'Yes, using a proper 50-amp-to-30-amp dogbone adapter and a surge protector. Keep in mind your rig is limited to 30 amps total, so run one air conditioner at a time and avoid running high-draw appliances like a microwave and electric water heater simultaneously.',
    rich: (
      <>
        Yes, using a proper 50-amp-to-30-amp dogbone adapter and a surge protector. Keep in mind your rig is limited to 30 amps total at electric loops like{' '}
        <Link href="/experiences/clear-creek-recreation-area" className={L}>Clear Creek Recreation Area</Link>, so run one air conditioner at a time and avoid stacking high-draw appliances simultaneously.
      </>
    ),
  },
  {
    q: 'Should I choose a pull-through or a back-in RV site?',
    a: 'Choose a pull-through site if you are towing a long trailer, arriving late, or making a quick overnight road-trip stop and want to avoid backing in. Choose a back-in site for longer multi-day stays when you want deeper wooded privacy, quieter loop placement, or a waterfront view.',
    rich: (
      <>
        Choose a pull-through site if you are towing a long trailer, arriving late, or making a quick overnight stop. Choose a back-in site at wooded parks like{' '}
        <Link href="/experiences/burlingame-state-park" className={L}>Burlingame State Park</Link>{' '}
        when you want deeper shade, quieter loop placement, or a waterfront view.
      </>
    ),
  },
  {
    q: 'Do BA Services managed campgrounds have water fill and dump stations?',
    a: 'Yes. Most RV-capable parks and national forest campgrounds managed by BA Services provide either on-site water and sewer hookups or a central potable water fill spigot and sanitary dump station near the campground entrance. Check each property page for exact loop amenities.',
    rich: (
      <>
        Yes. Most RV-capable parks and national forest campgrounds managed by BA Services provide either on-site water and sewer hookups or a central potable water fill spigot and sanitary dump station near the entrance. Browse{' '}
        <Link href="/states" className={L}>parks by state</Link>{' '}
        to check each property&rsquo;s exact loop amenities.
      </>
    ),
  },
  {
    q: 'What are the generator hours at managed campgrounds?',
    a: 'Generators are permitted only outside posted quiet hours—typically silent from 10:00 PM to 6:00 AM or 7:00 AM, though specific state and national forest parks may post tighter windows. Always check posted loop signage at check-in and use a quiet inverter generator pointed away from neighboring campsites.',
    rich: (
      <>
        Generators are permitted only outside posted quiet hours—typically silent from 10:00 PM to 6:00 AM or 7:00 AM, though parks like{' '}
        <Link href="/experiences/meramec-state-park" className={L}>Meramec State Park</Link>{' '}
        post specific loop windows. Always check entrance signage at check-in and aim inverter exhaust away from neighboring pads.
      </>
    ),
  },
  {
    q: 'How far in advance should families and road trippers book RV sites?',
    a: 'Because 50-amp and pull-through pads are the highest-demand sites at public-land campgrounds, book summer weekends, holiday stays, and fall foliage trips as early as possible. If your schedule is flexible, Sunday-through-Thursday stays offer the widest selection of long and waterfront pads.',
    rich: (
      <>
        Because 50-amp and pull-through pads are the highest-demand sites at public-land campgrounds, book summer weekends, holiday stays, and fall foliage trips early and compare published nightly rates on our{' '}
        <Link href="/pricing" className={L}>rates and pricing page</Link>. Sunday-through-Thursday stays offer the widest selection of long pads.
      </>
    ),
  },
]

export default function RvCampingHookupsSiteSelectionGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="RV Camping, Hookups & Site Selection Guide"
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
            alt: 'Paved RV campsite pad surrounded by tall pines at Corinth Recreation Area managed by BA Services',
          }}
          eyebrow="RV Camping & Site Selection Guide"
          title="RV Camping, Hookups & Site Selection at Managed Parks & Campgrounds"
          subhead="Pick the right RV pad the first time—compare 30A vs. 50A electric service, water and dump stations, pull-through vs. back-in lengths, generator hours, and booking windows."
          subline="Built for families, first-time trailer owners, and cross-country road trippers staying at BA Services parks and national forest campgrounds."
          booking={{
            title: 'Find Your Next RV Site',
            text: 'Browse RV-ready campgrounds across BA Services recreation areas with direct online booking.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Browse RV Camping Parks', url: '/experiences/categories/rv-camping', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual/Experiential Appeal & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="RV Planning Overview"
          heading="Match Your Rig, Hookups, and Pad Length Before You Roll In"
          lead="Nothing makes an RV road trip smoother than pulling onto a level pad that fits your length, matches your amperage, and puts water, dump stations, and lake access right where you expect them."
          phonePhoto={{
            src: '/images/Corinth-Entrance-2048x1365.jpg',
            alt: 'Entrance road to paved RV loops at Corinth Recreation Area in Alabama',
          }}
          phoneFold
          facts={[
            { key: 'power', value: '30A / 50A', label: 'Electric Pedestal Options' },
            { key: 'pads', value: 'Pull-Thru', label: '& Wooded Back-In Pads' },
            { key: 'footprint', value: '9 States', label: 'Managed Parks & Forests' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Browse RV Camping Parks', url: '/experiences/categories/rv-camping', kind: 'internal' }}
            secondary={[
              { label: 'RV Hookup & Group Guide', url: '/guides/rv-hookup-and-group-camping-guide', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest & Planning Mechanism */}
        <section id="rv-hookups-and-pads" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/campsite1.jpg',
                alt: 'Paved electric RV pad surrounded by forest at Tipsaw Lake Recreation Area',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="RV Site Selection Mechanism" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Electric Hookups, Water &amp; Dump Stations, Pad Lengths &amp; Generator Hours</h2>
            </div>
            <ShowAllList total={rvPlanningPillars.length} visible={2} noun="topics">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {rvPlanningPillars.map((item) => (
                  <div key={item.step} className="rounded-xl border border-lake-line bg-white p-6">
                    <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                    <h3 className="mt-2 font-lake-serif text-[21px] leading-snug text-lake-ink">{item.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.6] text-lake-mute">{item.description}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Visual Proof: Featured RV-Friendly Parks & Campgrounds */}
        <section id="featured-rv-parks" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="RV-Ready Destinations"
              heading="Managed Parks & Campgrounds Built for RV Road Trips"
              intro="Explore lakeside national forest loops, state park campgrounds, and riverfront destinations managed by BA Services."
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredRvCampgrounds} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Browse All RV Parks', url: '/experiences/categories/rv-camping', kind: 'internal' }}
              secondary={[
                { label: 'Parks by State', url: '/states', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Site-Selection & Booking Checklist */}
        <section id="rv-booking-checklist" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/indian-celina/gatehouse.jpg',
                alt: 'Campground gatehouse and check-in lane at Indian-Celina Lakes Recreation Area',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Before You Book"
              heading="RV Site Selection & Booking Tips for Families and Road Trippers"
              intro={<>Use these four practical checks to avoid tight turns, short cords, and sold-out 50-amp weekends, then compare parks across <Link href="/experiences" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">all experiences</Link>.</>}
            />
            <ShowAllList total={siteSelectionChecklist.length} visible={2} noun="tips">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {siteSelectionChecklist.map((item) => (
                  <div key={item.title} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.title}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Visible FAQs */}
        <section id="rv-camping-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/clear-creek-boat-ramp.jpg',
                alt: 'Lakeside boat ramp and day-use parking near RV loops at Clear Creek Recreation Area',
              }}
            />
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div data-ba-guide-faq-list="" className="divide-y divide-lake-line border-t border-b border-lake-line">
                {guideFaqs.map((item) => (
                  <PhoneFaqItem
                    key={item.q}
                    q={item.q}
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.rich ?? item.a}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
              <p className="mt-8 text-sm text-lake-mute">
                Need help matching your RV length or hookup requirements to a specific park? <Link href="/experiences/categories/rv-camping" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Browse RV camping parks</Link> or <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">contact our team</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Wooded shoreline and campground access at Burlingame State Park managed by BA Services',
          }}
          heading="Ready to Reserve Your Next RV Site?"
          text="Compare 30A and 50A campgrounds, lakeside loops, and pull-through pads across BA Services parks and book your stay online."
          primary={{ label: 'Browse RV Camping Parks', url: '/experiences/categories/rv-camping', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Explore All Experiences', url: '/experiences', kind: 'internal' }}
          availability={{ place: 'BA Services RV campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services RV campgrounds"
          siblings={[
            { label: 'Corinth (AL)', href: '/experiences/corinth-recreation-area' },
            { label: 'Tipsaw Lake (IN)', href: '/tipsaw-lake-recreation-area' },
            { label: 'Burlingame (RI)', href: '/experiences/burlingame-state-park' },
            { label: 'Contact Us', href: '/contact' },
          ]}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Browse RV Parks', url: '/experiences/categories/rv-camping', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
