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

const PAGE_PATH = '/guides/rv-hookup-and-group-camping-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'RV Hookup & Group Camping Guide | BA Services'
const DESCRIPTION =
  'Compare RV length limits, 30/50-amp electric, water, and sewer hookups, group campsite rules, and seasonal reservation windows across BA Services campgrounds.'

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

const hookupTiers = [
  {
    step: '01',
    title: 'Full-Hookup RV Pads (30/50-Amp, Water & Sewer)',
    description: (
      <>
        Designed for Class A motorhomes, fifth wheels, and extended stays—such as{' '}
        <Link href="/experiences/corinth-recreation-area" className={L}>Corinth Recreation Area</Link>. Full-hookup loops pair 30-amp and 50-amp electrical pedestals with pressurized water and in-site sewer connections so you never need to break camp mid-trip.
      </>
    ),
  },
  {
    step: '02',
    title: 'Electric & Water Sites With Central Dump Stations',
    description: (
      <>
        Common across our{' '}
        <Link href="/experiences/categories/rv-camping" className={L}>national forest and state park RV loops</Link>. Sites supply 30-amp or 50-amp electric service with shared water spigots or dedicated hydrants, plus paved on-site sanitary dump stations near the campground exit.
      </>
    ),
  },
  {
    step: '03',
    title: 'RV Length Limits & Driveway Geometry',
    description: (
      <>
        Pad lengths vary by loop and terrain—from compact 25-to-35-foot wooded back-in spurs to longer pull-through pads for 40+ foot rigs. Compare pad lengths in our{' '}
        <Link href="/experiences/rv-and-group-finder" className={L}>RV and group site finder</Link>{' '}
        and measure bumper-to-bumper including slide-outs and hitch clearance.
      </>
    ),
  },
  {
    step: '04',
    title: 'Generator Hours & Electrical Best Practices',
    description: (
      <>
        On non-electric loops, generators are restricted to daytime hours outside posted quiet hours. Review our{' '}
        <Link href="/guides/rv-camping-hookups-site-selection-guide" className={L}>RV site selection guide</Link>{' '}
        for surge protector and 30A/50A dogbone adapter recommendations before you roll in.
      </>
    ),
  },
]

const featuredProperties = [
  {
    key: 'corinth',
    title: 'Corinth Recreation Area (AL)',
    meta: 'Full-hookup RV & lake loops',
    body: 'Paved RV pads with 30/50-amp service, water and sewer options, and direct access to Lewis Smith Lake in Bankhead National Forest.',
    photo: {
      src: '/images/Corinth-Camp-2048x1365.jpg',
      alt: 'Shaded RV campsites at Corinth Recreation Area on Lewis Smith Lake in Alabama',
    },
    href: '/experiences/corinth-recreation-area',
    linkLabel: 'View Corinth RV Sites',
  },
  {
    key: 'clear-creek',
    title: 'Clear Creek Recreation Area (AL)',
    meta: 'Electric loops & group pavilions',
    body: 'Multi-loop lakeside campground with electric/water sites, dump stations, sandy swimming beach, and reservable day-use shelters.',
    photo: {
      src: '/images/clear-creek-swimming.jpg',
      alt: 'Lakeside beach and recreation loops at Clear Creek Recreation Area in Alabama',
    },
    href: '/experiences/clear-creek-recreation-area',
    linkLabel: 'View Clear Creek',
  },
  {
    key: 'hardin-ridge',
    title: 'Hardin Ridge Recreation Area (IN)',
    meta: 'Electric RV loops & group camping',
    body: 'Wooded loops overlooking Monroe Lake in Hoosier National Forest with electric hookups, dump station, boat ramp, and group camping.',
    photo: {
      src: '/images/corinth-boat-ramp.jpg',
      alt: 'Lake access and campground shoreline near recreation area boat ramp',
    },
    href: '/hardin-ridge-recreation-area',
    linkLabel: 'View Hardin Ridge',
  },
  {
    key: 'tipsaw-lake',
    title: 'Tipsaw Lake Recreation Area (IN)',
    meta: 'Electric sites & group loops',
    body: 'Family-friendly Hoosier National Forest campground with electric RV loops, group camp areas, swimming beach, and lakeside trails.',
    photo: {
      src: '/images/tipsaw-lake/beach-swimming.jpg',
      alt: 'Tipsaw Lake waterfront and swimming beach in Hoosier National Forest, Indiana',
    },
    href: '/tipsaw-lake-recreation-area',
    linkLabel: 'View Tipsaw Lake',
  },
  {
    key: 'monongahela-groups',
    title: 'Gatewood & Jess Judy Group Camps (WV)',
    meta: 'Dedicated national forest group camps',
    body: 'Purpose-built group campgrounds in Monongahela National Forest for scouts, reunions, and clubs with pavilions and shared gathering areas.',
    photo: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Forested river and group recreation area setting',
    },
    href: '/monongahela-national-forest/gatewood-group-campground',
    linkLabel: 'View Gatewood Group Camp',
  },
  {
    key: 'long-lake',
    title: 'Long Lake Outdoor Center (MI)',
    meta: 'Group cabins, lodges & retreats',
    body: 'Historic CCC-era bunkhouses, dining hall, and waterfront lodge in Yankee Springs Recreation Area built for large group retreats.',
    photo: {
      src: '/images/meramec-state-park/cabin-2.jpg',
      alt: 'Historic timber cabin surrounded by forest trees for group stays',
    },
    href: '/long-lake-outdoor-center',
    linkLabel: 'View Long Lake Center',
  },
]

const groupRules = [
  {
    title: 'Dedicated Group Loops vs. Adjoining Sites',
    body: (
      <>
        For groups of 15 or more people, reserve a dedicated group campground—such as{' '}
        <Link href="/monongahela-national-forest/jess-judy-group-campground" className={L}>Jess Judy Group Campground</Link>{' '}
        in Monongahela National Forest or group loops at{' '}
        <Link href="/hardin-ridge-recreation-area" className={L}>Hardin Ridge</Link>—rather than spreading across standard family pads. Dedicated group sites include larger parking aprons, central fire rings, and covered pavilions.
      </>
    ),
  },
  {
    title: 'Occupancy, Tent & Vehicle Limits',
    body: (
      <>
        Standard individual campsites cap occupancy and vehicles per pad to protect turf and emergency access lanes. See our{' '}
        <Link href="/guides/national-forest-group-camping-pavilion-reservations" className={L}>group camping and pavilion reservation guide</Link>{' '}
        for headcount limits and extra-vehicle parking rules across national forest loops.
      </>
    ),
  },
  {
    title: 'Quiet Hours, Generators & Amplified Sound',
    body: (
      <>
        Campground quiet hours apply to both individual and group loops so neighboring campers can rest. Keep music acoustic and low-volume during the day, shut down generators before quiet hours begin, and review our{' '}
        <Link href="/guides/national-forest-camping-etiquette-fire-safety" className={L}>camping etiquette and fire safety guide</Link>{' '}
        ahead of arrival.
      </>
    ),
  },
  {
    title: 'Check-In Coordination & Primary Group Leader',
    body: (
      <>
        Designate one primary reservation holder to check in at the gatehouse with the group roster and confirmation number. If your group needs help coordinating arrival passes or multi-site layouts,{' '}
        <Link href="/contact" className={L}>contact our operations team</Link>{' '}
        before travel day.
      </>
    ),
  },
]

const seasonalWindows = [
  {
    season: 'Rolling Advance Booking Windows',
    summary: 'Individual sites typically open 6 months out; group sites up to 12 months.',
    details: (
      <>
        National forest campgrounds and state park systems release individual RV and tent pads on a rolling window—commonly six months in advance—while dedicated group campgrounds and pavilions open up to 12 months ahead. See exact booking milestones in our{' '}
        <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={L}>reservation timing guide</Link>.
      </>
    ),
  },
  {
    season: 'Peak Summer & Holiday Weekends (June – August)',
    summary: 'Reserve Memorial Day, July 4th, and Labor Day as soon as windows open.',
    details: (
      <>
        50-amp pull-through pads, waterfront RV loops, and large group pavilions fill first for summer weekends. Booking mid-week arrivals (Sunday through Thursday) opens far more hookup choices across{' '}
        <Link href="/states" className={L}>our seven-state park network</Link>.
      </>
    ),
  },
  {
    season: 'Spring & Fall Shoulder Seasons',
    summary: 'Earlier openings in Alabama and Missouri; crisp foliage stays up north.',
    details: (
      <>
        <Link href="/bankhead-national-forest" className={L}>Bankhead National Forest</Link>{' '}
        and Missouri parks welcome RVs earlier in spring and later into autumn, while northern campgrounds in Maine, Michigan, Rhode Island, and West Virginia offer quieter loops in September and October—plan autumn dates with our{' '}
        <Link href="/guides/maine-fall-foliage-shoulder-season-camping-guide" className={L}>fall foliage camping guide</Link>.
      </>
    ),
  },
  {
    season: 'Water Shutoff & Off-Season Utility Schedules',
    summary: 'Check individual park pages before late-fall or early-spring arrivals.',
    details: (
      <>
        To prevent freeze damage, campgrounds in colder elevations shut off pressurized water lines and bathhouses before winter closing dates, even when electric hookups remain open. Check seasonal windows in our{' '}
        <Link href="/campground-planning-guide" className={L}>7-state campground planning guide</Link>{' '}
        before hooking up your rig.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'How do I know if my RV length will fit at a BA Services campground?',
    a: 'Every campground listing specifies maximum vehicle and driveway lengths for each individual pad, along with whether the site is back-in or pull-through. Measure your total rig length—including hitch, tow vehicle if parked on the pad, and slide-out clearance—and filter by length before confirming your reservation.',
    rich: (
      <>
        Every campground listing specifies maximum vehicle and driveway lengths for each pad, plus back-in or pull-through geometry. Measure your total rig length—including hitch and slide-out clearance—and filter parks in our{' '}
        <Link href="/experiences/rv-and-group-finder" className={L}>RV and group site finder</Link>{' '}
        before confirming your reservation.
      </>
    ),
  },
  {
    q: 'Which BA Services campgrounds offer 50-amp electric, water, and sewer hookups?',
    a: 'Full-hookup RV pads (30/50-amp electric, water, and sewer) are available at select loops such as Corinth Recreation Area in Alabama, while many national forest and state park campgrounds—including Clear Creek, Hardin Ridge, Tipsaw Lake, and Yankee Springs—offer 30/50-amp electric and water service paired with central sanitary dump stations.',
    rich: (
      <>
        Full-hookup RV pads (30/50-amp electric, water, and sewer) are available at{' '}
        <Link href="/experiences/corinth-recreation-area" className={L}>Corinth Recreation Area</Link>{' '}
        in Alabama, while national forest and state park campgrounds—including Clear Creek, Hardin Ridge,{' '}
        <Link href="/tipsaw-lake-recreation-area" className={L}>Tipsaw Lake</Link>, and Yankee Springs—offer 30/50-amp electric and water service paired with central sanitary dump stations.
      </>
    ),
  },
  {
    q: 'How far in advance can I reserve a group campsite or pavilion?',
    a: 'Dedicated group campgrounds and picnic shelters generally open earlier than individual campsites—often up to 12 months in advance—while standard RV and tent sites typically open on a 6-month rolling window. Check the specific park page or booking portal for exact release dates.',
    rich: (
      <>
        Dedicated group campgrounds like{' '}
        <Link href="/monongahela-national-forest/gatewood-group-campground" className={L}>Gatewood Group Campground</Link>{' '}
        and picnic shelters generally open up to 12 months in advance, while standard RV and tent sites typically open on a 6-month rolling window.
      </>
    ),
  },
  {
    q: 'Can our group book multiple RV sites next to each other?',
    a: 'Yes. If your group prefers individual RV hookup pads instead of a single group loop, book adjacent site numbers on the campground map as soon as the reservation window opens, or call our team at (207) 307-7903 for recommendations on loops that work well for multi-rig gatherings.',
    rich: (
      <>
        Yes. If your group prefers individual RV hookup pads instead of a single group loop, book adjacent site numbers as soon as the window opens, or{' '}
        <Link href="/contact" className={L}>contact our team</Link>{' '}
        for recommendations on multi-rig loops at{' '}
        <Link href="/yankee-springs-recreation-area" className={L}>Yankee Springs</Link>{' '}
        and other parks.
      </>
    ),
  },
  {
    q: 'Are there extra fees for additional vehicles or day visitors at group sites?',
    a: 'Each campsite reservation covers a set number of vehicles and occupants. Additional vehicles and day-use guests are typically subject to posted extra-vehicle or day-use parking fees at the gatehouse and must park in designated overflow areas without blocking roadway access.',
    rich: (
      <>
        Each campsite reservation covers a set number of vehicles and occupants. Compare published extra-vehicle and day-use fees on our{' '}
        <Link href="/pricing" className={L}>rates and pricing page</Link>, and park overflow vehicles in designated lots without blocking roadway access.
      </>
    ),
  },
]

export default function RvHookupAndGroupCampingGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="RV Hookup & Group Camping Guide"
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
            alt: 'Wooded RV pads with electric and water hookups at Corinth Recreation Area',
          }}
          eyebrow="RV & Group Planning Guide"
          title="RV Hookup & Group Camping Guide Across BA Services Parks"
          subhead="Compare RV length limits, 30/50-amp electric, water, and sewer hookups, group campsite booking rules, and seasonal reservation windows before you reserve."
          subline="Built for big-rig travelers, family reunions, and outdoor clubs across seven states."
          booking={{
            title: 'Find Your RV or Group Site',
            text: 'Browse BA Services campgrounds with full hookups, electric loops, dump stations, and dedicated group camps.',
            availabilityCue: 'Direct booking across 7 states',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="Before You Roll In"
          heading="Match Your Rig, Hookups, and Group Size to the Right Park"
          lead="Choosing the right campground starts with three practical checks: driveway length and turn radius, utility hookup tier, and whether your crew needs a dedicated group loop or adjoining RV pads."
          phonePhoto={{
            src: '/images/Corinth-Entrance-2048x1365.jpg',
            alt: 'Entrance road to RV and campground loops at Corinth Recreation Area in Alabama',
          }}
          phoneFold
          facts={[
            { key: 'power', value: '30 / 50 Amp', label: 'Electric Pedestals' },
            { key: 'groups', value: 'Group Loops', label: 'Pavilions & Lodges' },
            { key: 'windows', value: '6 – 12 Mo', label: 'Advance Booking' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore All Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[
              { label: 'RV Camping Hub', url: '/experiences/categories/rv-camping', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest — RV Hookup Tiers & Length Limits */}
        <section id="rv-hookups-and-lengths" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/campsite1.jpg',
                alt: 'Paved RV and tent pad surrounded by forest at Tipsaw Lake Recreation Area',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="RV Hookups & Pad Lengths" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>RV Hookup Tiers &amp; Length Limits Explained</h2>
            </div>
            <ShowAllList total={hookupTiers.length} visible={2} noun="hookup tiers">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {hookupTiers.map((item) => (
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

        {/* Featured RV & Group Properties */}
        <section id="featured-rv-group-parks" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Stay"
              heading="Top RV &amp; Group Campgrounds to Explore"
              intro="Open any property page below to inspect loop amenities, hookup types, group facilities, and direct booking links."
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredProperties} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Recreation Areas', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Browse RV Camping Parks', url: '/experiences/categories/rv-camping', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Band 4: Authority — Group Campsite Rules & Seasonal Windows */}
        <section id="group-camping-rules" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Corinth-Pavillion-2048x1365.jpg',
                alt: 'Lakeside group picnic pavilion at Corinth Recreation Area in Bankhead National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Group Reservations"
              heading="Group Campsite Booking Rules &amp; Capacity Guidelines"
              intro={<>Planning a scout outing, family reunion, or multi-rig club trip is straightforward when everyone knows the site limits and check-in flow. Start by browsing our <Link href="/experiences" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">recreation areas</Link>.</>}
            />
            <ShowAllList total={groupRules.length} visible={2} noun="guidelines">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {groupRules.map((rule) => (
                  <div key={rule.title} className="rounded-xl border border-lake-line bg-white p-6">
                    <h3 className="font-lake-serif text-[21px] text-lake-ink">{rule.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{rule.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <section id="seasonal-reservation-windows" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/fall-foliage.jpg',
                alt: 'Autumn trees reflecting across Long Lake Outdoor Center during shoulder season',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Booking Calendar"
              heading="Seasonal Reservation Windows Across 7 States"
              intro="Knowing when booking windows open—and when seasonal water lines turn on or shut off—helps you lock in the exact RV pad or group shelter you want."
            />
            <ShowAllList total={seasonalWindows.length} visible={2} noun="windows">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {seasonalWindows.map((item) => (
                  <div key={item.season} className="rounded-xl border border-lake-line bg-lake-mist/40 p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.season}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* AI-Ready FAQ */}
        <section id="rv-group-faq" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/clear-creek-shelter.jpg',
                alt: 'Shaded group pavilion and picnic area at Clear Creek Recreation Area in Alabama',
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
                Need help matching your RV or group size to a specific loop? <Link href="/pricing" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Compare published rates</Link> or <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">contact our team</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Watchaug Pond shoreline and wooded campground at Burlingame State Park',
          }}
          heading="Ready to Book Your RV Pad or Group Campsite?"
          text="Explore managed national forest and state park campgrounds across seven states and check live availability online."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse RV Camping Parks', url: '/experiences/categories/rv-camping', kind: 'internal' }}
          availability={{ place: 'BA Services campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services campgrounds"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
