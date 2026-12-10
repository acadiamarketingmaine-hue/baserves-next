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
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const PAGE_PATH = '/guides/municipal-state-park-campground-management-partner-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Municipal & State Park Campground Management Guide'
const DESCRIPTION =
  'How municipal, state park, and USFS managers evaluate a campground operations partner: staffing, fee collection, daily sanitation, and compliance.'
const HERO = '/images/Burlingame1-hero.jpg'
const CONTACT = '/contact'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, { title: TITLE, description: DESCRIPTION, image: HERO }),
  twitter: twitter(TITLE, DESCRIPTION, HERO),
}

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

const scopeCards = [
  {
    title: 'Municipal campgrounds and day-use parks',
    body: (
      <>
        Town-owned campgrounds and waterfront day-use sites carry peak summer crowds with lean municipal staffs. BA Services operates Canal Bridge Campground for the Town of Fryeburg in{' '}
        <Link href="/states/maine" className={link}>Maine</Link>, managing gatehouse check-ins, bathhouse sanitation, and grounds upkeep so municipal teams do not have to pull public works crews off town roads.
      </>
    ),
  },
  {
    title: 'State park campgrounds and outdoor centers',
    body: (
      <>
        State park partnerships demand consistent hospitality across cabins, group camps, beaches, and multi-loop campgrounds. Active state agreements include Meramec State Park and Washington State Park in Missouri, Burlingame State Campground in Rhode Island, and Long Lake and Chief Noonday Outdoor Centers in Michigan. Learn more about the company behind those crews on{' '}
        <Link href="/about" className={link}>our About page</Link>.
      </>
    ),
  },
  {
    title: 'U.S. Forest Service recreation areas',
    body: (
      <>
        Federal concessions require documented inspection logs, utility care, and seasonal mobilization across multi-site districts. BA Services manages Forest Service areas in Bankhead, Hoosier, and Monongahela National Forests, with Allegheny National Forest and White Rock Mountain starting January 1, 2027. Contracting officers comparing procurement details can review the{' '}
        <Link href="/government-concession-rfp-partner-guide" className={link}>government concession RFP partner guide</Link>.
      </>
    ),
  },
]

const evaluationPillars = [
  {
    eyebrow: '01 / Staffing',
    title: 'Seasonal Staffing & On-Site Camp Hosting',
    body: (
      <>
        A campground is only as reliable as the people stationed at the gatehouse at 7:00 AM. Evaluate whether an operator recruits, trains, and supervises paid on-site campground hosts, maintenance technicians, and regional area managers rather than relying on thin volunteer coverage. BA Services stations dedicated crews at every managed property under its full{' '}
        <Link href="/services" className={link}>recreation facility management services</Link>, backed by paid on-site training in guest hospitality, safety, and daily upkeep.
      </>
    ),
  },
  {
    eyebrow: '02 / Revenue & Access',
    title: 'Fee Collection & Reservation Operations',
    body: (
      <>
        Clean revenue handling protects public trust and keeps entrance lines moving on Friday afternoons. Look for a partner experienced with gatehouse day-use fee collection, camper check-ins, reservation coordination (including Recreation.gov on federal forests), and clear reconciliation records. Visitors experience that front-desk consistency across the{' '}
        <Link href="/campgrounds" className={link}>campgrounds and recreation areas</Link>{' '}
        BA Services operates.
      </>
    ),
  },
  {
    eyebrow: '03 / Facilities',
    title: 'Facility Maintenance & Sanitation Standards',
    body: (
      <>
        Restrooms, bathhouses, campsites, boat launches, and picnic shelters set the public&apos;s first impression of a park. Ask how an operator schedules morning inspections before arrivals, handles trash and turf care, and closes out plumbing or electrical repairs before a holiday weekend. Our field standards are detailed under{' '}
        <Link href="/services/campground-park-maintenance" className={link}>campground and park maintenance</Link>.
      </>
    ),
  },
  {
    eyebrow: '04 / Accountability',
    title: 'Safety, Compliance & Agency Reporting',
    body: (
      <>
        Parks directors and boards need an audit trail, not verbal assurances. Confirm that daily inspection checklists, incident logs, preventive maintenance schedules, and photo-verified work orders roll into monthly condition summaries your agency can hand straight to leadership or auditors. For formal solicitation specs, see the{' '}
        <Link href="/government-concession-rfp-partner-guide" className={link}>USFS and state park concession RFP guide</Link>.
      </>
    ),
  },
]

const handoverSteps = [
  {
    step: '01',
    title: 'Asset Baseline & Pre-Season Audit',
    body: (
      <>
        Before opening day, an assessment crew walks every loop, bathhouse, utility hookup, pavilion, and boat ramp, photographing and grading baseline conditions so the municipality or state agency has a shared starting record.
      </>
    ),
  },
  {
    step: '02',
    title: 'Local Hiring & On-Site Mobilization',
    body: (
      <>
        Regional managers recruit and train local campground hosts and field technicians ahead of the season, staging equipment and matching staffing levels to weekend and holiday demand. Read how{' '}
        <Link href="/about" className={link}>BA Services</Link>{' '}
        has structured that field model since 2001.
      </>
    ),
  },
  {
    step: '03',
    title: 'Daily Logs & Monthly Agency Reporting',
    body: (
      <>
        Once gates open, daily inspection records, sanitation checklists, and work-order closures feed into structured monthly summaries. Whether managing a single town park in{' '}
        <Link href="/states/maine" className={link}>Maine</Link>{' '}
        or a multi-site state portfolio, agency leadership sees real operational status all season.
      </>
    ),
  },
]

const guideFaqs = [
  {
    q: 'When should a municipality or state agency consider a third-party campground management partner?',
    a: 'Agencies typically evaluate a management partner when seasonal hiring becomes difficult, bathhouse and grounds upkeep pulls public works crews away from core municipal duties, or a park needs consistent seven-day gatehouse coverage, fee collection, and preventive maintenance without expanding permanent headcount.',
  },
  {
    q: 'Does BA Services manage both single municipal parks and multi-site state or federal portfolios?',
    a: 'Yes. BA Services operates individual municipal properties such as Canal Bridge Campground for the Town of Fryeburg, Maine, state park concessions in Missouri, Rhode Island, and Michigan, multi-site U.S. Forest Service concessions, and 28 statewide highway rest areas for the Utah DOT.',
  },
  {
    q: 'Who staffs the gatehouse, bathhouses, and grounds during the season?',
    a: 'BA Services recruits, trains, and supervises paid on-site campground hosts, maintenance technicians, and regional area managers. Hosts handle gatehouse check-ins, morning inspections, and visitor support, while maintenance technicians cover repairs, groundskeeping, and utility care.',
  },
  {
    q: 'How are fee collection and reservations handled under a park management contract?',
    a: 'Turnkey campground operations include gatehouse fee collection, visitor services, and reservation coordination aligned with the agency’s existing system, including Recreation.gov on Forest Service sites. Specific fee structures and revenue terms are governed by each agency’s contract documents.',
  },
  {
    q: 'What documentation and reporting does the agency receive during the operating season?',
    a: 'Every managed property runs on documented daily inspection checklists, preventive maintenance schedules, incident logs, and work-order closures with photos. Those records roll into monthly condition summaries so parks directors and contracting officers have an auditable trail.',
  },
  {
    q: 'How can a parks director or procurement officer request past performance or a proposal?',
    a: 'Submit your facility location, agency name, and operational scope through the BA Services contact page or call our Bangor, Maine headquarters at (207) 307-7903. Leadership responds directly with past performance references and relevant contract documentation.',
  },
]

export default function MunicipalStateParkCampgroundManagementPartnerGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Municipal & State Park Management Guide"
        description={DESCRIPTION}
        type="WebPage"
        image={HERO}
        mainEntity={`${PAGE_URL}#article`}
        crumbs={[{ name: 'Services', url: '/services' }]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}${HERO}`,
            datePublished: '2026-12-04',
            dateModified: '2026-12-04',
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
        {/* Band 1: Hook */}
        <Hero
          photo={{
            src: HERO,
            alt: 'Wooded campground setting at Burlingame State Park in Rhode Island, operated by BA Services',
          }}
          eyebrow="Agency Decision-Maker Guide"
          title={TITLE}
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[56px] lg:text-[64px]"
          subhead="How municipal, state park, and USFS recreation managers evaluate a third-party campground and day-use operations partner."
          booking={{
            title: 'Discuss your park scope',
            text: 'Share your facility, season dates, and staffing needs. Leadership responds from our Bangor, Maine office.',
            availabilityCue: 'Bangor headquarters, (207) 307-7903',
            cta: { label: 'Request Agency Consultation', url: CONTACT, kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        {/* Band 2: Visual Proof & Real Operations Scope */}
        <IntroFacts
          eyebrowRule
          eyebrow="Verified Operations"
          heading="Proven operations across municipal, state, and federal parks"
          lead="Public recreation managers need a partner already running live campgrounds, day-use beaches, cabins, and bathhouses—not a first-time bidder."
          phonePhoto={{
            src: '/images/services-hero.jpg',
            alt: 'Boat launch and forested lakefront at a BA Services managed recreation area',
          }}
          facts={[
            { key: 'since', value: '2001', label: 'Operating public recreation sites' },
            { key: 'states', value: '9', label: 'States under active management' },
            { key: 'areas', value: '15+', label: 'Managed recreation areas' },
          ]}
        >
          <PhoneReadMore height={76}>
            <p className="mt-8 text-[16px] leading-[1.65] text-lake-mute">
              From town-owned properties like Canal Bridge Campground in{' '}
              <Link href="/states/maine" className={link}>Maine</Link>{' '}
              to multi-loop state parks and national forest districts, BA Services brings dedicated on-site crews and documented standards to every contract.
            </p>
            <p className="mt-4 text-[16px] leading-[1.65] text-lake-mute">
              Agency staff reviewing visitor-facing standards can inspect our active{' '}
              <Link href="/campgrounds" className={link}>managed campgrounds</Link>{' '}
              to see how guest information, amenities, and seasonal readiness are maintained in the field.
            </p>
          </PhoneReadMore>
        </IntroFacts>

        <section id="operations-scope" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Field Proof"
              heading="Real Park & Campground Operations Across Nine States"
              intro="Every operational model below reflects live public contracts currently published on this site."
            />
            <PhoneSwipe count={2} label="field proof photos">
              <ul className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <li>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-lake-tint">
                    <Image
                      src="/images/canal-bridge/entrance.jpg"
                      alt="Entrance to Canal Bridge Campground in Fryeburg, Maine, a municipal campground operated by BA Services"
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
                      src="/images/canal-bridge-bath-house.jpg"
                      alt="Maintained bathhouse facility at Canal Bridge Campground in Fryeburg, Maine"
                      width={2048}
                      height={1365}
                      sizes="(min-width: 1024px) 560px, 100vw"
                      className="h-full w-full object-cover"
                    />
                  </span>
                </li>
              </ul>
            </PhoneSwipe>
            <ShowAllList total={scopeCards.length} visible={2} noun="contract models">
              <div className="mt-10 grid grid-cols-1 gap-10">
                {scopeCards.map((card) => (
                  <div key={card.title} className="max-w-3xl border-t border-lake-line pt-8">
                    <h3 className="font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[30px]">{card.title}</h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{card.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 3: Peak Interest & Concrete Mechanism */}
        <section id="evaluation-pillars" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/indian-celina/gatehouse.jpg',
                alt: 'Staffed gatehouse at Indian-Celina Lakes Recreation Area in Hoosier National Forest',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Evaluation Criteria"
              heading="Four Operational Pillars Every Agency Should Evaluate"
              intro="When comparing third-party campground and day-use operators, focus on the four day-to-day disciplines that determine visitor satisfaction and agency audit readiness."
            />
            <ShowAllList total={evaluationPillars.length} visible={2} noun="pillars">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {evaluationPillars.map((pillar) => (
                  <div key={pillar.title} className="rounded-xl border border-lake-line bg-white p-6 md:p-8">
                    <Eyebrow label={pillar.eyebrow} />
                    <h3 className="mt-3 font-lake-serif text-[26px] leading-[1.15] text-lake-ink md:text-[28px]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{pillar.body}</p>
                  </div>
                ))}
              </div>
            </ShowAllList>
          </div>
        </section>

        {/* Band 4: Transition & Handover Process */}
        <section id="transition-and-oversight" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/entrance.jpg',
                alt: 'Maintained park entrance and access road at Tipsaw Lake Recreation Area',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="Mobilization"
              heading="How a Smooth Park Handover Works Before Opening Day"
              intro="Transitioning a municipal or state park from in-house operations or an outgoing vendor requires a structured pre-season sequence."
            />
            <ShowAllList total={handoverSteps.length} visible={2} noun="steps">
              <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {handoverSteps.map((item) => (
                  <li key={item.step} className="rounded-xl border border-lake-line bg-lake-tint/40 p-6 md:p-8">
                    <Eyebrow label={`Step ${item.step}`} />
                    <h3 className="mt-3 font-lake-serif text-[24px] leading-[1.15] text-lake-ink md:text-[26px]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[16px] leading-[1.65] text-lake-mute">{item.body}</p>
                  </li>
                ))}
              </ol>
            </ShowAllList>
          </div>
        </section>

        {/* Band 5: Deep Specifics & AI-Ready Answers (FAQ) */}
        <section id="agency-faq" className={`py-14 md:py-20 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/corinth-boat-ramp.jpg',
                alt: 'Public recreation boat launch and day-use area at Corinth Recreation Area',
              }}
            />
            <div className="mx-auto max-w-3xl">
              <Eyebrow label="Agency Questions" rule className="mb-4" />
              <h2 className={`${h2Class} mb-8 text-lake-ink`}>Questions Municipal &amp; State Park Managers Ask</h2>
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
                Ready to share an upcoming RFP, seasonal staffing scope, or facility handover timeline? Reach our leadership team through{' '}
                <Link href={CONTACT} className={link}>the contact page</Link>{' '}
                or call (207) 307-7903.
              </p>
            </div>
          </div>
        </section>

        {/* Band 6: Inspire Action */}
        <ClosingCta
          photo={{
            src: '/images/meramec-entrance-sign.jpg',
            alt: 'Entrance sign at Meramec State Park in Missouri, a state park campground concession operated by BA Services',
          }}
          heading="Discuss Your Park or Campground Scope"
          text="Send your agency name, facility location, and operating season. Our Bangor headquarters team replies with past performance references and contract documentation."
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
