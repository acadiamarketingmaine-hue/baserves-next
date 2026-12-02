import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ORIGIN } from '@/lib/schema'
import {
  CardRow,
  ClosingCta,
  Eyebrow,
  Hero,
  IntroFacts,
  LakesideShell,
  SectionActions,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
  h2 as h2Class,
} from '@/components/property/lakeside'
import { BOOKING_ORIGIN } from '@/lib/booking'
import { ACTIVITY_SLUGS, EXPERIENCE_CATEGORIES } from '@/data/experience-categories'

const TITLE = 'Experiences by Activity: All 12 Categories | BA Services'
const DESCRIPTION =
  'Fishing, swimming, boating, day-use, camping, hiking, and more: browse every way to spend a day at BA Services recreation areas in seven states.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/experiences/categories' },
  openGraph: og('/experiences/categories', { title: TITLE, description: DESCRIPTION }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const isActivity = (slug: string) => (ACTIVITY_SLUGS as readonly string[]).includes(slug)

const activityCards = EXPERIENCE_CATEGORIES.filter((c) => isActivity(c.slug))
const landCards = EXPERIENCE_CATEGORIES.filter((c) => !isActivity(c.slug))

const planningSteps = [
  {
    step: '01',
    title: 'Pick the Activity First',
    description:
      'Every category below names the parks that actually offer it.',
  },
  {
    step: '02',
    title: 'Open the Park Page',
    description:
      'Check the park page for season and facility details before you pick a date.',
  },
  {
    step: '03',
    title: 'Reserve Online',
    description:
      'Book a campsite, cabin, lodge, or shelter and stay close enough to walk to the water.',
  },
]

const categoryFaqs = [
  {
    q: 'What is there to do at a BA Services recreation area?',
    a: 'Fishing, swimming, boating, day-use picnicking, camping, hiking, kayaking, scenic driving, and conference or pavilion rentals. Each category page lists the parks that offer that activity.',
  },
  {
    q: 'Which parks have fishing and swimming?',
    a: 'Corinth, Clear Creek, Hardin Ridge, Tipsaw, Indian-Celina, Yankee Springs, Burlingame, Meramec, and Long Lake all offer fishing, and most of them pair it with a designated swim area on the same lake.',
  },
  {
    q: 'Do I need to camp to visit for the day?',
    a: 'No. Clear Creek gives full-day access to its swimming beach, boat ramps, shelters, and picnic areas with a Seasonal Day Use Pass.',
  },
]

export default function CategoryIndexPage() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <PageSchema
        url="/experiences/categories"
        routeKey="/experiences/categories"
        name={TITLE}
        crumbName="Categories"
        description={DESCRIPTION}
        type="CollectionPage"
        image="/images/clear-creek-swimming.jpg"
        crumbs={[{ name: 'Experiences', url: '/experiences' }]}
        mainEntity={`${ORIGIN}/experiences/categories#categories`}
        nodes={[
          {
            '@type': 'ItemList',
            '@id': `${ORIGIN}/experiences/categories#categories`,
            name: 'Experiences by activity at BA Services recreation areas',
            description: DESCRIPTION,
            numberOfItems: EXPERIENCE_CATEGORIES.length,
            itemListOrder: 'https://schema.org/ItemListUnordered',
            itemListElement: EXPERIENCE_CATEGORIES.map((c, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: c.name,
              item: `${ORIGIN}/experiences/categories/${c.slug}`,
            })),
          },
          {
            '@type': 'FAQPage',
            '@id': `${ORIGIN}/experiences/categories#faq`,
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
          photo={{ src: '/images/clear-creek-swimming.jpg', alt: 'Swimming beach on Lewis Smith Lake at Clear Creek Recreation Area' }}
          eyebrow="Experiences"
          title="Experiences by Activity"
          subhead="Fishing, swimming, boating, day use and every other reason to visit"
          subline="Twelve categories covering fishing, swimming, boating, camping, hiking and more."
          booking={{
            title: 'Browse Experiences',
            text: 'Twelve categories, a park behind every one, and live online dates.',
            availabilityCue: 'Live online dates at every park',
            cta: { label: 'Browse Categories', url: '#activity-categories', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="Start Here"
          heading="How to Choose an Experience"
          lead="Pick the reason you are going — a fish to catch, a beach for the kids, a ramp for the boat, or a shelter for forty people — and we will show you the parks that actually have it."
          facts={[
            { key: 'categories', value: String(EXPERIENCE_CATEGORIES.length), label: 'Categories' },
            { key: 'activities', value: '4', label: 'On the Water & Day Use' },
            { key: 'states', value: '7', label: 'States' },
          ]}
        >
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {planningSteps.map((item) => (
              <div key={item.step} className="rounded-md border border-lake-line bg-white p-5">
                <span className="text-xs font-semibold tracking-wider text-lake-spruce">{item.step}</span>
                <h3 className="mt-1 font-lake-serif text-[19px] leading-snug text-lake-ink">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-lake-mute">{item.description}</p>
              </div>
            ))}
          </div>
          <SectionActions
            className="mt-8 md:mt-10"
            primary={{ label: 'See All Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[
              { label: 'Parks by State', url: '/states', kind: 'internal', style: 'link' },
              { label: 'Rates & Pricing', url: '/pricing', kind: 'internal', style: 'link' },
            ]}
          />
        </IntroFacts>

        <section id="activity-categories" className={`py-14 md:py-24 lg:py-[120px] ${bandWhite} scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="On the Water & In the Shade"
              heading="Browse by Activity"
              intro="The four reasons people pick a recreation area over a hotel: a fish, a beach, a boat launch, and a picnic table for the afternoon."
            />
            <div className="mt-10">
              <CardRow
                columns={2}
                shape="wide"
                items={activityCards.map((c) => ({
                  key: c.slug,
                  title: c.name,
                  meta: `${c.count} locations`,
                  body: c.blurb,
                  photo: { src: c.image, alt: c.name },
                  href: `/experiences/categories/${c.slug}`,
                  linkLabel: 'Explore',
                }))}
              />
            </div>
          </div>
        </section>

        <section className={`py-14 md:py-20 ${bandTint} border-t border-b border-lake-line`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Stays & Group Space"
              heading="More Ways to Spend a Day"
              intro="Camping, cabins, conference space, and the trails and drives that fill the hours between."
            />
            <div className="mt-10">
              <CardRow
                columns={3}
                shape="wide"
                items={landCards.map((c) => ({
                  key: c.slug,
                  title: c.name,
                  meta: `${c.count} locations`,
                  photo: { src: c.image, alt: c.name },
                  href: `/experiences/categories/${c.slug}`,
                  linkLabel: 'Explore',
                }))}
              />
            </div>
          </div>
        </section>

        <section className={`py-14 md:py-20 ${bandWhite}`}>
          <div className={frame}>
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div className="divide-y divide-lake-line border-t border-b border-lake-line">
                {categoryFaqs.map((item) => (
                  <div key={item.q} className="py-6">
                    <h3 className="font-lake-serif text-[21px] text-lake-ink">{item.q}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-sm text-lake-mute">
                Looking for a specific park?{' '}
                <Link href="/experiences" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
                  Browse all recreation areas
                </Link>
                , read our{' '}
                <Link href="/guides/maine-day-use-parks-swimming-beaches-pavilions-guide" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
                  Maine Day-Use, Beaches &amp; Pavilions Guide
                </Link>
                , our{' '}
                <Link href="/guides/maine-fall-foliage-shoulder-season-camping-guide" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
                  Maine Fall Foliage &amp; Shoulder-Season Camping Guide
                </Link>
                , or{' '}
                <Link href="/pricing" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
                  compare published rates
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{ src: '/images/corinth-swimming.jpg', alt: 'The swimming beach at Corinth Recreation Area on Lewis Smith Lake' }}
          heading="Ready to Pick Your Spot?"
          text="Choose a category, open a park, and reserve online in minutes."
          primary={{ label: 'Reserve / Check Availability', url: BOOKING_ORIGIN, kind: 'booking' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Talk to our team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Reserve / Check Availability', url: BOOKING_ORIGIN, kind: 'booking' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
