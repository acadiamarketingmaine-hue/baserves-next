import type { Metadata } from 'next'
import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { PARK_STATE_HUB } from '@/content/related-parks'
import { ORIGIN, recreationArea, faq } from '@/lib/schema'
import { PARK_FAQS } from '@/content/park-faqs'
import { getPropertyContent } from '@/content'
import NoticeBanner from '@/content/NoticeBanner'
import {
  CardRow,
  ClosingCta,
  RelatedParksBand,
  Gallery,
  Hero,
  IntroFacts,
  LakesideShell,
  ParkStateBreadcrumb,
  OfficialDisclosure,
  SectionActions,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  eyebrow as eyebrowClass,
  frame,
  h3,
  mapsUrl,
  ParkFaqBand,
} from '@/components/property/lakeside'
import Arrow from '@/components/property/lakeside/Arrow'
import { TerrainDivider, TopographicOverlay } from '@/components/property/microsite/TerrainDivider'
import HeroParkStamp from '@/components/property/microsite/HeroParkStamp'
import HeroBookingDock from '@/components/property/microsite/HeroBookingDock'
import ActivityCategoryLinks from '@/components/pages/experiences/ActivityCategoryLinks'
import FareHarborEmbed from '@/components/FareHarborEmbed'
import { FAREHARBOR } from '@/data/fareharbor'
import { siblingsFor } from '@/data/experience-links'

const SLUG = 'washington-state-park'

// Matches the Washington State Park entry in src/components/PropertyMap.tsx —
// the only place this property's coordinates are published. Never invent a pair.
const COORDS = { lat: 38.09, lng: -90.68 }

/**
 * This page reads the content layer, so it must not be frozen at build time:
 * once a camp publishes an edit, a page that only changes when somebody
 * deploys is a page the editor cannot reach. Five minutes is the floor — the
 * publish webhook (POST /api/revalidate) drops this slug's cache tag and makes
 * a change visible in seconds, and this is what happens when that webhook does
 * not arrive. Kept as a literal because Next.js reads it statically; the same
 * number is CONTENT_POLICY.revalidateSeconds.
 */
export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPropertyContent(SLUG)
  return {
    title: content?.seo.title ? { absolute: content?.seo.title } : undefined,
    description: content?.seo.description,
    alternates: { canonical: '/washington-state-park' },
    openGraph: og('/washington-state-park'),
  }
}

function PetroglyphArchEmblem() {
  return (
    <div data-ba-v2-only="" aria-hidden="true" className="mb-5 inline-flex items-center gap-3">
      <div className="flex h-14 w-14 items-center justify-center rounded-t-full border border-[#e2c25a]/65 bg-[#0f2918] shadow-inner">
        <svg viewBox="0 0 40 40" className="h-9 w-9 text-[#e2c25a]" fill="none" stroke="currentColor" strokeWidth={1.6}>
          <path d="M20 7v26" strokeLinecap="round" />
          <path d="M8 16c4.5 1.5 8 1.5 12 0 4 1.5 7.5 1.5 12 0" strokeLinecap="round" />
          <path d="M11 22c3.2 1.2 6 1.2 9 0 3 1.2 5.8 1.2 9 0" strokeLinecap="round" />
          <circle cx="20" cy="11" r="2.2" fill="#c9a227" stroke="none" />
          <path d="M15 31l5-4 5 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#e2c25a]">
          Ozark Archaeological Heritage
        </span>
        <span className="mt-0.5 block text-[12px] font-medium tracking-[0.06em] text-white/80">
          350+ Native American Carvings · 1,000+ Years Old
        </span>
      </div>
    </div>
  )
}

function TrailsHeaderArt() {
  return (
    <div
      data-ba-v2-only=""
      aria-hidden="true"
      className="ba-topo-surface relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#163822] p-5 text-white"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 border border-[#e2c25a]/50 bg-[#0f2918]/80 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
          Ozark Trailhead
        </span>
        <svg viewBox="0 0 28 28" className="h-6 w-6 text-[#c9a227]" fill="none" stroke="currentColor" strokeWidth={1.6}>
          <circle cx="14" cy="14" r="10" />
          <polygon points="14,7 16.5,14 14,21 11.5,14" fill="#c9a227" stroke="none" />
        </svg>
      </div>
      <svg viewBox="0 0 240 68" className="w-full text-[#e2c25a]" fill="none">
        <path
          d="M4 58 C32 54, 48 30, 76 34 C102 38, 122 14, 154 20 C184 26, 206 10, 236 16"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M4 58 C32 54, 48 30, 76 34 C102 38, 122 14, 154 20 C184 26, 206 10, 236 16 L236 66 L4 66 Z"
          fill="#c9a227"
          fillOpacity="0.16"
        />
        <circle cx="76" cy="34" r="3.5" fill="#faf7f0" stroke="#c9a227" strokeWidth="1.5" />
        <circle cx="154" cy="20" r="3.5" fill="#faf7f0" stroke="#c9a227" strokeWidth="1.5" />
        <circle cx="222" cy="14" r="4" fill="#c9a227" />
      </svg>
      <p className="ba-park-display text-[22px] leading-none text-white">9.7 Miles Along the Big River</p>
    </div>
  )
}

function BirdingHeaderArt() {
  return (
    <div
      data-ba-v2-only=""
      aria-hidden="true"
      className="ba-topo-surface relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#1b402a] p-5 text-white"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 border border-[#e2c25a]/50 bg-[#0f2918]/80 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#e2c25a]">
          Missouri Birding
        </span>
        <svg viewBox="0 0 28 28" className="h-6 w-6 text-[#c9a227]" fill="none" stroke="currentColor" strokeWidth={1.6}>
          <path d="M4 17c4-7 10-9 18-8-3 4-4 7-4 11-5-2-9-2-14-3z" />
          <path d="M22 9l3-1" strokeLinecap="round" />
        </svg>
      </div>
      <svg viewBox="0 0 240 68" className="w-full text-[#e2c25a]" fill="none" stroke="currentColor" strokeWidth={1.8}>
        <path d="M18 42 C32 28, 48 28, 60 38 C72 28, 88 28, 102 42" strokeLinecap="round" />
        <path d="M116 26 C126 16, 138 16, 146 24 C154 16, 166 16, 176 26" strokeLinecap="round" opacity="0.85" />
        <path d="M168 48 C178 39, 189 39, 198 46 C206 39, 216 39, 226 48" strokeLinecap="round" opacity="0.65" />
        <path d="M8 60 C66 52, 144 66, 232 54" stroke="#ffffff" strokeOpacity="0.25" strokeDasharray="4 4" />
      </svg>
      <p className="ba-park-display text-[22px] leading-none text-white">140 Recorded Bird Species</p>
    </div>
  )
}

function FishGuideIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#163822]" fill="none" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12c2.5-3.8 6.8-5.5 11.2-4.5 2.4.5 4.4 2 5.8 4.5-1.4 2.5-3.4 4-5.8 4.5-4.4 1-8.7-.7-11.2-4.5z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12L1 8.5M3 12L1 15.5" />
      <circle cx="15.5" cy="11.2" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

// The words and photos live in src/content/defaults/washington-state-park.ts.
// The layout is the Lakeside template (docs/ux-pass/kit-v2.md) enhanced with the
// v2 Grand Canyon + Yosemite Property Microsite theme (strictly gated under
// html[data-ba-v2="1"] so ?v=1 stays untouched and parity.cjs stays 0-loss).
export default async function WashingtonStateParkPage() {
  const stateHub = PARK_STATE_HUB[SLUG]
  const content = (await getPropertyContent(SLUG))!
  const lodgingItems = content.sections.lodging.items ?? []
  const cabinExterior = lodgingItems.find((i) => i.key === 'photo-exterior')!.photo!
  const cabinInterior = lodgingItems.find((i) => i.key === 'photo-interior')!.photo!
  const fishPDFs = content.sections.fishOfTheBigRiver.items ?? []
  const recreation = content.sections.recreation.items ?? []
  const pool = recreation.find((i) => i.key === 'pool')!
  const trails = recreation.find((i) => i.key === 'trails')!
  const birding = recreation.find((i) => i.key === 'birding')!
  const campStore = recreation.find((i) => i.key === 'camp-store')!
  const downloads = content.sections.downloads.items ?? []
  const scopeItems = content.sections.scopeOfServices.items ?? []
  const scopeBadge = scopeItems.find((i) => i.key === 'badge')
  const scopeOfWork = scopeItems.filter((c) => c.items)

  const recreationCards = [
    { key: pool.key, title: pool.title, body: pool.body, photo: pool.photo, badge: 'Summer Refreshment' },
    { key: trails.key, title: trails.title, body: trails.body, meta: trails.badge, art: 'trails' as const },
    { key: birding.key, title: birding.title, body: birding.body, meta: birding.badge, art: 'birding' as const },
    { key: campStore.key, title: campStore.title, body: campStore.body, photo: campStore.photo, badge: 'Supplies & Gear' },
  ]

  return (
    <main className="min-h-screen">
      <Navigation />
      <PageSchema
        crumbs={stateHub ? [{ name: 'States', url: '/states' }, { name: stateHub.name, url: stateHub.href }] : undefined}
        url="/washington-state-park"
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        mainEntity={`${ORIGIN}/washington-state-park#place`}
        spatialCoverage={`${ORIGIN}/washington-state-park#place`}
        nodes={[
          recreationArea({
            url: '/washington-state-park',
            name: content.name,
            description: content.seo.description,
            image: content.hero.src,
            geo: COORDS,
            stateAbbr: 'MO',
            campground: true,
            amenities: content.features,
          }),
          faq('/washington-state-park', PARK_FAQS['washington-state-park']),
        ]}
      />
      <NoticeBanner notices={content.notices} />

      <LakesideShell propertyMicrosite>
        <Hero
          breadcrumb={<ParkStateBreadcrumb slug={SLUG} parkName={content.name} />}
          photo={content.hero}
          eyebrow={content.locationLine}
          title={content.name}
          subline={content.tagline}
          booking={{
            title: content.sections.readyToVisit.heading ?? content.name,
            text: content.sections.readyToVisit.intro,
            cta: content.ctas.hero,
          }}
          stamp={
            <HeroParkStamp
              coords="38.09° N, 90.68° W"
              facts={['2,157 ACRES', '350+ ANCIENT PETROGLYPHS', '11 CABINS', 'BIG RIVER']}
            />
          }
          bottomDock={
            <HeroBookingDock
              heading="Plan Your Washington Stay"
              subline="De Soto, MO · Instant Confirmation"
              parkId="washingtonstateparkmo"
              ctaLabel="Check Availability"
              options={[
                {
                  id: 'all',
                  label: 'All Offerings',
                  href: FAREHARBOR.washingtonstateparkmo.all,
                  category: 'cabins',
                },
                {
                  id: 'cabins',
                  label: 'Historic Cabins',
                  href: FAREHARBOR.washingtonstateparkmo.cabins,
                  category: 'cabins',
                },
                {
                  id: 'float-pool',
                  label: 'Float Trips & Pool',
                  href: FAREHARBOR.washingtonstateparkmo.all,
                  category: 'river-floating',
                  itemId: 'fh-washingtonstateparkmo-444880',
                },
              ]}
            />
          }
        />

        <TerrainDivider variant="ozark-ridge" fill="#faf7f0" bg="#132b1d" />

        <IntroFacts
          id="overview"
          eyebrowRule
          heading={content.sections.about.heading}
          lead={content.summary}
          paragraphs={content.paragraphs}
          facts={content.stats}
        >
          <SectionActions
            className="mt-8 md:mt-10"
            primary={content.ctas.hero}
            secondary={[{ label: 'Get directions', url: mapsUrl(COORDS.lat, COORDS.lng), kind: 'external' }]}
          />
          <ActivityCategoryLinks features={content.features} className="mt-6" />
        </IntroFacts>

        <TerrainDivider variant="canyon-crest" fill="#163822" bg="#faf7f0" />

        {/* Ancient Petroglyphs: Yosemite topographic dark-spruce breakout spotlight in v2 */}
        <section
          id="petroglyphs"
          data-ba-wash-petroglyphs=""
          className={`relative overflow-hidden py-14 md:py-24 lg:py-[112px] ${bandTint} scroll-mt-32`}
        >
          <TopographicOverlay />
          <div className={`${frame} relative z-10`}>
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Yosemite asymmetric 28px breakout photo of stone CCC Thunderbird Lodge & carved petroglyph */}
              <div data-ba-v2-only="" className="lg:col-span-5">
                <figure className="relative">
                  <div className="ba-breakout-photo-tr relative aspect-[16/10] w-full max-w-[540px] border border-[#e2c25a]/35 bg-[#0f2918] lg:-mt-6">
                    <Image
                      src="/images/washington-thunderbird-lodge.png"
                      alt="Historic stone Thunderbird Lodge with carved petroglyph motif at Washington State Park"
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 520px, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#e2c25a]">
                    <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-[#c9a227]" />
                    <span>Thunderbird Lodge · Carved Petroglyph Chimney</span>
                  </figcaption>
                </figure>
              </div>

              <div className="lg:col-span-7">
                <PetroglyphArchEmblem />
                <SectionHeader
                  eyebrow={content.sections.petroglyphs.heading}
                  eyebrowRule
                  heading="More Than 350 Ancient Carvings"
                  intro={content.sections.petroglyphs.paragraphs?.[0]}
                  split={false}
                />
                <div data-ba-v2-only="" className="mt-6 flex flex-wrap items-center gap-4">
                  <a
                    href="#lodging"
                    className="group inline-flex min-h-[44px] items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] text-[#e2c25a] underline decoration-[#c9a227] decoration-2 underline-offset-[6px] transition-colors hover:text-white"
                  >
                    <span>Explore Historic CCC Cabins</span>
                    <Arrow className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <TerrainDivider variant="big-river" fill="#ffffff" bg="#163822" />

        {/* Lodging: Yosemite asymmetric breakout cabin frames over dark topographic foundation in v2 */}
        <section id="lodging" data-ba-wash-lodging="" className={`py-14 md:py-24 lg:py-[112px] ${bandWhite} scroll-mt-32`}>
          <div className={frame}>
            <SectionHeader heading={content.sections.lodging.heading ?? 'Cabins & Lodging'} intro={content.sections.lodging.paragraphs?.[0]} />
            <CardRow
              columns={2}
              shape="wide"
              items={[
                { key: 'exterior', title: 'Cabin Exterior', photo: cabinExterior },
                { key: 'interior', title: 'Cabin Interior', photo: cabinInterior },
              ]}
            />
            <SectionActions className="mt-10" primary={content.ctas.sidebar} />
          </div>
        </section>

        <TerrainDivider variant="ozark-ridge" fill="#f3ede0" bg="#ffffff" />

        <FareHarborEmbed
          parkName="Washington State Park"
          heading="Book Washington State Park Online"
          intro="Check live cabin availability, seasonal offerings, and instant FareHarbor confirmation right on this page."
          band="tint"
          tabs={[
            { id: 'all', label: 'All Offerings', url: FAREHARBOR.washingtonstateparkmo.all },
            { id: 'cabins', label: 'Cabins', url: FAREHARBOR.washingtonstateparkmo.cabins },
          ]}
        />

        <TerrainDivider variant="big-river" fill="#ffffff" bg="#f3ede0" />

        {/* Recreation: 4 Yosemite kinetic hover-reveal destination cards (100% readable on mobile touch) */}
        <section id="recreation" data-ba-wash-recreation="" className="py-14 md:py-24 lg:py-[112px] scroll-mt-32">
          <div className={frame}>
            <SectionHeader heading={content.sections.recreation.heading ?? 'Recreation'} intro={content.sections.recreation.intro} />
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {recreationCards.map((item) => (
                <li key={item.key} data-reveal="card" className="ba-kinetic-card lk-card">
                  {item.photo ? (
                    <div data-reveal="wipe" className="ba-kinetic-card-media lk-zoom relative aspect-[16/10] w-full overflow-hidden rounded-md">
                      <Image
                        src={item.photo.src}
                        alt={item.photo.alt}
                        fill
                        loading="eager"
                        sizes="(min-width: 1440px) 310px, (min-width: 1024px) 23vw, (min-width: 768px) 46vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : item.art === 'trails' ? (
                    <TrailsHeaderArt />
                  ) : (
                    <BirdingHeaderArt />
                  )}

                  <div className="ba-kinetic-card-body relative flex flex-1 flex-col p-5 pt-6">
                    <span data-ba-v2-only="" aria-hidden="true" className="ba-kinetic-seam-badge">
                      <Arrow className="h-4 w-4" />
                    </span>
                    {item.meta ? (
                      <p className={`${eyebrowClass} text-[#163822]`}>{item.meta}</p>
                    ) : (
                      <p data-ba-v2-only="" className={`${eyebrowClass} text-[#8f6f12]`}>
                        {item.badge}
                      </p>
                    )}
                    <h3 className={`${h3} mt-2 text-lake-ink`}>{item.title}</h3>
                    <p className="mt-2.5 flex-1 text-[15px] leading-[1.6] text-lake-mute md:text-[15.5px]">
                      {item.body}
                    </p>
                    <a
                      data-ba-v2-only=""
                      href="#book-online"
                      className="mt-4 inline-flex min-h-[40px] w-fit items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#163822] hover:text-[#8f6f12]"
                    >
                      <span>Plan Your Day</span>
                      <Arrow className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <div data-ba-v2-only="" aria-hidden="true" className="ba-kinetic-card-accent" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TerrainDivider variant="canyon-crest" fill="#faf7f0" bg="#ffffff" />

        {/* Fish of the Big River: 12 interactive field-guide PDF cards (every PDF opens in PdfViewerModal) */}
        <section id="fish-guides" data-ba-wash-fish="" className={`py-14 md:py-24 lg:py-[112px] ${bandWhite} scroll-mt-32`}>
          <div className={frame}>
            <SectionHeader heading={content.sections.fishOfTheBigRiver.heading ?? 'Fish of the Big River'} intro={content.sections.fishOfTheBigRiver.intro} />
            <ul data-ba-fish-grid="" className="grid border-t border-lake-line md:grid-cols-2 md:gap-x-12">
              {fishPDFs.map((pdf, idx) => (
                <li key={pdf.key} className="ba-field-guide-card">
                  <a
                    href={pdf.href}
                    className="group flex h-full flex-col justify-between p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                  >
                    <div>
                      <div data-ba-v2-only="" className="mb-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#163822]">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f3ede0] text-[#163822]">
                            <FishGuideIcon />
                          </span>
                          <span>Guide {String(idx + 1).padStart(2, '0')} of {fishPDFs.length}</span>
                        </span>
                        <span className="bg-[#eef3ef] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#163822]">
                          PDF Guide
                        </span>
                      </div>
                      <h3 className="font-lake-serif text-[21px] font-semibold leading-snug text-[#163822] transition-colors group-hover:text-[#0f2918] md:text-[22px]">
                        {pdf.title}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#e8e1d2] pt-3">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.09em] text-[#163822] underline decoration-[#c9a227] decoration-2 underline-offset-[5px]">
                        <span>Download PDF</span>
                        <Arrow className="ba-guide-arrow h-3.5 w-3.5" />
                      </span>
                      <span data-ba-v2-only="" className="text-[11px] font-medium text-[#5a625b]">
                        Big River Series
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Resources & Downloads: matching featured park map & birding checklist cards on same sandstone band */}
        <section id="downloads" data-ba-wash-downloads="" className="py-14 md:py-20 lg:py-[88px] scroll-mt-32">
          <div className={frame}>
            <div data-ba-v2-only="" aria-hidden="true" className="mb-12 h-px w-full bg-[#dfd7c5]" />
            <SectionHeader heading={content.sections.downloads.heading ?? 'Resources & Downloads'} intro={content.sections.downloads.intro} />
            <ul data-ba-downloads-grid="" className="grid border-t border-lake-line md:grid-cols-2 md:gap-x-12">
              {downloads.map((d) => (
                <li key={d.key} className="ba-field-guide-card">
                  <a
                    href={d.href}
                    className="group flex h-full flex-col justify-between p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                  >
                    <div>
                      <div data-ba-v2-only="" className="mb-3 flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8f6f12]">
                          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-[#163822]" fill="none" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                          </svg>
                          <span>Official Visitor Resource</span>
                        </span>
                        <span className="bg-[#f3ede0] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#163822]">
                          Printable PDF
                        </span>
                      </div>
                      <h3 className="font-lake-serif text-[23px] font-semibold leading-snug text-[#163822]">
                        {d.title}
                      </h3>
                      {d.body && (
                        <p className="mt-2 text-[15px] leading-[1.6] text-lake-mute">{d.body}</p>
                      )}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#e8e1d2] pt-3.5">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.09em] text-[#163822] underline decoration-[#c9a227] decoration-2 underline-offset-[5px]">
                        <span>Download PDF</span>
                        <Arrow className="ba-guide-arrow h-4 w-4" />
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TerrainDivider variant="big-river" fill="#ffffff" bg="#faf7f0" />

        {content.gallery.length > 0 && (
          <section data-ba-wash-gallery="" className="py-14 md:py-24 lg:py-[112px]">
            <div className={frame}>
              <SectionHeader heading={content.sections.photoGallery.heading ?? 'Photo Gallery'} />
              <Gallery photos={content.gallery} />
            </div>
          </section>
        )}

        <TerrainDivider variant="ozark-ridge" fill="#f3ede0" bg="#ffffff" />

        <ParkFaqBand id="faq-map" items={PARK_FAQS['washington-state-park']} cta={content.ctas.footer} />

        <TerrainDivider variant="big-river" fill="#ffffff" bg="#f3ede0" />

        <RelatedParksBand currentSlug={SLUG} />

        <TerrainDivider variant="ozark-ridge" fill="#142d1e" bg="#ffffff" />

        <ClosingCta
          photo={content.hero}
          heading={content.sections.closingCta.heading ?? content.name}
          text={content.sections.closingCta.intro}
          primary={content.ctas.footer}
          secondary={content.ctas.footerExperiences}
          availability={{ place: content.name }}
          placeName={content.name}
          siblings={siblingsFor('/washington-state-park')}
        />
        <OfficialDisclosure
          label={scopeBadge?.title ?? 'Statement of Work'}
          title={content.sections.scopeOfServices.heading ?? 'Scope of Services'}
          intro={content.sections.scopeOfServices.intro}
          groups={scopeOfWork.map((c) => ({ key: c.key, title: c.title ?? '', body: c.body, items: c.items ?? [] }))}
        />
        <TerrainDivider variant="ozark-ridge" fill="#163822" bg="#ECE7DC" />
        <StickyBooking name={content.name} cta={content.ctas.hero} />
      </LakesideShell>

      <Footer />
    </main>
  )
}
