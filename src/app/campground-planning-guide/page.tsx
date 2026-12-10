import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ORIGIN } from '@/lib/schema'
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
import '@/components/property/lakeside/guide-phone.css'

const TITLE = '7-State Campground Planning Guide | BA Services'
const DESCRIPTION =
  'Plan your camping or day-use trip across BA Services recreation areas in 7 states. Compare activities, seasonal timing, and check-in tips before you go.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/campground-planning-guide' },
  openGraph: og('/campground-planning-guide', {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/Corinth-Camp-2048x1365.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const activityHighlights = [
  {
    key: 'fishing',
    title: 'Fishing & Shore Access',
    meta: '9 recreation areas',
    body: (
      <>
        Bass, crappie, trout, and catfish across our{' '}
        <Link href="/experiences/categories/fishing" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          fishing parks and shoreline areas
        </Link>{' '}
        on Lewis Smith Lake, Monroe Lake, Watchaug Pond, and the Meramec River.
      </>
    ),
    photo: { src: '/images/corinth-boat-ramp.jpg', alt: 'Boat ramp and shoreline fishing access at Corinth Recreation Area on Lewis Smith Lake' },
  },
  {
    key: 'swimming',
    title: 'Swimming & Sandy Beaches',
    meta: 'Lakeside beaches',
    body: (
      <>
        Designated{' '}
        <Link href="/experiences/categories/swimming-and-beaches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          swimming beaches with bathhouses
        </Link>{' '}
        and shaded picnic groves at Clear Creek, Corinth, Tipsaw Lake, and Hardin Ridge.
      </>
    ),
    photo: { src: '/images/clear-creek-swimming.jpg', alt: 'Swimming beach on Lewis Smith Lake at Clear Creek Recreation Area' },
  },
  {
    key: 'boating',
    title: 'Boating & Boat Launches',
    meta: 'Paved ramps & parking',
    body: (
      <>
        Multi-lane concrete ramps at our{' '}
        <Link href="/experiences/categories/boating-and-boat-launches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          boating and boat launch parks
        </Link>{' '}
        with trailer parking for pontoon boats, fishing rigs, and kayaks.
      </>
    ),
    photo: { src: '/images/tipsaw-lake/beach-swimming.jpg', alt: 'Tipsaw Lake waterfront and recreation area in Hoosier National Forest' },
  },
  {
    key: 'day-use',
    title: 'Day-Use & Picnicking',
    meta: 'Shelters & day passes',
    body: (
      <>
        Spend the afternoon by the water at{' '}
        <Link href="/experiences/categories/day-use-and-picnicking" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          day-use beaches and picnic pavilions
        </Link>{' '}
        with shaded tables, grills, and reservable group shelters.
      </>
    ),
    photo: { src: '/images/canal-bridge/beach-1.jpg', alt: 'Riverside beach and day-use area at Canal Bridge Campground on the Saco River' },
  },
  {
    key: 'rv-camping',
    title: 'RV & Tent Camping',
    meta: 'Full-hookup to wooded tent loops',
    body: (
      <>
        Choose 30/50-amp full-hookup pads, electric loops, or riverside tent pads across our{' '}
        <Link href="/experiences/categories/rv-camping" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          RV and tent campgrounds
        </Link>{' '}
        in seven states.
      </>
    ),
    photo: { src: '/images/Corinth-Camp-2048x1365.jpg', alt: 'Wooded RV and tent campsites at Corinth Recreation Area in Alabama' },
  },
  {
    key: 'cabins',
    title: 'Cabins & Historic Lodges',
    meta: 'Four-season & CCC-era stays',
    body: (
      <>
        Book CCC-built stone cabins, lakeside bunkhouses, or lodges through{' '}
        <Link href="/experiences/categories/cabin-rentals" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          cabin and lodge rentals
        </Link>{' '}
        at Long Lake, Meramec, Washington, and Burlingame.
      </>
    ),
    photo: { src: '/images/meramec-state-park/cabin-2.jpg', alt: 'Historic cabin tucked among trees at Meramec State Park in Missouri' },
  },
]

const planningSteps = [
  {
    step: '01',
    title: 'Match the Activity to the Park',
    description:
      'Start with how you want to spend your days—swimming beach, paved boat launch, riverside paddling, or quiet forest trails—then open the matching category or state hub.',
  },
  {
    step: '02',
    title: 'Pick Your Site Type & Hookups',
    description:
      'Confirm whether you need 50-amp full hookups for a larger rig, water-and-electric sites, wooded tent pads, or a furnished cabin before choosing dates.',
  },
  {
    step: '03',
    title: 'Check Seasonal Opening Dates',
    description:
      'Southern parks in Alabama open earlier in spring and stay warm into autumn, while northern campgrounds in Maine, Michigan, and Rhode Island peak from late June through September.',
  },
  {
    step: '04',
    title: 'Reserve Early & Arrive Prepared',
    description:
      'Book holiday weekends and waterfront loops ahead of time, bring your confirmation details, and note gatehouse hours and quiet-hour policies for a smooth check-in.',
  },
]

const seasonalWindows = [
  {
    season: 'Spring (April – May)',
    summary: 'Ideal for southern lakes, waterfalls, and quiet trails.',
    details:
      'Bankhead National Forest in Alabama (Clear Creek and Corinth) and Missouri parks (Meramec and Washington) offer mild temperatures, active bass and crappie fishing, and flowing waterfalls before summer crowds arrive.',
  },
  {
    season: 'Summer (June – August)',
    summary: 'Peak swimming, boating, and family campground season across all 7 states.',
    details:
      'All northern and mountain parks are in full swing: Watchaug Pond at Burlingame in Rhode Island, the Saco River at Canal Bridge in Maine, Yankee Springs and Long Lake in Michigan, Hoosier National Forest in Indiana, and Monongahela National Forest in West Virginia.',
  },
  {
    season: 'Fall (September – October)',
    summary: 'Crisp nights, foliage drives, and uncrowded campgrounds.',
    details:
      'Autumn foliage transforms Monongahela National Forest, Long Lake Outdoor Center, Canal Bridge, and Hardin Ridge. Campers enjoy cooler hiking weather, quieter boat ramps, and easier weekend availability.',
  },
  {
    season: 'Late Fall & Shoulder Season',
    summary: 'Check individual park closing dates and day-use access.',
    details:
      'Operating seasons vary by elevation and state. Always confirm current open dates, water shutoff schedules, and off-season day-use access on each recreation area page before driving out.',
  },
]

const stateQuickLinks = [
  {
    state: 'Alabama',
    href: '/states/alabama',
    parks: [
      { name: 'Bankhead National Forest', href: '/bankhead-national-forest' },
      { name: 'Clear Creek Recreation Area', href: '/experiences/clear-creek-recreation-area' },
      { name: 'Corinth Recreation Area', href: '/experiences/corinth-recreation-area' },
    ],
  },
  {
    state: 'Indiana',
    href: '/states/indiana',
    parks: [
      { name: 'Hoosier National Forest', href: '/hoosier-national-forest' },
      { name: 'Hardin Ridge Recreation Area', href: '/hardin-ridge-recreation-area' },
      { name: 'Tipsaw Lake Recreation Area', href: '/tipsaw-lake-recreation-area' },
      { name: 'Indian-Celina Lakes Recreation Area', href: '/indian-celina-lakes-recreation-area' },
    ],
  },
  {
    state: 'Maine',
    href: '/states/maine',
    parks: [{ name: 'Canal Bridge Campground', href: '/experiences/canal-bridge' }],
  },
  {
    state: 'Michigan',
    href: '/states/michigan',
    parks: [
      { name: 'Yankee Springs Recreation Area', href: '/yankee-springs-recreation-area' },
      { name: 'Long Lake Outdoor Center', href: '/long-lake-outdoor-center' },
    ],
  },
  {
    state: 'Missouri',
    href: '/states/missouri',
    parks: [
      { name: 'Meramec State Park', href: '/experiences/meramec-state-park' },
      { name: 'Washington State Park', href: '/washington-state-park' },
    ],
  },
  {
    state: 'Rhode Island',
    href: '/states/rhode-island',
    parks: [{ name: 'Burlingame State Park', href: '/experiences/burlingame-state-park' }],
  },
  {
    state: 'West Virginia',
    href: '/states/west-virginia',
    parks: [{ name: 'Monongahela National Forest', href: '/monongahela-national-forest' }],
  },
]

const checkInTips = [
  {
    title: 'Confirm Vehicle & Trailer Length',
    body: 'Check driveway lengths and back-in versus pull-through notes on your chosen site so your RV, camper, or boat trailer fits comfortably on arrival.',
  },
  {
    title: 'Plan Around Gatehouse Hours',
    body: 'Arriving during staffed gatehouse hours makes check-in, firewood pickup, and boat-launch orientation quick and straightforward. If you will arrive late, review your confirmation instructions ahead of time.',
  },
  {
    title: 'Buy Firewood Locally',
    body: 'Help protect national and state forests from invasive pests by purchasing kiln-dried or locally sourced firewood near the campground rather than transporting wood across state lines.',
  },
  {
    title: 'Review Day-Use & Pet Policies',
    body: 'Most recreation areas welcome leashed pets in campgrounds and on trails, while designated swimming beaches and certain cabin interiors have specific restrictions. Check your park page before packing.',
  },
]

const planningFaqs = [
  {
    q: 'Which states have BA Services campgrounds and recreation areas?',
    a: 'BA Services operates campgrounds, cabins, and day-use recreation areas across seven states: Alabama, Indiana, Maine, Michigan, Missouri, Rhode Island, and West Virginia.',
  },
  {
    q: 'How do I choose the right recreation area for my trip?',
    a: 'Start with your primary activity—such as fishing, swimming, boating, RV camping, or cabin rentals—using our Experiences by Activity hub, or browse by state to find the closest park with the hookups and amenities you need.',
  },
  {
    q: 'Can I visit a BA Services recreation area for the day without camping overnight?',
    a: 'Yes. Many locations offer day-use access for swimming beaches, picnic areas, hiking trails, and boat launches. Clear Creek Recreation Area also offers a Seasonal Day Use Pass for frequent visitors.',
  },
  {
    q: 'When is the best time of year to book a campsite or cabin?',
    a: 'Book summer weekends, holiday weeks, and waterfront cabins as early as possible. For quieter loops and easier availability, consider late spring in Alabama and Missouri or September and October in Maine, Michigan, Indiana, Rhode Island, and West Virginia.',
  },
  {
    q: 'Where can I check current rates, policies, or contact a park team?',
    a: 'You can compare published rates on our Pricing page, review common visitor questions on our FAQ page, or call our team at (207) 307-7903 for help planning your stay.',
  },
]

export default function CampgroundPlanningGuidePage() {
  return (
    <main data-ba-planning-hub="" data-ba-guide-phone="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url="/campground-planning-guide"
        routeKey="/campground-planning-guide"
        name={TITLE}
        crumbName="Campground Planning Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/Corinth-Camp-2048x1365.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/campground-planning-guide#faq`,
            mainEntity: planningFaqs.map((item) => ({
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
            alt: 'Shaded RV and tent campsites at Corinth Recreation Area in Bankhead National Forest',
          }}
          eyebrow="Trip Planning Hub"
          title="7-State Campground & Recreation Area Planning Guide"
          subhead="Everything you need to pick the right park, season, and site across Alabama, Indiana, Maine, Michigan, Missouri, Rhode Island, and West Virginia."
          subline="Compare activities, seasonal timing, and check-in essentials before you reserve."
          booking={{
            title: 'Start Planning Your Trip',
            text: 'Explore managed national forest campgrounds, state parks, cabins, and day-use areas across seven states.',
            availabilityCue: 'Live online dates at every park',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe & Activity Breakdown */}
        <IntroFacts
          eyebrowRule
          eyebrow="At a Glance"
          heading="Seven States of Lakes, Rivers, and Forest Campgrounds"
          lead="Whether you are launching a boat at sunrise, booking a family swimming beach weekend, or reserving a quiet fall cabin, every BA Services recreation area is staffed and maintained for a smooth stay."
          phonePhoto={{
            src: '/images/clear-creek-swimming.jpg',
            alt: 'Swimming beach and shoreline at Clear Creek Recreation Area on Lewis Smith Lake',
          }}
          phoneFold
          facts={[
            { key: 'states', value: '7', label: 'States Covered' },
            { key: 'categories', value: '12', label: 'Activity Categories' },
            { key: 'stays', value: 'RV, Tent & Cabin', label: 'Ways to Stay' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[
              { label: 'Parks by State', url: '/states', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        <section id="choose-by-activity" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Choose by Activity"
              heading="Start With What You Want to Do Most"
              intro="Every activity below connects directly to the recreation areas that offer it, with real park photography and facility details."
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={activityHighlights} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Browse All Activity Categories', url: '/experiences/categories', kind: 'internal' }}
              secondary={[{ label: 'Compare Published Rates', url: '/pricing', kind: 'internal', style: 'link' }]}
            />
          </div>
        </section>

        {/* Band 3: Peak Interest — Planning Steps & Seasonal Timing */}
        <section id="planning-steps" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/campsite1.jpg',
                alt: 'Wooded campsite at Tipsaw Lake Recreation Area in Hoosier National Forest',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Step-by-Step Planning" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>How to Plan Your Stay in Four Steps</h2>
            </div>
            <ShowAllList total={planningSteps.length} visible={2} noun="steps">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {planningSteps.map((item) => (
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

        <section id="seasonal-timing" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/fall-foliage.jpg',
                alt: 'Autumn foliage along the lake at Long Lake Outdoor Center in Michigan',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Seasonal Timing"
              heading="When to Visit Across All 7 States"
              intro={<>From early spring fishing in Alabama to crisp autumn foliage in West Virginia, Michigan, and Maine, timing your trip to the region makes every stay better, and our <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">reservation timing guide</Link> shows when to book.</>}
            />
            <ShowAllList total={seasonalWindows.length} visible={2} noun="seasons">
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

        {/* 7-State Directory Quick Links */}
        <section id="parks-by-state" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/monongahela/spruce-knob-panorama.jpg',
                alt: 'Mountain vista across Monongahela National Forest in West Virginia',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="7-State Directory"
              heading="Jump Straight to a State or Recreation Area"
              intro="Open any state hub or top recreation area page to view site counts, amenities, maps, and live availability."
            />
            <ShowAllList total={stateQuickLinks.length} visible={4} noun="states">
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {stateQuickLinks.map((group) => (
                  <div key={group.state} className="rounded-xl border border-lake-line bg-white p-6">
                    <h3 className="font-lake-serif text-[22px] text-lake-ink">
                      <Link
                        href={group.href}
                        className="hover:text-lake-spruce underline decoration-lake-line decoration-1 underline-offset-4"
                      >
                        {group.state}
                      </Link>
                    </h3>
                    <ul className="mt-4 space-y-2.5">
                      {group.parks.map((park) => (
                        <li key={park.href}>
                          <Link
                            href={park.href}
                            className="text-[15px] text-lake-mute hover:text-lake-ink underline decoration-lake-line decoration-1 underline-offset-4"
                          >
                            {park.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Authority, Check-In Tips & AI-Ready FAQs */}
        <section id="check-in-tips" className={`py-14 md:py-20 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/indian-celina/gatehouse.jpg',
                alt: 'Staffed campground gatehouse at Indian-Celina Lakes Recreation Area in Indiana',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Before You Arrive"
              heading="Reservation & Check-In Tips"
              intro={<>A few practical checks before departure save time at the gatehouse and keep your first evening relaxed. Review our <Link href="/guides/national-forest-camping-etiquette-fire-safety" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">national forest camping etiquette and fire safety guide</Link> for burn-ban checks, bear-safe food storage, and quiet-hour rules.</>}
            />
            <ShowAllList total={checkInTips.length} visible={2} noun="tips">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {checkInTips.map((tip) => (
                  <div key={tip.title} className="rounded-xl border border-lake-line bg-white p-6">
                    <h3 className="font-lake-serif text-[21px] text-lake-ink">{tip.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{tip.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <section id="planning-faq" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg',
                alt: 'Pine-lined entrance road at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div data-ba-guide-faq-list="" className="divide-y divide-lake-line border-t border-b border-lake-line">
                {planningFaqs.map((item) => (
                  <PhoneFaqItem
                    key={item.q}
                    q={item.q}
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
              <p className="mt-8 text-sm text-lake-mute">
                Ready to compare destinations? <Link href="/experiences" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Explore all recreation areas</Link> and filter by activity, or <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">contact our team</Link> with questions about dates.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Watchaug Pond shoreline at Burlingame State Park in Rhode Island',
          }}
          heading="Ready to Reserve Your Campsite or Cabin?"
          text="Explore all managed recreation areas across seven states and check live availability online."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse by Activity', url: '/experiences/categories', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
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
