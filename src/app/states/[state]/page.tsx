import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ORIGIN } from '@/lib/schema'
import { getPropertyContent, type Cta } from '@/content'
import { STATE_EXTRA_CAMPGROUNDS, STATE_HUBS, stateHubBySlug } from '@/content/state-directory'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import Arrow from '@/components/property/lakeside/Arrow'
import {
  Breadcrumb,
  ClosingCta,
  Eyebrow,
  Hero,
  LakesideShell,
  RelatedPagesBand,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  eyebrow as eyebrowClass,
  frame,
  h3,
} from '@/components/property/lakeside'

export const revalidate = 300

/** A card in the state hub's park grid — a destination from /states. */
interface ParkCard {
  name: string
  meta: string
  description: string
  image: string
  imageAlt: string
  href: string
  book: Cta
  /** Only shown when the property's own page already publishes a season. */
  season?: string
}

/** A campground that lives under a forest page, listed as text under the grid. */
interface ExtraCampground {
  name: string
  href: string
  description: string
  season?: string
}

const PHONE = '+1 207 307-7903'

export const dynamicParams = false

export function generateStaticParams() {
  return STATE_HUBS.map((group) => ({ state: group.slug }))
}

export async function generateMetadata({ params }: { params: { state: string } }): Promise<Metadata> {
  const group = stateHubBySlug(params.state)
  if (!group || !group.seo) {
    return {
      title: { absolute: 'State Not Found | BA Services' },
      alternates: { canonical: `/states/${params.state}` },
      openGraph: og(`/states/${params.state}`),
    }
  }
  return {
    title: { absolute: group.seo.title },
    description: group.seo.description,
    alternates: { canonical: `/states/${group.slug}` },
    openGraph: og(`/states/${group.slug}`, {
      title: group.seo.title,
      description: group.seo.description,
    }),
    twitter: twitter(group.seo.title, group.seo.description),
  }
}

/** The season wording a property already publishes, if it publishes any. */
function seasonLabel(season?: { label?: string; note?: string }): string | undefined {
  if (!season) return undefined
  return season.label ?? season.note ?? undefined
}

/**
 * The first complete sentence of a paragraph. Several campground summaries in
 * the content layer are cut off mid-sentence, so a card that wants one clean
 * line takes the sentence boundary instead of printing the cut.
 */
function firstSentence(text: string): string {
  const end = text.search(/[.!?](\s|$)/)
  return (end === -1 ? text : text.slice(0, end + 1)).trim()
}

/** The operating window a campground page publishes, as a short season chip. */
function operatingSeason(paragraphs: string[] | undefined): string | undefined {
  const hit = paragraphs?.find((paragraph) => /typically operates/i.test(paragraph))
  if (!hit) return undefined
  const range = hit.match(/typically operates from ([^,.]*?)\s+(?:through|to)\s+([^,.;]*)/i)
  if (range) return `${range[1]} – ${range[2]}`
  const sentence = hit.match(/typically operates[^.]*\./i)
  return sentence ? sentence[0] : undefined
}

export default async function StateHubPage({ params }: { params: { state: string } }) {
  const group = stateHubBySlug(params.state)
  if (!group || !group.hero || !group.seo) notFound()

  const cards: ParkCard[] = await Promise.all(
    group.destinations.map(async (dest): Promise<ParkCard> => {
      const slug = dest.href.replace(/^\/(experiences\/)?/, '')
      const content = await getPropertyContent(slug)
      return {
        name: dest.name,
        meta: dest.meta,
        description: dest.description,
        image: dest.image,
        imageAlt: dest.name,
        href: dest.href,
        book: await resolveBookingCta(dest.href),
        season: seasonLabel(content?.season),
      }
    }),
  )

  // Campgrounds that live under a forest page still belong on the state hub.
  // Every word here comes from that campground's own published content.
  const extraSlugs = STATE_EXTRA_CAMPGROUNDS[group.code] ?? []
  const extraCampgrounds = (
    await Promise.all(
      extraSlugs.map(async (slug): Promise<ExtraCampground | null> => {
        const content = await getPropertyContent(slug)
        if (!content) return null
        return {
          name: content.name,
          href: `/monongahela-national-forest/${slug}`,
          description: firstSentence(content.paragraphs[0] ?? content.summary),
          season: operatingSeason(content.paragraphs) ?? seasonLabel(content.season),
        }
      }),
    )
  ).filter((entry): entry is ExtraCampground => entry !== null)

  const bookingCard = cards.find((card) => card.book.kind === 'booking')
  const closingPrimary: Cta = bookingCard
    ? { label: 'Check Availability', url: bookingCard.book.url, kind: bookingCard.book.kind }
    : { label: 'See Rates & Availability', url: '/pricing', kind: 'internal' }

  const itemList = [...cards, ...extraCampgrounds].filter(
    (entry, index, list) => list.findIndex((other) => other.href === entry.href) === index,
  )

  return (
    <main data-ba-state-hub-page="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url={`/states/${group.slug}`}
        name={group.seo.title}
        crumbName={group.name}
        crumbs={[{ name: 'States', url: '/states' }]}
        description={group.seo.description}
        type="CollectionPage"
        image={group.hero.src}
        nodes={[
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}/states/${group.slug}#parks`,
            name: `${group.name} parks and campgrounds managed by BA Services`,
            numberOfItems: itemList.length,
            itemListElement: itemList.map((entry, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'Park',
                '@id': `${ORIGIN}${entry.href}#place`,
                name: entry.name,
                description: entry.description,
                url: `${ORIGIN}${entry.href}`,
              },
            })),
          },
        ]}
      />

      <LakesideShell>
        <Hero
          photo={group.hero}
          breadcrumb={<Breadcrumb items={[{ label: 'States', href: '/states' }, { label: group.name }]} />}
          title={`Camping and Recreation Areas in ${group.name}`}
          titleClassName="mt-4 font-lake-serif text-[40px] leading-[1.02] tracking-[-0.015em] [text-wrap:balance] md:text-[60px] lg:text-[76px]"
          subhead={`Lakes, forest campgrounds, and cabins across ${group.name}.`}
          booking={{
            title: `${group.name} Camping`,
            text: `Every BA Services campground, recreation area, and cabin property in ${group.name}, in one place.`,
            cta: { label: `See ${group.name} Parks`, url: '#state-parks', kind: 'internal' },
            phone: PHONE,
          }}
        />

        {/* Peak Interest — the state's parks as cards */}
        <section id="state-parks" className={`scroll-mt-24 py-14 md:py-24 lg:py-[112px] ${bandWhite}`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Parks & Campgrounds"
              heading={`Where to Camp in ${group.name}`}
              intro={`${itemList.length} ${
                itemList.length === 1 ? 'property' : 'properties'
              } in ${group.name}, each with its own campsites, cabins, and amenities.`}
            />
            <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:mt-14 md:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => {
                const hasRealBooking = card.book.kind === 'booking' && Boolean(card.book.url) && card.book.url !== card.href
                return (
                <li key={card.href} data-ba-state-card="" className="lk-card flex flex-col">
                  <Link
                    href={card.href}
                    data-ba-state-media=""
                    className="lk-zoom relative block aspect-[3/2] overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                  >
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                      className="object-cover"
                    />
                  </Link>
                  <div data-ba-state-content="" className="flex flex-1 flex-col">
                    <span data-ba-v2-only="" data-ba-state-badge="" aria-hidden="true">
                      <ActionSymbol href={hasRealBooking ? card.book.url : card.href} className="h-4 w-4 shrink-0" />
                    </span>
                    <p data-ba-state-meta="" className={`${eyebrowClass} mt-5 text-lake-moss`}>{card.meta}</p>
                    <h3 data-ba-state-card-title="" className={`${h3} mt-2 text-[24px] text-lake-ink md:text-[26px]`}>
                      <Link
                        href={card.href}
                        className="hover:underline hover:decoration-lake-line hover:underline-offset-4"
                      >
                        {card.name}
                      </Link>
                    </h3>
                    <div data-ba-state-reveal="">
                      <div data-ba-state-reveal-inner="">
                        <p data-ba-state-card-body="" className="mt-2.5 text-[15px] leading-[1.6] text-lake-mute">{card.description}</p>
                        {card.season && (
                          <p className="mt-2 text-[13.5px] leading-[1.45] text-lake-mute">
                            <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-lake-moss">
                              Season
                            </span>{' '}
                            {card.season}
                          </p>
                        )}
                        <div data-ba-state-card-actions="" className="mt-4 flex flex-wrap items-center gap-3 pt-1">
                          {hasRealBooking && (
                            <a
                              href={card.book.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Book ${card.name}`}
                              data-ba-state-reserve=""
                              className="ba-cta-gravy inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-lake-spruce px-5 text-[14px] font-medium text-lake-paper transition-colors hover:bg-lake-spruce-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                            >
                              <ModalBookingLabel href={card.book.url} fallback="Reserve" variant="book" />
                              <ActionSymbol href={card.book.url} v2Only className="h-3.5 w-3.5 shrink-0" />
                            </a>
                          )}
                          <Link
                            href={card.href}
                            data-ba-state-explore=""
                            className="ba-link-gravy inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                          >
                            <span className="ba-link-text">Explore park</span>
                            <ActionSymbol href={card.href} v2Only className="h-4 w-4 shrink-0" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
                )
              })}
            </ul>

            {/* Campgrounds that sit under their forest's page, listed as text */}
            {extraCampgrounds.length > 0 && (
              <div className="mt-14 border-t border-lake-line pt-10">
                <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[32px]">
                  Campgrounds inside {group.name}
                </h3>
                <ul className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
                  {extraCampgrounds.map((campground) => (
                    <li key={campground.href}>
                      <h4 className="text-[19px] font-semibold leading-[1.3] text-lake-ink">
                        <Link
                          href={campground.href}
                          className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lake-spruce"
                        >
                          {campground.name}
                        </Link>
                      </h4>
                      <p className="mt-2 text-[15px] leading-[1.6] text-lake-mute">{campground.description}</p>
                      {campground.season && (
                        <p className="mt-2 text-[14px] leading-[1.5] text-lake-mute">
                          <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-lake-moss">
                            Season
                          </span>{' '}
                          {campground.season}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Deep specifics — built only from the park copy above */}
        <section className={`py-14 md:py-24 lg:py-[104px] ${bandTint}`}>
          <div className={frame}>
            <div className="max-w-[820px]">
              <Eyebrow label={`${group.name} at a glance`} rule />
              <h2 className="mt-4 font-lake-serif text-[40px] leading-[1.05] tracking-[-0.01em] text-lake-ink md:text-[56px]">
                What these {group.name} sites offer
              </h2>
              {group.intro?.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="mt-5 text-[16px] leading-[1.7] text-lake-mute md:text-[17px]">
                  {paragraph}
                </p>
              ))}
              <p className="mt-6 text-[16px] leading-[1.7] text-lake-mute md:text-[17px]">
                Rates for cabins, campsites, and rentals are published on the{' '}
                <Link
                  href="/pricing"
                  className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                >
                  rate board
                </Link>
                , and everything BA Services manages in {group.name} is listed on the{' '}
                <Link
                  href={`/states#state-${group.code.toLowerCase()}`}
                  className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                >
                  {group.name} section of the states directory
                </Link>
                .
              </p>
              {group.code !== 'IA' && group.code !== 'UT' && (
                <p className="mt-4 text-[16px] leading-[1.7] text-lake-mute md:text-[17px]">
                  Comparing tent, RV hookup, or group site setups across states? Use the{' '}
                  <Link
                    href="/experiences/rv-and-group-finder"
                    className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink"
                  >
                    interactive RV and group site compatibility finder
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        </section>

        <RelatedPagesBand
          eyebrow="Keep planning"
          heading={`Before you book your ${group.name} site`}
          intro="The rates, the management, and the crew behind these parks."
          links={[
            {
              href: '/pricing',
              meta: 'Published rates',
              title: 'Cabins, campsites & rental rates',
              description:
                'Every published rate for these parks — cabins, motel rooms, watercraft, range passes, shelters, and weddings.',
              cta: 'See the rate board',
            },
            {
              href: '/experiences',
              meta: 'All properties',
              title: 'The full recreation directory',
              description:
                'Compare every BA Services campground, forest, and cabin property across nine states in one list.',
              cta: 'Browse experiences',
            },
            {
              href: '/contact',
              meta: 'Group stays & agencies',
              title: 'Talk to the operations team',
              description:
                'Questions about group camping, accessibility, or agency partnerships go straight to the team that runs these sites.',
              cta: 'Contact BA Services',
            },
          ]}
        />

        <ClosingCta
          photo={group.hero}
          heading={`Book your ${group.name} stay`}
          text={`Check dates and rates at ${group.name} parks, or call us about group camping and agency partnerships.`}
          primary={closingPrimary}
          phone={PHONE}
          secondary={{ label: 'See every state we serve', url: '/states', kind: 'internal' }}
        />

        <StickyBooking
          name={`${group.name} Parks`}
          cta={{ label: `See ${group.name} Parks`, url: '#state-parks', kind: 'internal' }}
          phone={PHONE}
        />
      </LakesideShell>
      <Footer />
    </main>
  )
}
