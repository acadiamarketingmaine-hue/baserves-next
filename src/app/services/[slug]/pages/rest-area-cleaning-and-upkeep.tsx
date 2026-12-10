import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Link from 'next/link'
import Image from 'next/image'
import { ListenButton } from '@/components/reader'
import { PageSchema } from '@/components/SchemaMarkup'
import { faq, service, serviceId } from '@/lib/schema'
import type { Cta } from '@/content'
import type { CardRowItem } from '@/components/property/lakeside/CardRow'
import type { RuledRow } from '@/components/property/lakeside/RuledRows'
import {
  LakesideShell,
  SectionHeader,
  CardRow,
  RuledRows,
  IconChipList,
  SectionActions,
  ParkFaqBand,
  ClosingCta,
  Eyebrow,
  frame,
  body,
  h2 as h2Class,
  h3,
  bandTint,
  bandWhite,
  pillLight,
  pillGhostLight,
} from '@/components/property/lakeside'
import ServicePhoneFold, { FoldBody } from '@/components/services/ServicePhoneFold'

const PAGE_URL = '/services/rest-area-cleaning-and-upkeep'
const PHONE_DISPLAY = '+1 207 307-7903'
const PHONE_TEL = 'tel:+12073077903'
const PAGE_DESCRIPTION =
  'Restroom cleaning, trash collection, shelter care, and supply restocking that keep BA Services rest areas comfortable for travelers.'

const FAQS: { question: string; answer: string }[] = [
  {
    question: 'How often do you clean the restrooms at a rest area?',
    answer:
      'Frequency is set from the traffic-pattern assessment, not a flat schedule. A high-use forest day-use area might see restroom checks every two to three hours on summer weekends with a full clean at midday and again before closing, while a low-volume DOT rest area on a rural stretch might run one thorough clean at opening and one at closing with spot checks between. Holiday weekends, fishing derbies, and lake-opening Saturdays get surge staffing so the cadence never slips when usage spikes.',
  },
  {
    question: 'What happens when someone reports a spill, a broken fixture, or a sanitation problem?',
    answer:
      'Complaints route to the on-site lead first, then to the regional area manager if they are not resolved inside the same response window — typically the same day for anything affecting safety or sanitation, and within one business day for cosmetic issues. Crews carry a spill kit and basic fix-it supplies so most problems are handled on the spot rather than escalated. Every complaint gets logged with the time reported, the action taken, and the resolution so your agency has a paper trail.',
  },
  {
    question: 'Do you restock soap, paper towels, and hand sanitizer?',
    answer:
      'Yes. Each rest area carries a defined par level for every consumable — soap, paper towels or toilet tissue, hand sanitizer, seat covers where installed — and the cleaning crew verifies and restocks levels on every visit. Refill frequency is adjusted during high-use periods, and supply consumption is reported monthly so you can see usage trends and plan orders before a stockout becomes a visitor complaint.',
  },
  {
    question: 'How do you handle trash and recycling at remote forest or park sites?',
    answer:
      'Receptacles are emptied on a rotation sized to the site — daily in season at busy areas, less often at quiet ones — and the crew hauls full containers out on scheduled pickups rather than letting them overflow. In forest settings we specify and service bear-proof or vandal-resistant bins, clean the inside of each receptacle on rotation to control odor and insects, and log any damage or bear activity so your district office stays informed.',
  },
  {
    question: 'Do you clean year-round, including winter?',
    answer:
      'Programs are built for the season the site actually operates. Seasonal sites get a full closing clean in the fall — restroom deep sanitization, water shutoff and winterization of fountain and shower lines, trash removal, and shelter inspection — followed by scheduled check-ins through the off-season. Year-round sites keep a reduced winter route that maintains restrooms, walkways, and access areas through snow and ice.',
  },
  {
    question: 'What reporting do we receive, and how often?',
    answer:
      'Every site runs on inspection logs: each cleaning visit records what was done, supply levels before and after, and any issues found. You get a monthly summary per site — visit counts, supply consumption, complaints handled, and open items — plus immediate notification for anything that needs agency attention, such as vandalism, a broken fixture that needs parts, or a safety hazard. Reporting formats are matched to your contract requirements.',
  },
]

const SUB_SERVICES = [
  'Restroom cleaning and sanitization',
  'Trash and recycling collection',
  'Bear-proof receptacle service',
  'Picnic shelter and pavilion care',
  'Signage and wayfinding upkeep',
  'Pressure washing and hardscape cleaning',
  'Seasonal opening and closing cleans',
]

const awePhoto = {
  src: '/images/canal-bridge-bath-house.jpg',
  alt: 'Bath house at Canal Bridge Recreation Area — a maintained visitor restroom building serving a West Virginia recreation area',
}

const mechanismSteps = [
  {
    key: 'survey',
    title: 'Site survey and traffic-pattern assessment',
    body:
      'Before a single cleaning route is written, a crew lead walks the property at different times of day and different days of the week. We count restroom fixtures, map the picnic shelters and trailheads that generate foot traffic, note where trash actually accumulates versus where bins are placed, and learn the peaks — the Friday-evening surge, the holiday Monday, the opening weekend of fishing season. For DOT rest areas we pull traffic counts and truck-parking patterns; for forest recreation areas we look at campsite occupancy, beach use, and event calendars. That survey becomes the baseline every later schedule is built on, so the plan reflects how your visitors actually use the site rather than how a generic janitorial contract assumes they do.',
  },
  {
    key: 'plan',
    title: 'Scoped cleaning plan with seasonal frequency',
    body:
      'The survey turns into a written scope: which buildings get cleaned when, how often restrooms are serviced, which shelters and grills need attention, and what the trash rotation looks like in each season. A lake-area restroom that sees thousands of summer visitors runs a completely different cadence than the same building in November. The plan spells out daily cleans, mid-day spot checks, weekly deep cleans, monthly supply audits, and the seasonal transition work — opening prep in spring, surge staffing for peak weekends, closing sanitation in fall. You approve the scope before work starts, and it is revisited each season so staffing and frequency track real usage instead of drifting.',
  },
  {
    key: 'execution',
    title: 'Crew execution, supplies, and response window',
    body:
      'Crews work defined routes with a stocked vehicle — disinfectants, restroom chemicals, paper products, trash bags, spill kits, and basic fix-it supplies for the small problems that show up mid-route. Restrooms get the full protocol: fixtures scrubbed, floors mopped and sanitized, mirrors and dispensers restocked, trash emptied, and the stall-by-stall check that catches what a glance misses. Each site has a named response window for complaints and spills — the same-day standard for anything affecting sanitation or safety — and crews carry the tools to handle most issues on the spot instead of waiting on a work order.',
  },
  {
    key: 'reporting',
    title: 'Inspection logs, supply levels, and escalation',
    body:
      'Every visit produces a record: what was cleaned, supply levels before and after restocking, issues found, and time on site. Those logs roll into a monthly summary per facility showing visit counts, consumable usage, complaints handled, and anything still open. Issues that need more than a cleaning crew — a leaking fixture, a broken door, repeated vandalism — get escalated to your agency contact with photos and a recommended action rather than silently noted. The reporting exists so you can see the work happening and defend the contract at review time, not just take our word for it.',
  },
]

const whereCards: CardRowItem[] = [
  {
    key: 'tipsaw',
    title: 'Tipsaw Lake Recreation Area',
    body: (
      <>
        At{' '}
        <Link href="/tipsaw-lake-recreation-area" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Tipsaw Lake Recreation Area
        </Link>{' '}
        in Hoosier National Forest, restroom buildings, picnic shelters, and high summer beach traffic make cleaning cadence a daily operational priority.
      </>
    ),
    photo: awePhoto,
  },
  {
    key: 'burlingame',
    title: 'Burlingame State Park',
    body: (
      <>
        Across{' '}
        <Link href="/experiences/burlingame-state-park" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Burlingame State Park in Rhode Island
        </Link>
        , campgrounds, day-use areas, and bathhouses span a broad footprint where route planning and supply logistics keep every restroom stocked.
      </>
    ),
    photo: { src: '/images/Burlingame1-2048x1365.jpg', alt: 'Burlingame State Park grounds managed by BA Services' },
  },
  {
    key: 'meramec',
    title: 'Meramec State Park',
    body: (
      <>
        At{' '}
        <Link href="/experiences/meramec-state-park" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Meramec State Park in Missouri
        </Link>
        , river recreation, campgrounds, and heavy seasonal visitation demand a cleaning schedule that tracks weekend crowds closely.
      </>
    ),
  },
  {
    key: 'corinth',
    title: 'Corinth Recreation Area',
    body: (
      <>
        A developed recreation area on Lewis Smith Lake in Alabama —{' '}
        <Link href="/experiences/corinth-recreation-area" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Corinth Recreation Area
        </Link>{' '}
        features bathhouses, picnic sites, and a reservable pavilion kept spotless for lake visitors all season.
      </>
    ),
    photo: { src: '/images/corinth-boat-ramp.jpg', alt: 'Boat ramp at Corinth Recreation Area on Lewis Smith Lake' },
  },
  {
    key: 'iowa-dot',
    title: 'Iowa DOT Rest Areas',
    body: (
      <>
        Under our{' '}
        <Link href="/services/iowa-dot" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Iowa DOT rest area contract
        </Link>
        , crews run 24/7 cleaning, grounds care, and supply restocking at two I-29 interstate rest areas in Sergeant Bluff.
      </>
    ),
    photo: { src: '/images/iowa-dot-collage-web.jpg', alt: 'Iowa DOT rest area facilities managed by BA Services' },
  },
  {
    key: 'utah-dot',
    title: 'Utah DOT Rest Area Network',
    body: (
      <>
        Through the{' '}
        <Link href="/services/utah-dot" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Utah DOT statewide rest area contract
        </Link>
        , standardized multi-site cleaning protocols keep 28 highway rest areas ready for travelers year-round.
      </>
    ),
    photo: { src: '/images/utah-welcome-sign.jpg', alt: 'Utah DOT rest area welcome sign along a Utah highway' },
  },
]

const complianceRows: RuledRow[] = [
  {
    key: 'sanitation-protocol',
    title: 'Restroom sanitation protocols and dwell times',
    body:
      'Cleaning is a sequence, not a wipe-down: fixtures are pre-cleaned, disinfected, and left to dwell for the contact time the chemical label requires before surfaces are rinsed or dried — typically several minutes per surface for hospital-grade disinfectants. High-touch points (door hardware, flush valves, faucet handles, dispensers, grab bars) get disinfected on every visit; floors are mopped with a fresh disinfectant solution rather than a reused bucket. Restrooms are checked stall-by-stall so a single missed toilet paper roll or soap dispenser never survives a full visit unnoticed.',
  },
  {
    key: 'green-products',
    title: 'Green cleaning products where specified',
    body:
      'Where a contract or agency calls for environmentally preferable products — common in forest and park settings where runoff reaches watersheds — we run certified green disinfectants, concentrates that cut plastic waste, and reusable microfiber systems instead of disposable wipes. Green does not mean weaker: products are selected to meet the same sanitation standard, and the chemical log for each site records what was used so compliance with green-procurement specifications is documented, not assumed.',
  },
  {
    key: 'trash-rotation',
    title: 'Trash, recycling, and bear-proof receptacles',
    body:
      'Litter is picked up on a rotation matched to use — daily in season at busy areas — and receptacles are emptied before they overflow rather than after a visitor complains. In forest and mountain settings, bins are bear-proof or vandal-resistant models, trash is hauled out on scheduled pickups instead of accumulating, and receptacle interiors are scrubbed on rotation to control odor, insects, and the sour smell that drives visitors away from an otherwise clean park. Recycling is separated where the program requires it.',
  },
  {
    key: 'fountains-showers',
    title: 'Water fountains and shower upkeep',
    body:
      'Drinking fountains and shower blocks get their own checklist: fountain basins scrubbed and disinfected, aerators and screens cleaned, and water flow verified on every visit. Showers are checked for proper drainage, temperature, and soap/shampoo dispensers restocked. Before winter, water lines are drained and winterized so a freeze does not become a spring repair bill, and any leak or drainage problem is flagged to maintenance the same day it is found rather than noted and forgotten.',
  },
  {
    key: 'graffiti-vandalism',
    title: 'Graffiti and vandalism response',
    body:
      'Crews are trained to document damage before cleaning it: photos, location, and extent are logged and reported to the agency contact, especially for repeat vandalism that may need patrol or lighting changes. Surface graffiti on restrooms, shelters, and signage gets treated with appropriate removers within the response window so it does not set or attract more of the same. Damage to fixtures, doors, and locks is reported as a maintenance issue with photos, since cleaning crews do not attempt structural repairs.',
  },
  {
    key: 'par-levels',
    title: 'Supply par levels and restocking',
    body:
      'Every consumable has a defined par: soap, paper towels, toilet tissue, hand sanitizer, seat covers, and trash bags. Levels are checked and restocked on each visit, and a site that consistently runs low gets its par raised or its delivery schedule tightened. Usage is tracked so you can see which facilities consume the most and plan purchases before the off-season rush — a restroom that runs out of soap on a holiday weekend is a one-star review you never see coming.',
  },
  {
    key: 'seasonal-deep-clean',
    title: 'Seasonal deep-clean and winterization',
    body:
      'Peak season gets deep cleans on a slower cadence than daily service — grout detail, behind-fixture cleaning, vent covers, and the corners daily routes skip. The off-season transition is its own job: restrooms are deep-sanitized, water lines are drained and winterized, shelters and grills are cleaned and inspected for winter damage, trash is cleared completely, and doors and windows are secured. Year-round sites shift to a reduced winter route that keeps critical facilities usable through snow and ice.',
  },
]

const scopeRows: RuledRow[] = [
  {
    key: 'restroom-cleaning',
    title: 'Restroom cleaning and sanitization',
    body:
      'Full-service restroom care: fixture cleaning and disinfecting, floor care, mirror and surface detailing, stall checks, odor control, and supply restocking on every visit — plus scheduled deep cleans that reach the spots daily routes cannot.',
  },
  {
    key: 'trash-recycling',
    title: 'Trash and recycling collection',
    body:
      'Litter pickup across the property, receptacle emptying on a use-matched rotation, interior receptacle cleaning, recycling separation where required, and scheduled haul-out so containers never sit overflowing at a trailhead or rest stop.',
  },
  {
    key: 'shelter-care',
    title: 'Picnic shelter and pavilion care',
    body:
      'Shelter floors swept and sanitized, tables and grills cleaned, trash removed, and structural issues logged — including the reservable pavilions and group shelters that get heavy use on weekends and holidays.',
  },
  {
    key: 'signage-wayfinding',
    title: 'Signage and wayfinding upkeep',
    body:
      'Directional signs, trailhead markers, map kiosks, and rules signage kept clean, upright, and legible — because a faded or missing sign sends visitors to the wrong place and generates complaints that have nothing to do with cleaning.',
  },
  {
    key: 'pressure-washing',
    title: 'Pressure washing and hardscape cleaning',
    body:
      'Walkways, shelter pads, restroom exteriors, and paved areas pressure-washed on a seasonal or as-needed basis to remove grime, algae, and staining — the difference between a facility that looks maintained and one that looks neglected.',
  },
  {
    key: 'seasonal-cleans',
    title: 'Seasonal opening and closing cleans',
    body:
      'Spring opening prep and fall closing sanitation: deep cleans, water shutoff and winterization, shelter and grill inspection, complete trash clearance, and security checks so the site comes back in better shape than it went into storage.',
  },
]

const scopeChips = [
  'Daily restroom checks',
  'Midday spot cleans on peak days',
  'Weekly deep sanitization',
  'Monthly supply audits',
  'Holiday and event surge staffing',
  'Same-day spill response',
  'Winterization and reduced winter routes',
]

const quoteCta: Cta = { label: 'Request a Quote', url: '/contact', kind: 'internal' }
const estimateCta: Cta = { label: 'Request an Estimate', url: '/contact', kind: 'internal' }
const allServicesCta: Cta = { label: 'See all services', url: '/services', kind: 'internal' }

export default function RestAreaCleaningUpkeepPage() {
  return (
    <main className="min-h-screen" data-ba-svc-phone="">
      <Navigation />
      <PageSchema
        url={PAGE_URL}
        name="Rest Area Cleaning & Upkeep | BA Services"
        crumbName="Rest Area Cleaning & Upkeep"
        description={PAGE_DESCRIPTION}
        type="WebPage"
        image="/images/monongahela/spruce-knob-panorama.jpg"
        mainEntity={serviceId('rest-area-cleaning-and-upkeep')}
        crumbs={[{ name: 'Services', url: '/services' }]}
        nodes={[
          service('rest-area-cleaning-and-upkeep', {
            image: '/images/monongahela/spruce-knob-panorama.jpg',
            description: PAGE_DESCRIPTION,
            subServices: SUB_SERVICES,
          }),
          faq(PAGE_URL, FAQS),
        ]}
      />

      <LakesideShell>
        <div data-ba-service-subpage="">
        {/* Band 1 — Hook */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative pt-32 pb-20 bg-lake-spruce overflow-hidden">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image
              src="/images/monongahela/spruce-knob-panorama.jpg"
              alt="Spruce Knob panorama in the Monongahela National Forest — the kind of recreation landscape BA Services maintains"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div data-ba-hero-scrim="" className="absolute inset-0 bg-black/55" aria-hidden="true" />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="badge bg-white/10 text-white mb-4">Our Services</span>
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-6">
                Rest Area Cleaning &amp; Upkeep
              </h1>
              <p data-ba-hero-subline="" className="text-xl text-white/90 leading-relaxed mb-6">
                Sanitation and upkeep crews for forest restrooms, picnic grounds, and traveler rest stops — run on inspection logs, not guesswork.
              </p>
              <div data-ba-hero-cta-group="">
              <div className="mb-8">
                <ListenButton variant="light" />
              </div>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className={pillLight}>
                  Request a Quote
                </Link>
                <a href={PHONE_TEL} className={pillGhostLight}>
                  Call {PHONE_DISPLAY}
                </a>
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2 — Visual Awe */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={awePhoto}>
            <div className="max-w-3xl mb-10">
              <Eyebrow label="The standard" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-4`}>
                A restroom visitors never think about is the one doing its job
              </h2>
              <p data-ba-fold-lead="" className={`${body} mb-4`}>
                This is a restroom facility at Tipsaw Lake Recreation Area — one of the everyday buildings BA Services crews keep clean, stocked, and presentable through a full season of visitors. Nobody photographs it, nobody leaves a review about it, and that is exactly the point: the facility disappears into the visit, which is the highest compliment a rest area can earn.
              </p>
              <p data-ba-fold-hide="" className={body}>
                The photo looks simple because the work behind it is not. Behind that door are scheduled cleaning visits, stocked dispensers, mopped floors, emptied receptacles, and a crew that walks the building on a defined route — work that has to happen correctly every single day, in weather, on holidays, and at the exact moment a family pulls in expecting a clean stop. When it is done right, travelers never know it happened. When it is not, it becomes the whole story of their day.
              </p>
              <p data-ba-fold-hide="" className={body}>
                This is the part of facility management that never makes a ribbon-cutting photo and never trends on social media, but it decides whether a park feels cared for or abandoned. A clean restroom signals that someone is minding the property — that trails will be clear, grills will work, and the agency that owns the land takes its visitors seriously. That signal is worth more than any single amenity, and it is the signal this service exists to protect, one cleaning visit at a time.
              </p>
            </div>
            <div data-ba-svc-desktop-only="" className="relative overflow-hidden rounded-md aspect-[21/9]">
              <Image
                src={awePhoto.src}
                alt={awePhoto.alt}
                fill
                sizes="(min-width: 1440px) 1296px, 100vw"
                className="object-cover"
              />
            </div>
          </ServicePhoneFold>
        </section>

        {/* Band 3 — Peak Interest & Mechanism */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/indian-celina/restroom-shower.jpg', alt: 'Restroom and shower house at Indian-Celina Lakes Recreation Area' }}>
            <SectionHeader
              eyebrow="Why it matters"
              eyebrowRule
              heading="A dirty restroom writes the review for you"
              intro="The facilities at a rest area or recreation site are the only part of the visit every single guest touches. One grimy stall on a holiday weekend becomes a one-star review, a social post, and sometimes a health complaint to the agency that owns the property — and your agency hears about it long before our crew does. This service exists to make sure that sequence never starts."
            />
            <FoldBody>
              <div data-ba-svc-rows="" className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {mechanismSteps.map((step) => (
                  <div key={step.key} className="flex flex-col rounded-md border border-lake-line bg-white p-6 md:p-8">
                    <h3 className={`${h3} text-lake-ink mb-3`}>{step.title}</h3>
                    <p className="text-[15px] leading-[1.6] text-lake-mute">{step.body}</p>
                  </div>
                ))}
              </div>
              <p className={`${body} mt-10 max-w-3xl`}>
                The mechanism is deliberately boring: a site survey, a written scope, defined routes, stocked supplies, and a paper trail. Nothing here is exotic — it is the same operating discipline we run across forest recreation areas, state parks, and interstate rest stops, applied to the part of the property that touches every visitor. If your site needs more than cleaning — repairs, grounds work, utility upkeep — that work stays coordinated through the same on-site team, and our <Link href="/services/preventive-maintenance-and-repairs" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">preventive maintenance</Link> and <Link href="/services/campground-park-maintenance" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">campground and park maintenance</Link> divisions handle it without you managing a second contractor.
              </p>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4a — Where this work happens */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/corinth-pavilion.jpg', alt: 'Picnic pavilion at Corinth Recreation Area on Lewis Smith Lake' }}>
            <SectionHeader
              eyebrow="Where this work happens"
              eyebrowRule
              heading="Restrooms and rest stops we already keep clean"
              intro="This is not a hypothetical service. BA Services crews run cleaning and upkeep programs at recreation areas and rest stops across the country right now — forest day-use areas, state park facilities, and contracted highway rest areas. Each setting has different demands, and each one is already inside our operating model."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  On the recreation side, the work centers on visitor buildings — bathhouses, day-use restrooms, picnic shelters, and the trailhead facilities that serve a park&apos;s whole footprint. A lake-area restroom sees its heaviest use on summer weekends and holiday Mondays, then drops to a skeleton schedule in the off-season. The cleaning plan has to flex with that rhythm: surge coverage when the beach is full, deep cleans when the crowds thin, and a proper closing sanitation before the season ends.
                </p>
                <p className={body}>
                  On the transportation side, interstate rest areas run on a different clock — travelers arrive around the clock, facilities stay open year-round in most states, and a restroom that fails at 2 a.m. on a Friday cannot wait for Monday. Our DOT contracts cover exactly this kind of continuous-operation cleaning, supply restocking, and facility monitoring. Whether your property sits beside a forest lake or an interstate corridor, the discipline is the same: assess the traffic, write the scope, run the route, log the work.
                </p>
              </div>
              <div className="mt-12">
                <CardRow columns={3} shape="wide" items={whereCards} />
              </div>
              <p className={`${body} mt-10 max-w-3xl`}>
                These are the places we operate today, and they represent only part of the footprint — BA Services manages recreation properties and rest-area networks across nine states, from Alabama forest recreation areas to a 28-site Utah DOT network. If your facility needs the same standard, browse the full <Link href="/experiences" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">portfolio of properties</Link> or see how <Link href="/pricing" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">service pricing</Link> is structured for contracted facility work.
              </p>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4b — Health, safety & compliance specifics */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/hardin-ridge/bathhouse.jpg', alt: 'Bathhouse at Hardin Ridge Recreation Area in Hoosier National Forest' }}>
            <SectionHeader
              eyebrow="Compliance specifics"
              eyebrowRule
              heading="Health, safety, and compliance details"
              intro="Janitorial work on public land carries expectations a private office never does: chemicals that reach watersheds, visitors who include children and seniors, and agencies that audit the paperwork. These are the specifics we build into every program."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  Sanitation is the visible half of the job, but the compliance half is what keeps a contract running smoothly. Restroom protocols follow the dwell-time requirements on the disinfectants we use — surfaces are treated and left wet for the labeled contact time rather than wiped dry immediately, which is the difference between sanitizing and merely moving germs around. Chemical selection accounts for the setting: facilities near lakes, streams, and watersheds get products that are safe for that environment, and the site chemical log records what was used on every visit.
                </p>
                <p className={body}>
                  The rest of the checklist covers the unglamorous systems that fail quietly. Water fountains and showers are sanitized and their supply lines winterized before freeze season. Trash rotation is sized so containers never overflow — and in bear country, bins are bear-proof or vandal-resistant and haul-out is scheduled, not reactive. Graffiti and vandalism get documented with photos and timestamps before removal, because repeat incidents are a safety issue your agency needs to see, not a cleaning problem we absorb silently. Supply par levels for soap, paper, and sanitizer are tracked monthly so a stockout is caught before visitors find it.
                </p>
              </div>
              <div className="mt-12">
                <RuledRows rows={complianceRows} phoneVisible={4} phoneNoun="details" />
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4c — Scope of services */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/tipsaw-lake/lake-view.jpg', alt: 'Picnic shelter with trash and recycling receptacles at Tipsaw Lake Recreation Area' }}>
            <SectionHeader
              eyebrow="Scope of work"
              eyebrowRule
              heading="What a cleaning and upkeep scope includes"
              intro="Every engagement starts from this menu and is scoped to the property. The lines below are the concrete services a program can cover — combined, split, or adjusted to the season and the site."
            />
            <FoldBody>
              <div className="mt-12">
                <RuledRows rows={scopeRows} phoneVisible={4} phoneNoun="services" />
              </div>
              <div className="mt-10 grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  Scope is priced and staffed around the site, not pulled from a rate card. A single restroom at a low-volume rest stop and a bathhouse complex at a busy state park are different jobs even though the task list looks identical — different visit counts, different supply volumes, different response expectations. That is why every engagement begins with the survey: the numbers that come out of it are what make the quote honest, and they are what let us promise a frequency and a response window we can actually keep.
                </p>
                <p className={body}>
                  For agencies managing multiple sites, the same model scales up. A statewide DOT network or a district with several recreation areas gets standardized protocols, consistent reporting, and regional oversight so every site is held to the same standard — the way our <Link href="/services/iowa-dot" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Iowa DOT</Link> and <Link href="/services/utah-dot" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Utah DOT</Link> rest-area programs already run. Portfolio pricing and reporting structures are built around your contract requirements rather than forcing every site into one box.
                </p>
              </div>
              <h3 className={`${h3} mt-16 text-lake-ink md:mt-20`}>Cadence built into the plan</h3>
              <IconChipList className="mt-6" items={scopeChips} />
              <div className="mt-10">
                <SectionActions
                  primary={quoteCta}
                  secondary={[
                    { label: 'See pricing', url: '/pricing', kind: 'internal' },
                    { label: 'Browse all services', url: '/services', kind: 'internal', style: 'link' },
                  ]}
                />
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4d — Forest vs interstate prose */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/utah-welcome-sign-1600.jpg', alt: 'Welcome to Utah sign along a Utah highway' }}>
            <SectionHeader
              eyebrow="Two kinds of rest area"
              eyebrowRule
              heading="Forest restrooms and interstate rest stops fail differently"
              intro="The job sounds the same on paper — clean the building, empty the trash — but the operating reality splits cleanly in two, and a program built for one will under-serve the other."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  Forest and park restrooms live by the calendar. A recreation-area restroom might serve a trickle of visitors for ten months and then absorb a summer of families, boaters, and campers in eight weeks. That means the cleaning schedule is seasonal by design: full daily coverage when the lake is open and the weather is good, a skeleton route in the shoulder seasons, and a deep-clean closing before the building sits empty through winter. Trash follows the same rhythm — bear-proof bins need scheduled haul-outs because a full bin in a forest is not just an eyesore, it is a wildlife problem your district office will hear about.
                </p>
                <p className={body}>
                  Interstate rest areas live by the clock instead. Traffic does not take a winter break, facilities run 24/7 or extended hours, and the failure mode is different: a restroom that is dirty at 2 a.m. on a Friday generates a complaint while the building is still open, and there is no shoulder season to catch up during. Supply logistics also differ — a forest site might need monthly deliveries, while a busy DOT rest area burns through paper products weekly and needs a restocking route built around truck-traffic peaks rather than visitor seasons.
                </p>
                <p className={body}>
                  What the two settings share is the standard: disinfected fixtures, stocked dispensers, clean floors, emptied receptacles, and a log that proves it happened. BA Services runs both kinds of programs today — forest recreation areas like those at <Link href="/experiences/clear-creek-recreation-area" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Clear Creek</Link>, Corinth, Tipsaw Lake, Burlingame, and Meramec, and DOT networks in Iowa and <Link href="/services/utah-dot" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Utah</Link> — and the survey-then-scope-then-route process is the same in both. The difference is only in the numbers: how many visits a week, how many supplies a month, and how fast the response window has to be.
                </p>
                <p className={body}>
                  Winter is the other place the two diverge. Seasonal forest sites get winterized — water lines drained, dispensers emptied, shelters secured — and a reduced check-in route through the off-season so a burst pipe or break-in gets caught early. Year-round DOT facilities keep running through snow and ice, which means the cleaning route itself has to be plannable in bad weather: the same standard, on a schedule that does not depend on the forecast. Either way, the transition work is planned months ahead rather than discovered in November.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4e — A day on a cleaning route */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/clear-creek-bent-twig.jpg', alt: 'A paved campground road at Bent Twig camp, Clear Creek Recreation Area' }}>
            <SectionHeader
              eyebrow="How the work runs"
              eyebrowRule
              heading="What a cleaning route actually looks like"
              intro="The schedule is only as good as the visits behind it. Here is what one day of this service looks like on a typical recreation-area site — the details that never make it into a proposal but decide whether the facility stays clean."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  The route starts before the gates open or before the first restroom check of the day. The crew vehicle is stocked the night before — disinfectants mixed or staged, paper products, trash bags, the spill kit, and the day's supplies for restocking — so nobody drives to a site and discovers the soap ran out yesterday. On arrival, the first stop is the restroom: fixtures checked and cleaned, floors mopped with fresh solution, dispensers verified, and every stall inspected rather than assumed clean because the building looks fine from the doorway.
                </p>
                <p className={body}>
                  From there the route moves outward through the property in a fixed order: picnic shelters swept and sanitized, grills cleaned, tables wiped, and the trash situation assessed — not just emptied, but checked for overflow, odor, and bear activity around the bins. Water fountains and shower blocks get their quick pass, signage gets a glance for damage or vandalism, and anything broken or hazardous gets photographed and logged before the crew moves on. The order matters: fixed routes mean nothing gets skipped by accident, and the log means nothing gets skipped on purpose.
                </p>
                <p className={body}>
                  The midday visit on a peak day is a different animal. When a holiday weekend or a full parking lot tells you the facility is at capacity, the cleaning crew does not wait for the evening route — spot cleans run between the scheduled visits, supplies get restocked ahead of need rather than after the dispenser runs dry, and trash rotation tightens for the duration. This surge response is planned in the scope before the season starts, because discovering it in August means the visitors who needed it have already gone home.
                </p>
                <p className={body}>
                  The day ends with the record. Every visit writes into the inspection log: times, areas covered, supplies consumed and restocked, issues found, complaints handled, and anything escalated. That log is what the monthly report is built from, and it is what lets an agency manager answer the question every auditor eventually asks — can you prove the facility was actually clean on the day a visitor complained? With this system, the answer is a timestamped record, not a memory.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/indian-celina/gatehouse.jpg', alt: 'Gatehouse at Indian-Celina Lakes Recreation Area' }}>
            <SectionHeader
              eyebrow="Working with your team"
              eyebrowRule
              heading="How cleaning crews fit alongside park staff and agency rules"
              intro="A cleaning contract only works when it respects the people already on the property. This is how our crews coordinate with interpretive staff, law enforcement, concessionaires, and the agency's own rules — so cleanliness never comes at the cost of the site's operations."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  Most recreation areas already have someone — an interpretive ranger, a maintenance lead, a district crew — who knows the property better than any contractor ever will. Our crews treat that person as the local expert, not a handoff. Before routes are finalized, we sit down with the site staff and learn the unwritten rules: which shelter stays closed for a festival, where school groups pile in on Tuesdays, which restroom the agency wants checked twice a day during an event. Those details never appear in a scope document, and ignoring them is how a good cleaning schedule turns into a bad neighbor.
                </p>
                <p className={body}>
                  Coordination also means respecting boundaries. Crews work inside the contracted areas and do not wander into operational spaces — the maintenance shop, the gated equipment yard, the housing area — unless the scope says so. When a cleaning route crosses a zone that another crew or contractor uses, we schedule around them rather than through them, and we flag anything we find that is not ours to fix: a leaking faucet is a work order for the maintenance lead, a leaning sign is a note in the log, not a silent repair.
                </p>
                <p className={body}>
                  For DOT rest areas the coordination partner is different but the principle is the same. State DOT districts run inspection programs of their own, and our crews learn the district's checklist — the specific measurements, the photo documentation requirements, the reporting format — so the facility is ready when the district inspector arrives, not scrambling after. The same applies to federal forest sites, where USFS permits and special-use stipulations can dictate everything from where supplies are staged to how wastewater is handled near a watershed.
                </p>
                <p className={body}>
                  The end result is a facility that looks effortless to visitors because the work behind it is coordinated. Clean restrooms, fresh trash service, and tidy grounds are the visible part; the invisible part is a crew that shows up on time, follows the site's rules, documents everything, and calls the right person when something needs more than a mop and a bucket.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 5 — FAQ */}
        <ParkFaqBand
          eyebrow="Rest area upkeep FAQ"
          heading="Questions from facility & DOT managers"
          intro="The practical questions agencies and park managers ask before putting restrooms and rest areas on a cleaning contract — answered with the specifics, not the brochure version."
          items={FAQS}
          tone="white"
        />

        {/* Band 5 — Closing CTA */}
        <ClosingCta
          photo={{ src: '/images/long-lake/bathhouse.jpg', alt: 'Bathhouse at Long Lake Outdoor Center' }}
          heading="Ready to talk about your rest areas?"
          text="Tell us about your facilities — forest restrooms, picnic grounds, or highway rest stops — and we will put together a cleaning and upkeep scope built around how your visitors actually use them."
          primary={estimateCta}
          phone={PHONE_DISPLAY}
          secondary={allServicesCta}
          siblings={[
            { label: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
            { label: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
          ]}
        />
        </div>
      </LakesideShell>

      <Footer />
    </main>
  )
}
