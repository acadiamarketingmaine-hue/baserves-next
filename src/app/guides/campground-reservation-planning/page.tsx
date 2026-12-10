import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, ref } from '@/lib/schema'
import {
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
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const PAGE_PATH = '/guides/campground-reservation-planning'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Campground Reservation & Pass Planning Guide'
const DESCRIPTION =
  'Reserve a national forest or state park campsite: booking windows, recreation passes, group pavilions, and seasonal opening dates at BA Services parks.'
const HERO = '/images/indian-celina/boat-launch.jpg'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const photos = [
  {
    src: '/images/indian-celina/fishing-pier.jpg',
    alt: 'Fishing pier on a forest lake at Indian-Celina Lakes in Hoosier National Forest, Indiana',
    width: 4928,
    height: 3264,
    href: '/indian-celina-lakes-recreation-area',
    label: 'Indian-Celina Lakes',
  },
  {
    src: '/images/tipsaw-lake/beach-swimming.jpg',
    alt: 'Swimming beach and wooded shore at Tipsaw Lake Recreation Area, Hoosier National Forest',
    width: 2048,
    height: 1539,
    href: '/tipsaw-lake-recreation-area',
    label: 'Tipsaw Lake',
  },
  {
    src: '/images/clear-creek-swimming.jpg',
    alt: 'Swimming beach on Lewis Smith Lake at Clear Creek Recreation Area, Bankhead National Forest',
    width: 2048,
    height: 1365,
    href: '/experiences/clear-creek-recreation-area',
    label: 'Clear Creek',
  },
]

const steps = [
  {
    title: 'Pick the forest or the state park',
    body: (
      <>
        Start with the state hub, then open the recreation area. The{' '}
        <Link href="/states/alabama" className={link}>Alabama hub</Link> covers Bankhead National Forest, and the{' '}
        <Link href="/states/indiana" className={link}>Indiana hub</Link> covers Hoosier National Forest.
      </>
    ),
  },
  {
    title: 'Read the season before the calendar',
    body: (
      <>
        <Link href="/experiences/clear-creek-recreation-area" className={link}>Clear Creek</Link> opens the second Friday of March and closes October 31, with check-in at 2:00 p.m. and check-out by noon. A mountain campground in the{' '}
        <Link href="/monongahela-national-forest" className={link}>Monongahela National Forest</Link> does not share that window.
      </>
    ),
  },
  {
    title: 'Reserve the site or the pavilion',
    body: (
      <>
        Use the reservation button on the park page. The 100-person pavilion at{' '}
        <Link href="/experiences/corinth-recreation-area" className={link}>Corinth Recreation Area</Link> is reserved on Recreation.gov. Published shelter prices, Hardin Ridge from $50 a day and Tipsaw Lake from $40, are on the{' '}
        <Link href="/pricing" className={link}>pricing page</Link>.
      </>
    ),
  },
  {
    title: 'Carry the pass that park actually sells',
    body: (
      <>
        A day-use pass is not a campsite. At Clear Creek and Corinth, the seasonal pass covers one vehicle and up to five people for day use through December 31 of the purchase year, and the windshield sticker has to be displayed. Camping still needs its own reservation. The pass rules are printed on the{' '}
        <Link href="/experiences/clear-creek-recreation-area" className={link}>Clear Creek page</Link>.
      </>
    ),
  },
]

const regions = [
  {
    title: 'National forest concessions',
    body: (
      <>
        <Link href="/hoosier-national-forest" className={link}>Hoosier National Forest</Link> has three developed recreation areas, and each one takes campsite reservations. <Link href="/bankhead-national-forest" className={link}>Bankhead National Forest</Link> is the Clear Creek and Corinth contract on Lewis Smith Lake.
      </>
    ),
  },
  {
    title: 'State parks',
    body: (
      <>
        The <Link href="/states/rhode-island" className={link}>Rhode Island hub</Link> is Burlingame State Park, with sites in the Main Camp Area, the 400 Area, and the 500 Area. The <Link href="/states/missouri" className={link}>Missouri hub</Link> is Meramec State Park and Washington State Park, including the CCC cabins.
      </>
    ),
  },
  {
    title: 'Concessions that start in 2027',
    body: (
      <>
        <Link href="/allegheny-national-forest" className={link}>Allegheny National Forest</Link> and <Link href="/ozark-st-francis-national-forest/white-rock-mountain" className={link}>White Rock Mountain</Link> are concessions BA Services takes over on January 1, 2027. Those pages say so in the opening and point reservations at Recreation.gov. They do not describe BA Services as the operator before that date. White Rock reservations have a two-night minimum.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'How do I reserve a campsite at a BA Services national forest?',
    a: 'Open the recreation area page and use its reservation button. Hoosier National Forest areas and the reservable Bankhead campgrounds book on Recreation.gov. The button on that page is the current calendar.',
  },
  {
    q: 'What is a recreation pass, and where do I need one?',
    a: 'A pass is for day use. It does not hold a campsite. At Clear Creek and Corinth, a seasonal day-use pass covers one vehicle and up to five people through December 31 of the purchase year, and it has to be displayed on the windshield. Other parks print their own fee on the park page.',
  },
  {
    q: 'Can I reserve a group pavilion?',
    a: 'Yes where the park page says the pavilion is reservable. Corinth has a 100-person pavilion on Recreation.gov. Clear Creek has reservable 50-person pavilions by the beach and on the point. Hardin Ridge picnic shelters start at $50 a day and the Tipsaw Lake pavilion starts at $40, as printed on the pricing page.',
  },
  {
    q: 'When do the campgrounds open?',
    a: 'Each park prints its own season. Clear Creek opens the second Friday of March and closes October 31. Do not use that window for a Monongahela campground. Read the forest page before you lock dates.',
  },
  {
    q: 'Which forests are new concessions?',
    a: 'Allegheny National Forest and White Rock Mountain, on the Ozark-St. Francis National Forests, are concessions BA Services takes over on January 1, 2027. Until that date those pages describe the forest and the Recreation.gov listings. They do not describe BA Services as the current operator.',
  },
]

export default function CampgroundReservationPlanningGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Campground Reservation Planning"
        description={DESCRIPTION}
        type="WebPage"
        image={HERO}
        mainEntity={`${PAGE_URL}#article`}
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Campground Rentals', url: '/experiences/categories/campground-rentals' },
        ]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}${HERO}`,
            datePublished: '2026-12-03',
            dateModified: '2026-12-03',
            author: ref(ID.business),
            publisher: ref(ID.business),
            mainEntityOfPage: ref(PAGE_URL),
            inLanguage: 'en-US',
          },
          {
            '@type': 'FAQPage',
            '@id': `${PAGE_URL}#faq`,
            mainEntity: guideFaqs.map((item) => ({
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
            src: HERO,
            alt: 'Forest-lined lake and boat launch at Indian-Celina Lakes, Hoosier National Forest, southern Indiana',
          }}
          eyebrow="Reservation, Pass and Day-Use Guide"
          title="Campground Reservation Planning"
          titleClassName="mt-4 font-lake-serif text-[40px] leading-[1.02] tracking-[-0.015em] [text-wrap:balance] md:text-[60px] lg:text-[76px]"
          subhead="Passes, pavilions, and the season, settled before you reserve."
          subline="Dates and fees are the ones printed on each park page."
          booking={{
            title: 'Plan Your Stay',
            text: 'Open the recreation areas and reserve on the calendar that park uses.',
            availabilityCue: 'Park pages show the live calendar',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="Before you pick dates"
          heading="The park page is the booking window"
          lead="A national forest site, a state park cabin, and a day-use pavilion do not share one calendar. Read the page for that place, then reserve."
          phonePhoto={{
            src: '/images/Corinth-Camp-2048x1365.jpg',
            alt: 'Wooded campsites at Corinth Recreation Area in Bankhead National Forest',
          }}
          phoneFold
          facts={[
            { key: 'window', value: 'Park page', label: 'Where the window is printed' },
            { key: 'pass', value: 'Day-use', label: 'What a pass covers' },
            { key: 'season', value: 'Per park', label: 'Opening dates' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[{ label: 'Plan your stay', url: '/#plan-your-stay', kind: 'internal', style: 'link' }]}
          />
        </IntroFacts>

        <section id="the-places" data-ba-guide-places="" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="On the water"
              heading="Shores and day-use groves you can actually book"
              intro="Three recreation areas BA Services operates today. Each photo links to the page that prints the sites and the season."
            />
            <PhoneSwipe count={photos.length} label="recreation area photos">
              <ul data-ba-guide-photo-grid="" className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {photos.map((photo) => (
                  <li key={photo.href}>
                    <Link href={photo.href} className="group block">
                      <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          sizes="(min-width: 1024px) 420px, 100vw"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className={`${link} mt-3 inline-flex min-h-11 items-center text-[15px] font-medium text-lake-ink`}>
                        {photo.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </PhoneSwipe>
          </div>
        </section>

        <section id="how-a-reservation-gets-made" data-ba-guide-steps="" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Corinth-Pavillion-2048x1365.jpg',
                alt: 'Lakeside group picnic pavilion at Corinth Recreation Area',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="The mechanism"
              heading="How a reservation gets made"
              intro="Four steps. The same order covers a weekend site, a cabin, and a pavilion."
            />
            <ShowAllList total={steps.length} visible={2} noun="steps">
              <ol data-ba-guide-step-grid="" className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {steps.map((step, i) => (
                  <li key={step.title} data-ba-guide-step-card="" className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <Eyebrow label={String(i + 1).padStart(2, '0')} />
                    <h3 className="mt-3 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[32px]">{step.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{step.body}</p>
                  </li>
                ))}
              </ol>
            </ShowAllList>
          </div>
        </section>

        <section id="by-forest" data-ba-guide-forests="" className="py-14 md:py-24 scroll-mt-28">
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Burlingame1-2048x1365.jpg',
                alt: 'Watchaug Pond shoreline at Burlingame State Park in Rhode Island',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="By place"
              heading="What changes from forest to forest"
              intro="The rule that matters is the one on that park's page, not a national default."
            />
            <ShowAllList total={regions.length} visible={2} noun="forest groups">
              <div data-ba-guide-forest-list="" className="grid grid-cols-1 gap-10">
                {regions.map((region) => (
                  <div key={region.title} data-ba-guide-forest-item="" className="max-w-3xl border-t border-lake-line pt-8">
                    <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[32px]">{region.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{region.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <section id="reservation-faq" data-ba-guide-faq="" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/meramec-state-park/cabin-2.jpg',
                alt: 'Woodland rental cabin at Meramec State Park in Missouri',
              }}
            />
            <div data-ba-guide-faq-col="" className="mx-auto max-w-3xl">
              <Eyebrow label="Questions" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>Questions before you reserve</h2>
              <div data-ba-guide-faq-list="" className="divide-y divide-lake-line border-b border-t border-lake-line">
                {guideFaqs.map((item) => (
                  <PhoneFaqItem
                    key={item.q}
                    q={item.q}
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.a}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
              <p className="mt-8 text-[15px] leading-[1.65] text-lake-mute">
                Holiday weekends are a separate problem. The{' '}
                <Link href="/guides/campground-reservation-timing-peak-season-planning-guide" className={link}>reservation timing guide</Link>{' '}
                covers when those dates fill. The{' '}
                <Link href="/experiences" className={link}>recreation directory</Link>{' '}
                is the full list of parks.
              </p>
              <p className="mt-3 text-[15px] leading-[1.65] text-lake-mute">
                For burn-ban checks, bear-safe food storage, and quiet hours before you arrive, read our{' '}
                <Link href="/guides/national-forest-camping-etiquette-fire-safety" className={link}>national forest camping etiquette and fire safety guide</Link>, or plan reunions and shelter bookings with our{' '}
                <Link href="/guides/national-forest-group-camping-pavilion-reservations" className={link}>group camping and pavilion reservations guide</Link>.
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{
            src: '/images/monongahela/spruce-knob-panorama.jpg',
            alt: 'Spruce Knob panorama in the Monongahela National Forest, West Virginia',
          }}
          heading="Pick the park and reserve the date"
          text="Open the recreation area, read the season and the pass, then use that page's reservation button. Call if the pavilion or the group site is the piece you need held."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Plan your stay', url: '/#plan-your-stay', kind: 'internal' }}
          availability={{ place: 'BA Services recreation areas', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          v2MobileBar={false}
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
