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

const PAGE_PATH = '/guides/national-forest-camping-etiquette-fire-safety'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'National Forest Camping Etiquette & Fire Safety Guide'
const DESCRIPTION =
  'National forest camping etiquette and fire safety guide: burn-ban checks, bear-safe food storage, quiet hours, generator rules, and Leave No Trace tips.'
const HERO = '/images/Corinth-Camp-2048x1365.jpg'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const forestShowcase = [
  {
    src: '/images/monongahela/spruce-treetops.jpg',
    alt: 'High-elevation spruce canopy across the Monongahela National Forest in West Virginia',
    width: 2048,
    height: 1365,
    href: '/monongahela-national-forest',
    label: 'Monongahela National Forest',
  },
  {
    src: '/images/bankhead-forest.jpg',
    alt: 'Wooded ridge and hardwood forest canopy in Bankhead National Forest, Alabama',
    width: 2048,
    height: 1176,
    href: '/bankhead-national-forest',
    label: 'Bankhead National Forest',
  },
  {
    src: '/images/indian-celina/boat-launch.jpg',
    alt: 'Forest shoreline and calm lake waters at Indian-Celina Lakes in Hoosier National Forest, Indiana',
    width: 4500,
    height: 3000,
    href: '/hoosier-national-forest',
    label: 'Hoosier National Forest',
  },
]

const fieldRules = [
  {
    title: 'Campfire Safety & Burn-Ban Rules',
    body: (
      <>
        Keep every campfire inside the established metal fire ring, clear overhanging brush, and confirm local burn bans at the gatehouse before lighting tinder. Buy kiln-dried or locally sourced firewood near camp rather than transporting wood across state lines, which prevents invasive pests from entering{' '}
        <Link href="/bankhead-national-forest" className={link}>Bankhead National Forest</Link> and{' '}
        <Link href="/experiences/clear-creek-recreation-area" className={link}>Clear Creek Recreation Area</Link>.
        Before leaving your site or turning in for the night, drown embers with water, stir the ash bed, and feel the coals cold to the touch.
      </>
    ),
  },
  {
    title: 'Bear-Safe Food Storage',
    body: (
      <>
        Never store groceries, coolers, pet bowls, or scented toiletries inside a tent. Lock food and garbage inside a hard-sided vehicle trunk with windows rolled up, or use posted food-storage lockers and bear-resistant dumpsters in mountain loops across the{' '}
        <Link href="/monongahela-national-forest" className={link}>Monongahela National Forest</Link>. For backcountry day hikes and wildlife distance rules, pair this checklist with our{' '}
        <Link href="/guides/maine-trail-hiking-wildlife-safety-guide" className={link}>trail and wildlife safety guide</Link>.
      </>
    ),
  },
  {
    title: 'Quiet Hours & Generator Etiquette',
    body: (
      <>
        Most BA Services campgrounds enforce quiet hours from 10:00 PM to 7:00 AM, when voices, music, vehicle doors, and generators stay silent so neighboring loops can rest. On non-electric loops, follow posted generator windows such as 8:00 AM to 8:00 PM at{' '}
        <Link href="/experiences/burlingame-state-park" className={link}>Burlingame State Park</Link>, aim inverter exhaust away from adjacent picnic tables, and review amp ratings in our{' '}
        <Link href="/guides/rv-camping-hookups-site-selection-guide" className={link}>RV hookups and site selection guide</Link>.
      </>
    ),
  },
  {
    title: 'Leave No Trace & Pack-Out Checklist',
    body: (
      <>
        Keep tents, chairs, and vehicles on the hardened pad so tree roots and shoreline banks stay intact, and never wash dishes or dump greywater directly into lakes, creeks, or spigots. Do a slow perimeter sweep before checkout for foil scraps, bottle caps, and fishing line around loops in{' '}
        <Link href="/hoosier-national-forest" className={link}>Hoosier National Forest</Link> and{' '}
        <Link href="/indian-celina-lakes-recreation-area" className={link}>Indian-Celina Lakes</Link>.
      </>
    ),
  },
  {
    title: 'Family & Group Site Prep',
    body: (
      <>
        Count extra vehicles and trailers before arrival, keep pets leashed on a six-foot lead at all times, and note youth curfews requiring children under 17 on their campsite by 10:00 PM where posted. For reunions or multi-rig weekends, check pavilion capacity at{' '}
        <Link href="/experiences/corinth-recreation-area" className={link}>Corinth Recreation Area</Link> or filter loops with the{' '}
        <Link href="/experiences/rv-and-group-finder" className={link}>RV and group site finder</Link>.
      </>
    ),
  },
]

const regionalNotes = [
  {
    title: 'National forest concessions',
    body: (
      <>
        Federal forest campgrounds follow U.S. Forest Service fire orders and food-storage directives alongside posted loop rules. Check current seasonal conditions on the{' '}
        <Link href="/states/west-virginia" className={link}>West Virginia hub</Link> and{' '}
        <Link href="/states/indiana" className={link}>Indiana hub</Link> before packing stoves, firewood, or bear canisters.
      </>
    ),
  },
  {
    title: 'State parks and lakeside loops',
    body: (
      <>
        State-managed campgrounds often post tighter generator hours, firewood quarantine rules, and shoreline quiet zones near swimming beaches. Compare lakeside loops through the{' '}
        <Link href="/states/alabama" className={link}>Alabama hub</Link> and{' '}
        <Link href="/states/maine" className={link}>Maine parks hub</Link> before you reserve.
      </>
    ),
  },
  {
    title: 'On-site camp hosts and gatehouse support',
    body: (
      <>
        Every BA Services recreation area is staffed with trained on-site hosts and maintenance personnel who know current fire-danger levels, firewood stock, and after-hours check-in procedures. For booking windows and day-use passes, see the{' '}
        <Link href="/guides/campground-reservation-planning" className={link}>campground reservation planning guide</Link> and our{' '}
        <Link href="/campground-planning-guide" className={link}>7-state planning guide</Link>.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Are campfires allowed at BA Services national forest campgrounds?',
    a: 'Campfires are permitted in designated metal fire rings unless local U.S. Forest Service or state fire restrictions are active. Always confirm burn-ban status at the gatehouse, keep flames modest, and drown, stir, and feel coals cold to the touch before leaving camp or sleeping.',
  },
  {
    q: 'Can I bring my own firewood from home to a national forest?',
    a: 'No. Transporting firewood across state lines or long distances spreads invasive forest pests. Purchase kiln-dried or locally sourced firewood at the campground office, from the camp host, or from an approved local vendor near the park.',
  },
  {
    q: 'How should I store food and coolers in bear country?',
    a: 'Keep all food, coolers, cooking utensils, pet food, and scented toiletries out of tents. Lock them inside a hard-sided vehicle with closed windows or in a designated bear-resistant locker, and dispose of trash in campground receptacles before dark.',
  },
  {
    q: 'What are standard quiet hours and generator rules?',
    a: 'Most campgrounds enforce quiet hours from 10:00 PM to 7:00 AM, though some national forest loops post 10:00 PM to 6:00 AM. Generators must stay off during quiet hours, and select parks such as Burlingame State Park limit generator operation to 8:00 AM through 8:00 PM.',
  },
  {
    q: 'What should our group pack out before check-out?',
    a: 'Pack out all trash, food scraps, foil, zip ties, and micro-litter from the fire ring and tent pad, bag recyclables where bins are provided, and leave dishwater out of lakes and spigots. Check out by the posted time—typically noon—so hosts can prepare the pad for arriving campers.',
  },
]

export default function NationalForestCampingEtiquetteGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Camping Etiquette & Fire Safety"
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
            alt: 'Shaded national forest campsites beneath mature pines at Corinth Recreation Area, Bankhead National Forest',
          }}
          eyebrow="National Forest Field Guide"
          title="National Forest Camping Etiquette & Fire Safety"
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[58px] lg:text-[72px]"
          subhead="Campfire discipline, bear-safe storage, quiet hours, and Leave No Trace habits for every loop."
          subline="Follow posted forest orders and camp-host guidance at every BA Services recreation area."
          booking={{
            title: 'Plan Your Stay',
            text: 'Browse national forest and state park campgrounds and book your next campsite.',
            availabilityCue: 'Live calendars on every park page',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="Before you strike a match"
          heading="Good forest etiquette protects the loop for everyone"
          lead="National forest campgrounds stay open, quiet, and wildlife-safe when every camper follows five practical standards from arrival through pack-out."
          phonePhoto={{
            src: '/images/monongahela/spruce-treetops.jpg',
            alt: 'Spruce canopy over national forest campgrounds in Monongahela National Forest',
          }}
          phoneFold
          facts={[
            { key: 'fire', value: 'Dead Out', label: 'Drown, stir, and feel cold' },
            { key: 'quiet', value: '10 PM – 7 AM', label: 'Standard overnight quiet hours' },
            { key: 'wood', value: 'Buy Local', label: 'Keep invasive pests out' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[{ label: 'Plan your stay', url: '/#plan-your-stay', kind: 'internal', style: 'link' }]}
          />
        </IntroFacts>

        <section id="managed-forests" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Where these rules live"
              heading="Three national forests where stewardship shows on every loop"
              intro="From high-elevation spruce ridges to hardwood lake basins, these national forest recreation areas rely on responsible campers every season."
            />
            <PhoneSwipe count={forestShowcase.length} label="national forest photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {forestShowcase.map((photo) => (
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

        <section id="etiquette-and-fire-safety" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/campsite1.jpg',
                alt: 'Clean wooded campsite loop in Hoosier National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="The five essentials"
              heading="Five Field Rules for a Safe, Respectful Forest Stay"
              intro="Use these five checks on arrival day, around the fire ring, and before checkout so your site stays welcoming for wildlife and the next family."
            />
            <ShowAllList total={fieldRules.length} visible={4} noun="rules">
              <ol className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {fieldRules.map((rule, i) => (
                  <li key={rule.title} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <Eyebrow label={String(i + 1).padStart(2, '0')} />
                    <h3 className="mt-3 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{rule.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{rule.body}</p>
                  </li>
                ))}
              </ol>
            </ShowAllList>
          </div>
        </section>

        <section id="by-forest-and-park" className="py-14 md:py-24 scroll-mt-28">
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/monongahela/spruce-knob-panorama.jpg',
                alt: 'Spruce Knob mountain panorama in Monongahela National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Local proof & park rules"
              heading="How Rules Vary by Forest & State Park"
              intro="National forests and state parks post site-specific rules at the gatehouse. Confirm the details for your exact destination before you roll in."
            />
            <ShowAllList total={regionalNotes.length} visible={2} noun="regions">
              <div className="grid grid-cols-1 gap-10">
                {regionalNotes.map((note) => (
                  <div key={note.title} className="max-w-3xl border-t border-lake-line pt-8">
                    <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{note.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{note.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <section id="etiquette-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/indian-celina/gatehouse.jpg',
                alt: 'Staffed forest campground gatehouse at Indian-Celina Lakes Recreation Area',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>Camping Etiquette &amp; Fire Safety Questions</h2>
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
                Still finalizing your gear list? Pair this guide with our{' '}
                <Link href="/guides/first-time-tent-camping-maine-gear-checklist-guide" className={link}>tent camping gear checklist</Link>{' '}
                or browse the full{' '}
                <Link href="/experiences" className={link}>recreation area directory</Link>{' '}
                to pick your next loop.
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{
            src: '/images/monongahela/scenic-drive.jpg',
            alt: 'Tree-lined forest road winding through the Monongahela National Forest, West Virginia',
          }}
          heading="Pack smart and reserve your forest campsite"
          text="Explore national forest campgrounds and state parks managed by BA Services, check posted seasonal dates, and reserve directly on the park page."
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
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
