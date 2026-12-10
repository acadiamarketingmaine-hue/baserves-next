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

const PAGE_PATH = '/guides/maine-day-use-parks-swimming-beaches-pavilions-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Day-Use Parks, Beaches & Pavilions Guide | BA Services'
const DESCRIPTION =
  'Plan Maine day-use park visits with BA Services: swimming beaches, picnic pavilions, day-use passes, parking rules, hours, and recreation areas.'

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

const dayUsePillars = [
  {
    step: '01',
    title: 'Day-Use Entry & Seasonal Passes',
    description:
      'Visit for the day without booking an overnight site. Check posted gate signs or the registration office for daily entry fees and seasonal day-use passes where offered, such as Clear Creek Recreation Area.',
  },
  {
    step: '02',
    title: 'Swimming Beaches & Bathhouses',
    description:
      'Enjoy maintained freshwater beaches, sandy riverfronts, and clean bathhouses with warm showers. Swim within posted beach zones, keep glass containers off the sand, and supervise children at all times.',
  },
  {
    step: '03',
    title: 'Picnic Pavilions & Group Shelters',
    description:
      'Reserve covered pavilions and lakeside shelters in advance for family reunions, school outings, and community picnics. First-come picnic tables and grills are available throughout open day-use lawns.',
  },
  {
    step: '04',
    title: 'Day-Use Parking & Posted Hours',
    description:
      'Park in marked day-use and overflow lots during posted daytime hours so overnight campground loops and emergency lanes stay clear. Arrive early on sunny weekends and holidays for prime beachside parking.',
  },
]

const dayUseHighlights = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: 'Sandy Saco River beach & 36 wooded sites',
    body: 'Located along a calm bend of the Saco River in Western Maine with a sandy riverfront beach, bathhouse, overflow parking at the entrance, and easy paddling access.',
    photo: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Sandy beach along the calm Saco River at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'day-use-picnicking',
    title: 'Day-Use & Picnicking Parks',
    meta: '9 BA Services parks with picnic areas & shelters',
    body: 'Compare lakeside picnic groves, covered group shelters, charcoal grills, and day-use passes across BA Services managed recreation areas.',
    photo: {
      src: '/images/tipsaw-lake/twin-oaks.jpg',
      alt: 'Shaded lakeside picnic area and day-use grounds managed by BA Services',
    },
    href: '/experiences/categories/day-use-and-picnicking',
    linkLabel: 'Browse Day-Use Parks',
  },
  {
    key: 'swimming-beaches',
    title: 'Swimming & Freshwater Beaches',
    meta: '10 parks with sandy beaches & swim zones',
    body: 'Find roped swim coves, sandy freshwater shorelines, changing rooms, and warm-shower bathhouses for a full summer beach day.',
    photo: {
      src: '/images/tipsaw-lake/beach-swimming.jpg',
      alt: 'Freshwater swimming beach and clear shoreline water at a BA Services park',
    },
    href: '/experiences/categories/swimming-and-beaches',
    linkLabel: 'Browse Swimming Beaches',
  },
  {
    key: 'corinth-pavilion',
    title: 'Corinth Recreation Area',
    meta: '100-person pavilion, swimming beach & 29 picnic sites',
    body: 'Features a dedicated day-use beach with dressing rooms and warm showers, 29 picnic sites, a reservable 100-person pavilion, and a double-lane boat ramp.',
    photo: {
      src: '/images/corinth-pavilion.jpg',
      alt: 'Covered 100-person group picnic pavilion at Corinth Recreation Area',
    },
    href: '/experiences/corinth-recreation-area',
    linkLabel: 'View Corinth Recreation Area',
  },
  {
    key: 'clear-creek',
    title: 'Clear Creek Recreation Area',
    meta: '3 group shelters, beach & seasonal day-use pass',
    body: 'Offers full-day access to a maintained swimming beach, three group picnic shelters, a large picnic area, playgrounds, and courts with a Seasonal Day Use Pass.',
    photo: {
      src: '/images/clear-creek-swimming.jpg',
      alt: 'Sandy swimming beach and calm lake water at Clear Creek Recreation Area',
    },
    href: '/experiences/clear-creek-recreation-area',
    linkLabel: 'View Clear Creek',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park',
    meta: 'New England freshwater beach & pond access',
    body: 'Set along Watchaug Pond in Charlestown, Rhode Island with freshwater swimming, lakeside picnicking, kayak access, and 755 wooded campsites.',
    photo: {
      src: '/images/burlingame-kayaks.png',
      alt: 'Freshwater shoreline and kayaks along Watchaug Pond at Burlingame State Park',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame State Park',
  },
]

const logisticsDetails = [
  {
    topic: 'Day-Use Passes, Gate Entry & Hours',
    summary: 'Confirm seasonal opening dates and daytime gate hours before you drive.',
    details:
      'Day-use areas operate during posted daytime hours from spring through fall. At Canal Bridge Campground in Fryeburg, Maine, the registration office is open 7:00 AM to 9:00 PM in season for local questions and check-in. Parks such as Clear Creek also offer a Seasonal Day Use Pass for frequent beach, picnic, and boat-ramp visits.',
  },
  {
    topic: 'Swimming Beach Rules & Carry-In / Carry-Out',
    summary: 'Keep shorelines clean, glass-free, and safe for every swimmer.',
    details:
      'Most natural freshwater beaches and riverfronts do not have lifeguards on duty—swim within designated areas and keep a close eye on children. Glass bottles are prohibited on beaches and riverbanks, pets must remain leashed and out of marked swim zones, and visitors should pack out all trash.',
  },
  {
    topic: 'Reserving Picnic Pavilions & Group Shelters',
    summary: 'Lock in covered tables and grills early for weekend gatherings.',
    details:
      'Covered pavilions and group shelters fill quickly for summer Saturdays, holidays, and family reunions. Reserve online or call our Bangor, Maine office at (207) 307-7903 to confirm group capacity, parking allocations, grill availability, and electrical access.',
  },
  {
    topic: 'Parking Lots, Overflow & Turning a Day Trip into a Stay',
    summary: 'Park in marked day-use spaces—or reserve an overnight site nearby.',
    details:
      'Use designated day-use and entrance overflow lots rather than parking along narrow campground roads. If you want dawn-to-dusk beach access without packing up at dusk, reserve an overnight campsite (up to two vehicles per site at Canal Bridge, check-in 2:00 PM, check-out 12:00 PM).',
  },
]

const guideFaqs = [
  {
    q: 'Do I need an overnight camping reservation to use a swimming beach or picnic area?',
    a: 'No. BA Services day-use parks welcome daytime visitors for swimming, picnicking, and shoreline access during posted daytime hours. Some locations, including Clear Creek Recreation Area, also offer a Seasonal Day Use Pass.',
  },
  {
    q: 'Where can I visit a sandy river beach in Maine managed by BA Services?',
    a: 'Canal Bridge Campground in Fryeburg, Maine sits directly on the Saco River with a sandy riverfront beach, bathhouse, 36 wooded campsites, 5 tent sites, and overflow parking at the entrance.',
  },
  {
    q: 'How do I reserve a picnic pavilion or group shelter for a gathering?',
    a: 'Browse our Day-Use & Picnicking category to pick a park with group shelters—such as Corinth Recreation Area (100-person pavilion) or Clear Creek (three group shelters)—and reserve online or call our Bangor office at (207) 307-7903.',
  },
  {
    q: 'What are the parking rules for day-use visitors and large groups?',
    a: 'Day-use vehicles must park in marked day-use or entrance overflow lots during posted hours. Please keep overnight campground loops and emergency access lanes clear, and carpool when bringing a large pavilion group on busy summer weekends.',
  },
  {
    q: 'Are pets and grills allowed in day-use picnic areas and beaches?',
    a: 'Leashed pets are welcome in most picnic and campground areas, though pets are generally kept out of marked swimming beach zones. Use existing fire rings or picnic grills for cooking, never leave coals unattended, and keep glass containers off beaches.',
  },
]

export default function MaineDayUseParksSwimmingBeachesPavilionsGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Day-Use Parks, Beaches & Pavilions Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/canal-bridge/beach-1.jpg"
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Categories', url: '/experiences/categories' },
        ]}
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
            alt: 'Sandy Saco River beach and calm swimming water at Canal Bridge Campground in Fryeburg, Maine',
          }}
          eyebrow="Maine Day-Use & Beach Guide"
          title="Maine Day-Use Parks, Swimming Beaches & Picnic Pavilions Guide"
          subhead="Plan effortless summer days on the water—day-use entry and passes, sandy freshwater beaches, reservable picnic pavilions, parking rules, and posted hours across BA Services recreation areas."
          subline="Headquartered in Bangor, Maine and operating maintained day-use parks, beaches, and campgrounds across seven states."
          booking={{
            title: 'Plan Your Day-Use Visit',
            text: 'Compare BA Services day-use parks, swimming beaches, and reservable group pavilions, or book an overnight stay online.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Browse Day-Use Parks', url: '/experiences/categories/day-use-and-picnicking', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe & Maine Recreation Proof */}
        <IntroFacts
          eyebrowRule
          eyebrow="Day-Use Recreation"
          heading="Sandy Beaches, Covered Pavilions, and Clear Parking Rules in One Guide"
          lead="Whether you are spending an afternoon swimming along the Saco River in Fryeburg, Maine or hosting a family picnic under a lakeside shelter, knowing entry pass options, pavilion reservations, and parking rules keeps your day relaxed from arrival to sunset."
          phonePhoto={{
            src: '/images/clear-creek-swimming.jpg',
            alt: 'Sandy freshwater swimming beach at Clear Creek Recreation Area',
          }}
          phoneFold
          facts={[
            { key: 'day-use', value: '9 Parks', label: 'Day-Use & Picnic Areas' },
            { key: 'beaches', value: '10 Beaches', label: 'Freshwater Swim Areas' },
            { key: 'maine', value: '36 Sites', label: 'Canal Bridge (Fryeburg, ME)' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Day-Use & Picnicking', url: '/experiences/categories/day-use-and-picnicking', kind: 'internal' }}
            secondary={[
              { label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest & Concrete Mechanism */}
        <section id="day-use-essentials" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Corinth-Pavillion-2048x1365.jpg',
                alt: 'Lakeside picnic pavilion and day-use grove at Corinth Recreation Area',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="How Day-Use Works" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Day-Use Entry, Swimming Beaches, Pavilions &amp; Parking</h2>
            </div>
            <ShowAllList total={dayUsePillars.length} visible={2} noun="essentials">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {dayUsePillars.map((item) => (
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

        {/* Band 4: Featured BA-Managed Beaches, Day-Use Parks & Pavilions */}
        <section id="featured-day-use-parks" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Go"
              heading="Maine &amp; Multi-State Swimming Beaches, Day-Use Parks &amp; Pavilions"
              intro={<>Explore our Saco River beach in the <Link href="/states/maine" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Maine parks hub</Link> alongside BA Services <Link href="/experiences/categories/swimming-and-beaches" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">swimming beaches</Link>, picnic groves, and reservable group pavilions.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={dayUseHighlights} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Browse All Activity Categories', url: '/experiences/categories', kind: 'internal' }}
              secondary={[
                { label: 'Maine Boating & Kayaking Guide', url: '/guides/maine-lake-access-boating-kayaking-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Band 5: Deep Specifics & Practical Logistics */}
        <section id="passes-pavilions-parking-hours" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/shelter.jpg',
                alt: 'Shaded picnic shelter and day-use lawn at Tipsaw Lake Recreation Area',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Before You Arrive"
              heading="Passes, Beach Safety, Pavilion Reservations &amp; Parking Hours"
              intro="Practical details to check before packing coolers, beach chairs, and picnic supplies for a day at the water."
            />
            <ShowAllList total={logisticsDetails.length} visible={2} noun="topics">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {logisticsDetails.map((item) => (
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

        {/* Band 6: Visible FAQs */}
        <section id="day-use-beaches-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/beach-2.jpg',
                alt: 'Calm Saco River swimming area at Canal Bridge Campground in Fryeburg, Maine',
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
                Continue planning your visit with our <Link href="/experiences/categories/day-use-and-picnicking" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">day-use and picnicking parks</Link> or <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Canal Bridge Campground in Maine</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 7: Inspire Frictionless Action */}
        <ClosingCta
          photo={{
            src: '/images/corinth-swimming.jpg',
            alt: 'Sandy freshwater swimming beach and clear lake shoreline at a BA Services recreation area',
          }}
          heading="Ready for a Day at the Beach or Picnic Pavilion?"
          text="Explore BA Services day-use parks and swimming beaches, or reserve a Saco River campsite at Canal Bridge Campground in Fryeburg, Maine."
          primary={{ label: 'Browse Day-Use Parks', url: '/experiences/categories/day-use-and-picnicking', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse Swimming Beaches', url: '/experiences/categories/swimming-and-beaches', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Day-Use Parks', url: '/experiences/categories/day-use-and-picnicking', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
