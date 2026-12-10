import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ORIGIN, faq } from '@/lib/schema'
import {
  CardRow,
  ClosingCta,
  Eyebrow,
  Hero,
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
import { EXPERIENCE_CATEGORIES } from '@/data/experience-categories'
import { siblingsFor } from '@/data/experience-links'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import LocationCard from '@/components/pages/experiences/LocationCard'
import { listedNewForests } from '@/data/new-forests'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'

const locations = [
  {
    name: 'Bankhead National Forest',
    tagline: 'The Land of a Thousand Waterfalls',
    description: '180,000+ acres of canyons, waterfalls, old-growth forests, and exceptional birding',
    location: 'Lawrence, Winston & Franklin Counties, AL',
    image: '/images/bankhead-bicycle-trail.jpg',
    slug: 'bankhead-national-forest',
  },
  {
    name: 'Clear Creek Recreation Area',
    tagline: "Alabama's Premier Lakeside Campground",
    description: '102 campsites on Lewis Smith Lake with swimming, trails, and group camping',
    location: 'Bankhead National Forest, AL',
    image: '/images/clear-creek-swimming.jpg',
    slug: 'experiences/clear-creek-recreation-area',
  },
  {
    name: 'Corinth Recreation Area',
    tagline: 'Modern Full-Hookup Campground',
    description: '52 full-hookup sites and 10 tent sites on Lewis Smith Lake',
    location: 'Bankhead National Forest, AL',
    image: '/images/corinth-boat-ramp.jpg',
    slug: 'experiences/corinth-recreation-area',
  },
  {
    name: 'Tipsaw Lake Recreation Area',
    tagline: 'Lakeside Camping in Hoosier National Forest',
    description: '49 campsites on a 131-acre lake with beach, trails, and group camping',
    location: 'Perry County, IN',
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    slug: 'tipsaw-lake-recreation-area',
  },
  {
    name: 'Hardin Ridge Recreation Area',
    tagline: "Lakeside Camping on Monroe Lake",
    description: "195 campsites on Indiana's largest lake with beach, boat ramp, and cabins",
    location: 'Monroe County, IN',
    image: '/images/hardin-ridge/overlook.jpg',
    slug: 'hardin-ridge-recreation-area',
  },
  {
    name: 'Canal Bridge Campground',
    tagline: 'Scenic Riverside Camping in Maine',
    description: '36 campsites on the Saco River with White Mountain views',
    location: 'Fryeburg, ME',
    image: '/images/canal-bridge/beach-1.jpg',
    slug: 'experiences/canal-bridge',
  },
  {
    name: 'Yankee Springs Recreation Area',
    tagline: "Michigan's Ultimate Outdoor Escape",
    description: '5,200+ acres with 200+ campsites, 30+ miles of trails, and year-round recreation',
    location: 'Barry County, MI',
    image: '/images/yankee-springs/hill-cabins.jpg',
    slug: 'yankee-springs-recreation-area',
  },
  {
    name: 'Long Lake Outdoor Center',
    tagline: 'Historic CCC Property Since 1939',
    description: '16 cabins, 4 bunkhouses, and a 120-seat lodge on the National Registry',
    location: 'Yankee Springs, MI',
    image: '/images/long-lake/fall-aerial.jpg',
    slug: 'long-lake-outdoor-center',
  },
  {
    name: 'Meramec State Park',
    tagline: "Missouri's Scenic CCC-Built State Park",
    description: '19 cabins, 40+ caves, motel, and river float rentals along the Meramec River',
    location: 'Sullivan, MO',
    image: '/images/meramec-state-park/cabin-2.jpg',
    slug: 'experiences/meramec-state-park',
  },
  {
    name: 'Washington State Park',
    tagline: 'Ancient Petroglyphs & Natural Beauty',
    description: '2,157 acres with 11 cabins, pool, 147 bird species, and Fish of the Big River series',
    location: 'De Soto, MO',
    image: '/images/washington-thunderbird-lodge.png',
    slug: 'washington-state-park',
  },
  {
    name: 'Burlingame State Park',
    tagline: "Rhode Island's Premier Campground Since 1934",
    description: '755 campsites, 20 cabins, and a rich history on Watchaug Pond',
    location: 'Charlestown, RI',
    image: '/images/Burlingame2-1536x1152.jpg',
    slug: 'experiences/burlingame-state-park',
  },
  {
    name: 'Monongahela National Forest',
    tagline: 'Wild & Wonderful West Virginia',
    description: '921,000 acres with 800+ miles of trails, 5 wilderness areas, and Spruce Knob',
    location: 'Eastern West Virginia',
    image: '/images/monongahela/spruce-knob-panorama.jpg',
    slug: 'monongahela-national-forest',
  },
  // Listed once NEW_FORESTS_PUBLIC is switched on.
  ...listedNewForests().map((f) => ({
    name: f.name,
    tagline: f.tagline,
    description: f.description,
    location: f.state,
    image: f.image,
    slug: f.href.slice(1),
  })),
]

const categories = EXPERIENCE_CATEGORIES

const guides = [
  { label: '7-State Campground Planning Guide', url: '/campground-planning-guide' },
  { label: 'RV Hookup & Group Camping Guide', url: '/guides/rv-hookup-and-group-camping-guide' },
  { label: 'RV Camping & Site Selection Guide', url: '/guides/rv-camping-hookups-site-selection-guide' },
  { label: 'RV Hookups, Cabins & Boat Launch Guide', url: '/guides/rv-hookups-cabin-rentals-boat-launch-access-guide' },
  { label: 'Maine Seasonal & Day-Use Guide', url: '/guides/maine-recreation-seasonal-access-day-use-guide' },
  { label: 'Maine Boating & Kayaking Guide', url: '/guides/maine-lake-access-boating-kayaking-guide' },
  { label: 'Maine Day-Use, Beaches & Pavilions Guide', url: '/guides/maine-day-use-parks-swimming-beaches-pavilions-guide' },
  { label: 'Maine Trail & Wildlife Safety Guide', url: '/guides/maine-trail-hiking-wildlife-safety-guide' },
  { label: 'Reservation Timing & Peak Season Guide', url: '/guides/campground-reservation-timing-peak-season-planning-guide' },
  { label: 'Campground Reservation & Pass Planning Guide', url: '/guides/campground-reservation-planning' },
  { label: 'National Forest Camping Etiquette & Fire Safety Guide', url: '/guides/national-forest-camping-etiquette-fire-safety' },
  { label: 'National Forest Group Camping & Pavilion Reservations Guide', url: '/guides/national-forest-group-camping-pavilion-reservations' },
  { label: 'ADA-Accessible Camping & Group Pavilions Guide', url: '/guides/ada-accessible-camping-group-pavilions-multi-family-planning-guide' },
  { label: 'Campground Host & Work Camper Guide', url: '/guides/campground-host-work-camper-guide' },
  { label: 'Maine Fall Foliage & Camping Guide', url: '/guides/maine-fall-foliage-shoulder-season-camping-guide' },
  { label: 'Family, Pet & Accessible Maine Guide', url: '/guides/family-pet-friendly-accessible-maine-camping-guide' },
  { label: 'Maine Winter Recreation & Snowshoeing Guide', url: '/guides/maine-winter-recreation-snowshoeing-off-season-access-guide' },
  { label: 'Maine Shoulder-Season & Winter Cabin Guide', url: '/guides/maine-shoulder-season-winter-cabin-recreation-guide' },
  { label: 'First-Time Tent Camping in Maine Guide', url: '/guides/first-time-tent-camping-maine-gear-checklist-guide' },
]

const bookingSteps = [
  {
    step: '01',
    title: 'Choose Your Destination',
    description: 'Browse 12+ recreation areas across seven states — lakeside campgrounds, national forests, state parks, and historic CCC lodges.',
  },
  {
    step: '02',
    title: 'Reserve Online in Minutes',
    description: 'Check live site, cabin, and watercraft availability with clear published rates and instant confirmation.',
  },
  {
    step: '03',
    title: 'Arrive Ready to Unwind',
    description: 'Pull into maintained campsites, clean bathhouses, and welcoming on-site campground hosts ready to help.',
  },
]

const experienceFaqs = [
  {
    question: 'How do I reserve a campsite, cabin, or boat rental?',
    answer:
      'Pick any recreation area below and click its direct booking link to check live dates, view site photos and rates, and confirm your stay online.',
  },
  {
    question: 'Which states have BA Services recreation areas?',
    answer:
      'BA Services manages campgrounds, cabins, and outdoor recreation areas across Alabama, Indiana, Maine, Michigan, Missouri, Rhode Island, and West Virginia.',
  },
  {
    question: 'Are full-hookup RV sites, group camps, and watercraft rentals available?',
    answer:
      'Yes. Depending on the park, we offer full-hookup RV sites, tent loops, rustic cabins, group camps, conference lodges, and kayak or pontoon rentals.',
  },
  {
    question: 'Are rates published up front, and what if my plans change?',
    answer:
      'Every park prints its rates before you pick dates, and you can compare cabin, motel, watercraft, shelter, and wedding rates on our Pricing page. Standard cancellations 14+ days before arrival receive a full refund minus a $10 processing fee, and severe weather closures earn a full refund, credit, or free reschedule.',
  },
]

export const metadata = {
  title: { absolute: 'Campgrounds and Recreation Areas in 7 States | BA Services' },
  description: 'Browse 12+ BA Services campgrounds, national forest areas, and state parks across AL, IN, ME, MI, MO, RI, and WV, with cabins, beaches, and trails.',
  alternates: {
    canonical: '/experiences',
  },
  openGraph: og('/experiences'),
}

export default async function ExperiencesPage() {
  const locationCards = await Promise.all(
    locations.map(async (loc) => ({
      ...loc,
      href: `/${loc.slug}`,
      book: await resolveBookingCta(`/${loc.slug}`),
    })),
  )

  return (
    <main className="min-h-screen" data-ba-exp-page="">
      <Navigation />
      <PageSchema
        url="/experiences"
        name="Experiences | BA Services"
        crumbName="Experiences"
        description={metadata.description}
        type="CollectionPage"
        image="/images/Burlingame1-2048x1365.jpg"
        nodes={[
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}/experiences#parks`,
            name: 'BA Services Recreation Areas and Parks',
            numberOfItems: locations.length,
            itemListElement: locations.map((loc, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'Park',
                name: loc.name,
                description: loc.description,
                url: `${ORIGIN}/${loc.slug}`,
              },
            })),
          },
          faq('/experiences', experienceFaqs),
        ]}
      />

      <LakesideShell>
        <Hero
          carryBridgeToIntro={false}
          photo={{ src: '/images/Burlingame1-hero.jpg', alt: 'Watchaug Pond, one of the twelve recreation areas BA Services manages' }}
          sizes="100vw"
          eyebrow="Our Locations"
          title="Explore Our Recreation Areas"
          subhead="Campgrounds, national forests, and state parks in seven states."
          subline="Pick a destination and reserve your site, cabin, or watercraft online."
          booking={{
            title: 'Find Your Experience',
            text: 'Twelve recreation areas across seven states — campgrounds, national forests, and state parks.',
            cta: { label: 'Reserve / Check Availability', url: '#all-recreation-areas', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <section data-ba-exp-intro="" className="pb-10 md:pb-14">
          <div className={frame}>
            <p className="mx-auto max-w-3xl text-center text-base text-lake-mute md:text-lg">
              Start with our most-booked destinations:{' '}
              <Link href="/long-lake-outdoor-center" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                Long Lake Outdoor Center
              </Link>{' '}
              in Michigan and{' '}
              <Link href="/chief-noonday-outdoor-center" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                Chief Noonday Outdoor Center
              </Link>{' '}
              in Yankee Springs. Questions before you book?{' '}
              <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                Contact our team
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Categories */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <div className={frame}>
            <SectionHeader eyebrowRule eyebrow="Browse" heading="Browse by Experience" />
            <CardRow
              columns={3}
              shape="wide"
              items={categories.map((c) => ({
                key: c.slug,
                title: c.name,
                meta: `${c.count} locations`,
                photo: { src: c.image, alt: c.name },
                href: `/experiences/categories/${c.slug}`,
                linkLabel: 'Explore',
              }))}
            />
            <SectionActions
              className="mt-10"
              primary={{ label: 'RV & Group Site Finder', url: '/experiences/rv-and-group-finder', kind: 'internal' }}
              secondary={[
                { label: 'Browse All Categories', url: '/experiences/categories', kind: 'internal', style: 'link' },
              ]}
            />
            <div data-ba-exp-flat="" data-ba-exp-guides="" className="mt-10 rounded-xl border border-lake-line bg-white p-6 md:p-8">
              <h3 className="font-lake-serif text-[20px] text-lake-ink">Planning &amp; Recreation Guides</h3>
              <ShowAllList total={guides.length} noun="guides">
              <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3 text-[15px]">
                {guides.map((g) => (
                  <li key={g.url}>
                    <Link
                      href={g.url}
                      className="inline-flex min-h-11 items-center text-lake-spruce underline decoration-lake-line decoration-1 underline-offset-[5px] hover:decoration-lake-spruce"
                    >
                      {g.label}
                    </Link>
                  </li>
                ))}
              </ul>
              </ShowAllList>
            </div>
          </div>
        </section>

        {/* Peak Interest & Mechanism — How Your Stay Works */}
        <section className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line`}>
          <div className={frame}>
            <div className="max-w-2xl mb-10">
              <Eyebrow label="How Booking Works" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>From Discovery to Campsite in Three Steps</h2>
            </div>
            <div data-ba-exp-steps="" className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {bookingSteps.map((s) => (
                <div key={s.step} className="rounded-xl border border-lake-line bg-white p-6">
                  <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">{s.step}</span>
                  <h3 className="mt-2 font-lake-serif text-[22px] text-lake-ink">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* All Locations */}
        <section id="all-recreation-areas" className="py-14 md:py-24 lg:py-[120px] scroll-mt-28">
          <div className={frame}>
            <SectionHeader
              heading="All Recreation Areas"
              intro={
                <>
                  Every park below links straight to live availability. Compare published rates on our{' '}
                  <Link href="/pricing" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">pricing page</Link>{' '}
                  or explore our{' '}
                  <Link href="/services" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">park management services</Link>.
                </>
              }
            />
            <PhoneSwipe count={locationCards.length} label="recreation areas">
            <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {locationCards.map((loc) => (
                <LocationCard
                  key={loc.name}
                  photo={{ src: loc.image, alt: loc.name }}
                  title={loc.name}
                  meta={loc.location}
                  body={loc.description}
                  exploreHref={loc.href}
                  book={loc.book}
                  sizes="(min-width: 1024px) 520px, (min-width: 768px) 60vw, 120vw"
                />
              ))}
            </ul>
            </PhoneSwipe>
          </div>
        </section>

        {/* AI-Ready Answers — Frequently Asked Questions */}
        <section data-ba-exp-faq="" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line`}>
          <div className={frame}>
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div className="divide-y divide-lake-line border-t border-b border-lake-line">
                {experienceFaqs.map((item) => (
                  <div key={item.question} className="py-6">
                    <h3 className="font-lake-serif text-[21px] text-lake-ink">{item.question}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section data-ba-exp-outro="" className="pb-14 md:pb-16">
          <div className={frame}>
            <p className="text-center text-sm text-lake-mute">
              <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
                Reach out
              </Link>{' '}
              with any questions, or explore{' '}
              <Link href="/careers" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
                career opportunities
              </Link>{' '}
              with our team.
            </p>
          </div>
        </section>

        <ClosingCta
          photo={{ src: '/images/Burlingame1-2048x1365.jpg', alt: 'Watchaug Pond, one of the twelve recreation areas BA Services manages' }}
          heading="Ready to Start Your Adventure?"
          text="Book your stay at one of our pristine recreation areas today."
          primary={{ label: 'Reserve / Check Availability', url: '#all-recreation-areas', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Leave a review after your visit', url: '/leave-a-review', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
          siblings={siblingsFor('/experiences')}
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Reserve / Check Availability', url: BOOKING_ORIGIN, kind: 'booking' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
