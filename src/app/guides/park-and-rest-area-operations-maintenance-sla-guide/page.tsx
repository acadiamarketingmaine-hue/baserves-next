import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { PageSchema } from '@/components/SchemaMarkup'
import { og, twitter } from '@/lib/seo'
import { ID, ORIGIN, ref } from '@/lib/schema'
import { ClosingCta, Hero, IntroFacts, LakesideShell, SectionHeader, StickyBooking, bandTint, bandWhite, frame } from '@/components/property/lakeside'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const path = '/guides/park-and-rest-area-operations-maintenance-sla-guide'
const url = `${ORIGIN}${path}`
const title = 'Park & Rest Area Operations SLA Guide | BA Services'
const description = 'A practical SLA guide for park and DOT rest area directors: sanitation, fee controls, staffing, safety inspections, maintenance, and agency reporting.'
const hero = '/images/Burlingame1-hero.jpg'
const link = 'underline decoration-lake-line underline-offset-4 hover:decoration-lake-ink'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: og(path, { title, description, image: hero }),
  twitter: twitter(title, description, hero),
}

const measures = [
  {
    name: 'Daily sanitation and facility readiness',
    body: 'Define opening inspections, restroom and bathhouse cleaning intervals, supply replenishment, litter pickup, and a documented response to a failed inspection. Set frequencies by foot traffic, season, and the agency contract. Utah DOT scope includes restroom cleaning to a minimum B rating, deep cleaning, and 24/7 emergency availability.',
    evidence: 'Dated cleaning logs, supply checks, inspection ratings, and corrective work orders.',
  },
  {
    name: 'Fee collection and reservation compliance',
    body: 'Identify who may collect each fee, which published schedule applies, how cash and digital payments are reconciled, and how exceptions or refunds reach the agency. On federal sites, define authorized Recreation.gov roles and audit access before the season.',
    evidence: 'Daily transaction totals, exception records, deposit reconciliation, and access reviews.',
  },
  {
    name: 'Seasonal staffing and safety inspections',
    body: 'Map every shift to a trained role and backup contact. Inspect accessible routes, lighting, signs, water and wastewater systems, fire equipment, and visitor hazards at the intervals in the contract; escalate urgent conditions immediately. Iowa DOT work includes continuously staffed rest areas, daily logs, and incident reporting.',
    evidence: 'Rosters, training records, inspection checklists, incident notices, and escalation timestamps.',
  },
  {
    name: 'Trails, grounds, and preventive upkeep',
    body: 'Separate routine mowing, litter removal, trail and facility checks, snow or ice response, and planned repairs from emergency work. Record who accepts each work order and when the agency authorizes a closure or restricted public access.',
    evidence: 'Asset register, work-order history, condition photos, and closeout dates.',
  },
]

const faqs = [
  { q: 'Is one sanitation schedule appropriate for every park or rest area?', a: 'No. The agency should set frequencies and inspection criteria for each facility, expected traffic, season, and contract. The operator should document each check and the corrective action when a standard is missed.' },
  { q: 'How should an agency verify collected visitor fees?', a: 'Specify the approved fee schedule, authorized collectors, payment systems, daily reconciliation, exception handling, deposit timing, and agency access to records in the solicitation and contract.' },
  { q: 'What should happen when an inspection finds a safety hazard?', a: 'The contract should define immediate protection of visitors, notice to the agency, a named response owner, repair authorization, and a documented decision on any closure or restricted access.' },
  { q: 'Does BA Services work across federal, state, municipal, and DOT properties?', a: 'Yes. Published BA Services operations include Forest Service recreation areas in Alabama, Indiana, and West Virginia; state park properties in Missouri, Rhode Island, and Michigan; Canal Bridge Campground for Fryeburg, Maine; 28 Utah DOT rest areas; and two Iowa DOT rest areas on I-29.' },
  { q: 'What reporting should a park director request?', a: 'Ask for a contract-specific cadence covering inspections, sanitation exceptions, fee reconciliation, incidents, staffing coverage, open work orders, completed repairs, and photographs where useful. Agree on format and escalation contacts before operations begin.' },
]

export default function OperationsSlaGuide() {
  return <main className="min-h-screen">
    <Navigation />
    <PageSchema url={path} routeKey={path} name={title} crumbName="Operations & Maintenance SLA Guide" description={description} type="WebPage" image={hero} mainEntity={`${url}#article`} crumbs={[{ name: 'Services', url: '/services' }]} nodes={[
      { '@type': 'Article', '@id': `${url}#article`, headline: title, description, image: `${ORIGIN}${hero}`, datePublished: '2026-12-04', dateModified: '2026-12-04', author: ref(ID.business), publisher: ref(ID.business), mainEntityOfPage: ref(url), inLanguage: 'en-US' },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ]} />
    <LakesideShell>
      <Hero photo={{ src: hero, alt: 'Burlingame State Park campground operated by BA Services in Rhode Island' }} eyebrow="Agency Operations Guide" title="Park & Rest Area Operations and Maintenance SLA Guide" titleClassName="mt-4 font-lake-serif text-[38px] leading-[1.04] tracking-[-0.015em] [text-wrap:balance] md:text-[54px] lg:text-[62px]" showBridge={false} subhead="A field-ready framework for park directors and DOT teams to define service levels, inspect the work, and see what changed." booking={{ title: 'Set your operating scope', text: 'Share your property, service requirements, and RFP schedule with our operations team.', availabilityCue: 'Bangor headquarters, (207) 307-7903', cta: { label: 'Discuss an agency partnership', url: '/contact?topic=partnership', kind: 'internal' }, phone: '+1 207 307-7903' }} />
      <IntroFacts eyebrowRule eyebrow="Field evidence" heading="Standards informed by active public contracts" lead="Facility conditions, visitor demand, and contract terms vary. These examples show the types of work an agency can measure." phonePhoto={{ src: '/images/utah-welcome-sign-1600.jpg', alt: 'Utah highway corridor served by BA Services rest area operations' }} phoneFold facts={[{ key: 'Utah', value: '28', label: 'DOT rest areas in three regions' }, { key: 'Iowa', value: '2', label: 'I-29 rest areas at Sergeant Bluff' }, { key: 'parks', value: '9', label: 'States with published operations' }]}>
        <p className="mt-8 text-[16px] leading-[1.7] text-lake-mute">The <Link className={link} href="/services">services portfolio</Link> documents DOT, state park, and Forest Service scopes. For how a public contract is structured before award, read the <Link className={link} href="/government-concession-rfp-partner-guide">government concession RFP guide</Link>.</p>
      </IntroFacts>
      <section className={`border-t border-lake-line py-14 md:py-20 ${bandWhite}`}><div className={frame}>
        <SectionHeader eyebrowRule eyebrow="Visual proof" heading="Two types of public facilities, one accountable field process" intro="Park sites and highway rest areas need different schedules, but both need visible inspections, responsive crews, and a clear agency record." />
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <figure><div className="relative aspect-[3/2] overflow-hidden rounded-lg"><Image src="/images/canal-bridge/entrance.jpg" alt="Entrance to Canal Bridge Campground in Fryeburg, Maine" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /></div><figcaption className="mt-3 text-sm text-lake-mute">Canal Bridge Campground, a municipal operation in Maine.</figcaption></figure>
          <figure><div className="relative aspect-[3/2] overflow-hidden rounded-lg"><Image src="/images/canal-bridge-bath-house.jpg" alt="Bathhouse facility at Canal Bridge Campground" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /></div><figcaption className="mt-3 text-sm text-lake-mute">Bathhouse care is part of daily public facility readiness.</figcaption></figure>
        </div>
        <p className="mt-8 max-w-3xl text-[16px] leading-[1.7] text-lake-mute">Visitors can see the operating setting across our <Link className={link} href="/experiences">managed recreation areas</Link>. Agency teams can compare scope and service models on the <Link className={link} href="/pricing">partnership and pricing page</Link>.</p>
      </div></section>
      <section className={`border-t border-lake-line py-14 md:py-20 ${bandTint}`}><div className={frame}>
        <PhoneLeadPhoto photo={{ src: '/images/iowa-dot-collage-web.jpg', alt: 'Iowa DOT rest area facility care and janitorial maintenance by BA Services' }} />
        <SectionHeader eyebrowRule eyebrow="The SLA mechanism" heading="Write service levels that can be inspected and reported" intro="Use these four workstreams to define the task, frequency, owner, evidence, and escalation path. Exact targets belong in the agency solicitation and executed agreement." />
        <ShowAllList total={measures.length} visible={2} noun="workstreams">
          <div className="mt-10 grid gap-6 md:grid-cols-2">{measures.map(item => <article key={item.name} className="rounded-xl border border-lake-line bg-white p-6 md:p-8"><h3 className="font-lake-serif text-[25px] leading-tight text-lake-ink">{item.name}</h3><p className="mt-4 text-[16px] leading-[1.7] text-lake-mute">{item.body}</p><p className="mt-4 border-t border-lake-line pt-4 text-sm leading-6 text-lake-ink"><strong>Agency evidence:</strong> {item.evidence}</p></article>)}</div>
        </ShowAllList>
        <p className="mt-8 max-w-3xl text-[16px] leading-[1.7] text-lake-mute">Our <Link className={link} href="/services">facility management services</Link> show the work behind these measures. Use the <Link className={link} href="/government-concession-rfp-partner-guide">RFP partner guide</Link> to connect them to procurement requirements.</p>
      </div></section>
      <section className={`border-t border-lake-line py-14 md:py-20 ${bandWhite}`}><div className={frame}>
        <PhoneLeadPhoto photo={{ src: '/images/corinth-boat-ramp.jpg', alt: 'Corinth Recreation Area boat launch in Bankhead National Forest' }} />
        <SectionHeader eyebrowRule eyebrow="Multi-state experience" heading="Match the SLA to the agency and the property" intro="A highway rest area, town campground, and federal recreation area share accountability requirements but differ in operating hours, fees, facilities, and access rules." />
        <ShowAllList total={3} visible={2} noun="contract types">
          <div data-ba-guide-rows="" className="mt-8 grid gap-8 md:grid-cols-3">{[
            { title: 'DOT rest areas', body: 'Utah DOT scope covers 28 rest areas with cleaning, staffing, maintenance, and emergency coverage. Iowa DOT scope covers two I-29 rest areas with continuous staffing, cleaning, grounds, and daily incident records.', href: '/services/utah-dot', label: 'Utah DOT contract scope' },
            { title: 'State and municipal parks', body: 'Published park work includes Meramec and Washington State Parks, Burlingame State Campground, Michigan outdoor centers, and Canal Bridge Campground. Each property needs its own opening and fee rules.', href: '/guides/municipal-state-park-campground-management-partner-guide', label: 'Park management guide' },
            { title: 'Federal recreation', body: 'Forest Service concessions in Bankhead, Hoosier, and Monongahela National Forests require contract-specific facility, visitor, and fee processes. Agency direction and the signed contract control the service level.', href: '/guides/federal-recreation-concession-mobilization-transition-guide', label: 'Concession transition guide' },
          ].map(item => <article key={item.title} className="border-t border-lake-line pt-6"><h3 className="font-lake-serif text-[23px] text-lake-ink">{item.title}</h3><p className="mt-3 text-[16px] leading-[1.7] text-lake-mute">{item.body}</p><Link className={`mt-4 inline-block ${link}`} href={item.href}>{item.label}</Link></article>)}</div>
        </ShowAllList>
        <p className="mt-8 max-w-3xl text-[16px] leading-[1.7] text-lake-mute">See <Link className={link} href="/experiences">visitor-facing locations</Link> for property context, then <Link className={link} href="/contact?topic=partnership">send your agency scope</Link> for a contract-specific conversation.</p>
      </div></section>
      <section className={`border-t border-lake-line py-14 md:py-20 ${bandTint}`}><div className={frame}>
        <PhoneLeadPhoto photo={{ src: '/images/meramec-entrance-sign.jpg', alt: 'Meramec State Park entrance operated by BA Services' }} />
        <SectionHeader eyebrowRule eyebrow="Agency questions" heading="Operations and maintenance SLA FAQs" />
        <div data-ba-guide-faq-list="" className="mt-8 max-w-3xl divide-y divide-lake-line border-y border-lake-line">{faqs.map(item => <article key={item.q} className="py-6"><PhoneFaqItem q={item.q} a={<p className="mt-3 text-[16px] leading-[1.7] text-lake-mute">{item.a}</p>} headingClassName="font-lake-serif text-[21px] text-lake-ink" /></article>)}</div>
      </div></section>
      <ClosingCta heading="Turn your operating scope into an accountable plan" text="Send the agency name, property list, existing service requirements, and RFP timeline. BA Services can discuss staffing, inspections, fee controls, maintenance, and reporting against your contract." primary={{ label: 'Request an agency conversation', url: '/contact?topic=partnership', kind: 'internal' }} phone="+1 207 307-7903" />
      <StickyBooking name="BA Services" cta={{ label: 'Contact BA Services', url: '/contact?topic=partnership', kind: 'internal' }} phone="+1 207 307-7903" mobileBar={false} />
    </LakesideShell>
    <Footer />
  </main>
}
