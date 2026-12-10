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

const PAGE_PATH = '/guides/maine-recreation-seasonal-access-day-use-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Recreation Access & Day-Use Guide | BA Services'
const DESCRIPTION =
  'Plan Maine recreation area visits and BA Services campground stays: seasonal access windows, day-use passes, Saco River access, and online reservations.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/canal-bridge/beach-1.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const L = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const accessPillars = [
  {
    step: '01',
    title: 'Seasonal Opening & Closing Windows',
    description: (
      <>
        Maine campgrounds and Saco River recreation areas in our{' '}
        <Link href="/states/maine" className={L}>Maine parks hub</Link>{' '}
        operate from late spring through early autumn. Shoulder weeks in late May, June, and September deliver quieter riverbanks and easier weekend site selection before peak July and August demand.
      </>
    ),
  },
  {
    step: '02',
    title: 'Day-Use Parking, Beaches & Picnic Access',
    description: (
      <>
        Day-use visitors enjoy waterfront beaches, boat launches, and picnic areas during posted daytime hours—see our{' '}
        <Link href="/experiences/categories/day-use-and-picnicking" className={L}>day-use and picnicking parks</Link>. Arrive early on sunny summer weekends so overflow parking near the entrance stays smooth.
      </>
    ),
  },
  {
    step: '03',
    title: 'Passes, Vehicle Limits & Gatehouse Check-In',
    description: (
      <>
        Overnight reservations at{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        include up to two vehicles per site, with check-in at 2:00 PM, check-out at 12:00 PM, and daily registration office hours from 7:00 AM to 9:00 PM. Additional vehicles use designated overflow lots.
      </>
    ),
  },
  {
    step: '04',
    title: 'Direct Online & Phone Reservation Flow',
    description: (
      <>
        Lock in your exact numbered site online ahead of holiday weekends via our{' '}
        <Link href="/campgrounds" className={L}>campgrounds directory</Link>, or call the office directly when coordinating multi-site family trips, river put-in timing, or late-afternoon arrivals.
      </>
    ),
  },
]

const featuredDestinations = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: '36 Saco River campsites & beach',
    body: 'Direct Saco River frontage with White Mountain views, sandy river beach, bathhouse, firewood, ice, and on-site camp hosts.',
    photo: {
      src: '/images/canal-bridge/entrance.jpg',
      alt: 'Canal Bridge Campground entrance road and wooded check-in area in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'maine-hub',
    title: 'Maine Recreation & Camping Hub',
    meta: 'Western Maine & Saco River access',
    body: 'Explore BA Services operations in Maine, seasonal river access, and local planning details for Fryeburg and the White Mountains foothills.',
    photo: {
      src: '/images/canal-bridge/site-1.jpg',
      alt: 'Shaded numbered campsite surrounded by trees at Canal Bridge Campground in Maine',
    },
    href: '/states/maine',
    linkLabel: 'Explore Maine Parks',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park (Charlestown, RI)',
    meta: 'New England lakeside camping',
    body: 'Wooded campgrounds and freshwater pond access on Watchaug Pond for New England travelers pairing Maine and coastal trips.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Watchaug Pond shoreline and wooded campground at Burlingame State Park in Rhode Island',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame',
  },
  {
    key: 'day-use',
    title: 'Day-Use & Picnicking Areas',
    meta: 'Shelters, beaches & day passes',
    body: 'Find BA Services recreation areas with lakeside picnic tables, covered pavilions, swimming beaches, and maintained bathhouses.',
    photo: {
      src: '/images/tipsaw-lake/beach-swimming.jpg',
      alt: 'Sandy swimming beach and shoreline picnic area at a BA Services recreation area',
    },
    href: '/experiences/categories/day-use-and-picnicking',
    linkLabel: 'Browse Day-Use Areas',
  },
  {
    key: 'swimming',
    title: 'Swimming & Beaches',
    meta: 'Freshwater beaches & swim areas',
    body: 'Compare family-friendly freshwater beaches, riverfront sandbars, and roped swimming coves across our managed parks.',
    photo: {
      src: '/images/clear-creek-swimming.jpg',
      alt: 'Clear freshwater swimming beach and shaded picnic shoreline',
    },
    href: '/experiences/categories/swimming-and-beaches',
    linkLabel: 'Browse Swimming Beaches',
  },
  {
    key: 'boating',
    title: 'Boating, Kayaking & Launches',
    meta: 'River put-ins & boat ramps',
    body: 'Plan paddling trips on the Saco River or motorboat launches across national forest and state park reservoirs.',
    photo: {
      src: '/images/corinth-boat-ramp.jpg',
      alt: 'Paved boat ramp and lake shoreline access at a managed recreation area',
    },
    href: '/experiences/categories/boating-and-boat-launches',
    linkLabel: 'Browse Boat Launches',
  },
]

const seasonalSchedule = [
  {
    season: 'Spring Opening (May – Mid-June)',
    summary: 'Fresh river levels, crisp mornings, and open site availability.',
    details: (
      <>
        Campgrounds open once spring snowmelt and road conditions stabilize. Late May and early June are ideal for paddlers planning{' '}
        <Link href="/guides/maine-lake-access-boating-kayaking-guide" className={L}>Saco River boating and kayaking</Link>{' '}
        and families looking for quiet loops before summer school breaks begin.
      </>
    ),
  },
  {
    season: 'Peak Summer (Late June – August)',
    summary: 'Full beach, river, and daily office operations—book early.',
    details: (
      <>
        Memorial Day, July 4th, and August weekends fill fastest along the Saco River and across all BA Services parks—use our{' '}
        <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={L}>peak-season reservation timing guide</Link>{' '}
        and consider Sunday-through-Thursday stays for maximum site choice.
      </>
    ),
  },
  {
    season: 'Early Fall & Foliage (September – October)',
    summary: 'Cool campfire nights, White Mountain foliage, and lighter crowds.',
    details: (
      <>
        September brings warm daytime paddling and crisp nights in Western Maine—see our{' '}
        <Link href="/guides/maine-fall-foliage-shoulder-season-camping-guide" className={L}>Maine fall foliage camping guide</Link>{' '}
        for autumn closing dates and water-line shutoff schedules before departing.
      </>
    ),
  },
  {
    season: 'Day-Use & Group Coordination',
    summary: 'Know gatehouse hours, vehicle allowances, and quiet hours.',
    details: (
      <>
        Standard quiet hours run 10:00 PM to 7:00 AM, fires stay in designated pits, and pets remain leashed. For multi-site stays or day-use pavilions, review our{' '}
        <Link href="/guides/rv-hookup-and-group-camping-guide" className={L}>RV and group camping guide</Link>{' '}
        or call (207) 307-7903 before booking.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'When are Maine recreation areas and Canal Bridge Campground open for the season?',
    a: 'Maine seasonal campgrounds like Canal Bridge Campground in Fryeburg operate from late spring through early autumn, with daily registration office hours from 7:00 AM to 9:00 PM during the operating season. Exact opening and closing dates depend on spring river levels and autumn weather.',
    rich: (
      <>
        Maine seasonal campgrounds like{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        in Fryeburg operate from late spring through early autumn, with daily registration office hours from 7:00 AM to 9:00 PM during the operating season. For off-season foot access, see our{' '}
        <Link href="/guides/maine-winter-recreation-snowshoeing-off-season-access-guide" className={L}>Maine winter recreation guide</Link>.
      </>
    ),
  },
  {
    q: 'How do day-use access and parking work at BA Services recreation areas?',
    a: 'Day-use visitors can access designated beaches, picnic areas, and river or lake launches during posted daytime hours. Parking is limited to marked day-use and overflow lots to keep campground loops clear for overnight guests and emergency vehicles.',
    rich: (
      <>
        Day-use visitors can access designated beaches, picnic areas, and river launches during posted daytime hours—read our{' '}
        <Link href="/guides/maine-day-use-parks-swimming-beaches-pavilions-guide" className={L}>Maine day-use beaches and pavilions guide</Link>{' '}
        for parking and overflow details.
      </>
    ),
  },
  {
    q: 'What are the check-in, check-out, and vehicle rules for overnight camping?',
    a: 'At Canal Bridge Campground in Maine, check-in begins at 2:00 PM and check-out is at 12:00 PM. Each campsite reservation includes up to two vehicles, with overflow parking available near the entrance for additional vehicles.',
    rich: (
      <>
        At Canal Bridge Campground in Maine, check-in begins at 2:00 PM and check-out is at 12:00 PM. First-time visitors can pack with our{' '}
        <Link href="/guides/first-time-tent-camping-maine-gear-checklist-guide" className={L}>first-time Maine tent camping guide</Link>.
      </>
    ),
  },
  {
    q: 'How far in advance should I reserve a Maine or New England campsite?',
    a: 'For peak July, August, and holiday weekends, reserve as early as possible once the seasonal calendar opens. Mid-week stays and shoulder-season dates in June and September typically offer the widest selection of waterfront and shaded sites.',
    rich: (
      <>
        For peak July, August, and holiday weekends, reserve as early as possible once the seasonal calendar opens. Compare New England options including{' '}
        <Link href="/experiences/burlingame-state-park" className={L}>Burlingame State Park</Link>{' '}
        for mid-week and shoulder-season availability.
      </>
    ),
  },
  {
    q: 'Can I explore BA Services campgrounds outside Maine using the same booking network?',
    a: 'Yes. BA Services manages campgrounds, beaches, boat launches, and day-use recreation areas across Maine, Rhode Island, Alabama, Indiana, Michigan, Missouri, and West Virginia. Browse all locations from our campgrounds directory or activity category hubs.',
    rich: (
      <>
        Yes. BA Services manages campgrounds, beaches, boat launches, and day-use recreation areas across seven states—browse all locations in our{' '}
        <Link href="/experiences" className={L}>recreation areas directory</Link>{' '}
        or <Link href="/states" className={L}>parks by state</Link>.
      </>
    ),
  },
]

export default function MaineRecreationSeasonalAccessGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Seasonal Access & Day-Use Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/canal-bridge/beach-1.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/canal-bridge/beach-1.jpg`,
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
            src: '/images/canal-bridge/beach-1.jpg',
            alt: 'Sandy riverbank and clear water along the Saco River at Canal Bridge Campground in Fryeburg, Maine',
          }}
          eyebrow="Maine Seasonal & Day-Use Guide"
          title="Maine Recreation Areas & Campgrounds: Seasonal Access & Day-Use Guide"
          subhead="Everything you need to plan a Saco River camping trip or day-use visit—seasonal opening windows, vehicle passes, gatehouse hours, and direct online reservations."
          subline="Headquartered in Maine and operating managed campgrounds and recreation areas across seven states."
          booking={{
            title: 'Plan Your Maine or Regional Stay',
            text: 'Check Canal Bridge Campground availability on the Saco River or explore all BA Services campgrounds and day-use parks.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Campgrounds', url: '/campgrounds', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Scenic Proof & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="Know Before You Go"
          heading="Seasonal Access, Day-Use Passes, and Saco River Camping Made Simple"
          lead="Whether you are launching a kayak on the Saco River in Fryeburg or booking a family weekend across our multi-state park network, knowing seasonal dates, gatehouse hours, and parking rules keeps arrival effortless."
          phonePhoto={{
            src: '/images/canal-bridge/entrance.jpg',
            alt: 'Pine-shaded campground entrance road at Canal Bridge Campground in Fryeburg, Maine',
          }}
          phoneFold
          facts={[
            { key: 'sites', value: '36 Sites', label: 'Canal Bridge, Maine' },
            { key: 'office', value: '7 AM – 9 PM', label: 'Daily Season Office' },
            { key: 'checkin', value: '2 PM / 12 PM', label: 'Check-In & Check-Out' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Browse All Activity Categories', url: '/experiences/categories', kind: 'internal' }}
            secondary={[
              { label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Concrete Seasonal Windows, Passes, Day-Use & Booking Mechanism */}
        <section id="seasonal-access-and-day-use" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/indian-celina/gatehouse.jpg',
                alt: 'Staffed recreation area gatehouse for passes and check-in',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Access & Passes" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Seasonal Access, Day-Use Passes &amp; Booking Mechanism</h2>
            </div>
            <ShowAllList total={accessPillars.length} visible={2} noun="topics">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {accessPillars.map((item) => (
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

        {/* Featured Maine & Recreation Area Destinations */}
        <section id="maine-and-regional-recreation-areas" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Go"
              heading="Maine Campgrounds &amp; Day-Use Recreation Areas"
              intro={<>Explore our flagship Saco River campground in Fryeburg, Maine alongside day-use beaches, boat launches, and regional campgrounds from our <Link href="/experiences/categories" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">activity categories</Link>.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredDestinations} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Activity Categories', url: '/experiences/categories', kind: 'internal' }}
              secondary={[
                { label: '7-State Planning Guide', url: '/campground-planning-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Seasonal Windows Breakdown */}
        <section id="seasonal-calendar" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/fall-foliage.jpg',
                alt: 'Autumn foliage reflecting over calm northern waters during shoulder season',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Seasonal Calendar"
              heading="When to Visit: Spring, Peak Summer &amp; Fall Foliage Windows"
              intro="Match your trip to Maine's changing seasons—from quiet early-summer river mornings to crisp September foliage weekends."
            />
            <ShowAllList total={seasonalSchedule.length} visible={2} noun="seasons">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {seasonalSchedule.map((item) => (
                  <div key={item.season} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.season}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Visible FAQs */}
        <section id="seasonal-access-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/site-1.jpg',
                alt: 'Wooded campsite at Canal Bridge Campground in Fryeburg, Maine',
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
                Ready to compare sites or ask about seasonal dates? <Link href="/pricing" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">View published rates</Link> or <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">contact our team</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Explore / Reserve CTA */}
        <ClosingCta
          photo={{
            src: '/images/canal-bridge/beach-2.jpg',
            alt: 'Sandy beach and gentle water along the Saco River at Canal Bridge Campground in Fryeburg, Maine',
          }}
          heading="Ready to Reserve Your Maine Campsite or Day-Use Trip?"
          text="Book directly at Canal Bridge Campground on the Saco River or explore BA Services recreation areas across seven states."
          primary={{ label: 'Explore Campgrounds', url: '/campgrounds', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal' }}
          availability={{ place: 'BA Services campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services campgrounds"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Campgrounds', url: '/campgrounds', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
