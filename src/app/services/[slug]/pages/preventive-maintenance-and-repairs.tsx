import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Link from 'next/link'
import Image from 'next/image'
import { ListenButton } from '@/components/reader'
import { PageSchema } from '@/components/SchemaMarkup'
import { faq, service, serviceId } from '@/lib/schema'
import {
  CardRow,
  ClosingCta,
  IconChipList,
  LakesideShell,
  ParkFaqBand,
  RuledRows,
  SectionActions,
  SectionHeader,
  bandTint,
  bandWhite,
  body,
  frame,
  h2 as h2Class,
  h3,
  pillGhostLight,
  pillLight,
} from '@/components/property/lakeside'
import ServicePhoneFold, { FoldBody } from '@/components/services/ServicePhoneFold'

const FAQS: { question: string; answer: string }[] = [
  {
    question: 'How often should a recreation area schedule preventive maintenance inspections?',
    answer:
      'The right cadence depends on how hard the systems work and how many people depend on them. For most BA Services sites we run a layered schedule: daily walkthroughs of high-use assets like playgrounds, comfort stations, and docks during peak season; weekly checks on mechanical and utility systems; and a deeper quarterly or semi-annual inspection of every building system, piece of playground equipment, dock structure, and life-safety device. Seasonal facilities get their full mechanical inspection in the weeks before opening, when there is still time to order parts and schedule repairs before visitors arrive.',
  },
  {
    question: 'What kind of response time can we expect when something breaks during the season?',
    answer:
      'Urgent failures — a burst pipe, a dead electrical panel, an unsafe playground component — are triaged the same day they are reported and most are addressed within 24 to 72 hours, depending on parts availability and travel distance. Routine findings from scheduled inspections are logged into a work-order queue and completed on the next scheduled visit or within the response window agreed in the contract. Every site keeps a list of critical assets that cannot stay down: bathhouse water heaters, entrance gate power, and emergency lighting are always treated as priority one.',
  },
  {
    question: 'How do you handle parts that need to be ordered or shipped to remote sites?',
    answer:
      'We stage the parts that fail most often — faucet cartridges, light ballasts, breaker components, playground hardware — in a mobile inventory that travels with the crew. When a repair needs something specialized, we identify it during the inspection, order it right away, and track the lead time so the work order stays open until the part arrives and is installed. For remote forest and park sites, we batch deliveries and coordinate with site access schedules so a shipment does not sit at a locked gate for a week.',
  },
  {
    question: 'Will we get written documentation of inspections and repairs?',
    answer:
      'Yes — documentation is built into the program, not added on request. Every inspection produces a work order with the date, the technician, the assets checked, the condition found, photos of anything notable, and the action taken. Facility directors receive a monthly summary during the operating season and a seasonal closeout report at shutdown, showing completed work, open items, and recommended capital projects. That paper trail is what makes the program auditable for agency reviews, insurance purposes, and grant reporting.',
  },
  {
    question: 'Can preventive maintenance cover just one building or one system?',
    answer:
      'Absolutely. Many contracts start narrow — a single bathhouse, one playground complex, the electrical service at a gate station — and expand once the reporting proves its value. We can also split the work: our crew handles inspections, routine repairs, and minor electrical and plumbing fixes in-house, while licensed subcontractors take panel upgrades, HVAC refrigerant work, and backflow certification. The scope is shaped around what your agency already has covered and what actually needs attention.',
  },
  {
    question: 'What happens during seasonal startup and shutdown?',
    answer:
      'Both transitions are treated as defined work packages rather than ad hoc visits. Startup includes pressurizing and leak-checking water lines, starting and combustion-testing heating equipment, checking every electrical panel and GFCI device, inspecting playground surfacing depth, walking docks and boat ramps for winter damage, and verifying fire extinguishers, exit signs, and emergency lighting. Shutdown reverses the process: lines are blown out or drained to local frost depth, equipment is winterized and covered or stored, and a written shutdown report documents exactly what was done so spring crews know what state they are inheriting.',
  },
]

const proseLink = 'font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink'

const steps = [
  {
    key: 'inventory',
    title: 'Asset inventory & inspection schedule',
    body: <>
      Everything starts with a complete inventory of what you actually own and where it sits. We walk every building, pump house, playground, dock, and utility on the property and record each asset — make, model, install date where known, last service date, and current condition. That inventory becomes the backbone of an inspection calendar built around how the site is really used: a swim beach bathhouse gets checked more often than a remote vault toilet, and a high-traffic playground gets walked twice a week in July and monthly in November. At a site like <Link href="/experiences/burlingame-state-park" className={proseLink}>Burlingame State Park</Link>, the schedule is delivered to your office before the first visit, so you know exactly what gets looked at, how often, and who signs off on the report.
    </>,
    points: [
      'Site-wide asset inventory with photos and condition notes',
      'Inspection cadence set per asset and per season',
      'Digital work orders tied to each asset\u2019s history',
      'Baseline condition report delivered at kickoff',
    ],
  },
  {
    key: 'plan',
    title: 'Prioritized plan',
    body: <>
      Not everything found on inspection needs to be fixed in the same week, and not everything that could be fixed should be. We sort findings into tiers: safety items that close a playground or building until resolved, urgent items that will fail within days, scheduled repairs that can wait for the next visit, and capital items that belong in next year&apos;s budget conversation. The plan is shared with the facility director before work begins, so there are no surprises when a quote for a new water heater or playground surfacing project arrives. This is also where we flag deferred-maintenance risk — the softening concrete pad, the corroding dock cleat, the panel that trips under load — before it turns into an emergency call on a holiday weekend. For agencies that run multi-year capital plans, the tiering matters as much as the repair itself: a component that is still serviceable but approaching end of life gets flagged early enough to be scheduled, not discovered. Our <Link href="/guides/park-and-rest-area-operations-maintenance-sla-guide" className={proseLink}>park and rest area operations guide</Link> shows how to define the inspection and repair responsibilities in an agency agreement.
    </>,
    points: [
      'Safety, urgent, scheduled, and capital tiers',
      'Cost and lead-time estimates on every open item',
      'Seasonal windows matched to visitation patterns',
      'Capital needs rollup for agency budgets',
    ],
  },
  {
    key: 'execution',
    title: 'Crew execution',
    body: <>
      Repairs are done by licensed, insured technicians who work the site on a recurring route, supplemented by on-call response for urgent failures. Common work — faucet cartridges, lighting ballasts, playground hardware, door closers, dock boards — is handled in-house with parts staged on the truck. Specialty work like panel upgrades, boiler service, or backflow testing goes to licensed subcontractors we coordinate and schedule. For urgent issues, we hold a response window measured in hours for sites we manage regularly and document the work with before-and-after photos so the agency has proof the problem is actually closed, not just reported. Because the same crew does the inspections and the repairs, there is no hand-off gap where a finding gets reinterpreted or dropped between contractors. See how that recurring crew work fits into <Link href="/services/campground-park-maintenance" className={proseLink}>campground and park maintenance</Link>.
    </>,
    points: [
      'Licensed and insured in-house maintenance crew',
      'Parts staging for high-frequency repairs',
      'Subcontractor coordination for licensed trades',
      'Same-day triage and documented response window',
    ],
  },
  {
    key: 'reporting',
    title: 'Reporting & asset history',
    body:
      'Every visit produces a work order: what was inspected, what was found, what was fixed, what was deferred and why, and photos of each. Those records accumulate into an asset-condition history per site — you can see that a pump was replaced in year two, that the playground surfacing was topped up last spring, or that the same breaker keeps tripping and needs a panel evaluation. Facility directors get a monthly summary during season and a seasonal closeout report covering everything found, fixed, and recommended. That paper trail is what turns maintenance from a cost center into an auditable program. For agencies subject to grant reporting or insurance review, the difference between a folder of invoices and a folder of condition reports is the difference between proving maintenance happened and hoping someone believes it did.',
    points: [
      'Work orders with photos on every visit',
      'Per-asset condition history over time',
      'Monthly in-season and quarterly off-season summaries',
      'Seasonal closeout report for agency files',
    ],
  },
]

const venues = [
  {
    key: 'burlingame',
    title: 'Burlingame State Park',
    href: '/experiences/burlingame-state-park',
    body:
      'Bathhouses, comfort stations, playgrounds, pavilions, and a boat ramp — the full inventory of a working state park where a failed system reaches visitors the same day it fails. Our crew keeps the mechanical and life-safety systems in service and documents condition for the park\u2019s seasonal reports.',
    photo: { src: '/images/Burlingame1-2048x1365.jpg', alt: 'Burlingame State Park recreation area' },
  },
  {
    key: 'meramec',
    title: 'Meramec State Park',
    href: '/experiences/meramec-state-park',
    body:
      'Campground utilities, comfort stations, and recreation facilities spread across a large park footprint. Preventive programs here focus on water systems, electrical distribution, and the building envelope before freeze season and again before summer opening.',
    photo: { src: '/images/Playground-Gallery-Pic-2048x1365.jpg', alt: 'Playground equipment at a BA Services recreation area' },
  },
  {
    key: 'clear-creek',
    title: 'Clear Creek Recreation Area',
    href: '/experiences/clear-creek-recreation-area',
    body:
      'Lake-access facilities where docks, ramps, and shoreline structures take the hardest seasonal abuse. We inspect dock hardware, ramp surfaces, and utility pedestals on a schedule that anticipates both freeze damage and summer launch traffic.',
  },
  {
    key: 'corinth',
    title: 'Corinth Recreation Area',
    href: '/experiences/corinth-recreation-area',
    body:
      'Full-hookup sites, bathhouses, a group pavilion, and a double-lane boat ramp on a national-forest lake. Electrical pedestals, water systems, and launch infrastructure all sit on an inspection calendar so opening weekend does not become the discovery date.',
  },
  {
    key: 'canal-bridge',
    title: 'Canal Bridge',
    href: '/experiences/canal-bridge',
    body:
      'A working recreation destination where building systems, water access, and visitor facilities run year-round. Scheduled checks keep small issues from compounding into closures during peak visitation.',
  },
  {
    key: 'spruce-knob',
    title: 'Spruce Knob Lake Campground',
    href: '/monongahela-national-forest/spruce-knob-lake-campground',
    body:
      'A high-elevation forest campground where water systems, vault toilets, and electrical infrastructure face serious freeze exposure. Winterization and spring startup are handled as defined work packages with written shutdown reports.',
  },
]

const systems = [
  {
    key: 'playgrounds',
    title: 'Playground surfacing & equipment inspections',
    body:
      'Playgrounds are inspected against public playground care practice: surfacing depth and displacement under swings, slides, and climbing structures; hardware tightness; moving-part wear; entrapment gaps; anchorage and footings; and fall-zone clearances. When surfacing has compacted or been displaced by traffic, it gets measured and corrected before it becomes a citation or an injury. Equipment-specific wear points — the S-hooks on swings, the bolts on deck platforms, the edges on slides — each get a look on their own schedule rather than a single pass.',
  },
  {
    key: 'electrical',
    title: 'Electrical & lighting systems',
    body:
      'Bathhouses, pavilions, and comfort stations run on panels, breakers, and lighting circuits that degrade quietly until they trip or fail under load. We check panels for heat and corrosion, test GFCI protection in wet areas, verify lighting circuits and photocells, and confirm pedestal and receptacle integrity at RV and day-use areas. Anything showing heat damage, moisture intrusion, or repeated nuisance tripping gets flagged for a licensed electrician before it becomes a shutdown during a busy weekend.',
  },
  {
    key: 'plumbing',
    title: 'Plumbing & water systems before freeze season',
    body:
      'Before the first hard freeze we pressure-test visible lines, check hose bibs and yard hydrants, inspect septic and lift stations, and verify that buried lines in frost-prone areas are insulated, heat-traced, or drained per local practice. Backflow preventers and rinse-station lines get their seasonal service. Any line that cannot be winterized — a remote hydrant serving a single site — gets a documented plan so a burst is caught early rather than discovered as a flooded comfort station in April.',
  },
  {
    key: 'docks',
    title: 'Dock & boat-ramp structural checks',
    body:
      'Docks, ramps, and launch aprons take ice, flood, and launch-traffic abuse that hides until it does not. We inspect deck planking and stringers for rot and fastener withdrawal, check cleats and bumpers, verify ramp slope and surface condition, and look at the underwater structure where accessible. Shore power at docks gets the same GFCI and corrosion scrutiny as bathhouse wiring. Issues are tagged by severity so a loose board does not wait behind a cosmetic repair.',
  },
  {
    key: 'hvac',
    title: 'HVAC in comfort stations & offices',
    body:
      'Comfort stations, gatehouses, and administrative buildings depend on HVAC that either works at opening or does not. We start systems early in season, check refrigerant charge, combustion safety on gas-fired equipment, condensate drainage, filter condition, and thermostat function. Filters get changed on a schedule set by dust load — pollen-heavy summer sites burn through them faster than interior buildings — and any system showing short-cycling, weak airflow, or corrosion gets a work order before it fails during a heat wave.',
  },
  {
    key: 'fire',
    title: 'Fire & life-safety equipment checks',
    body:
      'Fire extinguishers, exit signage, emergency lighting, and smoke or CO detection are checked on their own calendar — not when someone remembers. Extinguishers are inspected monthly for charge and damage and tagged annually; exit and emergency lighting get tested on a circuit basis; detection devices are checked per manufacturer interval. Every deficiency gets a work order with a photo and a date, because life-safety items are the one category where a missed cycle is a liability rather than an inconvenience.',
  },
  {
    key: 'loto',
    title: 'Lockout/tagout & utility safety on public sites',
    body:
      'Maintenance on public water, sewer, and electrical systems happens around visitors who are not aware a line is being worked. Our crew follows lockout/tagout discipline — isolating and tagging energy sources before service, verifying zero energy before work begins, and keeping work zones signed and physically separated. On remote forest sites this includes coordinating with agency dispatch when a utility shutdown affects a road, gate, or water system other users depend on.',
  },
]

const scopeChips = [
  'Scheduled equipment inspections',
  'Playground surfacing & hardware checks',
  'Plumbing & water system winterization',
  'Electrical panel & lighting service',
  'Dock & boat ramp structural checks',
  'HVAC in comfort stations & offices',
  'Fire & life-safety equipment checks',
  'Emergency repair response',
  'Seasonal startup & shutdown packages',
  'Vendor & subcontractor coordination',
  'Capital project support & reporting',
]

const scopeRows = [
  {
    key: 'inspections',
    title: 'Scheduled inspections',
    body:
      'Daily, weekly, monthly, and seasonal inspection passes customized per asset class — buildings, mechanical systems, playgrounds, docks, utilities, and life-safety equipment — each logged against a per-asset condition history so you can see trends, not just snapshots.',
  },
  {
    key: 'repairs',
    title: 'Emergency & scheduled repairs',
    body:
      'In-house crews handle common repairs on a recurring route; urgent failures get same-day triage with a documented response window. Specialty trades — electrical panels, boiler service, backflow certification — are coordinated through licensed subcontractors so the right person shows up with the right parts.',
  },
  {
    key: 'seasonal',
    title: 'Seasonal startup & shutdown',
    body:
      'Opening-season commissioning of water, electrical, HVAC, and playground systems, and closing-season winterization of lines, equipment, and structures — each delivered as a defined work package with written reports for agency files.',
  },
  {
    key: 'capital',
    title: 'Capital project support',
    body:
      'Condition assessments, cost estimates, and phased recommendations for replacements and improvements — the documentation agencies need to justify capital budgets and grant applications.',
  },
]

const subServices = [
  'Scheduled equipment inspections',
  'Playground surfacing & equipment checks',
  'Plumbing & water system winterization',
  'Electrical panel & lighting service',
  'Dock & boat ramp structural checks',
  'HVAC maintenance for comfort stations',
  'Fire & life-safety equipment checks',
  'Emergency repair response & work orders',
]

export default function PreventiveMaintenanceRepairsPage() {
  return (
    <main className="min-h-screen" data-ba-svc-phone="">
      <Navigation />
      <PageSchema
        url="/services/preventive-maintenance-and-repairs"
        name="Preventive Maintenance & Repairs | BA Services"
        crumbName="Preventive Maintenance & Repairs"
        description="Scheduled inspections of HVAC, plumbing, electrical, playgrounds, docks, and fire equipment before a breakdown reaches BA Services visitors."
        type="WebPage"
        image="/images/Burlingame1-2048x1365.jpg"
        mainEntity={serviceId('preventive-maintenance-and-repairs')}
        crumbs={[{ name: 'Services', url: '/services' }]}
        nodes={[
          service('preventive-maintenance-and-repairs', {
            image: '/images/Burlingame1-2048x1365.jpg',
            description:
              'Scheduled inspections of HVAC, plumbing, electrical, playgrounds, docks, and fire equipment before a breakdown reaches BA Services visitors.',
            subServices,
          }),
          faq('/services/preventive-maintenance-and-repairs', FAQS),
        ]}
      />

      <LakesideShell>
        <div data-ba-service-subpage="">
        {/* Band 1 — Hero */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative overflow-hidden bg-lake-spruce pt-32 pb-20">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image
              src="/images/Burlingame1-2048x1365.jpg"
              alt="BA Services recreation area at Burlingame State Park"
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-40"
            />
            <div data-ba-hero-scrim="" aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/55 to-black/70" />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="badge bg-white/10 text-white mb-4">Our Services</span>
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-6">
                Preventive Maintenance &amp; Repairs
              </h1>
              <p data-ba-hero-subline="" className="text-xl text-white/90 leading-relaxed mb-6">
                Scheduled inspections and repairs that catch a failing system before it becomes an emergency — so visitors never discover the problem first.
              </p>
              <div data-ba-hero-cta-group="">
              <div className="mb-8">
                <ListenButton variant="light" />
              </div>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className={pillLight}>
                  Request a Quote
                </Link>
                <a href="tel:+12073077903" className={pillGhostLight}>
                  Call +1 207 307-7903
                </a>
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2 — Visual awe */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame}>
            <div data-ba-svc-lead-wide="" className="relative aspect-[21/9] overflow-hidden rounded-md">
              <Image
                src="/images/Playground-Gallery-Pic-2048x1365.jpg"
                alt="Playground and recreation equipment at a BA Services-managed park"
                fill
                sizes="(min-width: 1440px) 1320px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-16">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-lake-moss mb-4">The work nobody sees</p>
                <h2 className={`${h2Class} text-lake-ink`}>A playground that never lets a child down</h2>
              </div>
              <div className="space-y-5">
                <p data-ba-fold-lead="" className={body}>
                  A parent sets a child down on a swing without checking the S-hook, counting the mulch depth, or testing the slide for sharp edges — because the site they are standing on has already been checked. That confidence is earned one inspection at a time: surfacing measured and topped up before it compacts, hardware torqued before it loosens, equipment edges dressed before they become a laceration, and a work order filed for every fix so the record shows the playground was cared for, not just used.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  That same discipline runs through every asset BA Services maintains — the bathhouse water heater that gets combustion-tested before the season opens, the dock cleat that gets replaced before it lets go under a loaded boat, the panel that gets evaluated before it trips on a holiday weekend. At <Link href="/experiences/corinth-recreation-area" className={proseLink}>Corinth Recreation Area</Link>, bathhouses and launch infrastructure both sit on that inspection calendar. Preventive maintenance is invisible when it works, which is exactly the point: visitors get a site that simply functions, season after season, and the agency gets a paper trail proving it.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  For the agency or municipality that owns the site, the program is also a budgeting tool. Every inspection produces a work order, every work order produces a cost and a condition note, and over a season those records aggregate into an asset-condition history that shows which buildings are aging gracefully and which are living on borrowed time. Capital requests stop being guesses and start being documented recommendations — the kind that survive budget review because they come with photos, dates, and a clear explanation of what happens if the work is deferred another year.
                </p>
              </div>
            </div>
          </ServicePhoneFold>
        </section>

        {/* Band 3 — Peak interest & mechanism */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={{ src: '/images/hardin-ridge/boat-dock.jpg', alt: 'Boat dock and launch at Hardin Ridge Recreation Area on Monroe Lake' }}>
            <SectionHeader
              eyebrow="How the program works"
              eyebrowRule
              heading="Deferred maintenance is how a $200 repair becomes a $20,000 emergency"
              intro="Every park and recreation director carries the same quiet risk: the small failure nobody budgeted for that happens at the worst possible moment. A burst supply line on opening weekend. A playground component that fails its inspection. A dock board that gives way under a family loading a boat. Preventive maintenance exists to move those failures off your calendar — or at least onto ours, on our schedule instead of yours."
            />
            <FoldBody>
              <div data-ba-svc-rows="" className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {steps.map((step) => (
                  <div key={step.key} className="rounded-md border border-lake-line bg-white p-6">
                    <h3 className={`${h3} text-lake-ink mb-3`}>{step.title}</h3>
                    <p className={`${body} text-[15px]`}>{step.body}</p>
                    <ul className="mt-5 space-y-2">
                      {step.points.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-sm text-lake-ink">
                          <svg className="mt-0.5 h-4 w-4 shrink-0 text-lake-spruce" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className={`${body} mt-10 max-w-3xl`}>
                The result is not just fewer emergencies — it is a predictable maintenance budget. When every asset has a condition history and every finding has a tier, your capital planning stops being a guess. You can see which buildings need envelope work next year, which playgrounds are approaching resurfacing age, and which mechanical systems are living on borrowed time. That is the difference between managing maintenance and being managed by it. To see how engagements are scoped and priced, review our{' '}
                <Link href="/pricing" className="font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink">
                  service pricing
                </Link>{' '}
                page, or browse the full{' '}
                <Link href="/services" className="font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink">
                  services directory
                </Link>
                .
              </p>
              <p className={`${body} mt-6 max-w-3xl`}>
                It helps to be precise about what preventive maintenance is not. It is not a substitute for staffed daily operations — our crews are not the people who empty trash cans or staff the entrance booth, though the two programs share the same sites and often the same supervisors. It is not a guarantee that nothing will ever break; no inspection schedule eliminates lightning strikes, vehicle impacts, or manufacturer defects. What it does is convert the vast majority of predictable failures into scheduled, priced, documented work — and it gives your office the records to prove that the site is being maintained to a standard, not merely kept open.
              </p>
              <p className={`${body} mt-6 max-w-3xl`}>
                Agencies that have run the program for more than one season consistently report the same three outcomes: fewer emergency calls during peak visitation, a maintenance budget that flattens as deferred items get cleared, and a cleaner story for audits and grant reporting because every dollar spent has a work order behind it. None of that requires new technology or new staff on your side — it requires a calendar, a checklist, and a crew that shows up.
              </p>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Why breakdowns cluster — long-form prose */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/long-lake/lodge.jpg', alt: 'Lodge building among maples at Long Lake Outdoor Center' }}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-lake-moss mb-4">Read this before opening day</p>
                <h2 className={`${h2Class} text-lake-ink`}>Why breakdowns cluster in the shoulder season</h2>
              </div>
              <div className="space-y-6">
                <p data-ba-fold-lead="" className={body}>
                  Ask any recreation maintenance crew when the calls come in and the answer is almost always the same: the two weeks after opening, and the first hard freeze of fall. The reason is not bad luck — it is physics. Water lines that sat empty all winter get pressurized all at once. Septic systems that have been idle since October get a load they have not seen in months. Playground equipment that took a winter of freeze-thaw cycling gets its first real load on opening weekend. HVAC systems that have been off since spring get commanded on during the first heat wave, and every weak component reveals itself at once.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  The facilities that survive opening weekend without incident are the ones that treated the two weeks before it as a work package, not a hope. Lines are pressurized slowly and walked for leaks. Pumps are run under load before a crowd depends on them. Panels are checked for the heat and corrosion that a winter of damp air leaves behind. Playground surfacing is measured because a season of freeze-thaw has almost certainly moved it. Docks and boat ramps are inspected for the ice damage and debris that accumulated while nobody was launching. None of this is exotic work — it is walking the site with a checklist while there is still time to fix what you find.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  The same pattern repeats in reverse at closing. A comfort station that is simply locked and left is a comfort station that greets the spring crew with a burst line, a failed water heater, and a panel that has been sitting in damp darkness for six months. Winterization is not a courtesy to the building — it is the cheapest insurance the site will ever buy. Lines blown out or drained to local frost depth, equipment winterized and covered or stored, fire and life-safety devices verified before the building goes dark. That seasonal work is also part of <Link href="/services/campground-park-maintenance" className={proseLink}>campground and park maintenance</Link>. Every hour spent on shutdown is an hour not spent on emergency repairs in April.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  This is the core argument for preventive maintenance in one paragraph: the failures are predictable, the calendar is known, and the only variable is whether anyone checked. A scheduled inspection converts an unknown future emergency into a known, priced, scheduled repair. That is what our crews do at the sites we manage — and what we can do for yours.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  There is a second, quieter benefit that directors notice after the first season: staffing. A site that runs on emergency repairs staffs for emergencies — on-call rotations, overtime, and a maintenance budget that swings wildly depending on what broke. A site on a preventive program staffs for the work that is actually scheduled, which means predictable hours, predictable costs, and crews who can plan their week instead of chasing the next leak. The same building, the same visitors, the same weather — a fundamentally different operating posture, bought with a calendar and a checklist.
                </p>
              </div>
            </div>
          </ServicePhoneFold>
        </section>

        {/* Band 4a — Where this work happens */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/meramec-state-park/recreation-hall.jpg', alt: 'Stone and timber recreation hall at Meramec State Park' }}>
            <SectionHeader
              eyebrow="Where this work happens"
              eyebrowRule
              heading="Real sites. Real systems. Real visitors depending on them."
              intro="Preventive maintenance is not a brochure program — it is the daily discipline at the places BA Services already operates. These are venues where our crews walk the buildings, test the systems, and file the reports that keep a season running."
            />
            <FoldBody>
              <CardRow columns={3} shape="wide" items={venues} />
              <p className={`${body} mt-10 max-w-3xl`}>
                The same program applies whether the site is a state park with a full-time staff or a remote forest campground open only in season. We manage recreation infrastructure across{' '}
                <Link href="/states" className="font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink">
                  nine states
                </Link>
                , and the inspection standards do not change with the zip code — only the travel time between sites does.
              </p>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4b — Systems & safety specifics */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/tipsaw-lake/beach.jpg', alt: 'Playground and swim beach at Tipsaw Lake Recreation Area' }}>
            <SectionHeader
              eyebrow="Systems & safety specifics"
              eyebrowRule
              heading="What the inspections actually cover"
              intro="Every asset class fails in predictable ways, and every failure mode has a check that catches it early. Below are the systems our crews inspect, the failure each one prevents, and the documentation that comes back to your office."
            />
            <FoldBody>
              <RuledRows rows={systems} twoUp={false} phoneVisible={4} phoneNoun="systems" />
              <p className={`${body} mt-10 max-w-3xl`}>
                These are not annual inspections done by a different crew each time. The same technicians who will do the repairs do the inspections, which means a finding becomes a work order in the same visit rather than a note that gets lost between contractors. When an item needs a licensed trade — a panel upgrade, a backflow test, a boiler inspection — we coordinate the subcontractor and track the work to completion, so your office sees one report covering the whole site, not five invoices from five vendors.
              </p>
              <p className={`${body} mt-6 max-w-3xl`}>
                A typical monthly visit to a full-service site covers ground fast because the checklist is built per asset, not per building. The crew walks every comfort station and bathhouse — fixtures running, drains flowing, GFCI devices tested, vents clear, seals intact. Mechanical rooms get panel checks, water-heater combustion tests where applicable, and condensate line verification. Playgrounds get the full care pass: surfacing depth probed at multiple points, all hardware torqued or flagged, moving parts exercised, and entrapment and protrusion hazards looked at deliberately. Docks and ramps get a structural walk, shore power gets corrosion and GFCI checks, and exterior lighting and exit signage get circuit-tested. Anything found gets photographed, tiered, and entered as a work order before the crew leaves the site — nothing relies on memory or a follow-up call.
              </p>
              <p className={`${body} mt-6 max-w-3xl`}>
                The inspection report that comes back is written for the person who has to defend the budget: each asset listed, each condition noted, each action taken or recommended, with photos for anything that needs a second look. Directors tell us the report is the part they forward upward — to a superintendent, a mayor, a grant reviewer — because it answers the question everyone eventually asks: show me that the site is being maintained.
              </p>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4c — Scope */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={{ src: '/images/meramec-state-park/overlook-pavilion.jpg', alt: 'Overlook pavilion at Meramec State Park' }}>
            <SectionHeader
              eyebrow="Scope of work"
              eyebrowRule
              heading="What preventive maintenance & repairs includes"
              intro="The program is built around a simple idea: fix the small things on a schedule so the big things never happen. Depending on the contract, BA Services handles the inspections, the routine repairs, the seasonal transitions, and the paperwork — with licensed trades brought in where the work requires them."
            />
            <FoldBody>
              <IconChipList items={scopeChips} />
              <div className="mt-12">
                <RuledRows rows={scopeRows} />
              </div>
              <p className={`${body} mt-10 max-w-3xl`}>
                Programs are scoped per site and per season. A full-service contract might cover every system at a single park; a targeted engagement might start with one high-risk asset — the bathhouse, the playground, the dock complex — and expand as the reporting proves its value. If your agency already handles some trades in-house, we can build the program around what you want covered and what you want to keep. For a sense of how maintenance fits alongside daily operations, see{' '}
                <Link href="/services/campground-park-maintenance" className="font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink">
                  campground &amp; park maintenance
                </Link>{' '}
                and{' '}
                <Link href="/services/rest-area-cleaning-and-upkeep" className="font-medium text-lake-ink underline decoration-lake-line underline-offset-[6px] hover:decoration-lake-ink">
                  rest area cleaning &amp; upkeep
                </Link>
                .
              </p>
              <p className={`${body} mt-6 max-w-3xl`}>
                Contracts are written around the site, not the other way around. A year-round state park with full-time buildings needs a different cadence than a seasonal forest campground that sleeps under snow for five months — and both are different from a rest area that never closes. We set the inspection frequency per asset based on use, exposure, and consequence of failure, then adjust it after the first full cycle once the condition history shows where the real wear is. Sites that prove to be lower-risk can move to a lighter schedule; sites that prove to be harder-working get more attention. The program adapts to the property instead of forcing the property to adapt to a template.
              </p>
              <SectionActions
                className="mt-8"
                primary={{ label: 'Request a Quote', url: '/contact', kind: 'internal' }}
                secondary={[
                  { label: 'See all services', url: '/services', kind: 'internal' },
                  { label: 'See pricing', url: '/pricing', kind: 'internal' },
                ]}
              />
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* First 90 days — long-form prose */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/chief-noonday/mess-hall.jpg', alt: 'Mess hall at Chief Noonday Outdoor Center' }}>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-lake-moss mb-4">Getting started</p>
                <h2 className={`${h2Class} text-lake-ink`}>What the first 90 days look like</h2>
              </div>
              <div className="space-y-6">
                <p data-ba-fold-lead="" className={body}>
                  The first month is inventory and baseline. Our crew walks every building, playground, dock, and utility on the property with a camera and a checklist, building the asset register that everything else hangs on. Each asset gets photographed, condition-noted, and entered into the work-order system. By the end of the month you have a complete picture of what you own, what condition it is in, and which items need attention before the season peaks. For agencies defining those responsibilities in a new agreement, the <Link href="/guides/park-and-rest-area-operations-maintenance-sla-guide" className={proseLink}>operations and maintenance SLA guide</Link> covers the inspection and reporting cadence. That baseline report is the document most agencies did not know they needed until they saw it.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  The second month is the first inspection cycle and the prioritized plan. Every system on the calendar gets its first documented pass — panels opened and checked, lines pressure-tested, playground surfacing measured, docks walked, life-safety devices verified. Findings are sorted into the tiers described above and returned to your office as a priced plan: what gets fixed now, what waits for the next visit, and what belongs in next year’s capital budget. Nothing proceeds without your sign-off on priority and spend.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  The third month is execution and the first report. Scheduled repairs begin on the recurring route, urgent findings move to the front of the queue, and the first monthly summary lands in your inbox — work orders closed, photos attached, open items listed with their tier and estimated cost. By day ninety the program is no longer a proposal; it is a routine with a paper trail, and the asset-condition history has started accumulating the trend data that makes capital planning possible.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  From there the program runs on its calendar. Inspections happen whether or not anyone thinks to ask, work orders close with photos, and the seasonal transitions — startup and shutdown — happen as defined packages with written reports. The relationship deepens as the history deepens: year two is easier than year one because the crew already knows which valves stick, which panel runs warm, and which playground sees the heaviest wear. That institutional memory is part of what you are buying.
                </p>
                <p data-ba-fold-hide="" className={body}>
                  If your site is coming out of a season of reactive repairs — years of patching what broke rather than checking what was aging — the first reports will look different. Expect a longer findings list in the first cycle as deferred issues surface at once. That is not the program creating problems; it is the program finally seeing them. Each item still gets tiered, priced, and scheduled, and the list shrinks every month after. Within a season, most sites move from triage to routine, and the maintenance budget starts behaving like a budget instead of a surprise.
                </p>
              </div>
            </div>
          </ServicePhoneFold>
        </section>

        {/* Band 5 — FAQ + Closing CTA */}
        <ParkFaqBand
          eyebrow="Maintenance & repairs FAQ"
          heading="Questions from facility & parks directors"
          intro="The questions we hear most often from the people who carry maintenance risk for a recreation site — and the answers, in plain terms."
          items={FAQS}
          cta={{ label: 'Request a Quote', url: '/contact', kind: 'internal' }}
        />

        <ClosingCta
          photo={{ src: '/images/Playground-Gallery-Pic-2048x1365.jpg', alt: 'Playground and recreation equipment at a BA Services-managed park' }}
          heading="Ready to talk about your facilities?"
          text="Tell us which buildings, systems, and sites need attention and we will build a preventive maintenance program around them — with inspection schedules, response windows, and reporting your agency can actually use."
          primary={{ label: 'Request an Estimate', url: '/contact', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'See all services', url: '/services', kind: 'internal' }}
          siblings={[
            { label: 'Rest Area Cleaning & Upkeep', href: '/services/rest-area-cleaning-and-upkeep' },
            { label: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
          ]}
        />
        </div>
      </LakesideShell>

      <Footer />
    </main>
  )
}
