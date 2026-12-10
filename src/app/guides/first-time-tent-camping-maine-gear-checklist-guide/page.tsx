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

const PAGE_PATH = '/guides/first-time-tent-camping-maine-gear-checklist-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'First-Time Tent Camping in Maine: Gear Guide | BA Services'
const DESCRIPTION =
  'Plan your first Maine tent camping trip: wooded vs. lakeside pads, weather layering, campfire etiquette, food storage, and a complete gear checklist.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/canal-bridge/site-1.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const L = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const tentCampingSteps = [
  {
    step: '01',
    title: 'Choosing Wooded vs. Lakeside Tent Pads',
    description: (
      <>
        Wooded pads at riverfront spots like{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        offer overhead pine shade, wind shelter, and privacy for calmer sleep. Lakeside and riverbank sites bring open breezes and instant water access, so stake your rainfly tight with a groundsheet underneath.
      </>
    ),
  },
  {
    step: '02',
    title: 'Maine Weather Layering System',
    description: (
      <>
        Even July and August nights in Maine river valleys and coastal parks can dip into the 40s and 50s—review our{' '}
        <Link href="/guides/maine-recreation-seasonal-access-day-use-guide" className={L}>Maine seasonal access guide</Link>{' '}
        before packing. Dress in three layers: a moisture-wicking base, a warm fleece mid-layer, and a windproof rain shell, plus dry wool sleep socks.
      </>
    ),
  },
  {
    step: '03',
    title: 'Campfire Safety & Quiet-Hours Etiquette',
    description: (
      <>
        Keep fires inside designated metal rings using certified local Maine firewood only (out-of-state firewood is banned). Douse coals cold before bed and follow our{' '}
        <Link href="/guides/national-forest-camping-etiquette-fire-safety" className={L}>campfire safety and etiquette guide</Link>{' '}
        alongside nightly quiet hours from 10:00 PM to 7:00 AM.
      </>
    ),
  },
  {
    step: '04',
    title: 'Food Storage & Wildlife-Smart Camp',
    description: (
      <>
        Never store food, snacks, coolers, or scented toiletries inside your tent. Lock hard-sided coolers inside your vehicle trunk overnight and review our{' '}
        <Link href="/guides/maine-trail-hiking-wildlife-safety-guide" className={L}>Maine wildlife safety guide</Link>{' '}
        for black bear and moose best practices.
      </>
    ),
  },
]

const featuredMaineAreas = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: '36 Saco River campsites & sandy beach',
    body: 'Shaded wooded tent pads steps from a sandy Saco River beach, with clean bathhouses, local firewood, ice, and helpful on-site camp hosts.',
    photo: {
      src: '/images/canal-bridge/site-1.jpg',
      alt: 'Shaded wooded tent pad surrounded by tall Maine pines at Canal Bridge Campground in Fryeburg',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'saco-river-beach',
    title: 'Saco River Swimming & Paddling Access',
    meta: 'Calm shallow beach & canoe put-in',
    body: 'Pair your first tent stay with easy swimming and flatwater paddling right from the campground shoreline in western Maine.',
    photo: {
      src: '/images/canal-bridge/beach-1.jpg',
      alt: 'Sandy Saco River beach and clear shallow water at Canal Bridge Campground in Maine',
    },
    href: '/experiences/categories',
    linkLabel: 'Browse Categories',
  },
  {
    key: 'maine-state-hub',
    title: 'Maine Recreation Areas & Parks',
    meta: 'Campgrounds, rivers & day-use access',
    body: 'Compare BA Services-managed Maine parks, seasonal dates, and riverfront recreation options in one place.',
    photo: {
      src: '/images/canal-bridge/entrance.jpg',
      alt: 'Wooded entrance road and registration area at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/states/maine',
    linkLabel: 'Explore Maine Hub',
  },
  {
    key: 'all-experiences',
    title: 'All BA Services Experiences',
    meta: 'Campgrounds, beaches & trails',
    body: 'Explore managed campgrounds, swimming beaches, fishing piers, and outdoor recreation areas across Maine and New England.',
    photo: {
      src: '/images/Playground-Gallery-Pic-2048x1365.jpg',
      alt: 'Shaded park recreation lawn and family amenities at a BA Services managed recreation area',
    },
    href: '/experiences',
    linkLabel: 'Explore Experiences',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park (Charlestown, RI)',
    meta: 'New England wooded & lakeside loops',
    body: 'Wooded tent loops and Watchaug Pond shoreline for New England campers expanding beyond their first Maine weekend.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Wooded lakeside campground loop and pond shoreline at Burlingame State Park',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame',
  },
  {
    key: 'campground-standards',
    title: 'Clean, Level Tent Sites Nationwide',
    meta: 'Maintained bathhouses & gatehouse staff',
    body: 'Every BA Services campground follows consistent daily cleaning, level pad maintenance, and welcoming check-in standards.',
    photo: {
      src: '/images/Corinth-Camp-2048x1365.jpg',
      alt: 'Level shaded campsite loop managed by BA Services',
    },
    href: '/experiences/categories/campground-rentals',
    linkLabel: 'Browse Campgrounds',
  },
]

const gearChecklistSections = [
  {
    category: 'Shelter & Sleep System',
    summary: 'Stay dry, level, and warm through cool Maine nights.',
    details: (
      <>
        Pack a 3-season tent with a full-coverage rainfly, a groundsheet tucked under the tent edges, extra stakes and a rubber mallet, an insulated sleeping pad (R-value 2.5+), and a 30°F–40°F sleeping bag—especially for autumn stays covered in our{' '}
        <Link href="/guides/maine-fall-foliage-shoulder-season-camping-guide" className={L}>Maine fall foliage camping guide</Link>.
      </>
    ),
  },
  {
    category: 'Maine Weather Layering & Footwear',
    summary: 'Plan for sunny river afternoons, damp morning dew, and chilly evenings.',
    details: (
      <>
        Bring moisture-wicking shirts, a fleece or wool sweater, a waterproof rain jacket, closed-toe river or trail shoes for{' '}
        <Link href="/guides/maine-lake-access-boating-kayaking-guide" className={L}>Saco River paddling and lake access</Link>, camp slip-ons for bathhouse trips, a warm beanie, and extra dry wool socks.
      </>
    ),
  },
  {
    category: 'Camp Kitchen & Safe Food Storage',
    summary: 'Simple meals with wildlife-safe overnight cleanup.',
    details: (
      <>
        Pack a two-burner camp stove with fuel canisters, lighter/matches, a hard-sided cooler that fits inside your vehicle trunk, refillable water jugs, cookware, biodegradable dish soap, and heavy-duty trash bags—and see our{' '}
        <Link href="/guides/family-pet-friendly-accessible-maine-camping-guide" className={L}>family and pet-friendly Maine camping guide</Link>{' '}
        for kid- and dog-ready meal prep tips.
      </>
    ),
  },
  {
    category: 'Lighting, Safety & Campsite Comfort',
    summary: 'Small essentials that make your first night effortless.',
    details: (
      <>
        Include one headlamp per person with spare batteries, a warm camp lantern, a stocked first-aid kit, insect repellent, sunscreen, folding camp chairs, a microfiber towel for{' '}
        <Link href="/experiences/categories/swimming-and-beaches" className={L}>freshwater swimming beaches</Link>, and a small whisk broom for pine needles.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Should first-time tent campers in Maine pick a wooded site or a lakeside site?',
    a: 'Wooded sites are usually the easiest choice for first-time campers because tall pines block wind, keep tents cooler in the afternoon, and add privacy. Lakeside or riverfront pads offer open breezes and quick water access, though they feel cooler at night and need sturdy rainfly staking.',
    rich: (
      <>
        Wooded sites are usually the easiest choice for first-time campers because tall pines block wind, keep tents cooler in the afternoon, and add privacy. Browse{' '}
        <Link href="/states/maine" className={L}>Maine recreation areas</Link>{' '}
        to compare shaded pine pads with riverfront sites.
      </>
    ),
  },
  {
    q: 'How cold does it get at night when tent camping in Maine during summer?',
    a: 'Inland Maine river valleys and wooded campgrounds regularly drop into the low 50s or upper 40s overnight even in July and August, and into the 30s or 40s in May, June, and September. An insulated sleeping pad and a 30°F–40°F sleeping bag keep you comfortable.',
    rich: (
      <>
        Inland Maine river valleys and wooded campgrounds regularly drop into the low 50s or upper 40s overnight even in July and August, and into the 30s or 40s in shoulder months—see seasonal temperature notes in our{' '}
        <Link href="/campground-planning-guide" className={L}>7-state campground planning guide</Link>.
      </>
    ),
  },
  {
    q: 'Can I bring firewood from home for my Maine tent camping trip?',
    a: 'No. Maine enforces a strict out-of-state firewood ban to prevent invasive forest pests like the emerald ash borer from spreading. Buy certified local or heat-treated firewood at the campground office or a local Maine vendor upon arrival.',
    rich: (
      <>
        No. Maine enforces a strict out-of-state firewood ban to prevent invasive forest pests from spreading. Buy certified local or heat-treated firewood at the registration office at{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        or a local Maine vendor upon arrival.
      </>
    ),
  },
  {
    q: 'Where should I store food and coolers while tent camping in Maine?',
    a: 'Store all coolers, snacks, cooking gear, and scented items (including toothpaste and lotions) locked inside your vehicle trunk overnight and whenever you leave your campsite. Never keep food inside your tent.',
    rich: (
      <>
        Store all coolers, snacks, cooking gear, and scented items locked inside your vehicle trunk overnight and whenever you leave camp. Read our{' '}
        <Link href="/guides/maine-trail-hiking-wildlife-safety-guide" className={L}>Maine wildlife safety guide</Link>{' '}
        for full food-storage protocols.
      </>
    ),
  },
  {
    q: 'What are the check-in times and quiet hours at BA Services Maine campgrounds?',
    a: 'At Canal Bridge Campground in Fryeburg, Maine, check-in starts at 2:00 PM, check-out is at 12:00 PM, and quiet hours run nightly from 10:00 PM to 7:00 AM. The seasonal registration office is open daily from 7:00 AM to 9:00 PM.',
    rich: (
      <>
        At{' '}
        <Link href="/experiences/canal-bridge" className={L}>Canal Bridge Campground</Link>{' '}
        in Fryeburg, Maine, check-in starts at 2:00 PM, check-out is at 12:00 PM, and quiet hours run nightly from 10:00 PM to 7:00 AM.
      </>
    ),
  },
  {
    q: 'Do I need to reserve a Maine tent site in advance?',
    a: 'Yes, reserving ahead is strongly recommended for summer weekends and holidays, especially for shaded Saco River sites at Canal Bridge Campground. You can browse availability online or call BA Services at (207) 307-7903 for site guidance.',
    rich: (
      <>
        Yes, reserving ahead is strongly recommended for summer weekends and holidays—see our{' '}
        <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={L}>peak-season reservation timing guide</Link>{' '}
        or <Link href="/contact" className={L}>contact our team</Link> for site guidance.
      </>
    ),
  },
]

export default function FirstTimeTentCampingMaineGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="First-Time Tent Camping in Maine Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/canal-bridge/site-1.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/canal-bridge/site-1.jpg`,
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
            src: '/images/canal-bridge/site-1.jpg',
            alt: 'Level shaded tent campsite under tall Maine pines at Canal Bridge Campground in Fryeburg',
          }}
          eyebrow="Maine Tent Camping Guide"
          title="First-Time Tent Camping in Maine: Site Selection & Gear Checklist"
          subhead="Everything first-time tent campers need to pick the right Maine pad, layer for river-valley weather, follow campfire etiquette, and pack without overthinking."
          subline="Wooded vs. lakeside sites, Maine layering, food storage, quiet hours, and a step-by-step gear checklist."
          booking={{
            title: 'Plan Your First Maine Stay',
            text: 'Explore shaded Saco River tent sites at Canal Bridge Campground and BA Services recreation areas.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Experiences', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Proof & Quick Facts */}
        <IntroFacts
          eyebrowRule
          eyebrow="Before You Pitch Your Tent"
          heading="Simple Preparation Turns Your First Maine Weekend Into a Tradition"
          lead="Maine rewards campers who pack for cool evenings, choose a level pad with good drainage, and keep a tidy camp. Arrive before dusk so you can set up unhurriedly and enjoy the campfire."
          phonePhoto={{
            src: '/images/canal-bridge/site-12.jpg',
            alt: 'Level wooded tent pad under tall Maine pines at Canal Bridge Campground',
          }}
          phoneFold
          facts={[
            { key: 'checkin', value: '2 PM / 12 PM', label: 'Check-In & Check-Out' },
            { key: 'quiet', value: '10 PM – 7 AM', label: 'Nightly Quiet Hours' },
            { key: 'firewood', value: 'Local Only', label: 'Maine Firewood Rule' },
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

        {/* Band 3: Step-by-Step Site Selection & Camp Essentials */}
        <section id="site-selection-and-etiquette" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/entrance.jpg',
                alt: 'Wooded campground entrance at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Step-by-Step Essentials" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Site Selection, Layering, Campfire Etiquette &amp; Food Storage</h2>
            </div>
            <ShowAllList total={tentCampingSteps.length} visible={2} noun="essentials">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {tentCampingSteps.map((item) => (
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

        {/* Visual Proof: Maine Recreation Areas & Campgrounds */}
        <section id="maine-recreation-areas" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Camp"
              heading="Maine Recreation Areas &amp; Beginner-Friendly Campgrounds"
              intro={<>Start at a well-maintained campground with level tent pads, clean bathhouses, and on-site hosts who know the local rivers and trails. <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Canal Bridge Campground</Link> is our Maine example.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={featuredMaineAreas} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Experiences', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Maine Parks Hub', url: '/states/maine', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Complete Gear Checklist */}
        <section id="maine-tent-gear-checklist" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/site-18.jpg',
                alt: 'Shaded tent site with fire ring at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Gear Checklist"
              heading="First-Time Maine Tent Camping Gear Checklist"
              intro="Use this four-part checklist to pack everything you need for a warm, dry, and stress-free weekend—without filling your trunk with gear you never touch."
            />
            <ShowAllList total={gearChecklistSections.length} visible={2} noun="gear lists">
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {gearChecklistSections.map((item) => (
                  <div key={item.category} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.category}</h3>
                    <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                    <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Local Specifics & AI-Ready FAQs */}
        <section id="tent-camping-maine-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/beach-1.jpg',
                alt: 'Sandy Saco River bank at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Local Answers" rule className="mb-4" />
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
                Ready to pick your dates or compare activities? <Link href="/experiences/categories" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Browse activity categories</Link> or <Link href="/states/maine" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">visit the Maine recreation hub</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Band 5: Closing CTA */}
        <ClosingCta
          photo={{
            src: '/images/canal-bridge/beach-2.jpg',
            alt: 'Calm Saco River shoreline and sandy beach at Canal Bridge Campground in Fryeburg, Maine',
          }}
          heading="Ready to Reserve Your First Maine Tent Site?"
          text="Book a shaded Saco River pad at Canal Bridge Campground, explore all BA Services recreation areas, or call our team for site-selection advice."
          primary={{ label: 'Explore Experiences', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse Categories', url: '/experiences/categories', kind: 'internal' }}
          availability={{ place: 'BA Services Maine parks', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services Maine parks"
          siblings={[
            { label: 'Canal Bridge (ME)', href: '/experiences/canal-bridge' },
            { label: 'Maine Parks Hub', href: '/states/maine' },
            { label: 'All Campgrounds', href: '/experiences/categories/campground-rentals' },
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
