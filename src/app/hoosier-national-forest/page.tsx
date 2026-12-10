import type { Metadata } from 'next'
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
  Hero,
  IconChipList,
  IntroFacts,
  LakesideShell,
  ParkStateBreadcrumb,
  OfficialDisclosure,
  ParkFaqBand,
  SectionActions,
  SectionHeader,
  SplitFeature,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
} from '@/components/property/lakeside'
import ActivityCategoryLinks from '@/components/pages/experiences/ActivityCategoryLinks'
import { siblingsFor } from '@/data/experience-links'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import '@/components/property/lakeside/parks-r7-phone.css'

const SLUG = 'hoosier-national-forest'

// Hoosier National Forest itself has no pin in src/components/PropertyMap.tsx
// (its three recreation areas do), so no coordinates are published for it —
// no "Get directions" button on this page. Never invent a pair.

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPropertyContent(SLUG)
  return {
    title: content?.seo.title ? { absolute: content?.seo.title } : undefined,
    description: content?.seo.description,
    alternates: { canonical: '/hoosier-national-forest' },
    openGraph: og('/hoosier-national-forest'),
  }
}

const block = 'pb-14 md:pb-24 lg:pb-[120px]'

// Every word and photo below comes from
// src/content/defaults/hoosier-national-forest.ts. Layout is the Lakeside
// template. This page has no gallery of its own (content.gallery is empty —
// the recreation areas carry their own), so no Gallery section is rendered.
export default async function HoosierNationalForestPage() {
  const stateHub = PARK_STATE_HUB[SLUG]
  const content = (await getPropertyContent(SLUG))!
  const { sections, ctas } = content
  const phone = content.phone

  const recreationAreas = sections.recreationAreas.items ?? []
  const activities = sections.activities.items ?? []
  const scopeItems = sections.scopeOfServices.items ?? []
  const scopeBadge = scopeItems.find((i) => i.key === 'badge')
  const scopeOfWork = scopeItems.filter((c) => c.items)

  // Photo-audit.md's own recommendation for a Hoosier-level generic forest
  // shot: an unused, real Hoosier NF photo (from Indian-Celina, inside this
  // forest), not a stand-in for the Deam Wilderness itself.
  const forestPhoto = { src: '/images/indian-celina/fall-road.jpg', alt: 'Fall foliage along a road in Hoosier National Forest' }
  // Retina-sharp real Hoosier National Forest photo (4928x3264).
  const closingPhoto = { src: '/images/indian-celina/fishing-pier.jpg', alt: 'Accessible fishing pier and forested shoreline in Hoosier National Forest' }

  return (
    <main data-ba-park-phone="" data-ba-r7-park="" className="min-h-screen">
      <Navigation />
      <PageSchema
        crumbs={stateHub ? [{ name: 'States', url: '/states' }, { name: stateHub.name, url: stateHub.href }] : undefined}
        url="/hoosier-national-forest"
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        mainEntity={`${ORIGIN}/hoosier-national-forest#place`}
        spatialCoverage={`${ORIGIN}/hoosier-national-forest#place`}
        nodes={[
          recreationArea({
            url: '/hoosier-national-forest',
            name: content.name,
            description: content.seo.description,
            image: content.hero.src,
            telephone: phone,
            stateAbbr: 'IN',
            amenities: content.features,
          }),
          faq('/hoosier-national-forest', PARK_FAQS['hoosier-national-forest']),
        ]}
      />
      <NoticeBanner notices={content.notices} />

      <LakesideShell>
        <Hero
          breadcrumb={<ParkStateBreadcrumb slug={SLUG} parkName={content.name} />}
          photo={content.hero}
          eyebrow={content.locationLine}
          title={content.name}
          subline={content.tagline}
          booking={{
            title: sections.planYourVisit.heading ?? content.name,
            text: sections.planYourVisit.intro,
            cta: ctas.sidebar,
            phone,
          }}
        />

        <IntroFacts
          eyebrow={content.tagline}
          eyebrowRule
          heading={sections.about.heading}
          lead={content.summary}
          paragraphs={content.paragraphs}
          facts={content.stats}
          phonePhoto={{ src: '/images/hardin-ridge/overlook.jpg', alt: 'Forested hills overlooking Monroe Lake in Hoosier National Forest' }}
          phoneFold
        >
          <IconChipList items={content.features} className="mt-8" />
          <ActivityCategoryLinks features={content.features} className="mt-6" />
          <SectionActions className="mt-8 md:mt-10" primary={ctas.sidebar} />
        </IntroFacts>

        {/* Charles C. Deam Wilderness — Indiana's only designated wilderness,
            a real distinction, second and last ember rule on this page. */}
        <section className={`${block} ${bandTint} pt-14 md:pt-24 lg:pt-[120px]`}>
          <div className={frame}>
            <SplitFeature
              photo={forestPhoto}
              eyebrow="Wilderness Area"
              eyebrowRule
              heading={sections.deamWilderness.heading ?? 'Charles C. Deam Wilderness'}
              paragraphs={sections.deamWilderness.paragraphs}
            />
          </div>
        </section>

        {/* Recreation Areas: the three gateways into the forest. White band
            marks this "where to go" block. */}
        <section id="recreation-areas" className={`${block} ${bandWhite} pt-14 md:pt-24 lg:pt-[120px] scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader heading={sections.recreationAreas.heading ?? 'Recreation Areas'} intro={sections.recreationAreas.intro} />
            <CardRow
              columns={3}
              phoneSwipe
              items={recreationAreas.map((r) => ({ key: r.key, title: r.title, meta: r.badge, body: r.body, photo: r.photo, href: r.href }))}
            />
            <SectionActions
              className="mt-12"
              primary={ctas.sidebar}
              secondary={[{ label: 'Indiana Parks Hub', url: '/states/indiana', kind: 'internal', style: 'link' }]}
            />
          </div>
        </section>

        {/* Activities */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/tipsaw-lake/twin-oaks.jpg', alt: 'Woodland trails and shaded picnic area in Hoosier National Forest' }} />
            <SectionHeader heading={sections.activities.heading ?? 'Activities'} intro={sections.activities.intro} />
            <CardRow columns={3} phoneSwipe items={activities.map((a) => ({ key: a.key, title: a.title, body: a.body }))} />
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Experiences', url: '/experiences', kind: 'internal' }}
              secondary={[{ label: 'View Camping & Park Pricing', url: '/pricing', kind: 'internal' }]}
            />
          </div>
        </section>

        <ParkFaqBand items={PARK_FAQS['hoosier-national-forest']} cta={ctas.sidebar} />

        <ClosingCta
          photo={closingPhoto}
          heading={sections.closingCta.heading ?? content.name}
          text={sections.closingCta.intro}
          primary={ctas.footerHardinRidge}
          phone={phone}
          secondary={ctas.sidebar}
          availability={{ place: content.name, bookingUrl: 'https://www.recreation.gov/camping/campgrounds/232056' }}
          placeName={content.name}
          siblings={siblingsFor('/hoosier-national-forest')}
        />
        <OfficialDisclosure
          label={scopeBadge?.title ?? 'Statement of Work'}
          title={sections.scopeOfServices.heading ?? 'Scope of Services'}
          intro={sections.scopeOfServices.intro}
          groups={scopeOfWork.map((c) => ({ key: c.key, title: c.title ?? '', body: c.body, items: c.items ?? [] }))}
        />
        <StickyBooking name={content.name} cta={ctas.footerHardinRidge} phone={phone} />
      </LakesideShell>

      <Footer />
    </main>
  )
}
