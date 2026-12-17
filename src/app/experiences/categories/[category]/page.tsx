import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, offer, ref, type Node } from '@/lib/schema'
import { ClosingCta, Eyebrow, Hero, IntroFacts, LakesideShell, SectionActions, SectionHeader, StickyBooking, bandTint, bandWhite, body, frame, h2 as h2Class } from '@/components/property/lakeside'
import SectionBridge from '@/components/property/lakeside/SectionBridge'
import { resolveBookingCta } from '@/components/pages/experiences/bookingLinks'
import LocationCard from '@/components/pages/experiences/LocationCard'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { BOOKING_ORIGIN } from '@/lib/booking'
import { EXPERIENCE_CATEGORY_DETAILS as categoryData } from '@/data/experience-category-places'

/**
 * Offers only from rates the card actually prints on this page ("Free" → 0;
 * "Contact for rates" / site counts → no Offer). Never invent a price.
 */
function printedOffers(category: any): Node[] {
  const offers: Node[] = []
  for (const exp of category.experiences as any[]) {
    const price: string = String(exp.price ?? '')
    if (/^free$/i.test(price.trim())) {
      offers.push(offer({ name: `${exp.name} — ${price}`, price: '0', url: exp.href }))
      continue
    }
    const re = /\$\s?([\d,]+(?:\.\d{2})?)/g
    const amounts: number[] = []
    let m: RegExpExecArray | null
    while ((m = re.exec(price)) !== null) {
      const n = Number(m[1].replace(/,/g, ''))
      if (Number.isFinite(n)) amounts.push(n)
    }
    if (!amounts.length) continue
    offers.push(offer({ name: `${exp.name} — ${price}`, price: String(Math.min(...amounts)), url: exp.href }))
  }
  return offers
}

export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  const category = categoryData[params.category]
  if (!category) {
    return {
      title: { absolute: 'Category Not Found | BA Services' },
      alternates: { canonical: `/experiences/categories/${params.category}` },
      openGraph: og(`/experiences/categories/${params.category}`),
    }
  }
  const title = category.seoTitle ?? `${category.name} | BA Services`
  const description = category.seoDescription ?? category.description
  const path = `/experiences/categories/${params.category}`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    // Per-category card: app/experiences/categories/[category]/opengraph-image.tsx
    // (and twitter-image.tsx) render one 1200x630 card per category from the
    // category name, so no two category pages share the site-wide card.
    openGraph: og(path, { title, description, image: null }),
    twitter: twitter(title, description, null),
  }
}

// Unknown slugs are answered by Next's own 404 path (root layout + not-found.tsx in the
// server HTML). A notFound() thrown from the page instead serves an empty
// <html id="__next_error__"> shell until JavaScript runs.
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(categoryData).map((category) => ({ category }))
}

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const category = categoryData[params.category]

  if (!category) notFound()

  const cards = await Promise.all(
    (category.experiences as any[]).map(async (exp) => ({
      ...exp,
      book: await resolveBookingCta(exp.href),
    })),
  )
  const offers = printedOffers(category)
  const steps: { step: string; title: string; description: string }[] =
    category.steps ?? [
      {
        step: '01',
        title: 'Compare Parks & Site Types',
        description: `Review ${category.experiences.length} managed destinations across national forests and state parks with transparent amenities.`,
      },
      {
        step: '02',
        title: 'Pick Your Dates Online',
        description: 'Select your destination below to check real-time availability and lock in your reservation in minutes.',
      },
      {
        step: '03',
        title: 'Arrive to Ready Facilities',
        description: 'On-site BA Services hosts keep sites clean, maintained, and supported throughout your visit.',
      },
    ]
  const categoryFaqs: { q: string; a: string }[] =
    category.faqs ?? [
      {
        q: `How do I book ${category.name.toLowerCase()} with BA Services?`,
        a: `Choose any location in the directory below and click Book or Explore to view live availability, or call our Bangor office at (207) 307-7903 for assistance.`,
      },
      {
        q: `How many locations offer ${category.name.toLowerCase()}?`,
        a: `BA Services currently operates ${category.experiences.length} destinations offering ${category.name.toLowerCase()} across our managed national forests and state parks.`,
      },
      {
        q: 'Are on-site hosts available during my stay?',
        a: 'Yes. Every BA Services recreation area is staffed with local on-site hosts and maintenance crews to assist with check-in, grounds, and park questions.',
      },
    ]
  const ctaLabel: string =
    category.ctaLabel ?? (params.category === 'campground-rentals' ? 'Reserve / Check Availability' : 'Explore & Reserve')

  return (
    <main data-ba-category-page="" data-ba-exp-page="" className="min-h-screen">
      <Navigation />
      <PageSchema
        url={`/experiences/categories/${params.category}`}
        routeKey="/experiences/categories/[category]"
        name={category.seoTitle ?? `${category.name} | BA Services`}
        crumbName={category.name}
        description={category.seoDescription ?? category.description}
        type="CollectionPage"
        image={category.image}
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Categories', url: '/experiences/categories' },
        ]}
        mainEntity={`${ORIGIN}/experiences/categories/${params.category}#experiences`}
        nodes={[
          {
            '@type': 'Service',
            '@id': `${ORIGIN}/experiences/categories/${params.category}#service`,
            name: category.name,
            serviceType: 'Recreation Area Services',
            description: category.description,
            url: `/experiences/categories/${params.category}`,
            provider: ref(ID.business),
            ...(offers.length ? { offers } : {}),
          },
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}/experiences/categories/${params.category}#experiences`,
            name: `${category.name} at BA Services recreation areas`,
            description: category.description,
            numberOfItems: category.experiences.length,
            itemListOrder: 'https://schema.org/ItemListUnordered',
            about: ref(`${ORIGIN}/experiences/categories/${params.category}#service`),
            itemListElement: (category.experiences as any[]).map((exp: any, i: number) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: exp.name,
              item: `${ORIGIN}${exp.href}`,
            })),
          },
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/experiences/categories/${params.category}#faq`,
            mainEntity: categoryFaqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />

      <LakesideShell>
        <Hero
          photo={{
            src:
              params.category === 'campground-rentals'
                ? '/images/corinth-boat-ramp-hero.jpg'
                : category.image,
            alt: category.h1 ?? category.name,
          }}
          sizes={params.category === 'campground-rentals' ? '100vw' : undefined}
          eyebrow={category.eyebrow ?? 'Experiences'}
          title={category.h1 ?? category.name}
          subhead={category.subhead}
          subline={category.description}
          booking={{
            title: `Reserve ${category.name}`,
            text: category.bookingText,
            availabilityCue: category.availabilityCue ?? `${category.experiences.length} managed destinations — live online dates`,
            cta: {
              label: ctaLabel,
              url: '#available-experiences',
              kind: 'internal',
            },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          heading={category.introHeading ?? `Why Book ${category.name} With BA Services`}
          lead={category.introLead ?? category.description}
          facts={[
            { key: 'count', value: String(category.experiences.length), label: 'Locations' },
            ...(category.extraFacts ?? []),
          ]}
        >
          <div data-ba-exp-steps="" className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="rounded-md border border-lake-line bg-white p-5">
                <span className="text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                <h3 className="mt-1 font-lake-serif text-[19px] leading-snug text-lake-ink">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-lake-mute">{item.description}</p>
              </div>
            ))}
          </div>
          <SectionActions
            className="mt-8 md:mt-10"
            primary={{
              label: ctaLabel,
              url: '#available-experiences',
              kind: 'internal',
            }}
            secondary={[
              { label: 'View All Experiences', url: '/experiences', kind: 'internal', style: 'link' },
              ...(params.category === 'swimming-and-beaches' || params.category === 'day-use-and-picnicking'
                ? [{ label: 'Maine Day-Use, Beaches & Pavilions Guide', url: '/guides/maine-day-use-parks-swimming-beaches-pavilions-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'hiking'
                ? [{ label: 'Maine Trail, Hiking & Wildlife Safety Guide', url: '/guides/maine-trail-hiking-wildlife-safety-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'campground-rentals' || params.category === 'scenic-drives'
                ? [{ label: 'Maine Fall Foliage & Camping Guide', url: '/guides/maine-fall-foliage-shoulder-season-camping-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'rv-camping' || params.category === 'campground-rentals'
                ? [{ label: 'RV & Group Site Compatibility Finder', url: '/experiences/rv-and-group-finder', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'rv-camping' || params.category === 'cabin-rentals' || params.category === 'boating-and-boat-launches' || params.category === 'campground-rentals'
                ? [{ label: 'RV Hookups, Cabins & Boat Launch Guide', url: '/guides/rv-hookups-cabin-rentals-boat-launch-access-guide', kind: 'internal' as const, style: 'link' as const }]
                : []),
              ...(params.category === 'campground-rentals'
                ? [
                    { label: 'Reservation FAQs', url: '/faq', kind: 'internal' as const, style: 'link' as const },
                    {
                      label: 'Family, Pet & Accessible Maine Guide',
                      url: '/guides/family-pet-friendly-accessible-maine-camping-guide',
                      kind: 'internal' as const,
                      style: 'link' as const,
                    },
                  ]
                : []),
            ]}
          />
        </IntroFacts>


        {params.category === 'lookout-pavillions' && (
          <section className="pb-10 md:pb-14">
            <div className={frame}>
              <p className={`${body} mx-auto max-w-3xl text-center`}>
                Wedding and group planners often pair a pavilion rental with lodging at{' '}
                <Link href="/long-lake-outdoor-center" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                  Long Lake Outdoor Center
                </Link>{' '}
                or explore{' '}
                <Link href="/experiences/categories/conference-center-rentals" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                  conference center rentals
                </Link>{' '}
                for larger gatherings. Browse{' '}
                <Link href="/experiences/categories/campground-rentals" className="underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">
                  campground rentals
                </Link>{' '}
                when your group needs on-site campsites too.
              </p>
            </div>
          </section>
        )}

        {/* Available Experiences: a photo-led grid with real Explore + Book actions. */}
        <section id="available-experiences" className={`py-14 md:py-24 lg:py-[120px] ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader heading={category.gridHeading ?? 'Explore & Reserve by Location'} />
            {(() => {
              const list = (
                <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                  {cards.map((exp) => (
                    <LocationCard
                      key={exp.name}
                      photo={{ src: exp.image, alt: exp.name }}
                      title={exp.name}
                      meta={exp.location}
                      body={`${category.detailLabel}: ${exp.duration} · ${category.priceLabel}: ${exp.price}`}
                      exploreHref={exp.href}
                      book={exp.book}
                      sizes="(min-width: 1024px) 520px, (min-width: 768px) 60vw, 120vw"
                    />
                  ))}
                </ul>
              )
              // Phones (v2): three or more locations become one swipe row.
              return cards.length >= 3 ? (
                <PhoneSwipe count={cards.length} label="locations">
                  {list}
                </PhoneSwipe>
              ) : (
                list
              )
            })()}
          </div>
        </section>

        <section className={`py-14 md:py-20 ${bandTint}`}>
          <div className={frame}>
            <div className="max-w-3xl">
              <Eyebrow label={category.faqEyebrow ?? 'Booking Answers'} rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
            </div>
            <ShowAllList total={categoryFaqs.length} visible={1} noun="questions">
            <div data-ba-exp-faq-grid="" className="grid gap-6 md:grid-cols-3">
              {categoryFaqs.map((item) => (
                <div key={item.q} className="rounded-md border border-lake-line bg-white p-6">
                  <h3 className="font-lake-serif text-[19px] leading-snug text-lake-ink mb-2">{item.q}</h3>
                  <p className="text-[15px] leading-[1.6] text-lake-mute">{item.a}</p>
                  <SectionBridge heading={item.q} />
                </div>
              ))}
            </div>
            </ShowAllList>
            <div className="mt-8">
              <Link
                href="/faq"
                className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-lake-spruce underline underline-offset-4 hover:text-lake-spruce-dark"
              >
                Read all campground &amp; park FAQs
              </Link>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{ src: category.image, alt: category.h1 ?? category.name }}
          heading={category.closingHeading ?? `Ready to Book ${category.name}?`}
          text={category.closingText ?? 'Compare locations, check open dates, and reserve your spot online in minutes.'}
          primary={{ label: 'Choose a Location', url: '#available-experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact Our Team', url: '/contact', kind: 'internal' }}
          availability={{ place: category.name, bookingUrl: BOOKING_ORIGIN }}
          placeName={category.name}
          siblings={(category.experiences as any[]).slice(0, 3).map((exp: any) => ({ label: exp.name, href: exp.href }))}
        />
        <StickyBooking
          name={category.name}
          cta={{ label: 'Book Your Stay', url: BOOKING_ORIGIN, kind: 'booking' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
