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

const PAGE_PATH = '/guides/maine-trail-hiking-wildlife-safety-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Trail, Hiking & Wildlife Safety Guide | BA Services'
const DESCRIPTION =
  'Prepare for Maine trails with BA Services: seasonal trail etiquette, Leave No Trace, moose, bear and tick awareness, water and weather prep, and parks.'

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

const safetyPillars = [
  {
    step: '01',
    title: 'Seasonal Trail Etiquette',
    description:
      'Yield to uphill hikers, announce yourself clearly before passing on narrow woodland paths, and respect spring mud-season closures so soft, saturated trails do not erode.',
  },
  {
    step: '02',
    title: 'Leave No Trace Principles',
    description:
      'Stay on durable blazed treads, pack out every food wrapper and orange peel, keep pets leashed on trail corridors, and leave rocks, plants, and historic trail markers undisturbed.',
  },
  {
    step: '03',
    title: 'Moose, Bear & Tick Awareness',
    description:
      'Give moose and black bears generous space, store food in locked vehicles or bear-safe containers at camp, and check clothing, ankles, and pets for deer ticks after every hike.',
  },
  {
    step: '04',
    title: 'Water & Weather Preparation',
    description:
      'Carry at least two liters of drinking water plus a backup filter, pack a windproof rain shell and headlamp even on sunny mornings, and check ridge forecasts before stepping onto the trail.',
  },
]

const trailHighlights = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: 'Western Maine basecamp near White Mountain foothills',
    body: 'Set along the Saco River in Fryeburg with 36 wooded campsites, 5 tent sites, a bathhouse, and quick access to Western Maine forest trails and river corridors.',
    photo: {
      src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg',
      alt: 'Wooded entrance and pine forest trailhead setting at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'hiking-category',
    title: 'Hiking & Forest Trail Parks',
    meta: '800+ miles of trails across BA Services parks',
    body: 'Browse BA Services recreation areas with wooded loops, lakeside footpaths, canyon overlooks, and trailhead camping across seven states.',
    photo: {
      src: '/images/bankhead-bicycle-trail-summer.jpg',
      alt: 'Shaded summer forest trail winding through tall trees at a BA Services recreation area',
    },
    href: '/experiences/categories/hiking',
    linkLabel: 'Browse Hiking Parks',
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park Trails',
    meta: 'New England woodland loops & Watchaug Pond',
    body: 'Explore shaded New England forest paths and pondside trails alongside 755 wooded campsites, kayak access, and a clean bathhouse.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Wooded New England forest setting and trailside pines at Burlingame State Park',
    },
    href: '/experiences/burlingame-state-park',
    linkLabel: 'View Burlingame State Park',
  },
  {
    key: 'meramec',
    title: 'Meramec State Park Trails',
    meta: 'Bluff overlooks, river valleys & 13+ miles of trails',
    body: 'Hike wooded bluff ridges, limestone hollows, and river-valley loops with trailhead parking, cabins, and full-service campground access.',
    photo: {
      src: '/images/Meramec-State-Park-Overview-Image.jpg',
      alt: 'Forested river valley and wooded hiking ridges at Meramec State Park',
    },
    href: '/experiences/meramec-state-park',
    linkLabel: 'View Meramec State Park',
  },
  {
    key: 'washington',
    title: 'Washington State Park',
    meta: 'Woodland trails, river bluffs & historic petroglyphs',
    body: 'Walk scenic Ozark hardwood trails linking shaded creek crossings, stone overlooks, and quiet wooded campsites.',
    photo: {
      src: '/images/Washington-State-Park-1.png',
      alt: 'Tree-lined forest trail corridor and shaded woodland canopy at Washington State Park',
    },
    href: '/experiences/washington-state-park',
    linkLabel: 'View Washington State Park',
  },
  {
    key: 'corinth',
    title: 'Corinth Recreation Area',
    meta: 'National forest trails & lakeside camping',
    body: 'Pair morning hikes through Bankhead National Forest with afternoon swimming, lakeside picnicking, and paved RV or tent sites.',
    photo: {
      src: '/images/Corinth-Camp-2048x1365.jpg',
      alt: 'Shaded wooded campground and forest trail access at Corinth Recreation Area',
    },
    href: '/experiences/corinth-recreation-area',
    linkLabel: 'View Corinth Recreation Area',
  },
]

const fieldProtocols = [
  {
    topic: 'Moose & Black Bear Encounter Protocols',
    summary: 'Distance, calm movement, and clean campsites prevent nearly every wildlife conflict.',
    details:
      'Moose are most active at dawn, dusk, and during the autumn rut—stay at least 150 feet away, never step between a cow and her calf, and back away slowly if ears pin back. For black bears, hike in small groups, speak up near loud streams, keep dogs leashed, and store all coolers, cookware, and scented toiletries inside locked vehicles overnight.',
  },
  {
    topic: 'Deer Tick & Blackfly Protection in Maine',
    summary: 'Simple prevention keeps spring through late-fall hikes comfortable and safe.',
    details:
      'Wear light-colored long pants tucked into socks on brushy trails, use EPA-registered repellent (DEET, picaridin, or permethrin-treated gear), and stay centered on the cleared tread. Perform a thorough tick check at the trailhead and again after showering, paying close attention to knees, waistlines, hairline, and pets.',
  },
  {
    topic: 'Hydration, Electrolytes & Stream Water Safety',
    summary: 'Never drink untreated pond, river, or spring water—even in remote Maine woods.',
    details:
      'Pack at least 0.5 liters of water per hour of moderate hiking and carry electrolytes on humid July and August days. If you refill from a backcountry brook or lake, always treat water with a 0.1-micron hollow-fiber filter, chemical treatment tablets, or a full one-minute rolling boil.',
  },
  {
    topic: 'Rapid Maine Weather, Footwear & Daylight',
    summary: 'Coastal fog, afternoon thunderstorms, and cool evenings arrive faster than expected.',
    details:
      'Layer with moisture-wicking synthetics or merino wool rather than cotton, bring a lightweight waterproof shell, and pack a headlamp with spare batteries even on short afternoon loops. Share your route and expected return time with someone at camp or home before losing cell service.',
  },
]

const guideFaqs = [
  {
    q: 'What should I do if I see a moose on a Maine hiking trail?',
    a: 'Stop immediately, give the moose at least 150 feet of space, and keep a sturdy tree or boulder between you if possible. Never approach for a photo, never get between a cow and her calf, and back away slowly if the animal lays its ears back or raises its hackles.',
  },
  {
    q: 'When is mud season in Maine, and why do trails close?',
    a: 'Maine mud season typically runs from mid-April through late May as snowmelt saturates soil at higher elevations. Hikers are asked to avoid muddy high-elevation trails during thaw periods and choose low-elevation gravel paths, coastal walks, or riverfront parks instead so root systems and treads do not erode.',
  },
  {
    q: 'How should I store food at a Maine campground to avoid black bears?',
    a: 'Never leave coolers, trash bags, pet food, or scented toiletries unattended on picnic tables or inside tents. Store all food and scented items inside a locked hard-sided vehicle or designated bear-resistant container, and dispose of trash in park receptacles before dark.',
  },
  {
    q: 'How can I prevent tick bites while hiking in Maine?',
    a: 'Stay in the center of cleared trails, wear light-colored long pants and closed-toe shoes, apply EPA-registered repellent or wear permethrin-treated clothing, and do a full-body tick check (including gear and dogs) immediately after leaving the trail.',
  },
  {
    q: 'Which BA Services parks offer camping near Maine trails and outdoor recreation?',
    a: 'Canal Bridge Campground in Fryeburg, Maine puts you on the Saco River near Western Maine trails and White Mountain foothills with 36 wooded campsites and 5 tent sites. You can also browse our Hiking category to compare trail-ready BA Services parks across seven states.',
  },
]

export default function MaineTrailHikingWildlifeSafetyGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Trail, Hiking & Wildlife Safety Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/Canal-Bridge-Entrance-1-2048x1365.jpg"
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Hiking', url: '/experiences/categories/hiking' },
        ]}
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
            alt: 'Sunlit Maine pine forest and trailhead corridor at Canal Bridge Campground in Fryeburg, Maine',
          }}
          eyebrow="Maine Trail & Wildlife Guide"
          title="Maine Trail, Hiking & Wildlife Safety Guide"
          subhead="Hike Maine public lands and BA Services recreation areas with confidence—seasonal trail etiquette, Leave No Trace, moose, black bear and tick awareness, and water and weather preparation."
          subline="Headquartered in Bangor, Maine and operating maintained campgrounds, trails, and public recreation areas across seven states."
          booking={{
            title: 'Plan Your Trail Basecamp',
            text: 'Explore BA Services recreation areas and trailhead campgrounds, or reserve a wooded Maine campsite online.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Parks & Trails', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe & Maine Public Lands */}
        <IntroFacts
          eyebrowRule
          eyebrow="Maine Public Lands & Trails"
          heading="Smart Preparation Turns Every Woodland Hike into a Better Day Outside"
          lead="From Western Maine river valleys near Fryeburg to forest loops across our seven-state park network, trails reward hikers who respect seasonal conditions, give wildlife room, and pack for shifting New England weather."
          facts={[
            { key: 'trails', value: '800+ Miles', label: 'Trails Across BA Parks' },
            { key: 'states', value: '7 States', label: 'Operated from Bangor, ME' },
            { key: 'maine', value: '36 Sites', label: 'Canal Bridge (Fryeburg, ME)' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Browse Hiking Parks', url: '/experiences/categories/hiking', kind: 'internal' }}
            secondary={[
              { label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal', style: 'link' },
              { label: 'Explore All Experiences', url: '/experiences', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Band 3: Peak Interest & Concrete Mechanism */}
        <section id="trail-safety-essentials" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Four Trail Pillars" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Seasonal Trail Etiquette, Leave No Trace &amp; Wildlife Safety</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {safetyPillars.map((item) => (
                <div key={item.step} className="rounded-xl border border-lake-line bg-white p-6">
                  <span className="font-mono text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                  <h3 className="mt-2 font-lake-serif text-[21px] leading-snug text-lake-ink">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-lake-mute">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4: Featured BA-Managed Trail & Forest Parks */}
        <section id="featured-trail-parks" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Hike & Camp"
              heading="Maine Public Lands &amp; BA Services Trail-Ready Parks"
              intro="Start from our Saco River basecamp in Fryeburg, Maine or explore forested trails and campgrounds managed by BA Services across the country."
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" items={trailHighlights} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Recreation Areas', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Maine Parks Hub', url: '/states/maine', kind: 'internal', style: 'link' },
                { label: 'Maine Seasonal & Day-Use Guide', url: '/guides/maine-recreation-seasonal-access-day-use-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Band 5: Deep Specifics — Wildlife, Ticks, Water & Weather */}
        <section id="wildlife-water-weather-prep" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Field Readiness"
              heading="Moose, Bear &amp; Tick Awareness, Water &amp; Weather Prep"
              intro="Practical habits every Maine hiker and camper should follow before stepping onto a forest trail or setting up camp."
            />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {fieldProtocols.map((item) => (
                <div key={item.topic} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                  <h3 className="font-lake-serif text-[23px] text-lake-ink">{item.topic}</h3>
                  <p className="mt-2 text-[15px] font-medium text-lake-spruce">{item.summary}</p>
                  <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">{item.details}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 6: Authority & AI-Ready FAQs */}
        <section id="trail-wildlife-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div className="divide-y divide-lake-line border-t border-b border-lake-line">
                {guideFaqs.map((item) => (
                  <div key={item.q} className="py-6">
                    <h3 className="font-lake-serif text-[21px] text-lake-ink">{item.q}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-sm text-lake-mute">
                Continue planning your Maine trip:{' '}
                <Link
                  href="/experiences/categories/hiking"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  hiking parks
                </Link>
                ,{' '}
                <Link
                  href="/experiences/canal-bridge"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  Canal Bridge Campground in Fryeburg, Maine
                </Link>
                ,{' '}
                <Link
                  href="/states/maine"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  Maine recreation hub
                </Link>
                ,{' '}
                <Link
                  href="/experiences"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  all BA Services recreation areas
                </Link>
                , or{' '}
                <Link
                  href="/campgrounds"
                  className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink"
                >
                  all campgrounds
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Band 7: Inspire Frictionless Action */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Sunlit New England forest trail and wooded campground managed by BA Services',
          }}
          heading="Ready to Hit the Trail from a BA Services Basecamp?"
          text="Explore BA Services recreation areas and trailhead campgrounds, or book a wooded Saco River site at Canal Bridge Campground in Fryeburg, Maine."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Browse Hiking Parks', url: '/experiences/categories/hiking', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Parks & Trails', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
