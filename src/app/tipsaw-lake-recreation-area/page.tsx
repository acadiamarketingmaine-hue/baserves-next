import type { Metadata } from 'next'
import SectionBridge from '@/components/property/lakeside/SectionBridge'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { PARK_STATE_HUB } from '@/content/related-parks'
import {ORIGIN, recreationArea, faq } from '@/lib/schema'
import { PARK_FAQS } from '@/content/park-faqs'
import { getPropertyContent } from '@/content'
import NoticeBanner from '@/content/NoticeBanner'
import {
  CardRow,
  ClosingCta,
  RelatedParksBand,
  Gallery,
  Hero,
  IconChipList,
  IntroFacts,
  LakesideShell,
  ParkStateBreadcrumb,
  SectionActions,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  body,
  frame,
  h3,
  mapsUrl,
  ParkFaqBand,
} from '@/components/property/lakeside'
import ActivityCategoryLinks from '@/components/pages/experiences/ActivityCategoryLinks'
import { siblingsFor } from '@/data/experience-links'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneReadMore from '@/components/property/lakeside/PhoneReadMore'
import '@/components/property/lakeside/parks-r7-phone.css'

const SLUG = 'tipsaw-lake-recreation-area'

// Matches the Tipsaw Lake Recreation Area entry in
// src/components/PropertyMap.tsx — the only place this property's
// coordinates are published. Never invent a pair.
const COORDS = { lat: 38.23, lng: -86.62 }

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPropertyContent(SLUG)
  return {
    title: content?.seo.title ? { absolute: content?.seo.title } : undefined,
    description: content?.seo.description,
    alternates: { canonical: '/tipsaw-lake-recreation-area' },
    openGraph: og('/tipsaw-lake-recreation-area'),
  }
}

const block = 'pb-14 md:pb-24 lg:pb-[120px]'

// Every word and photo below comes from
// src/content/defaults/tipsaw-lake-recreation-area.ts. Layout is the
// Lakeside template.
export default async function TipsawLakePage() {
  const stateHub = PARK_STATE_HUB[SLUG]
  const content = (await getPropertyContent(SLUG))!
  const { sections, ctas } = content
  const phone = content.phone

  const facilities = [...(sections.facilities.items ?? []), ...(sections.additionalFacilities.items ?? [])]
  const fishSpecies = (sections.fishing.items ?? []).map((f) => f.title ?? '').filter(Boolean)
  const activities = sections.activities.items ?? []

  return (
    <main data-ba-park-phone="" data-ba-r7-park="" className="min-h-screen">
      <Navigation />
      <PageSchema
        crumbs={stateHub ? [{ name: 'States', url: '/states' }, { name: stateHub.name, url: stateHub.href }] : undefined}
        url="/tipsaw-lake-recreation-area"
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        mainEntity={`${ORIGIN}/tipsaw-lake-recreation-area#place`}
        spatialCoverage={`${ORIGIN}/tipsaw-lake-recreation-area#place`}
        nodes={[
          recreationArea({
            url: '/tipsaw-lake-recreation-area',
            name: content.name,
            description: content.seo.description,
            image: content.hero.src,
            telephone: phone,
            geo: COORDS,
            stateAbbr: 'IN',
            campground: true,
            amenities: content.features,
          }),
        faq('/tipsaw-lake-recreation-area', PARK_FAQS['tipsaw-lake-recreation-area']),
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
            title: sections.readyToVisit.heading ?? content.name,
            text: sections.readyToVisit.intro,
            cta: ctas.hero,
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
          phonePhoto={{ src: '/images/tipsaw-lake/lake-view.jpg', alt: 'Scenic view across Tipsaw Lake in Hoosier National Forest' }}
          phoneFold
        >
          <IconChipList items={content.features} className="mt-8" />
          <ActivityCategoryLinks features={content.features} className="mt-6" />
          <SectionActions
            className="mt-8 md:mt-10"
            primary={ctas.hero}
            secondary={[{ label: 'Get directions', url: mapsUrl(COORDS.lat, COORDS.lng), kind: 'external' }]}
          />
        </IntroFacts>

        {/* Camp details: campground facilities, day-use amenities, trails,
            fishing, access and operations — the page's own "Overview"
            content, restyled and stacked, with the second and last ember
            rule marking this fresh start. */}
        <section className={`${block} ${bandWhite} pt-14 md:pt-24 lg:pt-[120px]`}>
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/tipsaw-lake/campsite1.jpg', alt: 'Shaded campsite among hardwoods at Tipsaw Lake Recreation Area' }} />
            <SectionHeader eyebrowRule eyebrow={content.tagline} heading={sections.campgroundFacilities.heading ?? 'Campground Facilities'} />
            <PhoneReadMore height={92}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.campgroundFacilities.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>

            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.dayUseAmenities.heading ?? 'Day-Use Amenities'}</h3>
            <SectionBridge heading={sections.dayUseAmenities.heading ?? 'Day-Use Amenities'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.dayUseAmenities.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>

            <PhoneLeadPhoto photo={{ src: '/images/tipsaw-lake/twin-oaks.jpg', alt: 'Shaded woodland picnic area and trail near Twin Oaks at Tipsaw Lake' }} />
            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.trailsAndRecreation.heading ?? 'Trails and Recreation'}</h3>
            <SectionBridge heading={sections.trailsAndRecreation.heading ?? 'Trails and Recreation'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.trailsAndRecreation.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>

            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.fishing.heading ?? 'Fishing at Tipsaw Lake'}</h3>
            <SectionBridge heading={sections.fishing.heading ?? 'Fishing at Tipsaw Lake'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.fishing.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>
            {fishSpecies.length > 0 && <IconChipList items={fishSpecies} className="mt-6" />}

            <PhoneLeadPhoto photo={{ src: '/images/tipsaw-lake/amphitheater.jpg', alt: 'Outdoor amphitheater nestled in the trees at Tipsaw Lake Recreation Area' }} />
            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.accessAndOperations.heading ?? 'Access and Operations'}</h3>
            <SectionBridge heading={sections.accessAndOperations.heading ?? 'Access and Operations'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.accessAndOperations.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>

            <SectionActions className="mt-12" primary={ctas.sidebar} />
          </div>
        </section>

        {/* Facilities */}
        <section className={`${block} ${bandTint} pt-14 md:pt-24 lg:pt-[120px]`}>
          <div className={frame}>
            <SectionHeader heading={sections.facilities.heading ?? 'Facilities'} intro={sections.facilities.intro} />
            <CardRow columns={3} phoneSwipe items={facilities.map((f) => ({ key: f.key, title: f.title, body: f.body, photo: f.photo }))} />
            <SectionActions className="mt-10" primary={ctas.sidebar} />
          </div>
        </section>

        {/* Activities */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <SectionHeader heading={sections.activities.heading ?? 'Activities'} intro={sections.activities.intro} />
            <CardRow columns={3} phoneSwipe items={activities.map((a) => ({ key: a.key, title: a.title, body: a.body }))} />
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Experiences', url: '/experiences', kind: 'internal' }}
              secondary={[{ label: 'View Camping & Park Pricing', url: '/pricing', kind: 'internal' }]}
            />
          </div>
        </section>

        {/* Photo Gallery */}
        <section className={`${bandWhite} py-14 md:py-24 lg:py-[120px]`}>
          <div className={frame}>
            <SectionHeader heading={sections.photoGallery.heading ?? 'Photo Gallery'} />
            <Gallery photos={content.gallery} />
          </div>
        </section>

        <ParkFaqBand items={PARK_FAQS['tipsaw-lake-recreation-area']} cta={ctas.hero} />

        <RelatedParksBand currentSlug={SLUG} />

        <ClosingCta
          photo={{ src: '/images/tipsaw-lake/rickenbaugh-house.jpg', alt: 'Historic Rickenbaugh House surrounded by trees at Tipsaw Lake Recreation Area' }}
          heading={sections.closingCta.heading ?? content.name}
          text={sections.closingCta.intro}
          primary={ctas.footer}
          phone={phone}
          secondary={ctas.footerForest}
          availability={{ place: content.name }}
          placeName={content.name}
          siblings={[
            ...(siblingsFor('/tipsaw-lake-recreation-area') ?? []),
            { label: 'RV Camping & Site Selection Guide', href: '/guides/rv-camping-hookups-site-selection-guide' },
          ]}
        />
        <StickyBooking name={content.name} cta={ctas.hero} phone={phone} />
      </LakesideShell>

      <Footer />
    </main>
  )
}
