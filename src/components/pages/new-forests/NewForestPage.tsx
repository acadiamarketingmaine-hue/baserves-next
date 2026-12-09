import Image from 'next/image'
import type { Metadata } from 'next'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { recreationArea } from '@/lib/schema'
import { siteSettings } from '@/content/defaults/site'
import type { Blurb, PropertyContent, Section } from '@/content/types'
import { newForestRobots } from '@/data/new-forests'
import {
  CardRow,
  ClosingCta,
  Hero,
  IconChipList,
  IntroFacts,
  LakesideShell,
  RuledRows,
  SectionActions,
  SectionHeader,
  StickyBooking,
  body,
  bandTint,
  bandWhite,
  frame,
  h3,
} from '@/components/property/lakeside'
import { siblingsFor } from '@/data/experience-links'

/** Metadata for a gated page: noindex,nofollow until NEW_FORESTS_PUBLIC. */
export function newForestMetadata(content: PropertyContent, path: string): Metadata {
  const robots = newForestRobots(path)
  return {
    title: { absolute: content.seo.title },
    description: content.seo.description,
    alternates: { canonical: path },
    openGraph: og(path),
    // Only set when closed: an explicit `undefined` would wipe the site default.
    ...(robots ? { robots } : {}),
  }
}

/** Short jump-nav labels for section keys on the four National Forest preview pages. */
const NAV_LABELS: Record<string, string> = {
  lodging: 'Lodge & Cabins',
  provided: 'What to Bring',
  campground: 'Campground',
  dayUse: 'Day Use & Parking',
  trails: 'Trails',
  shoresLake: 'Shores Lake',
  weddings: 'Weddings',
  goodToKnow: 'Good to Know',
  areas: 'Campgrounds',
  more: 'More Sites',
  ourSite: 'White Rock',
  lake: 'On the Lake',
  nearby: 'White Rock',
  around: 'Blanchard Springs',
  landmarks: 'Landmarks',
  booking: 'Campgrounds & Booking',
  offices: 'Forest Service Offices',
}

/** One block of a page, laid out by the shape of what is in it. */
function Block({ id, section, items }: { id: string; section: Section; items: Blurb[] }) {
  const lists = items.filter((i) => i.items)
  const cards = items.filter((i) => i.title && i.photo)
  const rows = items.filter((i) => i.title && !i.photo && !i.items)
  const sidePhoto = items.find((i) => i.photo && !i.title)?.photo
  const prose = section.paragraphs ?? []
  return (
    <>
      {section.heading && <SectionHeader heading={section.heading} intro={section.intro} showBridge={false} />}
      {prose.length > 0 && (
        <div className={sidePhoto ? 'grid gap-8 lg:grid-cols-2 lg:gap-12' : 'max-w-[760px]'}>
          <div className="space-y-5">
            {prose.map((p) => (
              <p key={p} className={body}>
                {p}
              </p>
            ))}
          </div>
          {sidePhoto && (
            <div data-reveal="wipe" className="lk-zoom relative aspect-[3/2] overflow-hidden rounded-md">
              <Image src={sidePhoto.src} alt={sidePhoto.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          )}
        </div>
      )}
      {cards.length > 0 && (
        <CardRow
          columns={cards.length === 2 || cards.length === 4 || cards.length === 8 ? 2 : 3}
          shape="wide"
          showBridge={false}
          items={cards.map((c) => ({
            ...c,
            linkLabel: c.href?.includes('recreation.gov') ? 'Reserve on Recreation.gov' : undefined,
          }))}
        />
      )}
      {rows.length > 0 && (
        <RuledRows
          showBridge={false}
          rows={rows.map((r) => ({
            ...r,
            linkLabel: r.href?.includes('recreation.gov') ? 'Reserve on Recreation.gov' : undefined,
          }))}
        />
      )}
      {lists.length > 0 && (
        <div data-block={id} className="grid gap-6 md:grid-cols-2 md:gap-8">
          {lists.map((group) => (
            <div key={group.key} className="rounded-xl border border-lake-line bg-white/80 p-6 md:p-7">
              <h3 className={`${h3} text-lake-ink`}>{group.title}</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-lake-moss">
                {group.items!.map((line) => (
                  <li key={line} className="text-[15px] leading-[1.6] text-lake-mute md:text-base">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/**
 * The page for a new National Forest contract (and White Rock Mountain). Every
 * word and photo comes from its file in src/content/defaults. These pages are
 * not in the website editor yet, so they read the defaults directly.
 */
export default function NewForestPage({ content, path }: { content: PropertyContent; path: string }) {
  const { sections, ctas } = content
  const phone = content.phone ?? siteSettings.phone
  const heroCta = ctas.hero
  const closing = ctas.book ?? ctas.reserve ?? ctas.recreationGov ?? ctas.hero
  const back = ctas.footerBack ?? ctas.footerExperiences
  // Sections with a place of their own: the intro, the feature chips and the closing band.
  const CHIPS = ['activities', 'forestFacts']
  const blocks = Object.entries(sections).filter(([key]) => !['about', 'closingCta', ...CHIPS].includes(key))
  const chips = CHIPS.map((key) => sections[key]).find(Boolean)

  return (
    <main data-ba-new-forest-page="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url={path}
        name={content.seo.title}
        crumbName={content.name}
        description={content.seo.description}
        image={content.hero.src}
        nodes={[
          recreationArea({
            url: path,
            name: content.name,
            description: content.seo.description,
            image: content.hero.src,
          }),
        ]}
      />

      <LakesideShell>
        <Hero
          photo={content.hero}
          eyebrow={content.locationLine}
          title={content.name}
          titleClassName={
            content.name.length > 22
              ? 'mt-4 font-lake-serif text-[42px] leading-[1.02] tracking-[-0.015em] [text-wrap:balance] md:text-[64px] lg:text-[84px]'
              : 'mt-4 font-lake-serif text-[48px] leading-[1.0] tracking-[-0.015em] [text-wrap:balance] md:text-[76px] lg:text-[96px]'
          }
          subline={content.summary}
          showBridge={false}
          booking={{ title: content.name, text: sections.closingCta?.intro, cta: heroCta, phone }}
        />

        <nav data-ba-forest-jumpnav="" aria-label="On this page" className="border-t border-white/10 bg-lake-spruce text-white/90">
          <div className={`${frame} flex items-center gap-6 overflow-x-auto whitespace-nowrap py-1`}>
            <a
              href="#about"
              className="inline-flex min-h-[44px] items-center text-[13px] font-medium uppercase tracking-[0.06em] text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Overview
            </a>
            {blocks.map(([key, section]) => {
              const targetId = key === 'areas' ? 'campgrounds' : key
              const label = NAV_LABELS[key] ?? section.heading
              if (!label) return null
              return (
                <a
                  key={key}
                  href={`#${targetId}`}
                  className="inline-flex min-h-[44px] items-center text-[13px] font-medium uppercase tracking-[0.06em] text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {label}
                </a>
              )
            })}
          </div>
        </nav>

        <IntroFacts
          id="about"
          eyebrow={content.tagline}
          eyebrowRule
          heading={sections.about.heading}
          lead={content.summary}
          paragraphs={content.paragraphs}
          facts={content.stats}
          showBridge={false}
        >
          {ctas.parentForest && <SectionActions className="mt-8 md:mt-10" primary={ctas.parentForest} />}
        </IntroFacts>

        <section data-ba-forest-chips="" className={`py-14 md:py-24 ${bandWhite}`}>
          <div className={frame}>
            <SectionHeader heading={chips?.heading ?? 'Things to do'} showBridge={false} />
            <IconChipList items={content.features} />
          </div>
        </section>

        {blocks.map(([key, section], i) => (
          <section
            key={key}
            // "#campgrounds" is where the hero button lands.
            id={key === 'areas' ? 'campgrounds' : key}
            className={`scroll-mt-24 py-14 md:py-24 ${i % 2 === 1 ? bandTint : ''}`}
          >
            <div className={frame}>
              <Block id={key} section={section} items={section.items ?? []} />
              {key === 'ourSite' && <SectionActions className="mt-8 md:mt-10" primary={heroCta} />}
              {/* A block can carry its own link: ctas.<sectionKey>Link. */}
              {ctas[`${key}Link`] && <SectionActions className="mt-8 md:mt-10" primary={ctas[`${key}Link`]} />}
              {(key === 'goodToKnow' || key === 'offices') && ctas.forestService && (
                <SectionActions className="mt-8 md:mt-10" primary={ctas.forestService} />
              )}
            </div>
          </section>
        ))}

        <ClosingCta
          photo={content.hero}
          heading={sections.closingCta?.heading ?? 'Plan your trip'}
          text={sections.closingCta?.intro}
          primary={closing}
          phone={phone}
          secondary={back}
          availability={closing.kind === 'booking' ? { place: content.name } : undefined}
          placeName={content.name}
          showBridge={false}
          siblings={[...(siblingsFor(path) ?? []).slice(0, 2), { label: 'Parks by State', href: '/states' }]}
        />
        <StickyBooking name={content.name} cta={closing} phone={phone} />
      </LakesideShell>

      <Footer />
    </main>
  )
}
