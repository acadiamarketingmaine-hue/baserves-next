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
import { ALLEGHENY_BRAND, ALLEGHENY_CONTACT, ALLEGHENY_FOOTER_CONTACT, ALLEGHENY_NAV } from './AlleghenyPassFacts'
import { AlleghenyFooterGate, AlleghenyHeaderGate } from './AlleghenyShellGate'
import { PhotoCreditLine, WidgetTapTargets, AnglePanel, CardOnPhoto, CenterHero, CenterIntro, FullImage, RowSection, SubNav, TileGrid, type Row, type Tile } from './model-layout'

export const HUB_PATH = '/allegheny-national-forest'

const photoOf = (key: string, from: 'areas' | 'more') =>
  content.sections[from].items?.find((i) => i.key === key)?.photo

/**
 * The Allegheny National Forest page, laid out as: hero with one button, a
 * centred intro, tiles, an angled panel, a full-width photo, a card on a
 * photo, a jump-nav band, then ruled sections of rows. Every word and photo
 * comes from src/content/defaults/allegheny-national-forest.ts and
 * allegheny-day-use-pass.ts.
 */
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
      body: 'Reserve these sites on Recreation.gov.',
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

  const rows = (from: 'areas' | 'more'): Row[] =>
    (s[from].items ?? []).map((i) => ({
      key: i.key,
      title: i.title!,
      meta: i.meta,
      body: i.body!,
      photo: i.photo,
      cta: i.href ? { label: 'Reserve on Recreation.gov', url: i.href, kind: 'booking' } : undefined,
    }))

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

        <RowSection id="campgrounds" heading={s.areas.heading!} intro={s.areas.intro} rows={rows('areas')} />
        <RowSection id="more" heading={s.more.heading!} intro={s.more.intro} rows={rows('more')} tinted />

        <section id="good-to-know" className="scroll-mt-16 py-14 md:py-20">
          <div className={frame}>
            <div data-reveal="up" className="mb-10 flex items-center gap-5 md:mb-14">
              <span aria-hidden="true" className="h-px flex-1 bg-lake-line" />
              <h2 className="text-center font-lake-serif text-[28px] leading-[1.1] text-lake-ink md:text-[38px]">{s.goodToKnow.heading}</h2>
              <span aria-hidden="true" className="h-px flex-1 bg-lake-line" />
            </div>
            <div className="grid gap-6 md:grid-cols-2 md:gap-8">
              {(s.goodToKnow.items ?? []).map((group) => (
                <div key={group.key} data-reveal="card" className="rounded-xl border border-lake-line bg-white/80 p-6 md:p-7">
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
