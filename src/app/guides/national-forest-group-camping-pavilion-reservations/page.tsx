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

const PAGE_PATH = '/guides/national-forest-group-camping-pavilion-reservations'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'National Forest Group Camping & Pavilion Reservations'
const DESCRIPTION =
  'Plan family reunions, scout trips, and pavilion gatherings at BA Services national forest campgrounds: group capacities, parking rules, booking, and FAQs.'
const HERO = '/images/Corinth-Pavillion-2048x1365.jpg'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const showcaseAreas = [
  {
    src: '/images/clear-creek-shelter.jpg',
    alt: 'Shaded group picnic shelter and paved walkway in the day-use area at Clear Creek Recreation Area, Bankhead National Forest',
    width: 2048,
    height: 1365,
    href: '/experiences/clear-creek-recreation-area',
    label: 'Clear Creek Group Shelters (AL)',
  },
  {
    src: '/images/clear-creek-bent-twig.jpg',
    alt: 'Wooded Bent Twig group camping area beneath tall pines at Clear Creek Recreation Area, Bankhead National Forest',
    width: 2048,
    height: 1365,
    href: '/bankhead-national-forest',
    label: 'Bankhead National Forest Group Camps (AL)',
  },
  {
    src: '/images/monongahela/spruce-knob-panorama.jpg',
    alt: 'High-elevation mountain vista across the Monongahela National Forest near Gatewood and Jess Judy group campgrounds in West Virginia',
    width: 2048,
    height: 1365,
    href: '/monongahela-national-forest',
    label: 'Monongahela Group Campgrounds (WV)',
  },
]

const planningPillars = [
  {
    title: 'Group-Site Capacity & Parking Rules',
    body: (
      <>
        Dedicated group sites are sized for organized gatherings rather than squeezing extra tents onto standard pads, which typically cap at six people and two vehicles. At{' '}
        <Link href="/experiences/clear-creek-recreation-area" className={link}>Clear Creek Recreation Area</Link>, Bent Twig Camp and Acorn Camp each hold up to 25 tent campers, while{' '}
        <Link href="/monongahela-national-forest/jess-judy-group-campground" className={link}>Jess Judy Group Campground</Link>{' '}
        accommodates up to 40 guests per site. Every vehicle and trailer must stay on designated asphalt or gravel spurs so forest turf and tree roots stay protected.
      </>
    ),
  },
  {
    title: 'Booking Windows, Passes & Check-In Timing',
    body: (
      <>
        Reserve national forest group campgrounds and shelters well ahead of summer weekends through the park page or Recreation.gov. Standard overnight check-in begins at 2:00 PM with check-out by 12:00 PM, and gated loops such as{' '}
        <Link href="/monongahela-national-forest/gatewood-group-campground" className={link}>Gatewood Group Campground</Link>{' '}
        are unlocked specifically for confirmed reservation holders. Keep in mind that a day-use pass covers entry for one vehicle and up to five people, not an overnight group site; review full pass rules in our{' '}
        <Link href="/guides/campground-reservation-planning" className={link}>campground reservation planning guide</Link>.
      </>
    ),
  },
  {
    title: 'Quiet Hours & Generator Policies',
    body: (
      <>
        Group energy is welcome around the picnic tables during the day, while standard quiet hours run from 10:00 PM to 7:00 AM (10:00 PM to 6:00 AM on select forest loops) so neighboring campers can sleep. Generators must be shut off during quiet hours, and primitive group loops without electric hookups rely on quiet camp routines and lanterns after dark. Pair your arrival brief with our{' '}
        <Link href="/guides/national-forest-camping-etiquette-fire-safety" className={link}>national forest camping etiquette and fire safety guide</Link>{' '}
        before lighting the fire ring.
      </>
    ),
  },
  {
    title: 'Pavilion Amenities: Tables, Grills, Water & Restrooms',
    body: (
      <>
        Day-use pavilions let reunions, church picnics, and youth outings gather beside the water without booking an overnight loop. At{' '}
        <Link href="/experiences/corinth-recreation-area" className={link}>Corinth Recreation Area</Link>, the reservable 100-person pavilion pairs picnic tables and grilling space with nearby flush restrooms, a swimming beach, and a boat launch. Clear Creek offers three 50-person shelters (Oak Leaf, Bay Leaf, and Elm Leaf) near bathhouse facilities, and you can browse shelter listings across the{' '}
        <Link href="/experiences/categories/day-use-and-picnicking" className={link}>day-use and picnicking directory</Link>.
      </>
    ),
  },
  {
    title: 'Matching Group Size to the Right Forest Area',
    body: (
      <>
        Start with headcount, vehicle count, and whether your group needs flush showers or prefers a secluded primitive ridge. Small scout troops of 15 to 25 fit naturally at Clear Creek&apos;s wooded group camps, larger 30-to-40-person retreats thrive at Gatewood or Jess Judy in West Virginia, and lakeside day gatherings of 50 to 100 belong under the pavilions at Corinth,{' '}
        <Link href="/hardin-ridge-recreation-area" className={link}>Hardin Ridge</Link>, or{' '}
        <Link href="/tipsaw-lake-recreation-area" className={link}>Tipsaw Lake</Link>.
      </>
    ),
  },
]

const forestMatches = [
  {
    title: 'Bankhead National Forest, Alabama (25-Camper Group Loops & 50- to 100-Person Pavilions)',
    body: (
      <>
        On Lewis Smith Lake, <Link href="/bankhead-national-forest" className={link}>Bankhead National Forest</Link> gives organizers both overnight group camps and large lakeside shelters. Clear Creek runs from the second Friday of March through October 31 with Bent Twig Camp and Acorn Camp (up to 25 tent campers each, shared bathhouse access) plus three 50-person shelters, while nearby Corinth hosts a 100-person pavilion with flush restrooms and paved parking.
      </>
    ),
  },
  {
    title: 'Monongahela National Forest, West Virginia (30- to 40-Person Secluded Group Retreats)',
    body: (
      <>
        For scout troops, youth programs, and family reunions that want privacy in the Allegheny Highlands,{' '}
        <Link href="/monongahela-national-forest" className={link}>Monongahela National Forest</Link> offers two dedicated group-only campgrounds from spring through late October. Gatewood holds a single gated ridge site for roughly 30 campers with vault restrooms and fire rings, while Jess Judy in Smoke Hole Canyon offers three sites for up to 40 people each with potable water and a dump station nearby at Big Bend Campground.
      </>
    ),
  },
  {
    title: 'Hoosier National Forest, Indiana (Lakeside Shelters & Multi-Site Family Weekends)',
    body: (
      <>
        Groups gathering in southern Indiana can combine lakeside picnic shelters with nearby camping loops across{' '}
        <Link href="/hoosier-national-forest" className={link}>Hoosier National Forest</Link>. Published daily shelter rates start at $40 at Tipsaw Lake and $50 at Hardin Ridge on Monroe Lake, with beach access and boat launches steps away; compare current published shelter and cabin rates on our{' '}
        <Link href="/pricing" className={link}>pricing page</Link>.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'How many people can stay at a BA Services national forest group campsite?',
    a: 'Capacity depends on the specific forest campground. Clear Creek Recreation Area accommodates up to 25 tent campers at Bent Twig Camp and 25 at Acorn Camp, Gatewood Group Campground in Monongahela National Forest holds approximately 30 people on one secluded site, and Jess Judy Group Campground offers three sites for up to 40 people each.',
  },
  {
    q: 'How large are the reservable day-use picnic pavilions?',
    a: 'Corinth Recreation Area on Lewis Smith Lake features a reservable 100-person picnic pavilion with nearby flush restrooms. Clear Creek Recreation Area offers three 50-person reservable group shelters (Oak Leaf, Bay Leaf, and Elm Leaf), and Hoosier National Forest parks at Hardin Ridge and Tipsaw Lake also offer reservable lakeside shelters.',
  },
  {
    q: 'Where do we reserve national forest group camps and pavilions?',
    a: 'National forest group campgrounds and pavilions in Bankhead, Monongahela, and Hoosier National Forests are reserved online through Recreation.gov via the direct booking links on each BA Services park page. Reserve early for peak summer weekends and holiday dates.',
  },
  {
    q: 'What are the parking rules for family reunions and scout caravans?',
    a: 'All vehicles and trailers must be parked on designated asphalt or gravel spurs and day-use lots—never on grass or off-pad forest soil. Standard campsites allow up to two vehicles and six people, so larger caravans should book a dedicated group camp or coordinate extra parking at the gatehouse.',
  },
  {
    q: 'Do primitive group campgrounds have electricity or drinking water?',
    a: 'Primitive group-only campgrounds such as Gatewood and Jess Judy in Monongahela National Forest include fire rings, picnic tables, and vault restrooms, but do not have electric hookups or on-site drinking water (Jess Judy campers can fill water at nearby Big Bend Campground). Groups needing warm showers and flush bathhouses should choose Clear Creek or Corinth.',
  },
  {
    q: 'What quiet hours and generator rules apply to group gatherings?',
    a: 'Most BA Services campgrounds enforce quiet hours from 10:00 PM to 7:00 AM, with select national forest loops posting 10:00 PM to 6:00 AM. Music, loud voices, and generators must stay off during quiet hours, and day-use pavilion guests depart by posted closing hours.',
  },
]

export default function NationalForestGroupCampingPavilionGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Group Camping & Pavilion Reservations"
        description={DESCRIPTION}
        type="WebPage"
        image={HERO}
        mainEntity={`${PAGE_URL}#article`}
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Campground Planning Guide', url: '/campground-planning-guide' },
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
            alt: 'Spacious covered group picnic pavilion surrounded by pines at Corinth Recreation Area, Bankhead National Forest',
          }}
          eyebrow="Group & Pavilion Planning Guide"
          title="National Forest Group Camping & Pavilion Reservations"
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[58px] lg:text-[72px]"
          subhead="Plan family reunions, scout trips, youth retreats, and lakeside pavilion gatherings across BA Services national forest recreation areas."
          subline="Compare group-site capacities, parking rules, amenities, and direct booking doors before you lock in your date."
          booking={{
            title: 'Find Your Group Site',
            text: 'Filter recreation areas by group capacity, hookups, and day-use shelters, or jump straight to live calendars.',
            availabilityCue: 'Direct reservation links on every park page',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="At a glance"
          heading="Built for reunions, scout troops, and day-use gatherings"
          lead="Dedicated national forest group loops and lakeside pavilions keep your whole party together without stretching standard campsite limits."
          phonePhoto={{
            src: '/images/clear-creek-shelter.jpg',
            alt: 'Covered group picnic shelter surrounded by pines at Clear Creek Recreation Area',
          }}
          phoneFold
          facts={[
            { key: 'group-sites', value: '25 – 40', label: 'Campers per dedicated group site' },
            { key: 'pavilions', value: '50 – 100', label: 'Guest capacity at forest pavilions' },
            { key: 'quiet', value: '10 PM – 7 AM', label: 'Standard overnight quiet hours' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'RV & Group Site Finder', url: '/experiences/rv-and-group-finder', kind: 'internal' }}
            secondary={[{ label: 'Browse All Recreation Areas', url: '/experiences', kind: 'internal', style: 'link' }]}
          />
        </IntroFacts>

        <section id="group-destinations" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where groups gather"
              heading="Real National Forest Group Camps & Lakeside Pavilions"
              intro="From shaded 100-person pavilions on Lewis Smith Lake to secluded mountain group loops in West Virginia, every site below is managed on-site by BA Services."
            />
            <PhoneSwipe count={showcaseAreas.length} label="group camp photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {showcaseAreas.map((photo) => (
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

        <section id="group-reservation-essentials" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/shelter.jpg',
                alt: 'Group picnic pavilion at Tipsaw Lake Recreation Area in Hoosier National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="How group reservations work"
              heading="Five Essentials for Group Camping & Pavilion Bookings"
              intro="Confirm these five details before you reserve so every car, cooler, tent, and picnic table fits smoothly on arrival day."
            />
            <ShowAllList total={planningPillars.length} visible={4} noun="essentials">
              <ol className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {planningPillars.map((pillar, i) => (
                  <li key={pillar.title} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <Eyebrow label={String(i + 1).padStart(2, '0')} />
                    <h3 className="mt-3 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{pillar.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{pillar.body}</p>
                  </li>
                ))}
              </ol>
            </ShowAllList>
          </div>
        </section>

        <section id="match-your-forest" className="py-14 md:py-24 scroll-mt-28">
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/meramec-state-park/overlook-pavilion.jpg',
                alt: 'Overlook pavilion overlooking wooded hills at Meramec State Park',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Match group size to forest"
              heading="Where to Book by National Forest & Group Size"
              intro="Pick the forest area whose capacity, water access, and restroom setup fit your itinerary."
            />
            <ShowAllList total={forestMatches.length} visible={2} noun="forest options">
              <div className="grid grid-cols-1 gap-10">
                {forestMatches.map((match) => (
                  <div key={match.title} className="max-w-3xl border-t border-lake-line pt-8">
                    <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{match.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{match.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <section id="group-camping-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/ozark-st-francis/shores-lake-picnic-pavilion.jpg',
                alt: 'Lakeside picnic pavilion at Shores Lake in Ozark-St. Francis National Forests',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>Group Camping &amp; Pavilion Reservation Questions</h2>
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
                Coordinating RVs alongside group tents? Use our{' '}
                <Link href="/experiences/rv-and-group-finder" className={link}>RV and group site finder</Link>{' '}
                or <Link href="/contact" className={link}>contact the BA Services team</Link> for help matching your party to the right forest area.
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{
            src: '/images/clear-creek-acorn-camp.jpg',
            alt: 'Shaded Acorn Camp group camping area among hardwoods at Clear Creek Recreation Area, Bankhead National Forest',
          }}
          heading="Lock in your group camp or lakeside pavilion"
          text="Browse BA Services-managed national forest recreation areas, confirm seasonal dates and amenities, and reserve online or call our team for group planning support."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact our team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services group camps and pavilions', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
