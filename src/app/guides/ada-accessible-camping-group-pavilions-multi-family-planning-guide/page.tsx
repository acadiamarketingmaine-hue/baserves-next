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

const PAGE_PATH = '/guides/ada-accessible-camping-group-pavilions-multi-family-planning-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'ADA-Accessible Camping & Group Pavilions Guide | BA Services'
const DESCRIPTION =
  'Plan ADA-accessible camping, group pavilions, and multi-family trips at BA Services parks: paved pads, bathhouses, adjacent sites, and water access.'
const HERO = '/images/indian-celina/fishing-pier.jpg'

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
    title: 'Clear Creek & Corinth Recreation Areas (Bankhead National Forest, AL)',
    body: (
      <>
        On Lewis Smith Lake,{' '}
        <Link href="/experiences/clear-creek-recreation-area" className={link}>Clear Creek Recreation Area</Link>{' '}
        pairs ADA-accessible campsites and paved parking spurs with five bathhouses, single and double sites on Fawn Loop, 53 day-use picnic units linked by paved walkways, and three 50-person shelters (Oak Leaf, Bay Leaf, and Elm Leaf). Nearby{' '}
        <Link href="/experiences/corinth-recreation-area" className={link}>Corinth Recreation Area</Link>{' '}
        adds 52 full-hookup paved sites and a reservable 100-person group pavilion near flush restrooms and the swimming beach.
      </>
    ),
  },
  {
    title: 'Stuart Recreation Area & Monongahela National Forest (WV)',
    body: (
      <>
        At{' '}
        <Link href="/monongahela-national-forest/stuart-recreation-area" className={link}>Stuart Recreation Area</Link>,
        26 electric campsites (25 single and 1 double) sit on paved spurs, with most campsites, parking areas, the six-unit flush restroom with four accessible shower units, and both the Large (100-person, electric) and Small (50-person) day-use pavilions designed for accessibility. Note that Stuart&apos;s separate 40-person primitive group camp—like Gatewood and Jess Judy—is not accessible, so mixed-mobility reunions do best pairing main-loop sites with an accessible day-use pavilion.
      </>
    ),
  },
  {
    title: 'Hardin Ridge & Indian-Celina Lakes (Hoosier National Forest, IN)',
    body: (
      <>
        <Link href="/hardin-ridge-recreation-area" className={link}>Hardin Ridge Recreation Area</Link>{' '}
        spans 195 campsites across six forested loops on Monroe Lake, including several accessible sites, modern bathhouses, shelter houses, an accessible amphitheater, and an accessible boat dock and courtesy dock. South in Perry County,{' '}
        <Link href="/indian-celina-lakes-recreation-area" className={link}>Indian-Celina Lakes Recreation Area</Link>{' '}
        adds accessible shower-house stalls and an accessible fishing pier on Celina Lake.
      </>
    ),
  },
  {
    title: 'Burlingame (RI), Canal Bridge (ME) & Yankee Springs (MI)',
    body: (
      <>
        For New England family gatherings,{' '}
        <Link href="/experiences/burlingame-state-park" className={link}>Burlingame State Park</Link>{' '}
        offers 755 wooded campsites and 20 cabins on Watchaug Pond where multiple households can reserve neighboring pads, while{' '}
        <Link href="/experiences/canal-bridge" className={link}>Canal Bridge Campground</Link>{' '}
        in Fryeburg provides 36 level Saco River sites and a bathhouse cleaned at least twice daily.
      </>
    ),
    extra: (
      <>
        In Michigan,{' '}
        <Link href="/yankee-springs-recreation-area" className={link}>Yankee Springs Recreation Area</Link>{' '}
        adds accessible fishing piers, picnic shelters, and ADA-accessible facilities at historic Long Lake Outdoor Center.
      </>
    ),
  },
]

const planningSteps = [
  {
    step: '01',
    title: 'Match Accessible Pads & Bathhouse Standards',
    description: (
      <>
        Start by checking whether each household needs a paved parking spur, electric hookups for medical equipment, or roll-in shower stalls. Across BA Services&apos;{' '}
        <Link href="/experiences" className={link}>seven-state recreation portfolio</Link>,
        modern flush bathhouses with accessible stalls and showers are concentrated in developed loops such as Stuart, Clear Creek, Corinth, Hardin Ridge, and Indian-Celina, while more rustic forest campgrounds rely on accessible single-unit vault restrooms like those at Spruce Knob Lake.
      </>
    ),
  },
  {
    step: '02',
    title: 'Coordinate Adjacent Sites or Double Pads for Multi-Family Trips',
    description: (
      <>
        Standard campsites typically cap at six guests and two vehicles, so multi-family reunions work best when you reserve a double site—such as the double pads on Fawn Loop at Clear Creek, Stuart, or Spruce Knob Lake—or book consecutive numbered sites in the same loop. Booking all households on the same day keeps extended families within an easy walk of one central campfire and bathhouse.
      </>
    ),
  },
  {
    step: '03',
    title: 'Add a Reservable Day-Use Picnic Shelter or Pavilion',
    description: (
      <>
        Instead of crowding folding tables onto one campsite pad, pair your overnight loop with a reservable day-use pavilion so grandparents, kids, and daytime visitors share shaded seating, pedestal grills, and nearby restrooms. Options range from 25- and 50-person shelters at Clear Creek and Stuart up to 100-person pavilions at Corinth and Stuart, plus shelter listings across our{' '}
        <Link href="/experiences/categories/day-use-and-picnicking" className={link}>day-use and picnicking directory</Link>.
      </>
    ),
  },
  {
    step: '04',
    title: 'Plan Water, Beach & Pier Accessibility Early',
    description: (
      <>
        Shoreline terrain varies widely between sandy riverbanks, lakeside beaches, and mountain impoundments. Groups prioritizing barrier-free water time can target the accessible fishing piers at Indian-Celina Lakes, Spruce Knob Lake, and Yankee Springs, the accessible courtesy dock and boat ramp at Hardin Ridge, or the paved day-use walkways near the swimming beach and changing rooms at Clear Creek.
      </>
    ),
  },
  {
    step: '05',
    title: 'Confirm Exact Site Dimensions with Local Park Managers',
    description: (
      <>
        Online site photos rarely show curb height, spur slope, turning radius for a ramp van, or exact distance from a specific pad to the nearest accessible shower stall. Before finalizing a reservation, reach out through our{' '}
        <Link href="/contact" className={link}>contact page</Link>{' '}
        or call (207) 307-7903 so our Bangor office can route your measurements straight to the on-site area manager for that property.
      </>
    ),
  },
]

const checklistCards = [
  {
    eyebrow: 'Site Pad & Vehicle Clearance',
    title: 'Measurements to Confirm Before Booking',
    body: (
      <>
        Write down your total rig or mobility-van length, side-ramp deployment width, and whether you need 30-amp or 50-amp electric hookups for CPAP or cooling devices. Confirm whether the specific site spur is paved asphalt or compacted gravel and whether the picnic table has an extended wheelchair-accessible end.
      </>
    ),
  },
  {
    eyebrow: 'Bathhouse & Restroom Access',
    title: 'Loop-to-Shower Distance & Facility Type',
    body: (
      <>
        Ask the park manager which numbered sites sit closest to the accessible flush bathhouse on a level path rather than across a steep loop grade. Clarify whether your chosen campground operates flush restrooms with warm accessible showers (like Stuart, Clear Creek, and Indian-Celina) or accessible vault restrooms.
      </>
    ),
  },
  {
    eyebrow: 'Multi-Family & Day-Visitor Logistics',
    title: 'Vehicle Limits, Day Passes & Pavilion Hours',
    body: (
      <>
        Check how many vehicles are included per overnight campsite (typically two) and where daytime reunion guests should park using overflow lots or a day-use pass. If you reserve a shelter at Clear Creek, Corinth, or Hoosier National Forest, confirm electric availability, grill count, and check-in timing ahead of arrival.
      </>
    ),
  },
  {
    eyebrow: 'On-Site Support & Hospitality',
    title: 'How BA Services Crews Support Your Stay',
    body: (
      <>
        Every managed park is backed by trained on-site camp hosts, daily bathhouse sanitation, and regional managers who know each loop firsthand. Learn how{' '}
        <Link href="/about" className={link}>BA Services</Link>{' '}
        operates public recreation areas across seven camping states so your family knows who is on the ground when you pull in.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Which BA Services parks have ADA-accessible campsites and accessible bathhouses?',
    a: 'Developed recreation areas with verified ADA-accessible campsites and accessible restroom or shower facilities include Clear Creek Recreation Area and Corinth Recreation Area in Alabama, Stuart Recreation Area and Big Bend Campground in West Virginia, and Hardin Ridge and Indian-Celina Lakes Recreation Areas in Indiana. Spruce Knob Lake also provides accessible single-unit vault restrooms, and Long Lake Outdoor Center in Michigan features ADA-accessible facilities.',
  },
  {
    q: 'Are primitive national forest group campgrounds ADA accessible?',
    a: 'No. Dedicated primitive group-only campgrounds in Monongahela National Forest—specifically Gatewood Group Campground, Jess Judy Group Campground, and the separate 40-person group site at Stuart Recreation Area—are explicitly not ADA accessible. Multi-generational groups with mobility needs should book adjacent accessible sites in a developed main loop and pair them with an accessible day-use pavilion.',
  },
  {
    q: 'How should a multi-family reunion book adjacent campsites together?',
    a: 'Review the campground map on the park page first to identify neighboring numbered sites or double pads (available on Fawn Loop at Clear Creek, Stuart Recreation Area, and Spruce Knob Lake), then book all households at the same time as early in the reservation window as possible. Keep each site within its posted occupancy and two-vehicle limit, and use overflow or day-use parking for daytime visitors.',
  },
  {
    q: 'Which BA Services parks offer reservable group pavilions and picnic shelters?',
    a: 'Reservable day-use shelters include three 50-person pavilions (Oak Leaf, Bay Leaf, and Elm Leaf) at Clear Creek Recreation Area, a 100-person pavilion at Corinth Recreation Area, three pavilions at Stuart Recreation Area (100-person electric, 50-person, and 25-person, with the large and small pavilions accessible), shelter houses at Hardin Ridge and Tipsaw Lake, and the Overlook Pavilion at Meramec State Park.',
  },
  {
    q: 'Where can visitors find barrier-free fishing piers or accessible boat launches?',
    a: 'Accessible fishing piers are available at Indian-Celina Lakes Recreation Area (Celina Lake, IN), Spruce Knob Lake Campground (wooden barrier-free pier, WV), and Yankee Springs Recreation Area (MI). Hardin Ridge Recreation Area on Monroe Lake (IN) also features an accessible boat dock, courtesy dock, and ramp.',
  },
  {
    q: 'How do I confirm exact site dimensions, slope, or bathhouse distance before reserving?',
    a: 'Call BA Services at (207) 307-7903 or send your target park, travel dates, vehicle or ramp measurements, and accessibility questions through the contact page. Our office routes your inquiry directly to the local site or area manager so you get accurate on-the-ground answers before booking.',
  },
]

export default function AdaAccessibleCampingGroupPavilionsGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="ADA-Accessible Camping & Group Pavilions Guide"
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
            alt: 'Accessible wooden fishing pier extending over calm water at Celina Lake in Hoosier National Forest, Indiana',
          }}
          sizes="100vw"
          eyebrow="7-State Accessibility & Group Planning Guide"
          title="ADA-Accessible Camping, Group Pavilions & Multi-Family Park Planning"
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[54px] lg:text-[62px]"
          subhead="How families and reunion organizers match accessible campsite pads, bathhouses, reservable pavilions, and barrier-free water access across BA Services parks."
          booking={{
            title: 'Plan an Accessible or Group Trip',
            text: 'Explore parks across seven states or contact our office to confirm site dimensions with the local park manager.',
            availabilityCue: 'Bangor office, (207) 307-7903',
            cta: { label: 'Explore All Experiences', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Real Park Proof */}
        <IntroFacts
          eyebrowRule
          eyebrow="Verified Portfolio Facts"
          heading="Built for Multi-Generational Stays Without Guesswork"
          lead="Planning a family reunion or accessible camping trip means knowing which loops have paved spurs, roll-in showers, and accessible pavilions—and which primitive group camps do not."
          phonePhoto={{
            src: '/images/clear-creek-shelter.jpg',
            alt: 'Shaded picnic shelter and paved walkway at Clear Creek Recreation Area in Alabama',
          }}
          phoneFold
          facts={[
            { key: 'states', value: '7', label: 'States with recreation areas' },
            { key: 'pavilion', value: '100', label: 'Max pavilion capacity' },
            { key: 'groups', value: '25–40', label: 'Dedicated group camp sizes' },
          ]}
        >
          <p className="mt-8 text-[16px] leading-[1.65] text-lake-mute">
            Every facility detail in this guide reflects published amenities across BA Services-managed campgrounds, national forests, and state parks. Compare destinations on our{' '}
            <Link href="/experiences" className={link}>all experiences directory</Link>{' '}
            or reach our team through{' '}
            <Link href="/contact" className={link}>the contact page</Link>{' '}
            for site-specific confirmation.
          </p>
          <SectionActions
            className="mt-8"
            primary={{ label: 'Browse All Experiences', url: '/experiences', kind: 'internal' }}
            secondary={[
              { label: 'Confirm Site Dimensions', url: '/contact', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        <section id="verified-park-proof" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Real Park Proof"
              heading="Where Accessible Pads, Bathhouses & Group Pavilions Come Together"
              intro="Real photography and verified facility features across our managed campgrounds in Alabama, Indiana, Maine, Michigan, Rhode Island, and West Virginia."
            />
            <PhoneSwipe count={2} label="accessible park photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/clear-creek-shelter.jpg"
                      alt="Shaded group picnic shelter and paved walkway in the day-use area at Clear Creek Recreation Area in Alabama"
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
                      src="/images/Corinth-Pavillion-2048x1365.jpg"
                      alt="Reservable 100-person group picnic pavilion beside Lewis Smith Lake at Corinth Recreation Area in Bankhead National Forest"
                      width={2048}
                      height={1365}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
              </ul>
            </PhoneSwipe>
            <ShowAllList total={parkProofCards.length} visible={2} noun="parks">
              <div data-ba-guide-rows="" className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
                {parkProofCards.map((card) => (
                  <div key={card.title} className="border-t border-lake-line pt-6">
                    <h3 className="font-lake-serif text-[24px] leading-[1.18] text-lake-ink md:text-[26px]">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{card.body}</p>
                    {'extra' in card && card.extra ? (
                      <p className="mt-2.5 text-[15px] leading-[1.65] text-lake-mute">{card.extra}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 3: Mechanism */}
        <section id="five-step-planning-process" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/beach-swimming.jpg',
                alt: 'Lakeside swimming beach and paved walkways at Tipsaw Lake Recreation Area in Hoosier National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Step-by-Step Mechanism"
              heading="Five Steps to Plan an Accessible, Multi-Family Park Trip"
              intro="Follow this sequence before opening the reservation calendar so every household—from grandparents to young kids—gets the right pad, shelter, and shoreline access."
            />
            <ShowAllList total={planningSteps.length} visible={4} noun="steps">
              <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {planningSteps.map((item) => (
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

        {/* Band 4: Specifics & Checklist */}
        <section id="pre-booking-checklist" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge-bath-house.jpg',
                alt: 'Maintained modern bathhouse facility at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Pre-Booking Checklist"
              heading="What to Verify Before You Confirm Sites or Shelters"
              intro="Keep these four checks handy when comparing loops, reserving a pavilion, or calling our office to speak with the local park manager."
            />
            <ShowAllList total={checklistCards.length} visible={2} noun="checks">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {checklistCards.map((item) => (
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

        {/* Band 4b: AI-Ready FAQs */}
        <section id="ada-group-planning-faq" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/yankee-springs/lake-cabins-picnic.jpg',
                alt: 'Lakeside picnic and gathering area at Yankee Springs Recreation Area in Michigan',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>
                Accessible Camping &amp; Group Pavilion FAQs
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
                Need exact spur dimensions, bathhouse distance, or pavilion availability for your dates? Reach our team on{' '}
                <Link href="/contact" className={link}>the contact page</Link>{' '}
                or compare campgrounds on{' '}
                <Link href="/experiences" className={link}>our experiences hub</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Frictionless Conversion Door */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Wooded shoreline and calm water at Burlingame State Park in Charlestown, Rhode Island',
          }}
          heading="Ready to Plan Your Multi-Family or Accessible Stay?"
          text="Browse managed parks across seven states or contact our office so the local park manager can confirm exact site measurements and pavilion availability before you book."
          primary={{ label: 'Explore All Experiences', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services parks', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services parks"
          siblings={[
            { label: 'Clear Creek (AL)', href: '/experiences/clear-creek-recreation-area' },
            { label: 'Burlingame (RI)', href: '/experiences/burlingame-state-park' },
            { label: 'Canal Bridge (ME)', href: '/experiences/canal-bridge' },
          ]}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Experiences', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          mobileBar={false}
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
