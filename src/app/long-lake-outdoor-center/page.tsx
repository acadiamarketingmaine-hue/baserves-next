import type { Metadata } from 'next'
import SectionBridge from '@/components/property/lakeside/SectionBridge'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { PARK_STATE_HUB } from '@/content/related-parks'
import { ORIGIN, faq, recreationArea } from '@/lib/schema'
import { getPropertyContent } from '@/content'
import { PARK_FAQS } from '@/content/park-faqs'
import NoticeBanner from '@/content/NoticeBanner'
import {
  CardRow,
  ClosingCta,
  RelatedParksBand,
  Gallery,
  HeritageBand,
  Hero,
  IconChipList,
  IntroFacts,
  LakesideShell,
  ParkStateBreadcrumb,
  Mosaic,
  ParkFaqBand,
  RuledRows,
  OfficialDisclosure,
  SectionActions,
  SectionHeader,
  SplitFeature,
  StickyBooking,
  body,
  bandTint,
  bandWhite,
  eyebrow,
  frame,
  h3,
  mapsUrl,
  telHref,
} from '@/components/property/lakeside'
import ActivityCategoryLinks from '@/components/pages/experiences/ActivityCategoryLinks'
import { siblingsFor } from '@/data/experience-links'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import '@/components/property/lakeside/parks-r7-phone.css'

const SLUG = 'long-lake-outdoor-center'

// Matches the Long Lake entry in src/components/PropertyMap.tsx — the only
// place this property's coordinates are published. Never invent a pair.
const COORDS = { lat: 42.55, lng: -85.4 }

// Resources & Downloads row photos (photo-audit.md B: a real photo per row,
// matching its meaning, none repeated from elsewhere on this page). Every
// file below is otherwise unused on this page.
const DOWNLOAD_IMAGES: Record<string, { src: string; alt: string }> = {
  'about-us': { src: '/images/long-lake/weddings/fireplace-tall.jpg', alt: 'Stone fireplace built by the CCC inside the lodge' },
  'camp-rules': { src: '/images/long-lake/weddings/pine-path-tall.jpg', alt: 'Path through the pines leading to a cabin' },
  'group-camps': { src: '/images/long-lake/weddings/pines-cabin-tall-2.jpg', alt: 'Cabin in a clearing among tall pines' },
  rentals: { src: '/images/long-lake/weddings/pines-cabin-tall.jpg', alt: 'A CCC-built cabin among the pines' },
  weddings: { src: '/images/long-lake/weddings/dining-hall-tall.jpg', alt: 'The lodge great room set up with rows of chairs' },
}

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
    alternates: { canonical: '/long-lake-outdoor-center' },
    openGraph: og('/long-lake-outdoor-center'),
  }
}

/** Vertical rhythm for the paper sections that follow one another. */
const block = 'pb-14 md:pb-24 lg:pb-[120px]'

// Every word and photo below comes from src/content/defaults/long-lake-outdoor-center.ts
// (merged with any published edits). The layout is the Lakeside template.
export default async function LongLakePage() {
  const stateHub = PARK_STATE_HUB[SLUG]
  const content = (await getPropertyContent(SLUG))!
  const phone = content.phone
  const { sections, ctas } = content

  const established = content.stats.find((s) => s.key === 'established')
  const facts = content.stats.filter((s) => s.key !== 'established')
  const mosaicPhotos = (sections.mosaic?.items ?? []).flatMap((i) => (i.photo ? [i.photo] : []))
  const lodgingCabins = sections.lodging.items ?? []
  const bunkhouses = sections.bunkhouses.items ?? []
  const lodgePhoto = (sections.lodge.items ?? []).find((i) => i.key === 'photo')?.photo
  const lodgeTiles = (sections.lodge.items ?? []).filter((i) => i.key !== 'photo')
  const weddingPhoto = (sections.weddings.items ?? []).find((i) => i.key === 'photo')?.photo
  const weddingPackage = (sections.weddings.items ?? []).find((i) => i.key === 'package')
  const eventTypes = sections.eventTypes.items ?? []
  const heritagePhoto = (sections.cccCallout.items ?? []).find((i) => i.key === 'photo')?.photo
  const downloads = sections.downloads.items ?? []
  const scopeOfWork = (sections.scopeOfServices.items ?? []).filter((c) => c.items)
  const scopeBadge = (sections.scopeOfServices.items ?? []).find((c) => c.key === 'badge')
  const closingPhoto = (sections.closingCta.items ?? []).find((i) => i.key === 'photo')?.photo

  return (
    <main data-ba-park-phone="" data-ba-r7-park="" className="min-h-screen">
      <Navigation />
      <PageSchema
        crumbs={stateHub ? [{ name: 'States', url: '/states' }, { name: stateHub.name, url: stateHub.href }] : undefined}
        url="/long-lake-outdoor-center"
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        mainEntity={`${ORIGIN}/long-lake-outdoor-center#place`}
        spatialCoverage={`${ORIGIN}/long-lake-outdoor-center#place`}
        nodes={[
          recreationArea({
            url: '/long-lake-outdoor-center',
            name: content.name,
            description: content.seo.description,
            image: content.hero.src,
            telephone: phone,
            geo: COORDS,
            stateAbbr: 'MI',
            campground: true,
            amenities: content.features,
            offers: [
              { name: 'Wedding Weekend, 2027', price: '3800', url: '/long-lake-outdoor-center/weddings' },
              { name: 'Wedding Weekend, 2028', price: '4300', url: '/long-lake-outdoor-center/weddings' },
              { name: 'One-Evening Rental, 2027', price: '1500', url: '/long-lake-outdoor-center/weddings' },
            ],
          }),
          faq('/long-lake-outdoor-center', PARK_FAQS['long-lake-outdoor-center']),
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
            title: sections.planYourEvent.heading ?? content.name,
            text: sections.planYourEvent.intro,
            cta: ctas.hero,
            phone,
          }}
        />

        <IntroFacts
          eyebrow={established ? `${established.label} ${established.value}` : undefined}
          eyebrowRule
          heading={sections.about.heading}
          lead={sections.about.intro ?? content.summary}
          paragraphs={content.paragraphs}
          facts={facts}
          phonePhoto={{ src: '/images/long-lake/lake-through-trees.jpg', alt: 'View across Long Lake through tall pines at Long Lake Outdoor Center' }}
          phoneFold
        >
          <SectionActions
            className="mt-8 md:mt-10"
            primary={ctas.hero}
            secondary={[{ label: 'Get directions', url: mapsUrl(COORDS.lat, COORDS.lng), kind: 'external' }]}
          />
        </IntroFacts>

        {mosaicPhotos.length > 0 && (
          <Mosaic photos={mosaicPhotos} caption={sections.mosaic?.intro} className={block} />
        )}

        {/* Lodging: the two cabin units, the bunkhouses and the amenities.
            A white band separates this (the "where to stay" block) from the
            paper page around it. */}
        <section id="lodging" className={`${block} ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader heading={sections.lodging.heading ?? 'Lodging'} intro={sections.lodging.intro} />
            <CardRow
              columns={2}
              shape="wide"
              phoneSwipe
              items={lodgingCabins.map((c) => ({ key: c.key, title: c.title, body: c.body, photo: c.photo }))}
            />

            <PhoneLeadPhoto photo={{ src: '/images/long-lake/cabins.jpg', alt: 'Historic cabins and bunkhouses among pines at Long Lake Outdoor Center' }} />
            <h3 className={`${h3} mt-16 mb-6 text-lake-ink md:mt-20`}>{sections.bunkhouses.heading}</h3>
            <SectionBridge heading={sections.bunkhouses.heading} />
            <RuledRows
              as="h4"
              rows={bunkhouses.map((b) => ({
                key: b.key,
                title: b.title,
                meta: b.meta ? `Sleeps ${b.meta}` : undefined,
                body: b.body,
                badge: b.badge,
              }))}
            />

            <h3 className={`${h3} mt-16 mb-6 text-lake-ink md:mt-20`}>{sections.amenities.heading}</h3>
            <SectionBridge heading={sections.amenities.heading} />
            <IconChipList items={content.features} />
            <ActivityCategoryLinks features={content.features} text={content.paragraphs.join(' ')} className="mt-6" />

            <SectionActions className="mt-10" primary={ctas.sidebar} />
          </div>
        </section>

        {/* The Lodge */}
        <section id="lodge" className={`${block} scroll-mt-28`}>
          <div className={frame}>
            <SplitFeature photo={lodgePhoto} heading={sections.lodge.heading ?? 'The Lodge'} paragraphs={sections.lodge.paragraphs}>
              {lodgeTiles.length > 0 && (
                <dl className="mt-8 grid grid-cols-3 border-y border-lake-line py-5">
                  {lodgeTiles.map((tile) => (
                    <div key={tile.key} className="pr-3">
                      <dt className={`${eyebrow} text-[11px] text-lake-moss`}>{tile.body}</dt>
                      <dd className="mt-2 font-lake-serif text-[28px] leading-none text-lake-ink md:text-[32px]">{tile.title}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </SplitFeature>
          </div>
        </section>

        {/* Ways to use the camp */}
        <section className={`${block} ${bandTint}`}>
          <div className={frame}>
            <SectionHeader heading={sections.eventTypes.heading ?? 'Events'} intro={sections.eventTypes.intro} />
            <CardRow
              columns={4}
              phoneSwipe
              items={eventTypes.map((e) => ({ key: e.key, title: e.title, body: e.body, photo: e.photo, href: e.href }))}
            />
            <SectionActions
              className="mt-12"
              primary={{ label: 'Plan a group stay', url: ctas.hero.url, kind: 'booking' }}
              secondary={phone ? [{ label: 'Call about weddings', url: telHref(phone), kind: 'external' }] : []}
            />
          </div>
        </section>

        {/* Weddings & Events */}
        <section id="weddings" className={`${block} scroll-mt-28`}>
          <div className={frame}>
            <SplitFeature
              reverse
              photo={weddingPhoto}
              heading={sections.weddings.heading ?? 'Weddings'}
              paragraphs={[sections.weddings.intro, ...(sections.weddings.paragraphs ?? [])].filter(
                (p): p is string => Boolean(p),
              )}
            >
              {weddingPackage && (
                <div className="mt-8 border-y border-lake-line py-5">
                  <h3 className="font-lake-serif text-[26px] leading-tight text-lake-ink">{weddingPackage.title}</h3>
                  <SectionBridge heading={weddingPackage.title} />
                  <p className="mt-2 text-[15px] font-medium text-lake-moss">{weddingPackage.meta}</p>
                </div>
              )}
              <p className={`${body} mt-6`}>
                A wedding weekend is Friday at 3pm through Sunday at 11am, with cleaning included: $3,800 in 2027 and $4,300 in 2028. One evening in 2027, from 3pm to midnight and out by 11am, is $1,500. A third day is $1,500.
              </p>
              <SectionActions
                className="mt-8"
                primary={{ label: 'See wedding weekends', url: '/long-lake-outdoor-center/weddings', kind: 'internal' }}
              />
            </SplitFeature>
          </div>
        </section>

        {/* Photo Gallery */}
        <section className={block}>
          <div className={frame}>
            <SectionHeader heading={sections.photoGallery.heading ?? 'Photos'} />
            <Gallery photos={content.gallery} />
          </div>
        </section>

        <HeritageBand
          photo={heritagePhoto}
          eyebrow={sections.cccCallout.intro}
          eyebrowRule
          heading={sections.cccCallout.heading ?? ''}
          paragraphs={sections.cccCallout.paragraphs}
        />

        {/* Resources & Downloads. Each row gets a real Long Lake photo that
            matches its meaning (none repeated from elsewhere on the page) —
            the accent that makes five plain download rows read as five
            separate things. See docs/ux-pass/kit-v2.md. */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/long-lake/lodge-porch.jpg', alt: 'Covered timber porch of the historic lodge at Long Lake Outdoor Center' }} />
            <SectionHeader heading={sections.downloads.heading ?? 'Downloads'} intro={sections.downloads.intro} />
            <RuledRows
              rows={downloads.map((d) => ({
                key: d.key,
                title: d.title,
                body: d.body,
                href: d.href,
                linkLabel: 'Download PDF',
                image: DOWNLOAD_IMAGES[d.key],
              }))}
            />
          </div>
        </section>

        <ParkFaqBand
          eyebrow="Group stays & weddings"
          heading="Planning your stay at Long Lake"
          items={PARK_FAQS['long-lake-outdoor-center']}
          tone="tint"
          cta={ctas.hero}
        />

        <RelatedParksBand currentSlug={SLUG} />

        <ClosingCta
          photo={closingPhoto}
          heading={sections.closingCta.heading ?? content.name}
          text={sections.closingCta.intro}
          primary={ctas.footerPrimary}
          phone={phone}
          secondary={ctas.footerSecondary}
          availability={{ place: content.name }}
          placeName={content.name}
          siblings={siblingsFor('/long-lake-outdoor-center')}
        />
        <OfficialDisclosure
          label={scopeBadge?.title ?? 'Concession management'}
          title={sections.scopeOfServices.heading ?? 'Scope of Services'}
          intro={sections.scopeOfServices.intro}
          groups={scopeOfWork.map((c) => ({ key: c.key, title: c.title ?? '', body: c.body, items: c.items ?? [] }))}
        />
        <StickyBooking name={content.name} cta={ctas.hero} phone={phone} />
      </LakesideShell>

      <Footer />
    </main>
  )
}
