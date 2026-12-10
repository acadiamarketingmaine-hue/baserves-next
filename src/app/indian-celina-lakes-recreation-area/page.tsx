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

const SLUG = 'indian-celina-lakes-recreation-area'

// Matches the Indian-Celina Lakes Recreation Area entry in
// src/components/PropertyMap.tsx — the only place this property's
// coordinates are published. Never invent a pair.
const COORDS = { lat: 38.35, lng: -86.6 }

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPropertyContent(SLUG)
  return {
    title: content?.seo.title ? { absolute: content?.seo.title } : undefined,
    description: content?.seo.description,
    alternates: { canonical: '/indian-celina-lakes-recreation-area' },
    openGraph: og('/indian-celina-lakes-recreation-area'),
  }
}

const block = 'pb-14 md:pb-24 lg:pb-[120px]'

// Every word and photo below comes from
// src/content/defaults/indian-celina-lakes-recreation-area.ts. Layout is the
// Lakeside template.
export default async function IndianCelinaLakesPage() {
  const stateHub = PARK_STATE_HUB[SLUG]
  const content = (await getPropertyContent(SLUG))!
  const { sections, ctas } = content
  const phone = content.phone

  const facilities = sections.facilities.items ?? []
  const activities = sections.activities.items ?? []

  return (
    <main data-ba-park-phone="" data-ba-r7-park="" className="min-h-screen">
      <Navigation />
      <PageSchema
        crumbs={stateHub ? [{ name: 'States', url: '/states' }, { name: stateHub.name, url: stateHub.href }] : undefined}
        url="/indian-celina-lakes-recreation-area"
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        mainEntity={`${ORIGIN}/indian-celina-lakes-recreation-area#place`}
        spatialCoverage={`${ORIGIN}/indian-celina-lakes-recreation-area#place`}
        nodes={[
          recreationArea({
            url: '/indian-celina-lakes-recreation-area',
            name: content.name,
            description: content.seo.description,
            image: content.hero.src,
            telephone: phone,
            geo: COORDS,
            stateAbbr: 'IN',
            campground: true,
            amenities: content.features,
          }),
        faq('/indian-celina-lakes-recreation-area', PARK_FAQS['indian-celina-lakes-recreation-area']),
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
          phonePhoto={{ src: '/images/indian-celina/lake-view.jpg', alt: 'Forested shoreline view across Indian-Celina Lakes Recreation Area' }}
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

        {/* Camp details: campground facilities, recreation amenities,
            cultural/natural features, access and operations — the page's own
            "Overview" content, restyled and stacked with the template's
            second and last ember rule marking this fresh start. */}
        <section className={`${block} ${bandWhite} pt-14 md:pt-24 lg:pt-[120px]`}>
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/indian-celina/campsite2.jpg', alt: 'Wooded campsite at Indian-Celina Lakes Recreation Area' }} />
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

            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.recreationAmenities.heading ?? 'Recreation Amenities'}</h3>
            <SectionBridge heading={sections.recreationAmenities.heading ?? 'Recreation Amenities'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.recreationAmenities.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>

            <PhoneLeadPhoto photo={{ src: '/images/indian-celina/two-lakes-loop-sign.jpg', alt: 'Two Lakes Loop trailhead sign at Indian-Celina Lakes' }} />
            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.culturalAndNatural.heading ?? 'Cultural and Natural Features'}</h3>
            <SectionBridge heading={sections.culturalAndNatural.heading ?? 'Cultural and Natural Features'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.culturalAndNatural.paragraphs ?? []).map((p) => (
                  <p key={p} className={body}>
                    {p}
                  </p>
                ))}
              </div>
            </PhoneReadMore>

            <PhoneLeadPhoto photo={{ src: '/images/indian-celina/gatehouse.jpg', alt: 'Entrance gatehouse at Indian-Celina Lakes Recreation Area' }} />
            <h3 className={`${h3} mt-16 mb-4 text-lake-ink`}>{sections.operationsAndAccess.heading ?? 'Operations and Access'}</h3>
            <SectionBridge heading={sections.operationsAndAccess.heading ?? 'Operations and Access'} />
            <PhoneReadMore height={88}>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                {(sections.operationsAndAccess.paragraphs ?? []).map((p) => (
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
            <CardRow columns={2} shape="wide" phoneSwipe items={facilities.map((f) => ({ key: f.key, title: f.title, body: f.body, photo: f.photo }))} />
            <SectionActions className="mt-10" primary={ctas.sidebar} />
          </div>
        </section>

        {/* Activities */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/indian-celina/fall-road.jpg', alt: 'Autumn trees along the road into Indian-Celina Lakes Recreation Area' }} />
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

        <ParkFaqBand items={PARK_FAQS['indian-celina-lakes-recreation-area']} cta={ctas.hero} />

        <RelatedParksBand currentSlug={SLUG} />

        <ClosingCta
          photo={{ src: '/images/indian-celina/fishing-pier.jpg', alt: 'Accessible fishing pier overlooking Celina Lake at Indian-Celina Lakes' }}
          heading={sections.closingCta.heading ?? content.name}
          text={sections.closingCta.intro}
          primary={ctas.footer}
          phone={phone}
          secondary={ctas.footerForest}
          availability={{ place: content.name }}
          placeName={content.name}
          siblings={siblingsFor('/indian-celina-lakes-recreation-area')}
        />
        <StickyBooking name={content.name} cta={ctas.hero} phone={phone} />
      </LakesideShell>

      <Footer />
    </main>
  )
}
