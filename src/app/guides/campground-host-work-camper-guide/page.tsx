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

const PAGE_PATH = '/guides/campground-host-work-camper-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'How to Become a Campground Host or Work Camper'
const DESCRIPTION =
  'See how BA Services hires seasonal campground hosts across national forests and state parks: daily duties, season dates, host sites, and how to apply.'
const HERO = '/images/monongahela/spruce-knob-panorama.jpg'
const APPLY = '/careers?position=Campground%20Host'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const dutyCards = [
  {
    title: 'The gatehouse is the host desk',
    body: (
      <>
        Visitors ask the on-site host at the gatehouse when they need directions, a rule explained, or help the same day. On the Monongahela National Forest that work is guest services and a visible presence: greeting people, sharing maps, and walking the loops. The same front-line role is how{' '}
        <Link href="/monongahela-national-forest" className={link}>Monongahela National Forest</Link>{' '}
        staffs its campgrounds, alongside area managers and gate attendants.
      </>
    ),
  },
  {
    title: 'Mornings are facility readiness',
    body: (
      <>
        Hosts inspect campsites, cabins, bathhouses, and boat ramps every morning so arrivals are clean and stocked. Daily upkeep sits with that host role, while our{' '}
        <Link href="/services/campground-park-maintenance" className={link}>campground maintenance crews</Link>{' '}
        take repairs and infrastructure. You are the person who notices a bathhouse problem before a guest does.
      </>
    ),
  },
  {
    title: 'Forest loops and state parks, same job',
    body: (
      <>
        Hoosier National Forest posts campground hosts and gate attendants at Hardin Ridge, Indian-Celina Lakes, and Tipsaw Lake. State park properties are on the same application list, including Meramec State Park and Washington State Park in{' '}
        <Link href="/states/missouri" className={link}>Missouri</Link>. The careers page lists Campground Host as one seasonal role for multiple locations, not a separate volunteer program.
      </>
    ),
  },
]

const siteCards = [
  {
    title: 'Hoosier season and Hardin Ridge host sites',
    body: (
      <>
        Developed Hoosier campgrounds run from early April through late October under a Forest Service special use permit. Hardin Ridge, on Monroe Lake, runs from early April through mid- to late October and includes nine host sites among 195 campsites in six forested loops. Read the area, then ask which host site applies to the season you want, on the{' '}
        <Link href="/hardin-ridge-recreation-area" className={link}>Hardin Ridge Recreation Area</Link>{' '}
        page.
      </>
    ),
  },
  {
    title: 'Monongahela host-site utilities',
    body: (
      <>
        Spruce Knob Lake Campground typically operates from mid-April through late October. Its developed host site has solar-powered electricity, water, and a sewage holding tank, and the campground has no RV dump station. Seneca Shadows, open early April through late October, has an RV dump station next to the host site. Stuart Recreation Area uses the same mid-April through late October window. Start with{' '}
        <Link href="/monongahela-national-forest/spruce-knob-lake-campground" className={link}>Spruce Knob Lake Campground</Link>{' '}
        if that ridge is the season you want.
      </>
    ),
  },
  {
    title: 'What we do not publish about the site',
    body: (
      <>
        BA Services does not publish a volunteer hours-for-site exchange, a required RV, or a hookup package that comes with the job. The application asks how you will get to work and which location you are applying to. Host-site utilities differ by property—{' '}
        <Link href="/contact" className={link}>confirm the arrangement with our operations team</Link>{' '}
        before you count on a particular pad.
      </>
    ),
  },
]

const applySteps = [
  {
    title: 'Submit the application',
    body: (
      <>
        Complete the form on the{' '}
        <Link href={APPLY} className={link}>careers page</Link>, or download the PDF and email it to OfficeManager@BAServes.com. You can also fax it to 207-307-7902. Choose Campground Host and pick a location from the list, including Bankhead, Hoosier, Monongahela, Meramec, Washington, Burlingame, and Yankee Springs.
      </>
    ),
  },
  {
    title: 'Match states, dates, and background',
    body: (
      <>
        A regional manager reviews your preferred states, season dates, and background. Name the recreation season you can work. Many forest campgrounds open in early or mid-April and close in late October, and Alabama&apos;s Bankhead areas are part of that same nine-state map on{' '}
        <Link href="/states/alabama" className={link}>our Alabama recreation pages</Link>.
      </>
    ),
  },
  {
    title: 'Start with paid on-site training',
    body: (
      <>
        The careers page describes competitive pay without listing a rate, and paid on-site training before the season ramps up. Training covers guest services, facility upkeep, and safety standards. No license is listed as a requirement for the host posting.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Is a work camper the same as a BA Services campground host?',
    a: 'People who travel with an RV often use "work camper" for seasonal host work. BA Services hires that work as Campground Host, a seasonal paid role with on-site training. The site does not describe a volunteer stay or an hours-for-site trade. Ask the operations team how the host site is set up at the property you want.',
    rich: (
      <>
        People who travel with an RV often use &ldquo;work camper&rdquo; for seasonal host work. BA Services hires that work as Campground Host, a seasonal paid role with on-site training listed on our{' '}
        <Link href="/careers" className={link}>careers page</Link>. Ask the operations team how the host site is set up at the property you want.
      </>
    ),
  },
  {
    q: 'Which states hire campground hosts?',
    a: 'BA Services operates campgrounds, national forests, state parks, and DOT rest areas in Alabama, Indiana, Iowa, Maine, Michigan, Missouri, Rhode Island, Utah, and West Virginia. Campground hosts, maintenance crews, and area managers are stationed at every managed property. The host posting itself is seasonal and listed for multiple locations.',
    rich: (
      <>
        BA Services operates campgrounds, national forests, state parks, and DOT rest areas across nine states—browse our{' '}
        <Link href="/states" className={link}>states directory</Link>{' '}
        to see every managed property where campground hosts, maintenance crews, and area managers are stationed.
      </>
    ),
  },
  {
    q: 'What does a campground host do in a day?',
    a: 'Hosts are the person at the gatehouse, inspect campsites, cabins, bathhouses, and boat ramps each morning, and handle guest services and daily upkeep. On national forest contracts that also includes a visible presence on the loops, maps and guidance for visitors, and campground rules. Maintenance technicians handle repairs.',
    rich: (
      <>
        Hosts staff the gatehouse, inspect campsites, cabins, bathhouses, and boat ramps each morning, and handle guest services and daily upkeep alongside our{' '}
        <Link href="/services" className={link}>park operations and maintenance services</Link>. On national forest contracts that also includes walking the loops and sharing maps with visitors.
      </>
    ),
  },
  {
    q: 'When does the host season start and end?',
    a: 'Dates follow each property. Hardin Ridge, Indian-Celina Lakes, and Tipsaw Lake in Hoosier National Forest run from early April through late October, with Hardin Ridge closing mid- to late October. Seneca Shadows runs early April through late October. Spruce Knob Lake and Stuart Recreation Area run mid-April through late October. Confirm the year you are applying for with the operations team.',
    rich: (
      <>
        Dates follow each property.{' '}
        <Link href="/hoosier-national-forest" className={link}>Hoosier National Forest</Link>{' '}
        campgrounds and Seneca Shadows run early April through late October, while Spruce Knob Lake and Stuart Recreation Area run mid-April through late October. Confirm the year you are applying for with the operations team.
      </>
    ),
  },
  {
    q: 'Do I have to bring my own RV?',
    a: 'The Campground Host posting does not require an RV. Some properties have a developed host site: Spruce Knob Lake’s host site includes solar-powered electricity, water, and a sewage holding tank, and Seneca Shadows has an RV dump station next to the host site. Hardin Ridge’s campground includes nine host sites. The application asks how you will get to work. Confirm the site arrangement for the location you select.',
    rich: (
      <>
        The Campground Host posting does not require an RV. Some properties have a developed host site—such as{' '}
        <Link href="/monongahela-national-forest/seneca-shadows-campground" className={link}>Seneca Shadows Campground</Link>, which has an RV dump station next to the host site, and Hardin Ridge, which includes nine host sites. Confirm the arrangement for the location you select.
      </>
    ),
  },
  {
    q: 'How do I apply?',
    a: 'Apply on the BA Services careers page or email the PDF application to OfficeManager@BAServes.com. The fax number is 207-307-7902. The form asks which location you want, the position, full-time or part-time, how you will get to work, and when you can start. Questions go to the Bangor office at (207) 307-7903.',
    rich: (
      <>
        Apply on the{' '}
        <Link href={APPLY} className={link}>BA Services careers page</Link>{' '}
        or email the PDF application to OfficeManager@BAServes.com (fax 207-307-7902). Questions go to the Bangor office at (207) 307-7903.
      </>
    ),
  },
]

export default function CampgroundHostWorkCamperGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Campground Host Guide"
        description={DESCRIPTION}
        type="WebPage"
        image={HERO}
        mainEntity={`${PAGE_URL}#article`}
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Careers', url: '/careers' },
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
            alt: 'High-elevation mountain vista across the Monongahela National Forest near Spruce Knob Lake Campground in West Virginia',
          }}
          eyebrow="Seasonal Host Guide"
          title={TITLE}
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[58px] lg:text-[68px]"
          subhead="Spend a recreation season as the on-site host guests meet at BA Services national forest and state park campgrounds."
          subline="Daily duties, season dates, host-site setup, and the application path, from the same facts we publish for visitors."
          booking={{
            title: 'Apply for a host season',
            text: 'Campground Host is a seasonal role at multiple locations. Start the application and name the property you want.',
            availabilityCue: 'Online form, or PDF to OfficeManager@BAServes.com',
            cta: { label: 'Apply on the Careers Page', url: APPLY, kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="At a glance"
          heading="Hosts are stationed at every managed property"
          lead="BA Services places campground hosts with maintenance crews and area managers at the recreation areas it manages."
          phonePhoto={{
            src: '/images/indian-celina/gatehouse.jpg',
            alt: 'Staffed gatehouse at Indian-Celina Lakes Recreation Area in Hoosier National Forest',
          }}
          phoneFold
          facts={[
            { key: 'states', value: '9', label: 'States where BA Services hires' },
            { key: 'type', value: 'Seasonal', label: 'Campground host employment type' },
            { key: 'presence', value: 'On site', label: 'Hosts at every managed property' },
          ]}
        >
          <p className="mt-8 text-[16px] leading-[1.65] text-lake-mute">
            Browse the properties first so you know the gatehouse, the loops, and the season you are asking to work. The directory of those places is{' '}
            <Link href="/experiences" className={link}>all recreation areas</Link>, and Indiana&apos;s forest campgrounds are collected on the{' '}
            <Link href="/states/indiana" className={link}>Indiana recreation hub</Link>.
          </p>
          <SectionActions
            className="mt-8"
            primary={{ label: 'Apply on the Careers Page', url: APPLY, kind: 'internal' }}
            secondary={[{ label: 'Talk with our team', url: '/contact', kind: 'internal', style: 'link' }]}
          />
        </IntroFacts>

        <section id="host-duties" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/entrance.jpg',
                alt: 'Campground entrance road and host check-in station at Canal Bridge Campground',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="What the work is"
              heading="A Host Day Across Forest and State Park Campgrounds"
              intro="The posting calls hosts the friendly face of the campground. On the property, that means the gatehouse, the morning inspection, and daily upkeep."
            />
            <ShowAllList total={dutyCards.length} visible={2} noun="duties">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {dutyCards.map((card) => (
                  <div key={card.title} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[28px]">{card.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{card.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <section id="season-and-sites" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Season and site setup"
              heading="When the Season Runs and How Host Sites Are Equipped"
              intro="Season dates and host-site utilities are published per recreation area. Use those pages, then confirm the year you are applying for."
            />
            <PhoneSwipe count={2} label="host site photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/indian-celina/gatehouse.jpg"
                      alt="Staffed gatehouse at Indian-Celina Lakes Recreation Area in Hoosier National Forest, Indiana"
                      width={1246}
                      height={727}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/monongahela/spruce-knob-sign.jpg"
                      alt="Spruce Knob Lake Campground sign in Monongahela National Forest, West Virginia"
                      width={2048}
                      height={1365}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
              </ul>
            </PhoneSwipe>
            <ShowAllList total={siteCards.length} visible={2} noun="site setups">
              <div className="mt-10 grid grid-cols-1 gap-10">
                {siteCards.map((card) => (
                  <div key={card.title} className="max-w-3xl border-t border-lake-line pt-8">
                    <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{card.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{card.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        <p className={`${frame} py-6 text-lake-mute`}>Preparing for next season? Use our <Link href="/guides/2027-seasonal-campground-host-application-checklist" className={link}>2027 campground host application checklist</Link> to gather your dates, location choices, and travel details.</p>
        <section id="apply" className="py-14 md:py-24 scroll-mt-28">
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/campsite1.jpg',
                alt: 'Forest campsite loop at Tipsaw Lake Recreation Area in Hoosier National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Fit and application"
              heading="Background That Fits and the Three Steps to Start"
              intro="A regional manager matches preferred states, season dates, and background. Training is provided on site for guest services, facility upkeep, and safety."
            />
            <ShowAllList total={applySteps.length} visible={2} noun="steps">
              <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {applySteps.map((step, i) => (
                  <li key={step.title} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <Eyebrow label={String(i + 1).padStart(2, '0')} />
                    <h3 className="mt-3 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[28px]">{step.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{step.body}</p>
                  </li>
                ))}
              </ol>
            </ShowAllList>
            <p className="mt-8 max-w-3xl text-[16px] leading-[1.65] text-lake-mute">
              Open the form with Campground Host already filled in on the{' '}
              <Link href={APPLY} className={link}>careers application</Link>.
            </p>
          </div>
        </section>

        <section id="host-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/long-lake/fall-aerial.jpg',
                alt: 'Forested waterfront campgrounds and lodges at Long Lake Outdoor Center',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>Campground Host Questions</h2>
              <div data-ba-guide-faq-list="" className="divide-y divide-lake-line border-b border-t border-lake-line">
                {guideFaqs.map((item) => (
                  <PhoneFaqItem
                    key={item.q}
                    q={item.q}
                    a={<p className="mt-2 text-[15px] leading-[1.65] text-lake-mute">{item.rich ?? item.a}</p>}
                    className="py-6"
                    headingClassName="font-lake-serif text-[21px] text-lake-ink"
                  />
                ))}
              </div>
              <p className="mt-8 text-[15px] leading-[1.65] text-lake-mute">
                West Virginia forest seasons and host sites are on the{' '}
                <Link href="/states/west-virginia" className={link}>West Virginia recreation hub</Link>.
                If the location you want is not listed, <Link href="/contact" className={link}>contact the BA Services team</Link>.
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{
            src: '/images/meramec-entrance-sign.jpg',
            alt: 'Entrance sign at Meramec State Park, a Missouri state park managed by BA Services',
          }}
          heading="Apply for the season you can work"
          text="Tell us the state and the recreation area, then send the application. We match seasonal host roles to the properties already on the careers form."
          primary={{ label: 'Apply on the Careers Page', url: APPLY, kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'Contact our team', url: '/contact', kind: 'internal' }}
          availability={{ place: 'BA Services campground host roles', bookingUrl: BOOKING_ORIGIN }}
          placeName="BA Services recreation areas"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Apply on the Careers Page', url: APPLY, kind: 'internal' }}
          phone="+1 207 307-7903"
          mobileBar={false}
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
