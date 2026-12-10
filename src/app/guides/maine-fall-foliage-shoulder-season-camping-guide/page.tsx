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

const PAGE_PATH = '/guides/maine-fall-foliage-shoulder-season-camping-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Maine Fall Foliage & Shoulder-Season Guide | BA Services'
const DESCRIPTION =
  'Plan Maine fall foliage and September-October camping with regional peak color windows, cold-night gear checklists, closing dates, and BA Services parks.'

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

const foliageRegions = [
  {
    region: 'Northern Maine (Aroostook & North Woods)',
    peakWindow: 'Late September to early October',
    overnightLows: '30s to low 40s F',
    bestFocus: 'Early maple and birch color, wide-open forest roads, and crisp frost mornings.',
  },
  {
    region: 'Western Mountains & Foothills (Fryeburg & Saco Valley)',
    peakWindow: 'Early to mid-October',
    overnightLows: 'Mid-30s to mid-40s F',
    bestFocus: 'Mountain ridge views, river-valley reflections, and wooded basecamps like Canal Bridge.',
  },
  {
    region: 'Central & Midcoast Maine',
    peakWindow: 'Mid-October',
    overnightLows: 'Low to upper 40s F',
    bestFocus: 'Lakefront color, quieter midweek trails, and mild afternoon paddling.',
  },
  {
    region: 'Coastal & Southern Maine',
    peakWindow: 'Mid- to late October',
    overnightLows: 'Upper 30s to upper 40s F',
    bestFocus: 'Extended oak and beech color, ocean air, and the latest autumn camping window.',
  },
]

const coldNightGear = [
  {
    category: 'Sleep System',
    essential: '20 F to 30 F rated sleeping bag + insulated pad (R-value 4.0+)',
    whyItMatters: 'Cold ground pulls heat faster than night air; an insulated pad prevents overnight chills.',
  },
  {
    category: 'Camp Layers',
    essential: 'Merino or synthetic base layers, fleece mid-layer, windproof shell, warm beanie',
    whyItMatters: 'Skip cotton at camp—wicking layers keep you dry when evening dew settles in.',
  },
  {
    category: 'Lighting & Power',
    essential: 'Headlamp with spare batteries + insulated power bank',
    whyItMatters: 'Sunset arrives before 6:00 PM in October, and cold air drains lithium batteries faster.',
  },
  {
    category: 'Shelter & Kitchen',
    essential: 'Full-coverage rainfly, dry firewood sourced locally, thermos for hot drinks',
    whyItMatters: 'Morning condensation and chilly breezes are easy to manage with tight stakes and warm meals.',
  },
]

const shoulderSeasonPillars = [
  {
    step: '01',
    title: 'Regional Peak Color Windows',
    description:
      'Maine foliage rolls north to south over four to five weeks—starting in Northern Maine in late September, peaking in the Western Mountains in early to mid-October, and finishing along the Southern Coast in late October.',
  },
  {
    step: '02',
    title: 'Quieter Campgrounds & Trails',
    description:
      'After Labor Day, midweek campsites open up, blackflies and mosquitoes fade away, and daytime highs in the 50s and 60s make hiking, paddling, and scenic drives far more comfortable than peak summer.',
  },
  {
    step: '03',
    title: 'Cold-Night Sleep Systems',
    description:
      'September and October nights in Maine regularly dip into the 30s and 40s. Pair an R-4+ sleeping pad with a 20-to-30-degree bag, change into dry base layers before bed, and vent your tent slightly to limit condensation.',
  },
  {
    step: '04',
    title: 'Closing Dates & Reservations',
    description:
      'Many northern and mountain campgrounds close for the season between Columbus Day / Indigenous Peoples Day and late October. Confirm park closing dates, water-hookup shutoffs, and firewood rules before you depart.',
  },
]

const featuredParks = [
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground (Fryeburg, ME)',
    meta: 'Western Maine foothills & Saco River corridor',
    body: 'Base yourself in Fryeburg with 36 wooded campsites, 5 tent sites, and Saco River frontage framed by White Mountain autumn views.',
    photo: {
      src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg',
      alt: 'Wooded entrance and pine forest corridor at Canal Bridge Campground in Fryeburg, Maine',
    },
    href: '/experiences/canal-bridge',
    linkLabel: 'View Canal Bridge',
  },
  {
    key: 'scenic-drives',
    title: 'Scenic Drives & Autumn Byways',
    meta: 'Forest corridors & overlook loops across BA parks',
    body: 'Browse BA Services recreation areas known for scenic drives, ridge overlooks, and lakeside foliage routes.',
    photo: {
      src: '/images/bankhead-bicycle-trail-summer.jpg',
      alt: 'Tree-lined forest corridor and scenic recreation area managed by BA Services',
    },
    href: '/experiences/categories/scenic-drives',
    linkLabel: 'Browse Scenic Drives',
  },
  {
    key: 'campground-rentals',
    title: 'Campground Rentals & Wooded Sites',
    meta: 'Tent, RV & group camping across seven states',
    body: 'Compare maintained campgrounds operated by BA Services for shoulder-season weekends and quieter midweek stays.',
    photo: {
      src: '/images/Burlingame1-2048x1365.jpg',
      alt: 'Wooded New England campground and pine canopy at Burlingame State Park',
    },
    href: '/experiences/categories/campground-rentals',
    linkLabel: 'Browse Campgrounds',
  },
]

const guideFaqs = [
  {
    q: 'When is peak fall foliage for camping in Maine?',
    a: 'Northern Maine typically peaks from late September into early October, the Western Mountains and Fryeburg area peak in early to mid-October, and Central and Coastal Maine reach peak color from mid- to late October.',
  },
  {
    q: 'What sleeping bag rating do I need for September and October camping in Maine?',
    a: 'A 20 F to 30 F sleeping bag paired with an insulated sleeping pad (R-value 4.0 or higher) is recommended for Maine shoulder-season camping, since overnight temperatures in the mountains and river valleys regularly drop into the 30s and 40s.',
  },
  {
    q: 'When do Maine campgrounds typically close for the season?',
    a: 'Many seasonal campgrounds in Maine close between mid-October (around Indigenous Peoples Day / Columbus Day weekend) and late October before hard freezes arrive. Always check the specific park page and reservation calendar before booking.',
  },
  {
    q: 'Is September or October better for avoiding crowds in Maine campgrounds?',
    a: 'Both months are noticeably quieter than July and August, especially Sunday through Thursday. Mid-September offers warmer nights and wide-open trails, while early to mid-October brings peak foliage—book weekends early for prime leaf-peeping dates.',
  },
  {
    q: 'Which BA Services campground is best for Maine fall foliage?',
    a: 'Canal Bridge Campground in Fryeburg, Maine sits along the Saco River near the White Mountain foothills with 36 wooded campsites and 5 tent sites, making it an ideal basecamp for Western Maine foliage drives and autumn paddling.',
  },
]

export default function MaineFallFoliageShoulderSeasonCampingGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Maine Fall Foliage & Shoulder-Season Camping Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/Canal-Bridge-Entrance-1-2048x1365.jpg"
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Campground Rentals', url: '/experiences/categories/campground-rentals' },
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
            alt: 'Wooded entrance and pine forest corridor at Canal Bridge Campground in Fryeburg, Maine',
          }}
          eyebrow="September–October Camping Guide"
          title="Maine Fall Foliage & Shoulder-Season Camping Guide"
          subhead="Catch peak autumn color across Northern, Western, and Coastal Maine with quieter campgrounds, cold-night sleep systems, and clear seasonal closing-date planning."
          subline="Headquartered in Bangor, Maine and operating maintained campgrounds and public recreation areas across seven states."
          booking={{
            title: 'Plan Your Autumn Basecamp',
            text: 'Explore BA Services recreation areas and wooded Maine campsites, or check online availability for your fall dates.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Awe & Planning Matrix */}
        <IntroFacts
          eyebrowRule
          eyebrow="Maine Autumn Planning"
          heading="Crisp Air, Bug-Free Evenings & Four Weeks of Peak Color"
          lead="Shoulder-season camping in September and October trades summer crowds and humidity for quiet wooded loops, clear mountain views, and glowing maples along Maine rivers and lakes."
          phonePhoto={{
            src: '/images/long-lake/fall-foliage.jpg',
            alt: 'Autumn foliage reflecting over northern lake waters at Long Lake Outdoor Center',
          }}
          phoneFold
          facts={[
            { key: 'window', value: 'Sept – Oct', label: 'Prime Shoulder Season' },
            { key: 'maine', value: '36 Sites', label: 'Canal Bridge (Fryeburg, ME)' },
            { key: 'states', value: '7 States', label: 'Operated from Bangor, ME' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[
              { label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal', style: 'link' },
              { label: 'Maine Parks Hub', url: '/states/maine', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        {/* Regional Foliage Timing & Chilly-Night Gear Checklist Tables */}
        <section id="foliage-timing-and-gear-matrix" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/fall-aerial.jpg',
                alt: 'Aerial autumn canopy surrounding lakeside campsites at Long Lake Outdoor Center',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Planning Matrix"
              heading="Maine Regional Foliage Timing &amp; Cold-Night Gear Checklist"
              intro={<>Use these two reference tables to match your travel dates to peak regional color and pack properly for frosty Maine mornings, then check the <Link href="/states/maine" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Maine parks hub</Link> for where to stay.</>}
            />

            <div className="mt-10 space-y-12">
              <div>
                <h3 className="font-lake-serif text-[23px] text-lake-ink mb-4">Regional Peak Foliage Windows</h3>
                <div className="overflow-x-auto rounded-xl border border-lake-line bg-white">
                  <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-lake-line bg-lake-tint/60 text-lake-ink">
                        <th className="px-5 py-3.5 font-semibold">Maine Region</th>
                        <th className="px-5 py-3.5 font-semibold">Typical Peak Window</th>
                        <th className="px-5 py-3.5 font-semibold">Overnight Lows</th>
                        <th className="px-5 py-3.5 font-semibold">What to Expect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-lake-line text-lake-mute">
                      {foliageRegions.map((row) => (
                        <tr key={row.region}>
                          <td className="px-5 py-4 font-medium text-lake-ink">{row.region}</td>
                          <td className="px-5 py-4">{row.peakWindow}</td>
                          <td className="px-5 py-4">{row.overnightLows}</td>
                          <td className="px-5 py-4">{row.bestFocus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <PhoneLeadPhoto
                  photo={{
                    src: '/images/canal-bridge/site-18.jpg',
                    alt: 'Quiet wooded campsite at Canal Bridge Campground in Fryeburg, Maine',
                  }}
                />
                <h3 className="font-lake-serif text-[23px] text-lake-ink mb-4">Chilly-Night Camping Gear Checklist</h3>
                <div className="overflow-x-auto rounded-xl border border-lake-line bg-white">
                  <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-lake-line bg-lake-tint/60 text-lake-ink">
                        <th className="px-5 py-3.5 font-semibold">Category</th>
                        <th className="px-5 py-3.5 font-semibold">Shoulder-Season Essential</th>
                        <th className="px-5 py-3.5 font-semibold">Why It Matters</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-lake-line text-lake-mute">
                      {coldNightGear.map((row) => (
                        <tr key={row.category}>
                          <td className="px-5 py-4 font-medium text-lake-ink">{row.category}</td>
                          <td className="px-5 py-4">{row.essential}</td>
                          <td className="px-5 py-4">{row.whyItMatters}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 3: Peak Interest & Mechanism */}
        <section id="shoulder-season-essentials" className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/monongahela/scenic-drive.jpg',
                alt: 'Forested autumn scenic drive corridor across public mountain lands',
              }}
            />
            <div className="max-w-2xl mb-10">
              <Eyebrow label="Four Fall Essentials" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink`}>Timing, Quieter Parks, Warm Sleep &amp; Closing Dates</h2>
            </div>
            <ShowAllList total={shoulderSeasonPillars.length} visible={2} noun="essentials">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {shoulderSeasonPillars.map((item) => (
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

        {/* Band 4: Featured BA Services Recreation Areas */}
        <section id="featured-fall-parks" className={`py-14 md:py-24 ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where to Camp This Fall"
              heading="BA Services Recreation Areas for Autumn Stays"
              intro={<>Start at <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Canal Bridge Campground</Link> in Fryeburg, Maine or filter autumn-ready parks across our <Link href="/experiences/categories" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">experience categories</Link>.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" phoneSwipe items={featuredParks} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Recreation Areas', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Maine Seasonal & Day-Use Guide', url: '/guides/maine-recreation-seasonal-access-day-use-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        {/* Band 5: Authority & AI-Ready FAQs */}
        <section id="fall-foliage-faq" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/beach-2.jpg',
                alt: 'Saco River shoreline framed by autumn pines at Canal Bridge Campground',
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
                Continue planning your Maine autumn stay at <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Canal Bridge Campground in Fryeburg, Maine</Link>, or browse <Link href="/experiences/categories/scenic-drives" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">scenic drives</Link> across our network.
              </p>
            </div>
          </div>
        </section>

        {/* Band 6: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/Burlingame1-2048x1365.jpg',
            alt: 'Wooded New England campground and pine canopy managed by BA Services',
          }}
          heading="Ready to Plan Your Maine Fall Camping Trip?"
          text="Explore BA Services recreation areas or reserve a wooded Saco River campsite at Canal Bridge Campground in Fryeburg, Maine."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
