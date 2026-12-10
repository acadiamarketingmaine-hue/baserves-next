import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, SITE, ref, stateId } from '@/lib/schema'
import {
  ClosingCta,
  Eyebrow,
  Hero,
  IntroFacts,
  LakesideShell,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
  h2 as h2Class,
} from '@/components/property/lakeside'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneReadMore from '@/components/property/lakeside/PhoneReadMore'
import PhoneSwipe from '@/components/property/lakeside/PhoneSwipe'
import { PhoneFaqItem } from '@/components/PhoneFold'
import '@/components/property/lakeside/guide-phone.css'

const PAGE_PATH = '/government-concession-rfp-partner-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'USFS and State Park Concession RFP Guide'
const DESCRIPTION =
  'How BA Services takes on USFS, state park, and municipal campground concessions: transition, staffing, daily upkeep, fee collection, and compliance.'
const HERO = '/images/monongahela/spruce-knob-panorama.jpg'
const CONTACT = '/contact'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const portfolio = [
  {
    title: 'U.S. Forest Service concessions',
    body: 'BA Services operates recreation areas under Forest Service concession contracts at William B. Bankhead National Forest (Clear Creek and Corinth), Hoosier National Forest (Hardin Ridge, Indian-Celina Lakes, and Tipsaw Lake), and Monongahela National Forest. Allegheny National Forest and the White Rock Mountain concession on the Ozark-St. Francis National Forests are scheduled to start January 1, 2027.',
  },
  {
    title: 'State park and municipal concessions',
    body: (
      <>
        State and local agreements already on the site include Meramec State Park and Washington State Park with the Missouri Department of Natural Resources, Burlingame State Campground with the Rhode Island Department of Environmental Management, Long Lake and Chief Noonday Outdoor Centers with the Michigan Department of Natural Resources, and Canal Bridge Campground with the Town of Fryeburg, Maine. Agency leaders comparing third-party operations can read our{' '}
        <Link href="/guides/municipal-state-park-campground-management-partner-guide" className={link}>municipal and state park campground management partner guide</Link>.
        For the pre-season handoff sequence, consult the <Link href="/guides/federal-recreation-concession-mobilization-transition-guide" className={link}>concession mobilization guide</Link>.
        For inspection and reporting measures, use the <Link href="/guides/park-and-rest-area-operations-maintenance-sla-guide" className={link}>park and rest area operations SLA guide</Link>.
      </>
    ),
  },
  {
    title: 'Highway rest area contracts',
    body: 'The same company manages 28 highway rest areas statewide for the Utah DOT and 2 rest areas on I-29 at Sergeant Bluff for the Iowa DOT. Those contracts are 24/7 janitorial and facility work, separate from the campground concessions.',
  },
]

const mechanism = [
  {
    id: 'transition',
    eyebrow: 'Concession transition',
    heading: 'The First Weeks of a Concession Handover',
    photo: {
      src: '/images/indian-celina/gatehouse.jpg',
      alt: 'Staffed gatehouse at Indian-Celina Lakes Recreation Area in Hoosier National Forest',
    },
    body: (
      <>
        When BA Services takes over a property from an agency, a prior contractor, or at the opening of a new concession, the first weeks run slower than steady state. An assessment crew photographs and grades every asset, the incoming manager shadows the outgoing manager where one exists, and the first monthly report is heavier because it sets the baseline. The company behind that handover is{' '}
        <Link href="/about" className={link}>BA Services</Link>, headquartered in Bangor, Maine, operating public recreation sites since 2001.
      </>
    ),
  },
  {
    id: 'staffing',
    eyebrow: 'Staffing',
    heading: 'Hosts, Technicians, and Area Managers on the Property',
    photo: {
      src: '/images/canal-bridge/entrance.jpg',
      alt: 'Entrance and check-in station at Canal Bridge Campground in Fryeburg, Maine',
    },
    body: (
      <>
        Each managed property is staffed with on-site campground hosts, maintenance technicians, and area managers. BA Services recruits, trains, and supervises those crews, with paid on-site training for guest services, facility upkeep, and safety standards. The full operating list sits on the{' '}
        <Link href="/services" className={link}>services page</Link>. Campground Host is a seasonal role, not a volunteer hours-for-site exchange.
      </>
    ),
  },
  {
    id: 'upkeep',
    eyebrow: 'Daily upkeep',
    heading: 'Morning Inspections Before the First Arrival',
    photo: {
      src: '/images/washington-thunderbird-lodge.png',
      alt: 'Maintained historic Thunderbird Lodge and park grounds at Washington State Park',
    },
    body: (
      <>
        Hosts inspect campsites, cabins, bathhouses, and boat ramps every morning so arrivals are clean and stocked. Maintenance technicians take repairs and infrastructure. Daily inspection logs, work-order closures with photos, and incident reports roll into monthly condition summaries an agency can use in its own reporting. That maintenance standard is written out on{' '}
        <Link href="/services/campground-park-maintenance" className={link}>campground and park maintenance</Link>.
      </>
    ),
  },
  {
    id: 'fees',
    eyebrow: 'Fee collection',
    heading: 'Gatehouse Fees and Visitor Services',
    photo: {
      src: '/images/tipsaw-lake/entrance.jpg',
      alt: 'Entrance road and fee station at Tipsaw Lake Recreation Area in Hoosier National Forest',
    },
    body: (
      <>
        Fee collection and visitor services are part of the turnkey campground operation. The on-site host at the gatehouse is the person visitors meet for directions, a rule, or same-day help, and forest campgrounds that take reservations point guests to Recreation.gov where that is how the site is reserved. What an agency is billed, and what a visitor pays, stays in the contract documents rather than on this page.
      </>
    ),
  },
  {
    id: 'compliance',
    eyebrow: 'Safety and compliance',
    heading: 'Inspection Records the Agency Can Audit',
    photo: {
      src: '/images/iowa-dot-collage-web.jpg',
      alt: 'Highway rest area and public facility upkeep operated by BA Services',
    },
    body: (
      <>
        Crews work to documented inspection checklists, preventive maintenance schedules, and the federal or state standards of the contract they hold. The same record-keeping covers highway rest areas, where the work is restroom cleaning, trash, shelter care, and supply restocking. That scope is{' '}
        <Link href="/services/rest-area-cleaning-and-upkeep" className={link}>rest area cleaning and upkeep</Link>. A program review reads the log, not someone&apos;s memory.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'Which government contracts does BA Services already hold?',
    a: 'BA Services operates U.S. Forest Service concessions at Bankhead National Forest (Clear Creek and Corinth), Hoosier National Forest (Hardin Ridge, Indian-Celina Lakes, and Tipsaw Lake), and Monongahela National Forest. State and local concessions include Meramec State Park and Washington State Park in Missouri, Burlingame State Campground in Rhode Island, Long Lake and Chief Noonday in Michigan, and Canal Bridge Campground for the Town of Fryeburg, Maine. Highway work is 28 rest areas for the Utah DOT and 2 I-29 rest areas at Sergeant Bluff for the Iowa DOT. Allegheny National Forest and White Rock Mountain on the Ozark-St. Francis National Forests start January 1, 2027.',
  },
  {
    q: 'What happens in the first weeks of a concession transition?',
    a: 'The first weeks are slower than steady state. An assessment crew photographs and grades every asset, the incoming manager shadows the outgoing manager where one exists, and the first monthly report establishes the baseline condition. After that, daily inspection logs and work-order closures carry the record.',
  },
  {
    q: 'Who staffs a BA Services campground or park?',
    a: 'On-site campground hosts, maintenance technicians, and area managers are stationed at every managed property. Hosts cover the gatehouse, morning inspections, and daily upkeep. Maintenance technicians handle repairs. Hosts are a seasonal paid role with on-site training. The Bangor office is (207) 307-7903.',
  },
  {
    q: 'Does the concession include fee collection and highway rest areas?',
    a: 'Yes. Turnkey campground operations include fee collection and visitor services along with daily upkeep. Separately, BA Services manages 28 Utah DOT rest areas and 2 Iowa DOT rest areas on I-29 with 24/7 janitorial and facility maintenance. Rest-area work is not the same contract as a campground concession.',
  },
  {
    q: 'How does an agency request a proposal or past performance?',
    a: 'Use the contact page or call Bangor headquarters at (207) 307-7903. Leadership responds with past performance references and contract documentation. Partnership inquiries can also go to andrew@baserves.com with the facility location, agency name, and operational scope.',
  },
]

export default function GovernmentConcessionRfpPartnerGuidePage() {
  return (
    <main data-ba-rfp-guide="" data-ba-guide-phone="" className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Concession RFP Guide"
        description={DESCRIPTION}
        type="WebPage"
        image={HERO}
        mainEntity={`${PAGE_URL}#service`}
        crumbs={[{ name: 'Services', url: '/services' }]}
        nodes={[
          {
            '@type': 'Service',
            '@id': `${PAGE_URL}#service`,
            name: 'Government and USFS Concession Operations',
            serviceType: 'Campground Concession Management',
            description: DESCRIPTION,
            url: PAGE_URL,
            provider: ref(ID.business),
            areaServed: SITE.states.map(([, abbr]) => ref(stateId(abbr))),
            audience: {
              '@type': 'Audience',
              audienceType: 'Federal, state, and municipal procurement and recreation agencies',
            },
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
          eyebrow="Agency Partner Guide"
          title={TITLE}
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[58px] lg:text-[68px]"
          subhead="A concession partner for Forest Service, state park, and municipal recreation RFPs."
          booking={{
            title: 'Request an agency proposal',
            text: 'Send the facility, the agency, and the scope. Leadership replies from the Bangor office.',
            availabilityCue: 'Bangor headquarters, (207) 307-7903',
            cta: { label: 'Contact BA Services', url: CONTACT, kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="Published scope"
          heading="Nine states, forest concessions, and DOT rest areas"
          lead="The portfolio below is the one already described on this site. No contract is added here that the property pages do not name."
          phonePhoto={{
            src: '/images/services-hero.jpg',
            alt: 'Boat launch and forested lakefront at a BA Services managed recreation area',
          }}
          facts={[
            { key: 'since', value: '2001', label: 'Operating public recreation sites' },
            { key: 'states', value: '9', label: 'States with campgrounds or rest areas' },
            { key: 'udot', value: '28', label: 'Utah DOT rest areas under contract' },
          ]}
        >
          <PhoneReadMore height={76}>
            <p className="mt-8 text-[16px] leading-[1.65] text-lake-mute">
              The nine states are Alabama, Indiana, Iowa, Maine, Michigan, Missouri, Rhode Island, Utah, and West Virginia. The directory of those states is{' '}
              <Link href="/states" className={link}>states we operate in</Link>.
            </p>
            <p className="mt-4 text-[16px] leading-[1.65] text-lake-mute">
              Campers looking for a site, rather than a contracting officer comparing a proposal, should start with{' '}
              <Link href="/experiences" className={link}>recreation areas open to visitors</Link>.
            </p>
          </PhoneReadMore>
        </IntroFacts>

        <section id="portfolio" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Proof"
              heading="Where the Federal, State, and DOT Work Sits"
              intro="Each line is a concession or rest-area contract named on the matching property or service page."
            />
            <PhoneSwipe count={2} label="contract photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/corinth-boat-ramp.jpg"
                      alt="Boat ramp at Corinth Recreation Area in Bankhead National Forest, Alabama"
                      width={2048}
                      height={1365}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/meramec-entrance-sign.jpg"
                      alt="Entrance sign at Meramec State Park, a Missouri state park concession operated by BA Services"
                      width={4297}
                      height={2176}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
              </ul>
            </PhoneSwipe>
            <div className="mt-10 grid grid-cols-1 gap-10">
              {portfolio.map((card) => (
                <div key={card.title} className="max-w-3xl border-t border-lake-line pt-8">
                  <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{card.title}</h3>
                  <PhoneReadMore height={82}>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{card.body}</p>
                  </PhoneReadMore>
                </div>
              ))}
            </div>
          </div>
        </section>

        {mechanism.map((block, i) => (
          <section
            key={block.id}
            id={block.id}
            className={`py-14 md:py-20 border-t border-lake-line scroll-mt-28 ${i % 2 === 0 ? bandTint : bandWhite}`}
          >
            <div className={frame}>
              <PhoneLeadPhoto photo={block.photo} />
              <div className="max-w-3xl">
                <Eyebrow label={block.eyebrow} rule className="mb-4" />
                <h2 className={`${h2Class} text-lake-ink`}>{block.heading}</h2>
                <PhoneReadMore height={82}>
                  <p className="mt-4 text-[16px] leading-[1.65] text-lake-mute md:text-[18px]">{block.body}</p>
                </PhoneReadMore>
              </div>
            </div>
          </section>
        ))}

        <section id="agency-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/utah-welcome-sign-1600.jpg',
                alt: 'Utah highway corridor served by BA Services rest area contracts',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Agency questions" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>Questions Contracting Officers Ask</h2>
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
                Send the facility and the scope through{' '}
                <Link href="/contact" className={link}>contact</Link>.
                The office line is (207) 307-7903.
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{
            src: '/images/utah-welcome-sign.jpg',
            alt: 'Utah welcome sign along a highway corridor where BA Services manages Utah DOT rest areas',
          }}
          heading="Send the RFP to the Bangor office"
          text="Name the agency, the facility, and the operating scope. Leadership replies with past performance and the contract documents that match that ask."
          primary={{ label: 'Contact BA Services', url: CONTACT, kind: 'internal' }}
          phone="+1 207 307-7903"
        />
        <StickyBooking
          name="BA Services"
          cta={{ label: 'Contact BA Services', url: CONTACT, kind: 'internal' }}
          phone="+1 207 307-7903"
          mobileBar={false}
        />
      </LakesideShell>

      <Footer />
    </main>
  )
}
