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

const PAGE_PATH = '/guides/maine-winter-recreation-snowshoeing-off-season-access-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Winter Recreation & Snowshoeing Guide | BA Services'
const DESCRIPTION =
  'Plan Maine winter recreation, snowshoeing, and off-season park access: seasonal gate rules, cross-country trails, cold-weather safety, and spring booking.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const L = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const winterPlanningPillars = [
  {
    step: '01',
    title: 'Seasonal Gate & Off-Season Access Rules',
    description: (
      <>
        Vehicle gates at seasonal Maine campgrounds close after fall operating dates to protect unpaved loop roads during freeze-thaw cycles—see operating windows in our{' '}
        <Link href="/guides/maine-recreation-seasonal-access-day-use-guide" className={L}>Maine seasonal access guide</Link>. Park legally outside closed gates without blocking emergency turnarounds and practice carry-in, carry-out.
      </>
    ),
  },
  {
    step: '02',
    title: 'Snowshoeing & Cross-Country Trails',
    description: (
      <>
        Quiet pine corridors and river-valley flats around{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        in western Maine offer rewarding winter snowshoeing and Nordic skiing. Stay off groomed ski tracks when snowshoeing, yield to downhill skiers, and keep dogs leashed.
      </>
    ),
  },
  {
    step: '03',
    title: 'Winter Safety & Cold-Weather Gear',
    description: (
      <>
        Short northern daylight and sub-freezing wind chills demand layered synthetic or wool clothing, microspikes or snowshoes, a headlamp, and warm water—pair this with our{' '}
        <Link href="/guides/maine-trail-hiking-wildlife-safety-guide" className={L}>Maine trail and wildlife safety guide</Link>{' '}
        and never step onto moving river ice.
      </>
    ),
  },
  {
    step: '04',
    title: 'Planning Spring & Summer Reservations',
    description: (
      <>
        Winter is the smartest window to map out Memorial Day, July, and foliage stays across{' '}
        <Link href="/experiences" className={L}>BA Services recreation areas</Link>. Review site layouts, hookup options, and group availability before peak-season calendars fill.
      </>
    ),
  },
]

const featuredWinterDestinations = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: 'Saco River valley & White Mountain gateway',
    body: 'Positioned along the Saco River in Fryeburg, Canal Bridge sits near western Maine winter trailheads and reopens each spring for riverside camping and paddling.',
    photo: {
      src: '/images/canal-bridge/entrance.jpg',
      alt: 'Wooded entrance road and pine canopy at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'saco-river-corridor',
    title: 'Maine Parks & Campgrounds Hub',
    meta: 'Seasonal schedules & Maine trip planning',
    body: 'Check operating windows, river access notes, and regional planning guides for Maine campgrounds and day-use recreation areas managed by BA Services.',
    photo: {
      src: '/images/canal-bridge/site-18.jpg',
      alt: 'Quiet pine-shaded campsite loop at Canal Bridge Campground in western Maine',
    },
    href: '/states/maine',
    linkLabel: 'Explore Maine Hub',
  },
  {
    key: 'activity-categories',
    title: 'Experiences by Activity',
    meta: 'Hiking, scenic drives, camping & water access',
    body: 'Browse recreation areas by hiking trails, scenic drives, campground rentals, and waterfront access to plan both off-season outings and warm-weather stays.',
    photo: {
      src: '/images/Canal-Bridge-Entrance-10-2048x1365.jpg',
      alt: 'Forest trail and riverside pines near Canal Bridge in Fryeburg, Maine',
    },
    href: '/experiences/categories',
    linkLabel: 'Browse Categories',
  },
  {
    key: 'yankee-springs',
    title: 'Yankee Springs Recreation Area (MI)',
    meta: '5,200+ acres of four-season trails',
    body: 'Looking for year-round northern trail recreation? Yankee Springs offers 30+ miles of wooded trails, rolling glacial ridges, and multi-season outdoor access.',
    photo: {
      src: '/images/yankee-springs/hill-cabins.jpg',
      alt: 'Wooded ridge and cabins at Yankee Springs Recreation Area in Michigan',
    },
    href: '/yankee-springs-recreation-area',
    linkLabel: 'View Yankee Springs',
  },
  {
    key: 'long-lake',
    title: 'Long Lake Outdoor Center (MI)',
    meta: 'Historic CCC lodge & wooded trails',
    body: 'Plan spring retreats, family reunions, or multi-cabin group getaways at our historic 1939 outdoor center before warm-weather weekends book out.',
    photo: {
      src: '/images/long-lake/fall-aerial.jpg',
      alt: 'Aerial view of forested shoreline and cabins at Long Lake Outdoor Center',
    },
    href: '/long-lake-outdoor-center',
    linkLabel: 'View Long Lake',
  },
  {
    key: 'all-experiences',
    title: 'All BA Services Recreation Areas',
    meta: 'Campgrounds & parks across 9 states',
    body: 'Compare national forests, state parks, lakeside campgrounds, and riverfront sites managed by BA Services with direct online booking.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Wooded New England shoreline and recreation area managed by BA Services',
    },
    href: '/experiences',
    linkLabel: 'Explore Experiences',
  },
]

const seasonalAccessWindows = [
  {
    window: 'Early Winter (November – December)',
    summary: 'Firm frozen ground, early flurries, and crisp low-angle light.',
    details: (
      <>
        Seasonal campground water lines and bathhouses are winterized and closed—see autumn closing patterns in our{' '}
        <Link href="/guides/maine-fall-foliage-shoulder-season-camping-guide" className={L}>Maine fall shoulder-season guide</Link>. Carry traction cleats for icy mornings, wear blaze orange during Maine hunting seasons, and finish hikes before 4:00 PM sunset.
      </>
    ),
  },
  {
    window: 'Deep Winter (January – February)',
    summary: 'Peak snowpack for snowshoeing, Nordic skiing, and quiet pine woods.',
    details: (
      <>
        Pack snowshoes for unbroken powder and insulated gaiters to keep boots dry while exploring{' '}
        <Link href="/states/maine" className={L}>Maine recreation corridors</Link>. Expect unplowed interior park roads, zero on-site trash service, and limited cell coverage—always share your route before heading out.
      </>
    ),
  },
  {
    window: 'Mud Season & Spring Thaw (March – April)',
    summary: 'Soft trailbeds, rising snowmelt rivers, and pre-season crew prep.',
    details: (
      <>
        Avoid driving on soft unpaved roads or hiking saturated trails that rut easily during thaw. Our{' '}
        <Link href="/services/campground-park-maintenance" className={L}>campground and park maintenance crews</Link>{' '}
        clear winter storm debris, inspect bathhouses, and prepare campsites for spring opening.
      </>
    ),
  },
  {
    window: 'Early Booking Window (Winter for Spring & Summer)',
    summary: 'Lock in preferred waterfront and shaded sites before Memorial Day.',
    details: (
      <>
        Use winter planning time to lock in peak dates with our{' '}
        <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={L}>reservation timing guide</Link>{' '}
        for Saco River campsites or multi-family stays across our managed parks.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Are BA Services campgrounds in Maine open for overnight camping in winter?',
    a: 'No. Seasonal Maine campgrounds such as Canal Bridge Campground in Fryeburg close for overnight vehicle camping during winter while water systems, bathhouses, and registration offices are winterized. Overnight reservations reopen in spring—check the park page or call (207) 307-7903 for current season dates.',
    rich: (
      <>
        No. Seasonal Maine campgrounds such as{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        in Fryeburg close for overnight vehicle camping during winter while water systems and bathhouses are winterized. Overnight reservations reopen in spring—check the park page or{' '}
        <Link href="/contact" className={L}>contact our team</Link> for current season dates.
      </>
    ),
  },
  {
    q: 'Can visitors walk in for snowshoeing or cross-country skiing during the off-season?',
    a: 'Where public lands permit off-season foot access, visitors may walk or snowshoe responsibly during daylight hours. Always park legally outside closed gates without blocking access roads, respect posted closure signs, and carry out all trash since winter services are suspended.',
    rich: (
      <>
        Where public lands permit off-season foot access, visitors may walk or snowshoe responsibly during daylight hours—explore trail destinations in our{' '}
        <Link href="/experiences/categories/hiking" className={L}>hiking parks directory</Link>. Always park legally outside closed gates and carry out all trash.
      </>
    ),
  },
  {
    q: 'Are restrooms, water spigots, or trash cans available at closed seasonal parks in winter?',
    a: 'No. Restrooms, bathhouses, potable water lines, and trash collection are shut down during the off-season to prevent freeze damage. Plan every winter outing as fully self-supported and pack out everything you bring in.',
    rich: (
      <>
        No. Restrooms, bathhouses, potable water lines, and trash collection are shut down during the off-season to prevent freeze damage—see our{' '}
        <Link href="/guides/maine-day-use-parks-swimming-beaches-pavilions-guide" className={L}>Maine day-use parks guide</Link>{' '}
        for in-season facility hours.
      </>
    ),
  },
  {
    q: 'What gear should I bring for snowshoeing and winter trails in western Maine?',
    a: 'Bring moisture-wicking base layers, an insulating fleece or down mid-layer, a windproof shell, insulated waterproof boots, snowshoes or microspikes depending on snowpack, a headlamp, a trail map, and extra food and warm water.',
    rich: (
      <>
        Bring moisture-wicking base layers, an insulating fleece or down mid-layer, a windproof shell, insulated waterproof boots, snowshoes or microspikes, a headlamp, and warm water—or see our{' '}
        <Link href="/guides/first-time-tent-camping-maine-gear-checklist-guide" className={L}>Maine gear checklist guide</Link>{' '}
        when prepping for warm-weather trips.
      </>
    ),
  },
  {
    q: 'Is it safe to walk on frozen rivers like the Saco River in winter?',
    a: 'Moving water under river ice creates unpredictable thin spots even during extended cold snaps. Stay off river ice along the Saco River and stick to established upland trails, snowshoe corridors, and shoreline viewpoints.',
    rich: (
      <>
        Moving water under river ice creates unpredictable thin spots even during extended cold snaps. Stay off Saco River ice in winter and save river outings for our{' '}
        <Link href="/guides/maine-lake-access-boating-kayaking-guide" className={L}>Maine boating and kayaking season</Link>.
      </>
    ),
  },
  {
    q: 'When should I book spring and summer Maine campsites?',
    a: 'Booking during winter or early spring gives you the best selection of riverside and shaded campsites for Memorial Day, July, August, and fall foliage weekends. Browse /experiences or call (207) 307-7903 for help planning your stay.',
    rich: (
      <>
        Booking during winter or early spring gives you the best selection of riverside and shaded campsites for holiday and foliage weekends—compare options in our{' '}
        <Link href="/campground-planning-guide" className={L}>7-state campground planning guide</Link>{' '}
        or call (207) 307-7903.
      </>
    ),
  },
]

export default function MaineWinterRecreationGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Winter Recreation & Snowshoeing Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/Canal-Bridge-Entrance-1-2048x1365.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/Canal-Bridge-Entrance-1-2048x1365.jpg`,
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
            src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg',
            alt: 'Tall Maine pines and quiet wooded entrance corridor at Canal Bridge in Fryeburg, Maine',
          }}
          eyebrow="Maine Off-Season & Winter Guide"
          title="Maine Winter Recreation, Snowshoeing & Off-Season Park Access Guide"
          subhead="Navigate seasonal gate closures, western Maine snowshoeing and cross-country trails, cold-weather safety, and early spring campsite planning with confidence."
          subline="Know what stays open, how off-season park access works, and when to lock in next season's Saco River and regional campsites."
          booking={{
            title: 'Plan Your Next Maine Stay',
            text: 'Explore BA Services recreation areas, browse activity categories, or reserve upcoming spring and summer dates.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Experiences', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual/Experiential Appeal & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="Off-Season Overview"
          heading="Quiet Pine Trails in Winter, Effortless Park Planning for Spring"
          lead="When summer crowds fade across western Maine, pine-lined corridors and river valleys turn peaceful for snowshoeing and brisk winter walks—while smart campers use the quiet months to plan next season's trips."
          phonePhoto={{
            src: '/images/long-lake/fall-aerial.jpg',
            alt: 'Forested northern lake and pine shoreline at Long Lake Outdoor Center',
          }}
          phoneFold
          facts={[
            { key: 'access', value: 'Carry-In', label: 'Off-Season Foot Etiquette' },
            { key: 'utilities', value: 'Winterized', label: 'Closed Seasonal Bathhouses' },
            { key: 'booking', value: 'Book Early', label: 'Spring & Summer Dates' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Experiences', url: '/experiences', kind: 'internal' }}
            secondary={[
              { label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest & Planning Mechanism */}
        <section id="winter-access-and-safety" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Canal-Bridge-Entrance-10-2048x1365.jpg',
                alt: 'Tall pines and wooded road corridor at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Winter Planning Mechanism" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Seasonal Gate Rules, Snowshoe Trails, Safety &amp; Spring Booking</h2>
            </div>
            <ShowAllList total={winterPlanningPillars.length} visible={2} noun="guidelines">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {winterPlanningPillars.map((item) => (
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

        {/* Visual Proof: Maine & Regional Recreation Areas */}
        <section id="maine-recreation-areas" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Destinations & Categories"
              heading="Maine &amp; Regional Recreation Areas to Plan Ahead"
              intro="Explore our Maine Saco River campground, activity categories, and four-season trail destinations managed by BA Services."
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredWinterDestinations} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Browse All Categories', url: '/experiences/categories', kind: 'internal' }}
              secondary={[
                { label: 'Maine Seasonal & Day-Use Guide', url: '/guides/maine-recreation-seasonal-access-day-use-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Off-Season Calendar & Gear Breakdown */}
        <section id="off-season-calendar" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/yankee-springs/hill-cabins.jpg',
                alt: 'Northern pine forest and hillside cabins at Yankee Springs Recreation Area',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Month-by-Month Guide"
              heading="Maine Off-Season Conditions: Early Winter Through Spring Thaw"
              intro={<>Conditions shift rapidly between November frost, deep February snowpack, and April mud season. Match your gear and plans to each window, and use our <Link href="/experiences/categories" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">activity categories</Link> to find a park that fits.</>}
            />
            <ShowAllList total={seasonalAccessWindows.length} visible={2} noun="windows">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {seasonalAccessWindows.map((item) => (
                  <div key={item.window} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.window}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Visible FAQs */}
        <section id="winter-recreation-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/site-18.jpg',
                alt: 'Quiet pine-shaded loop at Canal Bridge Campground in Fryeburg, Maine',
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
                Planning an upcoming Maine trip or have a question about seasonal opening dates? <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Contact our team</Link> or <Link href="/experiences" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">explore all experiences</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/canal-bridge/beach-1.jpg',
            alt: 'Clear Saco River shoreline and tall pines at Canal Bridge Campground in Fryeburg, Maine',
          }}
          heading="Ready to Plan Your Next Maine Park Adventure?"
          text="Browse BA Services experiences, compare activity categories, or reserve your spring and summer stay at Canal Bridge Campground in Fryeburg, Maine."
          primary={{ label: 'Explore Experiences', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse Categories', url: '/experiences/categories', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
          siblings={[
            { label: 'Maine Parks Hub', href: '/states/maine' },
            { label: 'Canal Bridge (ME)', href: '/experiences/canal-bridge' },
            { label: 'Contact Us', href: '/contact' },
          ]}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Experiences', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
