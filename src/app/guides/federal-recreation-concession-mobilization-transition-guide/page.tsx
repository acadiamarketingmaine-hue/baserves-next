import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, ref } from '@/lib/schema'
import {
  ClosingCta,
  Hero,
  IntroFacts,
  LakesideShell,
  SectionHeader,
  StickyBooking,
  bandTint,
  bandWhite,
  frame,
} from '@/components/property/lakeside'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneReadMore from '@/components/property/lakeside/PhoneReadMore'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const PAGE_PATH = '/guides/federal-recreation-concession-mobilization-transition-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Federal & State Campground Concession Mobilization Guide'
const DESCRIPTION =
  'A practical 30/60/90-day mobilization framework for campground concession handoffs, staffing, fee collection, facility readiness, safety, and opening day.'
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

const phases = [
  {
    title: '90 days before opening: establish control and the baseline',
    body: 'Confirm the contract deliverables, decision owners, access permissions, reporting cadence, and transition calendar with the agency. Walk every public and staff area with the outgoing operator where available. Photograph assets and record condition, open work orders, utility status, keys, equipment, supplies, vendor contacts, and known safety issues. Agree on who accepts each handoff and how unresolved items are documented.',
  },
  {
    title: '60 days before opening: staff, systems, and service plans',
    body: 'Recruit and schedule the on-site host, maintenance, and supervisory coverage required by the contract. Complete required screening and onboarding before assigning duties that require site access. Reconcile reservation and fee-collection workflows with the agency, including Recreation.gov permissions and escalation contacts where applicable. Build inspection, incident-reporting, maintenance, sanitation, and supply routines around the property’s actual opening schedule.',
  },
  {
    title: '30 days before opening: rehearse readiness and close gaps',
    body: 'Test gatehouse and visitor-information procedures, communications, staff coverage, payment and reservation handoffs, emergency contacts, and opening checklists. Inspect water, wastewater, electrical systems, bathhouses, accessible routes, fire and life-safety equipment, and public-use areas with the responsible agency or qualified providers. Assign an owner and due date to every unresolved item; escalate anything that could affect safe public access.',
  },
]

const faqs = [
  {
    q: 'What should an agency include in a concession mobilization plan?',
    a: 'Set named agency and operator leads, a transition calendar, asset-condition records, staffing and screening milestones, reservation and fee-collection access, utility and facility inspections, safety procedures, reporting formats, escalation contacts, and a documented opening-readiness decision.',
  },
  {
    q: 'How should Recreation.gov and fee-collection handoffs be managed?',
    a: 'Confirm the authorized account owners, role access, inventory and calendar responsibilities, fee rules, reconciliation process, visitor support scripts, and escalation path with the agency before transferring operational responsibility. Keep a dated record of access and any unresolved dependencies.',
  },
  {
    q: 'When should seasonal hosts and staff complete screening?',
    a: 'Schedule hiring, contract-required background screening, onboarding, and site-specific training early enough that each person is cleared before receiving access or beginning duties that require it. Requirements and timing should follow the solicitation, contract, and agency direction.',
  },
  {
    q: 'Which facility systems need attention before opening day?',
    a: 'Inspect water and wastewater systems, bathhouses, electrical service, accessible routes, public-use structures, safety equipment, signage, and the facilities identified in the contract. Document who inspected each system, open deficiencies, corrective action owners, and any restrictions on public use.',
  },
  {
    q: 'How can an operator reduce disruption on the first visitor day?',
    a: 'Use a jointly reviewed opening checklist, verify staff coverage and visitor information, test reservations and fee collection, walk public areas before arrival, confirm incident and maintenance contacts, and agree with the agency on how to handle unresolved conditions or service interruptions.',
  },
]

export default function FederalRecreationConcessionMobilizationGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Concession Mobilization Guide"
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
            mainEntity: faqs.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ]}
      />
      <LakesideShell>
        <Hero
          photo={{ src: HERO, alt: 'Mountain landscape at Spruce Knob Lake Campground in Monongahela National Forest' }}
          eyebrow="Agency Mobilization Guide"
          title="Federal & State Campground Concession Mobilization: How Season-One Transitions Succeed"
          titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[54px] lg:text-[62px]"
          showBridge={false}
          subhead="A field-ready framework for transferring operations, preparing facilities and staff, and opening public recreation sites with clear agency coordination."
          booking={{
            title: 'Plan a concession transition',
            text: 'Share the property, agency, and target opening date with BA Services operations leadership.',
            availabilityCue: 'Bangor headquarters, (207) 307-7903',
            cta: { label: 'Discuss a transition', url: CONTACT, kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="A controlled handoff"
          lead="The agency and operator need a shared record of property condition, system access, staffing, facility readiness, and decisions still outstanding."
          phonePhoto={{
            src: '/images/indian-celina/gatehouse.jpg',
            alt: 'Staffed campground gatehouse at Indian-Celina Lakes Recreation Area in Hoosier National Forest',
          }}
          phoneFold
          facts={[
            { key: '90 days', value: 'Baseline', label: 'Assets, responsibilities, and open items' },
            { key: '60 days', value: 'Mobilize', label: 'Staff, systems, and service routines' },
            { key: '30 days', value: 'Rehearse', label: 'Readiness checks and escalation paths' },
          ]}
        >
          <p className="mt-8 text-[16px] leading-[1.65] text-lake-mute">
            This sequence complements the agency scope and operating requirements described in the{' '}
            <Link href="/government-concession-rfp-partner-guide" className={link}>government concession RFP guide</Link>.
            The solicitation and executed contract remain controlling for each property.
          </p>
        </IntroFacts>

        <section className={`${bandWhite} ${frame}`}>
          <PhoneLeadPhoto
            photo={{
              src: '/images/meramec-entrance-sign.jpg',
              alt: 'Entrance sign at Meramec State Park operated by BA Services in Missouri',
            }}
          />
          <SectionHeader
            eyebrow="Transition sequence"
            heading="Use the 30/60/90-day window to surface risks early"
            intro="The dates are planning checkpoints. Adjust them to the award date, contract requirements, site conditions, and the agency’s decision process."
          />
          <ShowAllList total={phases.length} visible={2} noun="phases">
            <div data-ba-guide-rows="" className="mt-10 space-y-8">
              {phases.map((phase) => (
                <article key={phase.title} className="border-t border-lake-line pt-6">
                  <h3 className="font-lake-serif text-[24px] leading-tight text-lake-ink">{phase.title}</h3>
                  <PhoneReadMore height={82}>
                    <p className="mt-3 max-w-3xl text-[16px] leading-[1.7] text-lake-mute">{phase.body}</p>
                  </PhoneReadMore>
                </article>
              ))}
            </div>
          </ShowAllList>
        </section>

        <section className={`${bandTint} ${frame}`}>
          <PhoneLeadPhoto
            photo={{
              src: '/images/washington-thunderbird-lodge.png',
              alt: 'Maintained historic stone lodge and public recreation grounds at Washington State Park',
            }}
          />
          <SectionHeader
            eyebrow="Operational readiness"
            heading="Connect each handoff to a named owner and a record"
            intro="A checklist is useful when it identifies who confirms completion, what evidence is retained, and how an exception reaches the agency."
          />
          <ShowAllList total={4} visible={2} noun="readiness areas">
            <div data-ba-guide-rows="" className="mt-8 grid gap-8 md:grid-cols-2">
              <div>
                <h3 className="font-lake-serif text-[22px] text-lake-ink">Staffing, screening, and site coverage</h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-lake-mute">Map each required role to a schedule, supervisor, screening status, training record, and backup contact. Define who may access restricted spaces and how an absence is covered without leaving visitor-facing duties unattended. BA Services’ operating scope and field roles are outlined on the <Link href="/services" className={link}>services page</Link>.</p>
              </div>
              <div>
                <h3 className="font-lake-serif text-[22px] text-lake-ink">Reservations, fees, and visitor information</h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-lake-mute">Document reservation-system permissions, inventory ownership, fee schedules, payment reconciliation, refund and exception handling, and the visitor-facing explanation for each process. For federal recreation sites using Recreation.gov, confirm agency-approved roles and procedures before the transition date.</p>
              </div>
              <div>
                <h3 className="font-lake-serif text-[22px] text-lake-ink">Water, wastewater, and bathhouse readiness</h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-lake-mute">Record inspection dates, operating status, seasonal startup requirements, service providers, and unresolved deficiencies for water and wastewater systems. Walk bathhouses, accessible facilities, and public routes; assign corrective work and document any agency decision that limits use.</p>
              </div>
              <div>
                <h3 className="font-lake-serif text-[22px] text-lake-ink">Safety, incidents, and daily control</h3>
                <p className="mt-3 text-[16px] leading-[1.7] text-lake-mute">Agree on emergency contacts, incident notification thresholds, reporting forms, evidence retention, and who communicates with agency leadership. Pair those procedures with opening inspections, work-order tracking, and a visible escalation route for hazards that need immediate attention.</p>
              </div>
            </div>
          </ShowAllList>
        </section>

        <section className={`${bandWhite} ${frame}`}>
          <PhoneLeadPhoto
            photo={{
              src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg',
              alt: 'Wooded entrance road at Canal Bridge Campground in Fryeburg, Maine',
            }}
          />
          <SectionHeader
            eyebrow="Maine operating context"
            heading="Plan around Maine’s short, concentrated recreation season"
            intro="Seasonal hiring, spring access, weather exposure, and a compressed visitor season make early coordination practical for Maine agencies and concession teams."
          />
          <PhoneReadMore height={88}>
            <p className="mt-6 max-w-3xl text-[16px] leading-[1.7] text-lake-mute">For a Maine property, set the mobilization calendar against the actual site access date and contract opening requirement. Confirm winter-damaged assets, road and utility access, seasonal water-system startup, local supply and service availability, and the staffing plan for weekends and holidays. The agency and operator should document the opening decision together, including any facility restriction and the visitor information needed to explain it. BA Services’ Maine experience includes the municipal <Link href="/states/maine" className={link}>Canal Bridge Campground operation in Fryeburg</Link>.</p>
          </PhoneReadMore>
        </section>

        <section className={`${bandTint} ${frame}`}>
          <PhoneLeadPhoto
            photo={{
              src: '/images/monongahela/entrance-sign.jpg',
              alt: 'National forest entrance sign in Monongahela National Forest, West Virginia',
            }}
          />
          <SectionHeader eyebrow="Agency questions" heading="Campground concession transition FAQs" />
          <div data-ba-guide-faq-list="" className="mt-8 space-y-6">
            {faqs.map((item) => (
              <article key={item.q} className="border-t border-lake-line pt-5">
                <PhoneFaqItem
                  q={item.q}
                  a={<p className="mt-2 max-w-3xl text-[16px] leading-[1.7] text-lake-mute">{item.a}</p>}
                  headingClassName="font-lake-serif text-[21px] leading-snug text-lake-ink"
                />
              </article>
            ))}
          </div>
        </section>

        <ClosingCta
          heading="Start the transition conversation before opening season"
          text="Share the agency, property, contract scope, and target opening date to discuss mobilization planning with BA Services."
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
