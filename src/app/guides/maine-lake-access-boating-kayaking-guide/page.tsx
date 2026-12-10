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

const PAGE_PATH = '/guides/maine-lake-access-boating-kayaking-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Lake Access, Boating & Kayaking Guide | BA Services'
const DESCRIPTION =
  'Plan Maine lake and river trips with BA Services: Saco River launches, kayaking, invasive plant checks, life jacket rules, day-use parks, and campgrounds.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/canal-bridge/beach-2.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const etiquettePillars = [
  {
    step: '01',
    title: 'Invasive Aquatic Plant Checks (Clean, Drain, Dry)',
    description:
      'Maine law prohibits transporting aquatic plants on boats, kayaks, paddles, trailers, or gear. Inspect hulls, drain bilges and livewells away from the shoreline, and dry equipment completely before launching into a new lake or river.',
  },
  {
    step: '02',
    title: 'Ramp Staging & Day-Use Parking',
    description:
      'Rig kayaks, load dry bags, and unstrap trailers in the staging area before pulling onto the ramp. Park tow vehicles and day-use cars in marked lots only so campground loops and emergency lanes stay clear.',
  },
  {
    step: '03',
    title: 'Life Jackets, Whistles & Cold-Water Safety',
    description:
      'Carry a USCG-approved life jacket (PFD) for every person aboard, ensure children wear theirs at all times, and pack a sounding whistle. Maine lakes and rivers stay cold well into June—dress for water temperature, not air temperature.',
  },
  {
    step: '04',
    title: 'Shoreline Stewardship & Carry-In / Carry-Out',
    description:
      'Pack out all trash, keep glass containers off beaches and riverbanks, and respect posted no-wake zones near swimming beaches, docks, and nesting wildlife along the Saco River and inland ponds.',
  },
]

const waterAccessHighlights = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: 'Direct Saco River access & sandy beach',
    body: 'Set along a calm bend of the Saco River with 36 wooded campsites, sandy riverfront beach, and easy kayak and canoe access in Western Maine.',
    photo: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Sandy beach and calm water along the Saco River at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'boating',
    title: 'Boating & Boat Launches',
    meta: '10 BA Services parks with boat access',
    body: (
      <>
        Compare double-lane paved ramps, accessible docks, electric-motor lakes, and river put-ins across our{' '}
        <Link href="/experiences/categories/boating-and-boat-launches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          boating and boat launch parks
        </Link>
        .
      </>
    ),
    photo: {
      src: '/images/clear-creek-boat-ramp.jpg',
      alt: 'Paved boat ramp and shoreline launch at a BA Services managed recreation area',
    },
  },
  {
    key: 'kayaking',
    title: 'Kayak & Watercraft Access',
    meta: 'Calm ponds, river stretches & rentals',
    body: (
      <>
        Find protected coves, gentle river floats, and pond paddling in our{' '}
        <Link href="/experiences/categories/kayak-and-watercraft-rentals" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          kayak and watercraft recreation areas
        </Link>
        , including Watchaug Pond at Burlingame State Park.
      </>
    ),
    photo: {
      src: '/images/burlingame-kayaks.png',
      alt: 'Kayaks lined up along the freshwater shoreline for pond paddling',
    },
  },
  {
    key: 'fishing',
    title: 'Fishing & Shoreline Piers',
    meta: '9 parks with lake & river fishing',
    body: (
      <>
        Cast from barrier-free piers, shaded riverbanks, and stocked reservoirs across BA Services{' '}
        <Link href="/experiences/categories/fishing" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          fishing parks and shorelines
        </Link>{' '}
        with overnight camping nearby.
      </>
    ),
    photo: {
      src: '/images/indian-celina/fishing-pier.jpg',
      alt: 'Accessible wooden fishing pier extending over calm freshwater lake',
    },
  },
  {
    key: 'swimming',
    title: 'Swimming & Freshwater Beaches',
    meta: '10 parks with beaches & swim areas',
    body: (
      <>
        Pair a morning paddle with an afternoon swim at our{' '}
        <Link href="/experiences/categories/swimming-and-beaches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          maintained freshwater swimming beaches
        </Link>{' '}
        with roped swim coves and clean bathhouses.
      </>
    ),
    photo: {
      src: '/images/tipsaw-lake/beach-swimming.jpg',
      alt: 'Sandy freshwater swimming beach and clear shoreline water',
    },
  },
  {
    key: 'day-use',
    title: 'Day-Use Parks & Picnicking',
    meta: '9 parks with shelters & day passes',
    body: (
      <>
        Plan a single-day lake or river trip through our{' '}
        <Link href="/experiences/categories/day-use-and-picnicking" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          day-use parks and picnic pavilions
        </Link>{' '}
        with lakeside tables, grills, and signed trailer parking.
      </>
    ),
    photo: {
      src: '/images/tipsaw-lake/twin-oaks.jpg',
      alt: 'Shaded lakeside picnic area and day-use recreation grounds',
    },
  },
]

const planningChecklist = [
  {
    topic: 'Saco River Paddling & Put-In Timing',
    summary: 'Start early for calm water and easy parking near Fryeburg.',
    details:
      'Morning launches on the Saco River bring lighter wind, cooler temperatures, and smoother parking at public access points. If you are staying overnight at Canal Bridge Campground, check in at the registration office (open 7:00 AM to 9:00 PM in season) for local river conditions.',
  },
  {
    topic: 'Maine Inland Watercraft Rules & Stickers',
    summary: 'Display required registration and milfoil stickers on motorized craft.',
    details:
      'Motorized boats operating on Maine inland waters must carry current registration and the Maine Lake and River Protection (Milfoil) sticker. Non-motorized kayaks and canoes do not require a motorboat sticker, but every craft must still be inspected and cleared of plant fragments.',
  },
  {
    topic: 'Day-Use Passes vs. Overnight Camping',
    summary: 'Turn a day paddle into a full weekend on the water.',
    details:
      'Day-use visitors enjoy posted daytime access to beaches, picnic areas, and launches. Overnight reservations include up to two vehicles per site (check-in 2:00 PM, check-out 12:00 PM at Canal Bridge), giving paddlers dawn-to-dusk shoreline access without rushing home.',
  },
  {
    topic: 'Multi-State New England & National Forest Trips',
    summary: 'Explore BA Services boat launches across seven states.',
    details:
      'Beyond Western Maine, BA Services operates lakeside campgrounds and boat ramps at Burlingame State Park in Rhode Island, Corinth and Clear Creek in Alabama, and national forest reservoirs in Indiana, Michigan, Missouri, and West Virginia.',
  },
]

const guideFaqs = [
  {
    q: 'Do I need to inspect my kayak or boat for invasive plants in Maine?',
    a: 'Yes. Maine law requires all watercraft—including kayaks, canoes, paddleboards, and trailered boats—to be free of aquatic plants before entering or leaving any waterbody. Always clean, drain, and dry your hull, paddles, and trailer between trips.',
  },
  {
    q: 'Where can I camp with direct Saco River access in Maine?',
    a: 'Canal Bridge Campground in Fryeburg, Maine offers 36 wooded campsites directly along the Saco River with a sandy river beach, bathhouse, camp store essentials, and on-site hosts during the warm-weather season.',
  },
  {
    q: 'What safety gear is required when kayaking or boating on Maine lakes and rivers?',
    a: 'Every boat or kayak must carry one properly fitted, USCG-approved life jacket (PFD) per person, and children must wear theirs on the water. A whistle or sound-producing device and a waterproof light for dusk paddling are also essential.',
  },
  {
    q: 'How does day-use parking work at BA Services beaches and boat launches?',
    a: 'Day-use visitors park in designated day-use and trailer lots during posted daytime hours. Please stage kayaks and trailers before pulling onto the ramp and keep overnight campground loops clear for registered campers and emergency vehicles.',
  },
  {
    q: 'Which BA Services recreation areas have paved boat ramps or kayak access?',
    a: 'BA Services manages 10 recreation areas with boating and boat launch access, including Canal Bridge Campground on the Saco River in Maine, Burlingame State Park on Watchaug Pond in Rhode Island, Clear Creek and Corinth in Alabama, and national forest lakes across the Midwest and Appalachians.',
  },
]

export default function MaineLakeAccessBoatingKayakingGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Lake Access, Boating & Kayaking Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/canal-bridge/beach-2.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/canal-bridge/beach-2.jpg`,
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
            src: '/images/canal-bridge/beach-2.jpg',
            alt: 'Calm Saco River shoreline and sandy beach access at Canal Bridge Campground in Fryeburg, Maine',
          }}
          eyebrow="Maine Water Access Guide"
          title="Maine Lake Access, Boating & Kayaking Guide: Public Launches, Rules & Day-Use Parks"
          subhead="Plan smooth days on the water across Maine and New England—Saco River paddling, public launch etiquette, invasive plant checks, life jacket rules, and BA Services waterfront parks."
          subline="Headquartered in Maine and operating managed campgrounds, beaches, and boat launches across seven states."
          booking={{
            title: 'Plan Your Waterfront Trip',
            text: 'Browse BA Services parks with boat launches, river beaches, and lakeside campsites, or book your stay online.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Browse Boat Launches', url: '/experiences/categories/boating-and-boat-launches', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="On the Water in Maine"
          heading="Public Launches, Saco River Paddling, and Day-Use Parks Made Clear"
          lead="From quiet morning kayak floats along the Saco River in Fryeburg to full-day lakeside picnics and boat launches, knowing Maine's launch etiquette, Clean-Drain-Dry rules, and parking guidelines keeps every trip safe and stress-free."
          phonePhoto={{
            src: '/images/burlingame-kayaks.png',
            alt: 'Kayaks lined along the wooded shoreline at a BA Services waterfront park',
          }}
          phoneFold
          facts={[
            { key: 'launches', value: '10 Parks', label: 'Boating & Launch Access' },
            { key: 'saco', value: '36 Sites', label: 'Canal Bridge (Fryeburg, ME)' },
            { key: 'rule', value: 'Clean-Drain-Dry', label: 'Maine Invasive Plant Rule' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Boat Launches', url: '/experiences/categories/boating-and-boat-launches', kind: 'internal' }}
            secondary={[
              { label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Launch & Day-Use Etiquette */}
        <section id="launch-etiquette-and-rules" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/clear-creek-boat-ramp.jpg',
                alt: 'Paved public boat ramp and lake launch at Clear Creek Recreation Area',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Rules & Etiquette" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Launch Etiquette, Invasive Plant Checks &amp; On-Water Safety</h2>
            </div>
            <ShowAllList total={etiquettePillars.length} visible={2} noun="rules">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {etiquettePillars.map((item) => (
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

        {/* Band 4: Real BA-Managed Lake & River Access Highlights */}
        <section id="lake-and-river-highlights" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Launch"
              heading="BA Services Lake, River &amp; Day-Use Access Highlights"
              intro={<>Explore our flagship Saco River campground in the <Link href="/states/maine" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Maine parks hub</Link> alongside boating, kayaking, fishing, swimming, and day-use areas across the BA Services network.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={waterAccessHighlights} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Browse All Activity Categories', url: '/experiences/categories', kind: 'internal' }}
              secondary={[
                { label: 'Maine Seasonal & Day-Use Guide', url: '/guides/maine-recreation-seasonal-access-day-use-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Practical Trip Planning Details */}
        <section id="trip-planning-details" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/meramec-state-park/watercraft-rentals.jpg',
                alt: 'Watercraft launch and river paddling setup at a BA Services managed park',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Trip Planning"
              heading="Paddling Logistics, Watercraft Rules &amp; Overnight Stays"
              intro={<>Key details to check before loading your kayak, canoe, or boat for a day-use visit or weekend stay. If you would rather swim than paddle, see our <Link href="/experiences/categories/swimming-and-beaches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">swimming beaches</Link>.</>}
            />
            <ShowAllList total={planningChecklist.length} visible={2} noun="topics">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {planningChecklist.map((item) => (
                  <div key={item.topic} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.topic}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 5: Visible FAQs */}
        <section id="boating-kayaking-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/indian-celina/boat-launch.jpg',
                alt: 'Public lake boat launch surrounded by forest at Indian-Celina Lakes Recreation Area',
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
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
              <p className="mt-8 text-sm text-lake-mute">
                Explore more water and day-use options, from <Link href="/experiences/categories/boating-and-boat-launches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">boating and boat launches</Link> to <Link href="/experiences/categories/fishing" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">fishing piers and lakes</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 6: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/corinth-boat-ramp.jpg',
            alt: 'Paved boat ramp and calm lake water at a BA Services recreation area',
          }}
          heading="Ready to Launch Your Next Lake or River Trip?"
          text="Reserve a Saco River campsite at Canal Bridge Campground in Fryeburg, Maine or explore BA Services boat launches and day-use parks."
          primary={{ label: 'Browse Boat Launches', url: '/experiences/categories/boating-and-boat-launches', kind: 'internal' }}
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
