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

const PAGE_PATH = '/guides/family-pet-friendly-accessible-maine-camping-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Family, Pet & Accessible Maine Camping Guide | BA Services'
const DESCRIPTION =
  'Plan family, pet-friendly, and accessible Maine camping at BA Services campgrounds: leash rules, quiet hours, firewood ban, weather packing, and FAQs.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/canal-bridge/site-12.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const campgroundEssentials = [
  {
    step: '01',
    title: 'Pet Leash & Vaccination Rules',
    description:
      'Dogs are welcome at BA Services campgrounds when kept on a leash (6 feet or shorter) and supervised at all times. Bring current rabies and vaccination records, clean up promptly after your pet, and follow posted signs near swim beaches and bathhouses.',
  },
  {
    step: '02',
    title: 'Quiet Hours & Campfire Safety',
    description:
      'Standard quiet hours run from 10:00 PM to 7:00 AM so families can rest after a day on the water. Keep campfires strictly inside designated fire rings, never leave a fire unattended, and extinguish coals completely with water before turning in.',
  },
  {
    step: '03',
    title: 'Accessible Sites & Bathhouse Amenities',
    description:
      'Our crews maintain clean bathhouses, level numbered campsites, and clear loop roads across managed parks, with barrier-free piers and facilities at select recreation areas. Call (207) 307-7903 ahead of booking to match a site to your mobility needs.',
  },
  {
    step: '04',
    title: 'Maine Firewood Ban & Local Supply',
    description:
      'Maine enforces a strict out-of-state firewood ban to protect local forests from invasive pests like the emerald ash borer. Leave home firewood behind and pick up certified local or heat-treated firewood at the campground office or nearby in Maine.',
  },
]

const featuredParks = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: '36 Saco River campsites & sandy beach',
    body: 'Family-friendly Saco River frontage with shaded numbered sites, sandy riverbank, maintained bathhouse, firewood, ice, and on-site camp hosts.',
    photo: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Sandy Saco River beach and clear shallow water at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'family-loops',
    title: 'Shaded Family Campsites',
    meta: 'Level pads & two-vehicle allowance',
    body: 'Numbered wooded sites give families room for tents, screen houses, and camp chairs with easy access to water spigots and bathhouse loops.',
    photo: {
      src: '/images/canal-bridge/site-1.jpg',
      alt: 'Shaded wooded family campsite with level pad at Canal Bridge Campground in Maine',
    },
    href: '/campgrounds',
    linkLabel: 'Browse Campgrounds',
  },
  {
    key: 'recreation-play',
    title: 'Family Recreation & Playgrounds',
    meta: 'Picnic shelters, beaches & play areas',
    body: 'Across BA Services-managed parks, families enjoy maintained picnic areas, swimming beaches, and open recreation spaces built for all ages.',
    photo: {
      src: '/images/Playground-Gallery-Pic-2048x1365.jpg',
      alt: 'Family playground and shaded recreation lawn at a BA Services managed park',
    },
    href: '/experiences',
    linkLabel: 'Explore Experiences',
  },
  {
    key: 'gatehouse-support',
    title: 'On-Site Registration & Camp Hosts',
    meta: 'Daily 7:00 AM – 9:00 PM season office',
    body: 'Friendly gatehouse staff and camp hosts help with arrival check-in, local firewood, ice, and directions to day-use beaches and river access.',
    photo: {
      src: '/images/canal-bridge/entrance.jpg',
      alt: 'Canal Bridge Campground wooded entrance road and check-in area in Fryeburg, Maine',
    },
    href: '/guides/maine-recreation-seasonal-access-day-use-guide',
    linkLabel: 'Seasonal Access Guide',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park (Charlestown, RI)',
    meta: 'New England lakeside family camping',
    body: 'Wooded campgrounds and freshwater pond access on Watchaug Pond for families pairing Maine trips with southern New England stays.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Wooded lakeside campground and Watchaug Pond shoreline at Burlingame State Park',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame',
  },
  {
    key: 'modern-standards',
    title: 'Multi-State Campground Standards',
    meta: 'Clean bathhouses & well-kept loops',
    body: 'Every BA Services recreation area—from Maine to West Virginia and Michigan—follows the same daily cleaning, safety, and hospitality standards.',
    photo: {
      src: '/images/Corinth-Camp-2048x1365.jpg',
      alt: 'Well-maintained wooded campground loop and spacious campsite managed by BA Services',
    },
    href: '/states/maine',
    linkLabel: 'Explore Maine Hub',
  },
]

const packingChecklists = [
  {
    region: 'Coastal Maine (Breezy & Fog-Prone)',
    summary: 'Pack for ocean breezes, damp morning fog, and rapid temperature shifts.',
    details:
      'Bring a windproof rain shell, fleece or wool mid-layers for 50°F evening drops even in July, quick-dry footwear for rocky shorelines, a tarp or footprint under your tent, and dry bags to protect electronics from coastal mist.',
  },
  {
    region: 'Inland Lakes & Saco River (Western Maine)',
    summary: 'Warm sunny afternoons on the water with cool White Mountain valley nights.',
    details:
      'Pack swimwear, closed-toe river shoes, polarized sunglasses, reef-safe sunscreen, insect repellent for dusk near the water, and a sleeping bag rated for 40°F–50°F nights in June and September.',
  },
  {
    region: 'Family & Kid Camping Essentials',
    summary: 'Keep evenings smooth from dinner through quiet hours.',
    details:
      'Include a stocked first-aid kit, individual headlamps for bathhouse walks after dark, extra dry socks and rain boots, refillable water bottles, camp chairs, and simple waterproof games for passing afternoon showers.',
  },
  {
    region: 'Dog & Pet Camping Kit',
    summary: 'Everything needed for a safe, stress-free stay with your dog.',
    details:
      'Bring a sturdy 6-foot non-retractable leash, a campsite tether or tie-out stake, current vaccination paperwork, collapsible food and water bowls, old towels for sandy river paws, a cozy bed or mat, and plenty of waste bags.',
  },
]

const guideFaqs = [
  {
    q: 'What are the check-in and check-out times at BA Services Maine campgrounds?',
    a: 'At Canal Bridge Campground in Fryeburg, Maine, check-in begins at 2:00 PM and check-out is at 12:00 PM. During the operating season, the registration office is open daily from 7:00 AM to 9:00 PM to assist with arrivals, firewood, and local questions.',
  },
  {
    q: 'Are dogs and pets allowed at BA Services campgrounds in Maine?',
    a: 'Yes. Pets are welcome at BA Services campgrounds provided they remain on a leash (6 feet or shorter) and supervised at all times. Please bring current vaccination records, clean up after your dog immediately, and observe posted pet restrictions on swim beaches and inside bathhouses.',
  },
  {
    q: 'Can I bring firewood from out of state to a Maine campground?',
    a: 'No. Maine enforces an out-of-state firewood ban to stop invasive forest pests such as the emerald ash borer and Asian longhorned beetle. Purchase local or certified heat-treated firewood at the campground office or from a local Maine vendor.',
  },
  {
    q: 'What are the quiet hours and generator rules?',
    a: 'Quiet hours run nightly from 10:00 PM to 7:00 AM. Generators may not be operated during quiet hours and should be run considerately during daytime hours so neighboring families can enjoy the woods and river.',
  },
  {
    q: 'Are accessible campsites and bathhouses available?',
    a: 'Yes. BA Services maintains clean bathhouses and level campsites across its managed parks, with barrier-free fishing piers, ramps, and accessible restrooms at select recreation areas. Call (207) 307-7903 before booking so our team can confirm the best site layout for your needs.',
  },
  {
    q: 'How do day-use passes and extra vehicles work?',
    a: 'Overnight reservations at Canal Bridge Campground include up to two vehicles per campsite. Additional vehicles and day-use visitors enjoying beaches, picnic areas, or river access use designated day-use and overflow parking areas during posted daytime hours.',
  },
]

export default function FamilyPetAccessibleMaineCampingGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Family, Pet & Accessible Maine Camping Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/canal-bridge/site-12.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/canal-bridge/site-12.jpg`,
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
            src: '/images/canal-bridge/site-12.jpg',
            alt: 'Shaded family campsite surrounded by tall Maine pines at Canal Bridge Campground in Fryeburg',
          }}
          eyebrow="Maine Visitor & Packing Guide"
          title="Family, Pet-Friendly & Accessible Maine Camping Guide"
          subhead="Everything families, dog owners, and accessibility-minded campers need to know before arriving at BA Services-managed Maine campgrounds and recreation areas."
          subline="Leash rules, quiet hours, Maine's firewood ban, accessible amenities, and coastal vs. inland packing checklists."
          booking={{
            title: 'Reserve Your Maine Campsite',
            text: 'Explore Canal Bridge Campground on the Saco River or compare family-friendly BA Services campgrounds.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Campgrounds', url: '/campgrounds', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Proof & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="Before You Arrive"
          heading="Arrive Prepared for Saco River Days, Cool Maine Nights, and Smooth Check-In"
          lead="Whether you are pitching a family tent in Fryeburg, bringing your dog for a lakeside weekend, or confirming level site access near a bathhouse, a few clear guidelines make every stay effortless."
          phonePhoto={{
            src: '/images/canal-bridge/beach-1.jpg',
            alt: 'Family-friendly Saco River beach at Canal Bridge Campground in Fryeburg, Maine',
          }}
          phoneFold
          facts={[
            { key: 'quiet', value: '10 PM – 7 AM', label: 'Nightly Quiet Hours' },
            { key: 'checkin', value: '2 PM / 12 PM', label: 'Check-In & Check-Out' },
            { key: 'pets', value: 'Leashed', label: 'Dog-Friendly Sites' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Campgrounds', url: '/campgrounds', kind: 'internal' }}
            secondary={[
              { label: 'Contact Our Team', url: '/contact', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest & Mechanism */}
        <section id="campground-rules-and-accessibility" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Playground-Gallery-Pic-2048x1365.jpg',
                alt: 'Family playground and shaded campground grounds at a BA Services park',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Rules & Amenities" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Campground Rules, Pet Guidelines &amp; Accessible Amenities</h2>
            </div>
            <ShowAllList total={campgroundEssentials.length} visible={2} noun="guidelines">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {campgroundEssentials.map((item) => (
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

        {/* Visual Proof: Real BA Services Campgrounds & Recreation Areas */}
        <section id="maine-and-family-campgrounds" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where Families Stay"
              heading="BA Services Maine &amp; Regional Family Campgrounds"
              intro={<>See real photography from <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Canal Bridge Campground</Link> on the Saco River, or plan rig hookups with our <Link href="/guides/rv-hookup-and-group-camping-guide" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">RV hookup and group guide</Link>.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredParks} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Browse All Experiences', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Maine Seasonal & Day-Use Guide', url: '/guides/maine-recreation-seasonal-access-day-use-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Seasonal Maine Weather Packing Checklist */}
        <section id="maine-packing-checklist" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/site-1.jpg',
                alt: 'Level shaded family campsite at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Packing Checklist"
              heading="Maine Camping Packing Checklist: Coastal vs. Inland Lakes"
              intro="Maine weather shifts quickly between breezy coastal peninsulas and inland river valleys. Use this checklist to pack smart for kids, dogs, and changing skies."
            />
            <ShowAllList total={packingChecklists.length} visible={2} noun="checklists">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {packingChecklists.map((item) => (
                  <div key={item.region} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.region}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Deep Specifics & AI-Ready FAQs */}
        <section id="family-pet-camping-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge-bath-house.jpg',
                alt: 'Clean modern bathhouse facility at Canal Bridge Campground in Maine',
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
                Have a question about a specific site, pet policy, or accessibility feature? <Link href="/contact" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Contact our team</Link>, or <Link href="/experiences" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">explore all experiences</Link> to compare parks.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/canal-bridge/beach-2.jpg',
            alt: 'Sandy beach and calm Saco River shoreline at Canal Bridge Campground in Fryeburg, Maine',
          }}
          heading="Ready to Book Your Family & Pet-Friendly Maine Stay?"
          text="Reserve a shaded Saco River campsite at Canal Bridge Campground, explore all BA Services experiences, or reach out to our team for site-specific accessibility help."
          primary={{ label: 'Explore Campgrounds', url: '/campgrounds', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services campgrounds', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services campgrounds"
          siblings={[
            { label: 'All Experiences', href: '/experiences' },
            { label: 'Canal Bridge (ME)', href: '/experiences/canal-bridge' },
            { label: 'Contact Us', href: '/contact' },
          ]}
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
