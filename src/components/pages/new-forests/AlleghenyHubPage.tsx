import Footer from '@/components/Footer'
import PropertyHeader from '@/components/collection/PropertyHeader'
import PropertyFooter from '@/components/collection/PropertyFooter'
import CollectionBand from '@/components/collection/CollectionBand'
import UtilityLinks from '@/components/collection/UtilityLinks'
import { PageSchema } from '@/components/SchemaMarkup'
import { recreationArea } from '@/lib/schema'
import { alleghenyNationalForest as content } from '@/content/defaults/allegheny-national-forest'
import { alleghenyDayUsePass as pass, PASS_PATH } from '@/content/defaults/allegheny-day-use-pass'
import { PHOTOS, PHOTO_CREDITS } from '@/content/defaults/allegheny-photos'
import { LakesideShell, SectionActions, frame, h3 } from '@/components/property/lakeside'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import { ALLEGHENY_BRAND, ALLEGHENY_CONTACT, ALLEGHENY_FOOTER_CONTACT, ALLEGHENY_NAV } from './AlleghenyPassFacts'
import { AlleghenyFooterGate, AlleghenyHeaderGate } from './AlleghenyShellGate'
import AlleghenyRowListing, { type SearchableRow } from './AlleghenyRowListing'
import { PhotoCreditLine, WidgetTapTargets, AnglePanel, CardOnPhoto, CenterHero, CenterIntro, FullImage, RowSection, SubNav, TileGrid, type Tile } from './model-layout'
import type { PlaceFeatureId } from '@/lib/place-directory'

export const HUB_PATH = '/allegheny-national-forest'

const ALLEGHENY_FEATURES_BY_KEY: Record<string, readonly PlaceFeatureId[]> = {
  buckaloons: ['camping', 'rv', 'group', 'boating', 'hiking', 'pavilions', 'electric-water'],
  dewdrop: ['camping', 'boating'],
  'hearts-content': ['camping', 'group', 'hiking'],
  kiasutha: ['camping', 'rv', 'swimming', 'boating', 'day-use', 'electric-water'],
  loleta: ['camping', 'group', 'swimming', 'fishing'],
  'red-bridge': ['camping', 'rv', 'cabins', 'electric-water'],
  'tracy-ridge': ['camping', 'hiking'],
  'willow-bay': ['camping', 'rv', 'cabins', 'boating', 'electric-water'],
  farnsworth: ['cabins'],
  'kelly-pines': ['camping'],
  'minister-creek': ['camping', 'hiking'],
  'pine-grove': ['camping', 'boating', 'hiking'],
  'handsome-lake': ['camping', 'boating', 'hiking'],
  'hooks-brook': ['camping', 'boating', 'hiking'],
  hopewell: ['camping', 'boating', 'hiking'],
  morrison: ['camping', 'boating', 'hiking'],
  launches: ['boating'],
}

const photoOf = (key: string, from: 'areas' | 'more') =>
  content.sections[from].items?.find((i) => i.key === key)?.photo

/**
 * The Allegheny National Forest page, laid out as: hero with one button, a
 * centred intro, tiles, an angled panel, a full-width photo, a card on a
 * photo, a jump-nav band, then ruled sections of rows. Every word and photo
 * comes from src/content/defaults/allegheny-national-forest.ts and
 * allegheny-day-use-pass.ts.
 */
/**
 * Crisp white specimen framing for the 480x274 2027 Day Use Pass artwork on v2:
 * keeps rendered width <= 292px so natW >= 1.64x renW on 2x/3x DPR with zero
 * cropping, zero scrim/shading, and full clearance inside kinetic tile hover.
 */
const PASS_SPECIMEN_CSS = `
      html[data-ba-v2="1"] [data-ba-allegheny-page] #plan article[data-ba-tile-card]:first-child .ba-kinetic-media {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px 24px;
        background-color: #ffffff;
        border-bottom: 1px solid #e6ece8;
      }
      @media (max-width: 767px) {
        html[data-ba-v2="1"] [data-ba-allegheny-page] #plan article[data-ba-tile-card]:first-child .ba-kinetic-media {
          aspect-ratio: auto;
          min-height: 212px;
          padding: 18px 20px;
        }
      }
      html[data-ba-v2="1"] [data-ba-allegheny-page] #plan article[data-ba-tile-card]:first-child .ba-kinetic-media > div {
        position: relative;
        width: 100%;
        max-width: 292px;
        height: auto;
        aspect-ratio: 480 / 274;
        margin-inline: auto;
        border-radius: 10px;
        overflow: hidden;
        background-color: #ffffff;
        box-shadow:
          0 12px 28px -12px rgba(15, 36, 23, 0.22),
          0 0 0 1px rgba(15, 36, 23, 0.08);
        transition:
          transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 320ms ease;
      }
      html[data-ba-v2="1"] [data-ba-allegheny-page] #plan article[data-ba-tile-card]:first-child .ba-kinetic-media img {
        object-fit: contain;
      }
      @media (hover: hover) and (pointer: fine) {
        html[data-ba-v2="1"] [data-ba-allegheny-page] #plan article[data-ba-tile-card]:first-child:is(:hover, :focus-within) .ba-kinetic-media img {
          transform: none;
        }
        html[data-ba-v2="1"] [data-ba-allegheny-page] #plan article[data-ba-tile-card]:first-child:is(:hover, :focus-within) .ba-kinetic-media > div {
          transform: translateY(-2px);
          box-shadow:
            0 16px 32px -12px rgba(15, 36, 23, 0.28),
            0 0 0 1px rgba(22, 56, 34, 0.14);
        }
      }
`

// dangerouslySetInnerHTML keeps the `>` combinators raw: as a text child, React's
// server render escapes them to `&gt;`, which breaks the selectors and throws
// hydration error #425.
function PassSpecimenStyles() {
  return <style dangerouslySetInnerHTML={{ __html: PASS_SPECIMEN_CSS }} />
}

export default function AlleghenyHubPage() {
  const s = content.sections
  const passCta = { label: 'Buy the 2027 Day Use Pass', url: PASS_PATH, kind: 'internal' as const }
  const recGov = content.ctas.recreationGov
  const [p0, p1, p2, p3] = content.paragraphs

  const tiles: Tile[] = [
    {
      key: 'pass',
      title: pass.name,
      body: `${pass.price} ${pass.priceNote}. ${pass.summary}`,
      photo: pass.art,
      cta: { label: 'See the pass', url: PASS_PATH, kind: 'internal' },
      own: true,
    },
    {
      key: 'campgrounds',
      title: 'Campgrounds and cabins',
      body: 'Check live campsite dates and reserve online.',
      photo: photoOf('willow-bay', 'areas')!,
      cta: { label: 'See the campgrounds', url: '#campgrounds', kind: 'internal' },
    },
    {
      key: 'more',
      title: s.more.heading!,
      body: s.more.intro!,
      photo: photoOf('dewdrop', 'areas')!,
      cta: { label: 'See more places', url: '#more', kind: 'internal' },
    },
    {
      key: 'good',
      title: s.goodToKnow.heading!,
      body: s.goodToKnow.intro!,
      photo: photoOf('tracy-ridge', 'areas')!,
      cta: { label: 'Planning information', url: '#good-to-know', kind: 'internal' },
    },
  ]

  const rows = (from: 'areas' | 'more'): SearchableRow[] =>
    (s[from].items ?? []).map((i) => ({
      key: i.key,
      title: i.title!,
      meta: i.meta,
      body: i.body!,
      photo: i.photo,
      cta: i.href ? { label: 'Book', url: i.href, kind: 'booking' } : undefined,
      features: ALLEGHENY_FEATURES_BY_KEY[i.key] ?? [],
    }))

  const areaRows = rows('areas')
  const moreRows = rows('more')

  return (
    <main data-ba-allegheny-page="" className="min-h-screen">
      <AlleghenyHeaderGate ctaUrl={PASS_PATH}>
        <PropertyHeader brand={ALLEGHENY_BRAND} links={ALLEGHENY_NAV} cta={{ label: 'Buy the Pass', url: PASS_PATH, kind: 'internal' }} />
      </AlleghenyHeaderGate>
      <PageSchema
        url={HUB_PATH}
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        nodes={[recreationArea({ url: HUB_PATH, name: content.name, description: content.seo.description, image: content.hero.src })]}
      />

      <WidgetTapTargets />
      <PassSpecimenStyles />
      <LakesideShell>
        <CenterHero photo={content.hero} title={content.name} cta={passCta} />

        <CenterIntro id="about" heading={s.about.heading!} paragraphs={[content.summary, p0, p3]} />

        <TileGrid id="plan" heading="Plan your visit" tiles={tiles} />

        <AnglePanel
          heading={s.activities.heading!}
          text={p1}
          items={content.features}
          cta={{ label: 'See the campgrounds', url: '#campgrounds', kind: 'internal' }}
          photo={PHOTOS.angle}
        />

        <FullImage photo={PHOTOS.full} />

        <CardOnPhoto
          heading={s.closingCta.heading!}
          text={`${p2} ${s.closingCta.intro}`}
          cta={recGov}
          photo={PHOTOS.band}
        />

        <SubNav
          links={[
            { label: 'Campgrounds', href: '#campgrounds' },
            { label: 'More places', href: '#more' },
            { label: 'Good to know', href: '#good-to-know' },
            { label: 'Day Use Pass', href: '#plan' },
          ]}
        />

        <RowSection
          id="campgrounds"
          heading={s.areas.heading!}
          intro={s.areas.intro}
          rows={areaRows}
          phone="swipe"
          customList={
            <AlleghenyRowListing
              heading={s.areas.heading!}
              rows={areaRows}
              phone="swipe"
              syncUrl
              toolbarAriaLabel="Filter Allegheny campgrounds and cabins"
              suggestionsHeading="Allegheny campgrounds"
            />
          }
        />
        <RowSection
          id="more"
          heading={s.more.heading!}
          intro={s.more.intro}
          rows={moreRows}
          tinted
          phone={{ visible: 4, noun: 'places' }}
          phonePhoto={{ src: '/images/allegheny/kelly-pines-campground.jpg', alt: 'Horse trailers and campers at Kelly Pines Campground in the Allegheny National Forest' }}
          customList={
            <AlleghenyRowListing
              heading={s.more.heading!}
              rows={moreRows}
              phone={{ visible: 4, noun: 'places' }}
              toolbarAriaLabel="Filter more Allegheny places"
              suggestionsHeading="More Allegheny places"
            />
          }
        />

        <section id="good-to-know" className="scroll-mt-16 py-14 md:py-20">
          <div className={frame}>
            <PhoneLeadPhoto photo={{ src: '/images/allegheny/willow-bay-boats.jpg', alt: 'Fishing boats on the Allegheny Reservoir near Willow Bay' }} />
            <div data-reveal="up" className="mb-10 flex items-center gap-5 md:mb-14">
              <span aria-hidden="true" className="h-px flex-1 bg-lake-line" />
              <h2 className="text-center font-lake-serif text-[28px] leading-[1.1] text-lake-ink md:text-[38px]">{s.goodToKnow.heading}</h2>
              <span aria-hidden="true" className="h-px flex-1 bg-lake-line" />
            </div>
            <div className="grid gap-6 md:grid-cols-2 md:gap-8">
              {(s.goodToKnow.items ?? []).map((group) => (
                <div key={group.key} data-reveal="card" data-ba-gtk-group="" className="rounded-xl border border-lake-line bg-white/80 p-6 md:p-7">
                  <h3 className={`${h3} text-lake-ink`}>{group.title}</h3>
                  <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-lake-moss">
                    {(group.items ?? []).map((line) => (
                      <li key={line} className="text-[15px] leading-[1.6] text-lake-mute md:text-base">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <SectionActions className="mt-8 md:mt-10" align="center" primary={content.ctas.forestService} />
          </div>
        </section>
        <PhotoCreditLine credits={PHOTO_CREDITS} />
      </LakesideShell>

      <AlleghenyFooterGate
        ctaUrl={PASS_PATH}
        companyFooter={
          <Footer
            phoneHref={ALLEGHENY_CONTACT.phoneHref}
            phoneDisplay={ALLEGHENY_CONTACT.phoneDisplay}
            email={ALLEGHENY_CONTACT.email}
          />
        }
      >
        <UtilityLinks />
        <CollectionBand current={HUB_PATH} />
        <PropertyFooter contact={ALLEGHENY_FOOTER_CONTACT} current={HUB_PATH} />
      </AlleghenyFooterGate>
    </main>
  )
}
