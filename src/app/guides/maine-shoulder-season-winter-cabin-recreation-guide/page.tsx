import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, ref } from '@/lib/schema'
import {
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
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const PAGE_PATH = '/guides/maine-shoulder-season-winter-cabin-recreation-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Shoulder-Season & Winter Cabin Guide | BA Services'
const DESCRIPTION =
  'Plan Maine shoulder-season and winter cabin, trail, ice-fishing, and recreation-area trips: seasonal gates, mud-season openings, packing, and booking.'
const HERO = '/images/long-lake/cabin-12.jpg'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const parkProofCards = [
  {
    title: 'Canal Bridge Campground & the Saco River Valley (Fryeburg, ME)',
    body: (
      <>
        In western Maine along the Saco River,{' '}
        <Link href="/experiences/canal-bridge" className={link}>Canal Bridge Campground</Link>{' '}
        operates 36 level campsites with White Mountain views during the warm and early-fall seasons. After autumn closing dates, the surrounding Fryeburg river corridor and{' '}
        <Link href="/states/maine" className={link}>Maine recreation hub</Link>{' '}
        stay popular for quiet shoulder-season walks, winter snowshoeing, and early spring trip planning before May reopening.
      </>
    ),
  },
  {
    title: 'New England Cabins & Wooded Loops at Burlingame (Charlestown, RI)',
    body: (
      <>
        For New England travelers who want four walls and a dry roof during crisp spring or autumn weekends,{' '}
        <Link href="/experiences/burlingame-state-park" className={link}>Burlingame State Park</Link>{' '}
        pairs 20 rustic cabins with 755 wooded campsites on Watchaug Pond. Booking a cabin extends comfortable family travel into cooler weeks when overnight temperatures dip into the 30s and 40s.
      </>
    ),
  },
  {
    title: 'Historic Cabins & Group Lodges Across the Portfolio',
    body: (
      <>
        Beyond New England, BA Services manages historic CCC cabins and group lodges at{' '}
        <Link href="/long-lake-outdoor-center" className={link}>Long Lake Outdoor Center</Link>{' '}
        in Michigan (16 cabins, 4 bunkhouses, and a 120-seat lodge) and 19 cabins plus motel rooms at{' '}
        <Link href="/experiences/meramec-state-park" className={link}>Meramec State Park</Link>{' '}
        in Missouri, all backed by published rates on one transparent board.
      </>
    ),
  },
  {
    title: 'Seasonal Transition & Preventive Park Maintenance',
    body: (
      <>
        Clean shoulder-season openings depend on methodical fall winterization, spring road grading, and bathhouse sanitization. Explore our{' '}
        <Link href="/services" className={link}>park and campground management services</Link>{' '}
        to see how BA Services crews prepare public recreation areas for every season, or review{' '}
        <Link href="/pricing" className={link}>published lodging and rental rates</Link>{' '}
        before locking in dates.
      </>
    ),
  },
]

const seasonalSteps = [
  {
    step: '01',
    title: 'Late-Fall Shoulder Season (Mid-October to Freeze-Up)',
    description: (
      <>
        After Indigenous Peoples Day, crowds thin across western Maine while crisp air keeps trails dry and bug-free. Campground water lines are drained ahead of hard freezes, so confirm exact closing dates in our{' '}
        <Link href="/guides/maine-recreation-seasonal-access-day-use-guide" className={link}>Maine seasonal access guide</Link>{' '}
        and pair cold-night gear with our{' '}
        <Link href="/guides/maine-fall-foliage-shoulder-season-camping-guide" className={link}>fall foliage camping checklist</Link>.
      </>
    ),
  },
  {
    step: '02',
    title: 'Winter Trail Access, Snowshoeing & Ice-Fishing Safety (Dec–Mar)',
    description: (
      <>
        When seasonal campground gates close for snow and freeze-thaw protection, walk-in visitors should park legally outside closed gates without blocking plow turnarounds or emergency access. Follow cold-weather protocols in our{' '}
        <Link href="/guides/maine-winter-recreation-snowshoeing-off-season-access-guide" className={link}>Maine winter snowshoeing guide</Link>,
        verify still-water ice thickness before heading out, and browse{' '}
        <Link href="/experiences/categories/fishing" className={link}>fishing destinations</Link>{' '}
        while avoiding moving river ice altogether.
      </>
    ),
  },
  {
    step: '03',
    title: 'Mud Season & Spring Opening Windows (April to Mid-May)',
    description: (
      <>
        Spring snowmelt turns unpaved Maine forest roads and low-lying trail corridors soft and easily rutted from late March through early May. Respect posted mud-season trail and gate closures while field teams inspect utilities and clear winter blowdowns—learn more about our{' '}
        <Link href="/experiences/categories/hiking" className={link}>hiking trail corridors</Link>{' '}
        and how{' '}
        <Link href="/services" className={link}>BA Services maintenance crews</Link>{' '}
        ready sites for opening day.
      </>
    ),
  },
  {
    step: '04',
    title: 'Reserving Cabins & Prime Camp Loops Before Calendars Fill',
    description: (
      <>
        Winter and early spring offer the widest selection for Memorial Day, July waterfront loops, and October foliage stays. Review booking lead times in our{' '}
        <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={link}>reservation timing guide</Link>{' '}
        and compare transparent cabin, shelter, and watercraft rates on our{' '}
        <Link href="/pricing" className={link}>pricing page</Link>{' '}
        before peak weekends sell out.
      </>
    ),
  },
]

const practicalCards = [
  {
    eyebrow: 'Cold-Weather Gear',
    title: 'Layering, Traction & Sleep Systems',
    body: (
      <>
        Shoulder-season nights in Maine regularly drop below freezing even after sunny 55-degree afternoons. Pack wool or synthetic base layers, an insulated sleeping pad rated R-4.0 or higher, a 20-degree bag, microspikes for shaded morning ice on trails, and a headlamp with spare lithium batteries for early sunsets.
      </>
    ),
  },
  {
    eyebrow: 'Cabin vs. Tent Stays',
    title: 'Choosing Shelter for Shoulder-Season Weather',
    body: (
      <>
        Tents shine during dry October days, while enclosed cabins eliminate condensation and wind chill during wet November or April fronts. Compare options across our{' '}
        <Link href="/experiences/categories/cabin-rentals" className={link}>cabin and lodge rentals directory</Link>{' '}
        and{' '}
        <Link href="/experiences/categories/campground-rentals" className={link}>campground rentals directory</Link>{' '}
        to match your group&apos;s comfort level.
      </>
    ),
  },
  {
    eyebrow: 'Winter Ethics & Ice Safety',
    title: 'Gates, Carry-In Carry-Out & Moving Water',
    body: (
      <>
        Off-season parks operate without daily winter trash pickup or heated bathhouses, so plan on strict carry-in, carry-out habits. For winter anglers, check current Maine Department of Inland Fisheries &amp; Wildlife ice advisories on still ponds and never step onto moving river currents like the Saco River.
      </>
    ),
  },
  {
    eyebrow: 'Booking & Weather Policies',
    title: 'Transparent Rates & Direct Local Verification',
    body: (
      <>
        Standard cancellations made 14 or more days before arrival receive a full refund minus a $10 processing fee, and severe weather closures qualify for a full refund, credit, or free reschedule. Check{' '}
        <Link href="/pricing" className={link}>published rates</Link>{' '}
        or confirm exact spring opening dates through our{' '}
        <Link href="/contact" className={link}>contact page</Link>.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Are BA Services campgrounds in Maine open for overnight camping in winter?',
    a: 'No. Canal Bridge Campground in Fryeburg, Maine operates seasonally and closes vehicle gates after its fall operating window to protect unpaved loop roads and water lines during freeze-thaw cycles. Visitors can use winter to plan spring and summer stays or contact our Bangor office at (207) 307-7903 to confirm exact seasonal opening dates.',
  },
  {
    q: 'Where can I rent a cabin through BA Services during shoulder-season travel?',
    a: 'BA Services manages cabin rentals across multiple states, including 20 rustic cabins at Burlingame State Park in Charlestown, Rhode Island, 16 cabins and 4 bunkhouses at Long Lake Outdoor Center in Michigan, 19 cabins at Meramec State Park in Missouri, and 11 cabins at Washington State Park in Missouri. Check the cabin rentals category page or Pricing page for current options and published rates.',
  },
  {
    q: 'Can visitors walk in for snowshoeing or winter trail access when campground gates are closed?',
    a: 'Where public walk-in access is permitted by the land-managing agency, off-season visitors should park legally outside closed gates without blocking emergency turnarounds or snowplows. Because restrooms, potable water, and trash service are winterized, bring your own water and pack out everything you carry in.',
  },
  {
    q: 'When is mud season in Maine, and how does it affect recreation areas?',
    a: 'Mud season in Maine typically runs from late March through mid-May as snowpack melts and frost leaves the ground. Unpaved campground loops and hiking trails are especially vulnerable to erosion and deep rutting during this thaw, so respect posted temporary closures until park crews complete spring grading and safety checks.',
  },
  {
    q: 'Is ice fishing safe on the Saco River near Canal Bridge Campground?',
    a: 'No. Moving river currents create unpredictable, thin, and undercut ice even during prolonged sub-freezing stretches. Winter anglers in Maine should stick to still ponds and lakes, verify ice thickness in multiple spots with a spud bar or auger, and follow current Maine IFW safety guidance.',
  },
  {
    q: 'How far in advance should I book a Maine campsite or regional cabin for spring and fall?',
    a: 'Winter and early spring (January through April) offer the best availability for Memorial Day, peak July waterfront pads, and October foliage weekends. Booking early also gives multi-family groups the best chance of securing adjacent sites or specific cabin sizes before calendars fill.',
  },
]

export default function MaineShoulderSeasonWinterCabinGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Shoulder-Season & Winter Cabin Guide"
        description={DESCRIPTION}
        type="WebPage"
        image={HERO}
        mainEntity={`${PAGE_URL}#article`}
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}${HERO}`,
            datePublished: '2026-12-04',
            dateModified: '2026-12-04',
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
            src: HERO,
            alt: 'Wooded lakeside cabin surrounded by northern pines at BA Services-managed Long Lake Outdoor Center',
          }}
          sizes="100vw"
          eyebrow="Maine Off-Peak & Cabin Planning"
          title="Maine Shoulder-Season & Winter Cabin Recreation Guide"
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[54px] lg:text-[62px]"
          subhead="How to plan late-fall stays, winter trail and ice-fishing outings, mud-season openings, and cabin or campground reservations across Maine and BA Services parks."
          booking={{
            title: 'Plan Off-Peak & Cabin Stays',
            text: 'Compare published cabin and park rates or call our Bangor office to confirm seasonal opening windows.',
            availabilityCue: 'Bangor office, (207) 307-7903',
            cta: { label: 'Compare Published Pricing', url: '/pricing', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Real Park & Cabin Proof */}
        <IntroFacts
          eyebrowRule
          eyebrow="Verified Park & Cabin Facts"
          heading="Four-Season Planning Grounded in Real Managed Properties"
          lead="Shoulder-season and winter recreation in Maine rewards visitors who know when campground gates close for freeze-thaw protection, where walk-in trail access continues, and which regional BA Services properties offer cabins."
          phonePhoto={{
            src: '/images/long-lake/fall-aerial.jpg',
            alt: 'Aerial autumn view of northern pines and lakeside cabins at Long Lake Outdoor Center',
          }}
          phoneFold
          facts={[
            { key: 'canal-bridge', value: '36', label: 'Saco River sites in Fryeburg, ME' },
            { key: 'burlingame', value: '20', label: 'New England cabins at Burlingame' },
            { key: 'states', value: '7', label: 'States with managed parks' },
          ]}
        >
          <p className="mt-8 text-[16px] leading-[1.65] text-lake-mute">
            Whether you are mapping a western Maine getaway near{' '}
            <Link href="/experiences/canal-bridge" className={link}>Canal Bridge Campground</Link>{' '}
            or comparing enclosed stays in our{' '}
            <Link href="/experiences/categories/cabin-rentals" className={link}>cabin and lodge rentals directory</Link>,
            every amenity and seasonal policy below reflects how our on-site teams actually operate.
          </p>
          <SectionActions
            className="mt-8"
            primary={{ label: 'Compare Published Pricing', url: '/pricing', kind: 'internal' }}
            secondary={[
              { label: 'Explore All Experiences', url: '/experiences', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        <section id="park-cabin-proof" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Real Park & Cabin Proof"
              heading="Maine Gateways & Regional Cabin Properties You Can Plan Around"
              intro="Real photography from our managed properties—from the Saco River corridor in Fryeburg, Maine to rustic cabins and wooded lodges across our multi-state portfolio."
            />
            <PhoneSwipe count={2} label="cabin and park photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/Canal-Bridge-Entrance-1-2048x1365.jpg"
                      alt="Pine-lined entrance road at Canal Bridge Campground along the Saco River in Fryeburg, Maine"
                      width={2048}
                      height={1365}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/meramec-state-park/cabin-2-hero.jpg"
                      alt="Woodland stone-and-timber rental cabin operated by BA Services in a forested state park setting"
                      width={3000}
                      height={2000}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
              </ul>
            </PhoneSwipe>
            <ShowAllList total={parkProofCards.length} visible={2} noun="properties">
              <div data-ba-guide-rows="" className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
                {parkProofCards.map((card) => (
                  <div key={card.title} className="border-t border-lake-line pt-6">
                    <h3 className="font-lake-serif text-[24px] leading-[1.18] text-lake-ink md:text-[26px]">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{card.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 3: Seasonal Planning Mechanism */}
        <section id="seasonal-planning-steps" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/fall-foliage.jpg',
                alt: 'Autumn foliage reflecting over the lake at Long Lake Outdoor Center',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Seasonal Planning Mechanism"
              heading="Four Windows for Maine Shoulder-Season, Winter & Spring Access"
              intro="Use this four-step calendar to time late-fall stays, winter outings, mud-season road rules, and early reservations without running into locked gates or sold-out weekends."
            />
            <ShowAllList total={seasonalSteps.length} visible={2} noun="windows">
              <ol className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {seasonalSteps.map((item) => (
                  <li key={item.step} className="rounded-xl border border-lake-line bg-white p-6 md:p-7">
                    <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">
                      STEP {item.step}
                    </span>
                    <h3 className="mt-2 font-lake-serif text-[22px] leading-snug text-lake-ink">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.description}</p>
                  </li>
                ))}
              </ol>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Practical Specifics */}
        <section id="packing-and-reservation-rules" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/yankee-springs/hill-cabins.jpg',
                alt: 'Wooded hillside cabins managed by BA Services in a northern pine forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Practical Specifics"
              heading="Packing, Safety & Reservation Rules for Off-Peak Maine Trips"
              intro="Keep these four operational realities in mind when transitioning from October foliage to winter trail days and spring cabin bookings."
            />
            <ShowAllList total={practicalCards.length} visible={2} noun="guidelines">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {practicalCards.map((item) => (
                  <div key={item.title} className="rounded-xl border border-lake-line bg-lake-tint/40 p-6 md:p-8">
                    <Eyebrow label={item.eyebrow} />
                    <h3 className="mt-3 font-lake-serif text-[24px] leading-snug text-lake-ink">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4b: Visible FAQs */}
        <section id="shoulder-winter-faq" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/site-18.jpg',
                alt: 'Quiet wooded campsite at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>
                Maine Shoulder-Season &amp; Winter Recreation FAQs
              </h2>
              <div data-ba-guide-faq-list="" className="divide-y divide-lake-line border-b border-t border-lake-line">
                {guideFaqs.map((item) => (
                  <PhoneFaqItem
                    key={item.q}
                    q={item.q}
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
              <p className="mt-8 text-[15px] leading-[1.65] text-lake-mute">
                Want to confirm seasonal opening dates, cabin availability, or municipal park operations? Reach our Bangor team on{' '}
                <Link href="/contact" className={link}>the contact page</Link>{' '}
                or explore our{' '}
                <Link href="/services" className={link}>recreation management services</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Frictionless Closing Conversion Door */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-hero.jpg',
            alt: 'Calm woodland shoreline at Watchaug Pond in Burlingame State Park, New England',
          }}
          heading="Ready to Plan Your Shoulder-Season or Cabin Stay?"
          text="Compare transparent lodging and rental rates, review our year-round park management services, or call our Bangor office to confirm opening windows and availability."
          primary={{ label: 'Compare Published Pricing', url: '/pricing', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services parks & cabins', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services parks & cabins"
          siblings={[
            { label: 'Published Pricing', href: '/pricing' },
            { label: 'Park Management Services', href: '/services' },
            { label: 'Canal Bridge (ME)', href: '/experiences/canal-bridge' },
          ]}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Compare Pricing', url: '/pricing', kind: 'internal' }}
          phone="+1 207 307-7903"
          mobileBar={false}
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
