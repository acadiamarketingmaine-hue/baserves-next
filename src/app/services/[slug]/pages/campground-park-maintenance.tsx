import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Link from 'next/link'
import Image from 'next/image'
import { PageSchema } from '@/components/SchemaMarkup'
import { faq, service, serviceId } from '@/lib/schema'
import { ListenButton } from '@/components/reader'
import {
  LakesideShell,
  SectionHeader,
  CardRow,
  RuledRows,
  ParkFaqBand,
  ClosingCta,
  bandTint,
  bandWhite,
  frame,
  body,
  h3,
  pillLight,
  pillGhostLight,
} from '@/components/property/lakeside'
import ServicePhoneFold, { FoldBody } from '@/components/services/ServicePhoneFold'

const PAGE_DESCRIPTION =
  'Daily inspections, grounds care, building repairs, utilities, and seasonal prep that keep BA Services campgrounds and parks ready for visitors.'

const FAQS: { question: string; answer: string }[] = [
  {
    question: 'How quickly can BA Services respond to a maintenance issue at our recreation area?',
    answer:
      'Routine work orders are acknowledged within one business day, and on-site crews typically reach the reported location during the next scheduled patrol window — usually the same day at staffed sites. Emergency situations — a collapsed bridge rail, a bathhouse flood, a tree down across a road, a gas smell at a pavilion — are escalated to the local manager and crew immediately, day or night, during the operating season. During closed season, on-call coverage rotates so nothing waits until spring that cannot safely wait.',
  },
  {
    question: 'What documentation and reporting do we receive from the maintenance crew?',
    answer:
      'Every site keeps a daily inspection log covering facilities, grounds, utilities, and visitor-facing assets. Completed work orders carry status history and closure photos; incident reports document same-day response. These records roll up into monthly condition summaries that agency partners can drop straight into their own reporting packages — for Forest Service concession reports, state park compliance filings, or DOT facility reviews — without us having to rebuild the data each time.',
  },
  {
    question: 'Do you handle seasonal openings and closings, or only in-season upkeep?',
    answer:
      'Both. Crews execute defined seasonal transition checklists: spring openings involve water system startups, pump house checks, fire ring inventories, litter removal, signage replacement, and full grounds walkthroughs before gates open; fall closings add winterization of water lines, fuel handling for stoves and grills, securing of equipment, and documentation of any repairs deferred to the next season. Sites that operate year-round run the same checklists on a rotating quarterly basis instead.',
  },
  {
    question: 'How are emergencies and safety hazards handled while the site is open?',
    answer:
      'Each staffed site carries a hazard protocol: the discoverer tags and roped the hazard, notifies the local manager within the hour, and the manager decides whether to close the affected area while repairs are scoped. Life-safety issues — exposed wiring, structural damage, water contamination — trigger immediate action and an incident report the same day. Agency partners receive the report, and repeat hazards are converted into preventive maintenance entries so the same failure does not recur.',
  },
  {
    question: 'Can BA Services cover both the buildings and the surrounding grounds?',
    answer:
      'Yes. Our maintenance division handles the full built environment — bathhouses, pump houses, kiosks, picnic shelters, bridges, boardwalks, and park roads — while paired grounds crews cover litter, erosion, trailhead upkeep, and vegetation within the site boundary. Work is coordinated so one crew never undoes what another finished, and landscaping partners are available where the scope calls for heavier plant care. The boundary between maintenance and landscaping is agreed in the site plan, not negotiated daily.',
  },
  {
    question: 'What does a site assessment look like before you take over maintenance?',
    answer:
      'Before mobilizing, we walk the entire property with your staff: facility by facility, road by road, utility system by utility system, campsite by campsite where the count justifies it. The assessment produces a condition inventory with photos, a prioritized repair list separating urgent from scheduled work, and a proposed maintenance cadence — which is what becomes the scoped plan your team reviews and approves before crews start. Nothing is priced or scheduled until that plan is signed off.',
  },
]

const steps = [
  {
    key: 'assess',
    title: 'Site Survey & Condition Inventory',
    body: 'Every engagement begins with a full walk-through of the property by our operations team and your facility staff. We inventory every asset that affects visitors: bathhouse fixtures and plumbing, pump houses and water systems, picnic shelters, fire rings, grills, road and parking surfaces, bridges and boardwalks, signage, lighting, and the grounds between them. Each item is graded, photographed, and logged into the site record so nothing enters the plan from memory. We also map how the site is used — which loops fill first, where litter accumulates, which roads take the heaviest RV traffic — because maintenance that ignores traffic patterns fails fastest. Where records exist from a prior operator, we reconcile them against what we see; where they do not, the assessment becomes the baseline everything else is measured against.',
  },
  {
    key: 'plan',
    title: 'Scoped Plan & Maintenance Cadence',
    body: 'The assessment becomes a written scope: what gets fixed first, what gets fixed on a schedule, and what gets watched. We propose a cadence matched to the site — daily rounds for high-traffic campgrounds, weekly checks for smaller day-use areas, seasonal deep-dives for remote forest sites — along with crew sizing (typically two to four technicians per site) and a response window for anything urgent. You approve the plan before we mobilize, and it is revisited each season so deferred items and new wear are priced and scheduled rather than discovered mid-summer. The plan is deliberately boring on paper: the same work, on the same days, for the same reasons — because predictability is what lets an agency budget a season instead of absorbing surprises.',
  },
  {
    key: 'execute',
    title: 'Crew Execution on a Fixed Cadence',
    body: 'On the ground, crews run on the approved cadence: morning rounds that check facilities before visitors arrive, work-order execution during the day, and closing checks before the site locks up. Routine repairs — a leaky faucet, a split boardwalk plank, a burned-out fixture — are completed in place, usually the same day they are found. Larger items, like repaving a deteriorated spur or rebuilding a shelter roof, are scoped, scheduled, and completed without disrupting the camping season where the plan allows; where it does not, the work is sequenced into the shoulder months deliberately. Emergency call-outs answer within one business day at minimum, and life-safety hazards are handled immediately under the site hazard protocol — closure first, repair second, paperwork third.',
  },
  {
    key: 'report',
    title: 'Documentation & Agency Reporting',
    body: 'Nothing on a BA Services site happens off the record. Daily inspection logs, work-order closures with photos, and incident reports are filed per site and rolled up into monthly summaries. Agency partners — Forest Service concession managers, state park districts, DOT facility offices — receive reporting they can use directly: condition trends, repair history, and an auditable trail for inspection season. If an agency asks what condition the bathhouse was in on a given date, the answer is in the log, not in someone\u2019s memory. And because the same record-keeping runs on every site in the portfolio, a new property inherits a reporting standard on day one rather than spending a season learning one.',
  },
]

const sites = [
  {
    key: 'burlingame',
    title: 'Burlingame State Park, Rhode Island',
    body: (
      <>
        A full-service state park campground on Watchaug Pond — see{' '}
        <Link href="/experiences/burlingame-state-park" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Burlingame State Park operations and amenities
        </Link>{' '}
        where bathhouses, shelters, and heavy RV traffic require daily upkeep so a single repair never closes a loop on a peak weekend.
      </>
    ),
    meta: 'Rhode Island',
    photo: { src: '/images/Burlingame1-2048x1365.jpg', alt: 'Burlingame State Park campground' },
  },
  {
    key: 'big-bend',
    title: 'Big Bend Campground, West Virginia',
    body: (
      <>
        A U.S. Forest Service recreation site on the Monongahela — explore{' '}
        <Link href="/monongahela-national-forest/big-bend-campground" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Big Bend Campground in West Virginia
        </Link>{' '}
        where crews handle site pads, privies, trails, roads, and riverfront facilities across the forest boundary.
      </>
    ),
    meta: 'West Virginia',
    photo: { src: '/images/monongahela/spruce-knob-panorama.jpg', alt: 'Monongahela National Forest scenery near Big Bend Campground' },
  },
  {
    key: 'corinth',
    title: 'Corinth Recreation Area, Alabama',
    body: (
      <>
        Fifty-two full-hookup RV sites, bathhouses, a dump station, and an electronic gate at{' '}
        <Link href="/experiences/corinth-recreation-area" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Corinth Recreation Area on Lewis Smith Lake
        </Link>
        , maintained under a federal Forest Service concession.
      </>
    ),
    meta: 'Alabama',
    photo: { src: '/images/Corinth-Camp-2048x1365.jpg', alt: 'Camping loop at Corinth Recreation Area' },
  },
  {
    key: 'tipsaw',
    title: 'Tipsaw Lake Recreation Area, Indiana',
    body: (
      <>
        Campgrounds, a swimming beach, shelters, and restroom buildings at{' '}
        <Link href="/tipsaw-lake-recreation-area" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Tipsaw Lake Recreation Area in Hoosier National Forest
        </Link>
        , where spring openings, utility startups, and beach upkeep run on a tight seasonal cadence.
      </>
    ),
    meta: 'Indiana',
    photo: { src: '/images/tipsaw-lake/entrance.jpg', alt: 'Entrance to Tipsaw Lake Recreation Area' },
  },
  {
    key: 'hardin',
    title: 'Hardin Ridge Recreation Area, Indiana',
    body: (
      <>
        Campgrounds, cabins, a bathhouse, and a Monroe Lake swim beach at{' '}
        <Link href="/hardin-ridge-recreation-area" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Hardin Ridge Recreation Area
        </Link>
        — a wide-footprint maintenance portfolio spanning buildings, utilities, and lakefront grounds.
      </>
    ),
    meta: 'Indiana',
    photo: { src: '/images/hardin-ridge/bathhouse.jpg', alt: 'Bathhouse at Hardin Ridge Recreation Area' },
  },
  {
    key: 'canal-bridge',
    title: 'Canal Bridge Campground, Maine',
    body: (
      <>
        A Saco River campground and day-use beach at{' '}
        <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">
          Canal Bridge Campground in Fryeburg, Maine
        </Link>
        , where crews keep wooded campsites, bathhouses, and river put-in access ready from May through October.
      </>
    ),
    meta: 'Maine',
    photo: { src: '/images/canal-bridge/entrance.jpg', alt: 'Canal Bridge Recreation Area entrance' },
  },
]

const complianceRows = [
  {
    key: 'shutoff',
    title: 'Utility Shutoff & Lockout Awareness',
    body: 'Before any plumbing, electrical, or pump-house work, crews identify and isolate the correct shutoff — main water, branch valves, breaker panels, and fuel lines — and verify the system is dead before touching it. Lockout practices are followed for anything beyond a routine fixture swap, and shutoff locations are mapped on the site record so a responding crew at 10 p.m. knows where the valve is without asking. On remote forest sites where a misidentified valve can mean draining the only water source a campground has, this step is never skipped.',
  },
  {
    key: 'ada',
    title: 'ADA Accessibility Upkeep',
    body: 'Public recreation facilities carry accessibility obligations that inspectors actually check. Crews maintain the details that keep a site compliant: firm, stable surfaces on accessible routes, operable door hardware and grab bars in bathhouses, cleared access to water hydrants and grills, and slope and cross-slope kept in tolerance on parking and walkway repairs. Accessibility defects found on a routine round are logged as work orders, not left for the annual inspection to discover.',
  },
  {
    key: 'fire',
    title: 'Fire Rings, Burn Areas & Combustible Grounds',
    body: 'Fire is the highest-consequence hazard on a campground, so it gets standing attention. Fire rings are checked for cracks, heat damage, and proper stone containment; burn barrels and fire pits near structures are cleared of combustible material; and defensible-space practices — removing deadfall and litter that fuel spot fires — are part of grounds rounds rather than a once-a-year cleanup. In drought conditions, crews coordinate with agency fire restrictions and post or enforce burn suspensions on site, because a contained campfire culture only works when the rules are visible and consistent.',
  },
  {
    key: 'seasonal',
    title: 'Snow, Ice & Seasonal Transition Work',
    body: 'Recreation areas live through real winters in West Virginia, Iowa, and the Alleghenies. Crews run a defined seasonal cadence: fall winterization drains and protects exposed water lines before freeze; winter service keeps roads, entrances, and emergency access plowed and sanded where the contract calls for it; spring startup restarts systems slowly, pressure-testing lines and checking pumps before the first weekend crowds arrive. Each transition is documented so the next crew inherits a known condition, not a guess.',
  },
  {
    key: 'incident',
    title: 'Incident Reporting to Agency Partners',
    body: 'Every injury-adjacent event, near miss, vandalism discovery, or environmental spill gets an incident report the same day — what happened, where, who responded, and what was done. Reports go to the agency contact named in the site plan, and repeat hazards are converted into preventive maintenance entries. This is the paperwork that protects both the visitor and the agency when a season is reviewed, and it is a standard part of the monthly reporting package rather than an exception.',
  },
  {
    key: 'water-access',
    title: 'Water Access, Docks & Swim Areas',
    body: 'Where a site maintains a beach, swim area, boat ramp, or dock, crews treat the water\u2019s edge with the same rigor as the buildings: footing stability on docks and boardwalks, debris and hazard sweeps of swim zones, ramp surface and approach grading, and clear posting of any conditions agencies require visitors to know before entering the water.',
  },
]

const siteAssetRows = [
  {
    key: 'buildings',
    title: 'Buildings & Fixed Structures',
    body: 'Bathhouses, restroom buildings, pump houses, kiosks, picnic shelters, group pavilions, and park offices — interiors and exteriors, plumbing fixtures, doors and hardware, roofs, floors, and the accessibility details that keep them usable by everyone.',
  },
  {
    key: 'utilities',
    title: 'Water, Waste & Power Systems',
    body: 'Potable water systems from well or spring to tap, pressure tanks and pumps, sewer and septic where present, vault toilets and holding tanks, electrical panels and lighting, and the shutoff documentation that makes every one of them safe to work on.',
  },
  {
    key: 'roads',
    title: 'Roads, Parking & Access',
    body: 'Campground loops, spur parking, day-use lots, and entrance roads — grading, pothole repair, culvert cleaning, signage, speed control, RV turnaround areas, and the drainage that keeps a wet week from becoming a closed road.',
  },
  {
    key: 'grounds',
    title: 'Campsites, Trails & Lakeshore',
    body: 'Individual site pads and fire rings, tent pads and lantern posts, trails and boardwalks, beaches and swim areas, boat ramps and docks where maintained, picnic areas, and the grounds between every one of them.',
  },
]

const reportRows = [
  {
    key: 'daily-log',
    title: 'Daily Inspection Log',
    body: 'One entry per site per operating day: facilities checked, conditions noted, hazards found, and the initials of the person who walked it. This is the document an agency reaches for first when a complaint or claim arrives.',
  },
  {
    key: 'work-orders',
    title: 'Work Order Register',
    body: 'Every reported issue and crew-initiated repair, with the date it was acknowledged, the technician assigned, the status through completion, and closure photos where the work warrants them. Open items are visible rather than forgotten.',
  },
  {
    key: 'incident',
    title: 'Incident & Hazard Reports',
    body: 'Same-day documentation of injuries, near misses, vandalism, environmental releases, and any event that could become a liability — with location, timeline, response, and follow-up actions.',
  },
  {
    key: 'monthly',
    title: 'Monthly Condition Summary',
    body: 'The roll-up an agency actually files: work completed by category, open items carried forward, condition trends by asset, upcoming scheduled work, and any permit or compliance actions taken during the period.',
  },
]

const seasonRows = [
  {
    key: 'daily',
    title: 'Daily Inspections & Rounds',
    body: 'Morning facility checks before gates open, midday spot checks on restrooms and water systems, and closing verification of lights, water, and secured structures — every day the site is open.',
  },
  {
    key: 'work-orders',
    title: 'Work Orders & Repair Queue',
    body: 'Visitor reports and crew findings become tracked work orders with acknowledgement within one business day, status updates, photo-documented closures, and a repair history the agency can audit.',
  },
  {
    key: 'grounds',
    title: 'Grounds & Safety Walks',
    body: 'Regular sweeps of roads, trails, and campsites for hazards: low-hanging limbs, eroding shoulders, failed retaining edges, litter at scale, and fire-ring condition across every loop.',
  },
  {
    key: 'open',
    title: 'Seasonal Opening Checklist',
    body: 'Water system startups, pump and valve verification, fire-ring and grill inventories, signage replacement, restroom deep-cleaning, and a full grounds walkthrough before the season\u2019s first visitors.',
  },
  {
    key: 'close',
    title: 'Seasonal Closing & Winterization',
    body: 'Line draining and antifreeze where required, equipment secured or removed, fuel storage handled to agency rules, final condition photos, and a deferred-repairs list carried into the next season\u2019s plan — written while the problems are fresh, not reconstructed from memory in April.',
  },
  {
    key: 'preventive',
    title: 'Preventive Maintenance Entries',
    body: 'Scheduled service on the assets that fail predictably — pump bearings, boardwalk fasteners, fixture cartridges, gate mechanisms, roof flashings, and the small seals and gaskets that let a bathhouse stay dry — done on the calendar before they become visitor-facing failures.',
  },
]

export default function CampgroundParkMaintenancePage() {
  return (
    <main className="min-h-screen" data-ba-svc-phone="">
      <Navigation />
      <PageSchema
        url="/services/campground-park-maintenance"
        name="Campground & Park Maintenance | BA Services"
        crumbName="Campground & Park Maintenance"
        description={PAGE_DESCRIPTION}
        type="WebPage"
        image="/images/DSC_0001-2048x1365.jpg"
        mainEntity={serviceId('campground-park-maintenance')}
        crumbs={[{ name: 'Services', url: '/services' }]}
        nodes={[
          service('campground-park-maintenance', {
            image: '/images/DSC_0001-2048x1365.jpg',
            description: PAGE_DESCRIPTION,
            subServices: [
              'Daily facility inspections',
              'Bathhouse & restroom upkeep',
              'Water system & pump house maintenance',
              'Road, parking & trail repairs',
              'Seasonal openings & winterization',
              'Work order & incident reporting',
              'ADA accessibility maintenance',
              'Fire safety & defensible-space care',
            ],
          }),
          faq('/services/campground-park-maintenance', FAQS),
        ]}
      />

      <LakesideShell>
        <div data-ba-service-subpage="">
        {/* Band 1 — Hook */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative pt-32 pb-20 bg-lake-spruce overflow-hidden">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image
              src="/images/DSC_0001-2048x1365.jpg"
              alt="Campground and park maintenance work by BA Services"
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="badge bg-white/10 text-white mb-4">Our Services</span>
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-6">Campground &amp; Park Maintenance</h1>
              <p data-ba-hero-subline="" className="text-xl text-white/90 leading-relaxed mb-6">
                From bathhouse fixtures to fire rings, roads, and water systems — the daily, seasonal, and emergency work that keeps a recreation area ready for the visitors who paid to be there.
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

        {/* Band 2 — Visual Awe */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/burlingame-aerial.jpg', alt: 'Aerial view of Burlingame State Park campground' }}>
            <SectionHeader
              eyebrow="Where the Work Happens"
              eyebrowRule
              heading="Maintained from the Air Down to the Last Fire Ring"
              intro="This is the scale of what a maintenance contract actually covers: whole properties — campgrounds, day-use areas, lakes, and the roads that connect them — kept visitor-ready by crews who walk every foot of them."
            />
            <FoldBody>
              <div data-ba-svc-desktop-only="" className="relative aspect-[21/9] w-full overflow-hidden rounded-md">
                <Image
                  src="/images/burlingame-aerial.jpg"
                  alt="Aerial view of Burlingame State Park campground"
                  fill
                  sizes="100vw"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  Seen from above, a recreation area is a small city without a mayor: dozens of campsites arranged in loops, a bathhouse at the center of each cluster, a beach or boat ramp at the water’s edge, a road network sized for RVs, and the forest pressing in on every boundary. Every square foot of that layout is maintained on a schedule somebody has to own. When that ownership lapses, the failures compound quietly — a leaky spigot becomes a sinkhole at a campsite, a soft shoulder becomes a stuck fire truck, a cracked boardwalk plank becomes a lawsuit.
                </p>
                <p className={body}>
                  BA Services runs that ownership on sites across nine states, from U.S. Forest Service campgrounds in the Monongahela and Bankhead to state parks in Illinois and Missouri and recreation areas in Utah and West Virginia. The aerial view is the point: maintenance is not a list of repairs, it is the continuous condition of an entire property. Our crews treat it that way — every site has a named local manager, a written plan, and a record that shows what was done, when, and by whom.
                </p>
                <p className={body}>
                  The photos on this page are of real BA Services properties, not stock imagery, because the work is the same wherever the fence line sits. A bathhouse on the Kankakee River and a vault toilet loop in the Alleghenies fail in the same handful of ways — fixtures wear, seals fail, floors get slick, doors sag on their hinges — and they are prevented by the same habits: look at it every day, write it down, fix the small thing before it becomes the big one. That habit, repeated across a portfolio this size, is what an agency is actually buying when it puts a property under contract.
                </p>
                <p className={body}>
                  It is also why the work is invisible when it is done well. Visitors do not compliment a campground for a bathhouse that has hot water on the Fourth of July, a road that drained properly through a thunderstorm, or a fire ring that did not tip over in the wind — they simply have the weekend they paid for and leave a review that never mentions maintenance at all. That silence is the product. Our crews measure their week not in compliments but in closed work orders, clean inspection logs, and sites that open on time and stay open all season.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 3 — Risk & Mechanism */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/clear-creek-group-camping.jpg', alt: 'Road closed barricade at the group camping area of Clear Creek Recreation Area' }}>
            <SectionHeader
              eyebrow="How We Work"
              eyebrowRule
              heading="The Risk We Are Hired to Remove"
              intro="A park or recreation-area manager does not budget for maintenance in the abstract. They carry one specific exposure: deferred work compounds. A fixture left dripping through a season rots a subfloor; a failed retaining edge becomes a washout after one storm; a bathhouse out of order during a holiday weekend becomes a one-star week on the agency’s books. Our whole operating model is built to intercept that compounding before it reaches an inspection or an injury."
            />
            <FoldBody>
              <div data-ba-svc-rows="" className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {steps.map((step) => (
                  <div key={step.key} className="flex flex-col rounded-md border border-lake-line bg-white p-6 md:p-8">
                    <h3 className={`${h3} mb-3 text-lake-ink`}>{step.title}</h3>
                    <p className="text-[15px] leading-[1.65] text-lake-mute">{step.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-12 max-w-3xl">
                <p className={body}>
                  The cadence is the mechanism. A campground does not fail all at once — it fails at the seam between one season and the next, when nobody was watching. That is why every site we run gets the same four-part rhythm: an honest assessment up front, a scoped plan you approve, crew execution on a fixed schedule, and reporting that turns work into a record an agency can defend. For a deeper look at how the crews are staffed and dispatched across the portfolio, see our overview of <Link href="/services" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">all BA Services capabilities</Link> or compare scope and pricing on the <Link href="/pricing" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">pricing page</Link>.
                </p>
                <p className={body}>
                  The alternative — reactive maintenance — is what most agencies are trying to escape. Under that model, the first sign of a problem is a visitor complaint, the fix waits on whoever is available, and the invoice arrives after the fact with no record of what was inspected or why it was missed. Every hour a failed fixture goes unreported is an hour it keeps failing; every storm a soft shoulder survives is a storm that was not planned for. The four-step sequence exists precisely to move the agency from that loop to one where problems are found on our rounds, priced in the plan, and closed before a guest ever notices they existed.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Staffing model */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/long-lake/road-house.jpg', alt: 'Cabin, fire ring and picnic tables at Long Lake Outdoor Center' }}>
              <SectionHeader
                eyebrow="Who Does the Work"
                eyebrowRule
                heading="A Local Crew, Backed by a Regional Operation"
                intro="Maintenance contracts fail in one of two places: the crew that never shows up, or the paperwork nobody can produce. Our structure is built to make both failures structurally impossible — and to make the handoff between them seamless when a site needs more than routine rounds."
              />
            <FoldBody>
                <div className="grid gap-6 md:grid-cols-2 md:gap-x-12">
                  <p className={body}>
                    Every site has a named local manager who lives within driving distance of the property and knows it the way a homeowner knows a house — which hydrant freezes first, which loop floods after a hard rain, which restroom door slams in the wind. That manager runs the daily cadence, approves routine work orders, and is the person an agency calls when something needs an answer today. Around that manager sits a crew of two to four technicians, hired and trained for public-facility work, who rotate through the site on the schedule the plan sets.
                  </p>
                  <p className={body}>
                    Above the site level, regional operations staff handle the things a two-person crew should never be doing: ordering parts before they are needed, scheduling the specialty work — paving, electrical, structural repairs — with vetted subcontractors, and keeping the monthly reporting package consistent from one site to the next. When a site needs a repair that is beyond routine, the request travels up that chain and comes back as a scheduled, priced, documented job instead of a hallway conversation.
                  </p>
                </div>
                <div className="mt-12 max-w-3xl">
                  <p className={body}>
                    This layering is deliberate. A manager who is also the only technician cannot maintain a facility and respond to an emergency at the same time. A technician without a manager cannot make a decision at 9 p.m. on a holiday weekend. Splitting the roles means the property always has somebody accountable for it and somebody able to physically fix it — and the agency always knows which one to call. Sites we operate range from single-loop campgrounds staffed by a lean two-person crew to full-hookup RV parks where four technicians plus a manager is the right number for the asset count. The size changes; the accountability does not.
                  </p>
                </div>
                <div className="mt-10 max-w-3xl">
                  <p className={body}>
                    Handover works the same way in both directions. When BA Services takes over a property — from an agency that ran maintenance in-house, from a prior contractor, or at the opening of a new concession — the first weeks are deliberately slower than steady state. The assessment crew photographs and grades every asset, the incoming manager shadows the outgoing one where one exists, and the first monthly report is heavier than usual because it has to establish the baseline. After that, the rhythm is set: a property that is maintained on a cadence stops surprising anyone, and the reports get thinner because there is less bad news to carry.
                  </p>
                </div>
                <div className="mt-10 max-w-3xl">
                  <p className={body}>
                    For agencies weighing the change, the practical questions are usually the same three: who do we call, how fast do they answer, and what can we see. The answer to all three is the structure described here — a named manager with a phone number, a one-business-day acknowledgement on every work order, and a reporting package that arrives whether or not anyone asks for it. Maintenance is a trust purchase before it is a labor purchase, and the only way to make it auditable is to build the audit trail into the daily work rather than bolting it on at month’s end.
                  </p>
                </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4a — Where this work happens */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={{ src: '/images/hardin-ridge/campsite.jpg', alt: 'A set-up campsite at Hardin Ridge Recreation Area in Hoosier National Forest' }}>
            <SectionHeader
              eyebrow="Field Sites"
              eyebrowRule
              heading="Where This Work Happens"
              intro="These are real properties in the BA Services portfolio where this maintenance model runs today. Each one is a different kind of terrain — a state park on a river, a national forest lake, a full-hookup RV loop — and the same four-part cadence applies to all of them."
            />
            <FoldBody>
              <CardRow columns={3} items={sites} />
              <div className="mt-12 max-w-3xl">
                <p className={body}>
                  The portfolio is deliberately diverse because maintenance is. A full-hookup campground with fifty-two sites and a sewer system is a different daily problem than a primitive forest loop with vault toilets and a single gravel road — but the discipline is identical: inventory the assets, fix what is failing on schedule, document everything, and report in a form the agency can use. If your property sits in a state we already serve, mobilization is faster; browse the <Link href="/states" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">states we cover</Link> or the full <Link href="/experiences" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">recreation areas directory</Link> to see how close the nearest crew already is.
                </p>
                <p className={body}>
                  What unites these sites is not geography — it is asset density. Every one of them concentrates the same handful of failure points into a small footprint: a bathhouse that hundreds of visitors use daily, a water system that cannot be off for a weekend, a road network that must stay open during the exact hours the campground is full. Maintenance on a recreation area is therefore less about any single repair and more about keeping an entire system of interdependent parts inside its tolerance band at all times. That is the job description our crews are hired against, and it is why the assessment-and-cadence model described above matters more than any individual work order.
                </p>
                <p className={body}>
                  It also explains why the portfolio reads the way it does. State parks like Burlingame bring the full amenity stack — campgrounds, beaches, shelters, and day-use infrastructure — that exercises every trade our crews cover. National forest sites like Big Bend and the Monongahela properties add the federal permit layer and remoter logistics. Bankhead and Allegheny recreation areas add heat, humidity, and lake traffic. Utah adds distance and desert-season extremes. Each environment stresses a different part of the same maintenance system, which is exactly why a crew that has run all of them arrives at a new property already knowing which failures to expect first.
                </p>
              </div>
              <h3 className={`${h3} mt-16 mb-4 text-lake-ink md:mt-20`}>The Asset Categories Behind Every Site</h3>
              <RuledRows rows={siteAssetRows} />
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4b — Compliance & safety specifics */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/clear-creek-hoot-owl-loop.jpg', alt: 'Campsite with picnic table and fire ring on the Hoot Owl loop at Clear Creek Recreation Area' }}>
            <SectionHeader
              eyebrow="Compliance & Safety"
              eyebrowRule
              heading="The Details Inspectors Actually Check"
              intro="Federal concessions, state parks, and DOT facilities are all audited — by their own agencies and by insurers — on the same handful of physical realities. These are the maintenance specifics our crews work to every day, stated plainly because they are the difference between a clean inspection and a corrective-action letter."
            />
            <FoldBody>
              <RuledRows rows={complianceRows} phoneVisible={4} phoneNoun="checks" />
              <div className="mt-12 max-w-3xl">
                <p className={body}>
                  None of this is exotic. It is the unglamorous daily work of keeping public facilities safe: knowing where the water main is before you open a wall, keeping an accessible route actually accessible, treating fire as the hazard it is, and putting every incident on paper the same day. When a Forest Service concession stands up to a program review or a state park survives a liability claim, it is the maintenance record — not the emergency response — that does the talking. For the deeper preventive side of this work, our <Link href="/services/preventive-maintenance-and-repairs" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Preventive Maintenance &amp; Repairs</Link> service goes further into scheduled system service.
                </p>
                <p className={body}>
                  There is also a coordination layer that only shows up on multi-jurisdiction sites. A Forest Service campground operates under a special-use permit with its own stipulations; a state park answers to a different agency’s standards; a DOT rest area answers to a third. Our site plans carry the applicable requirements for each property — permit conditions, inspection checklists, reporting deadlines — and the crews work to the strictest applicable standard rather than the loosest. When requirements change mid-season, the plan changes with them, because a permit violation discovered at renewal is far more expensive than a checklist updated in June.
                </p>
                <p className={body}>
                  What lands on the agency’s desk each month is just as standardized. The reporting package is assembled from the same four record types on every site, so a district office managing several properties reads them the same way: what was inspected, what was fixed, what is still open, and what is scheduled next. Formats are agreed during onboarding — spreadsheet, PDF, or a portal upload — because the point of the report is that the agency never has to chase us for data that should already exist.
                </p>
              </div>
              <h3 className={`${h3} mt-16 mb-4 text-lake-ink md:mt-20`}>What the Reporting Package Contains</h3>
              <RuledRows rows={reportRows} />
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4c — What a season looks like */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/indian-celina/fall-road.jpg', alt: 'An autumn road through hardwoods at Indian-Celina Lakes Recreation Area' }}>
            <SectionHeader
              eyebrow="Seasonal Scope"
              eyebrowRule
              heading="What a Season Looks Like on the Ground"
              intro="Campground maintenance is not one job — it is a rotating set of jobs that change with the calendar, the weather, and the crowd. Here is the concrete scope a typical operating season covers, from the first morning round to the last winterization checklist — and the discipline that keeps each piece from becoming next year’s emergency."
            />
            <FoldBody>
              <RuledRows rows={seasonRows} phoneVisible={4} phoneNoun="seasons" />
              <div className="mt-12 grid gap-6 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  A season on a BA Services site opens before the first visitor does. Water systems are brought up slowly and pressure-tested, because a line that froze over the winter announces itself at the worst possible moment — on a Friday night with a full campground. Fire rings are counted and re-seated, grills are cleaned and checked for stability, signage is replaced where it faded, and restroom buildings get a deep clean that regular rounds cannot match. Only then do gates open.
                </p>
                <p className={body}>
                  Mid-season, the work settles into rhythm: daily inspections, a standing work-order queue, and grounds walks that catch hazards while they are still small. Closing is the mirror image of opening — systems drained and protected, equipment secured, fuel handled to agency rules, and a final condition record that tells the winter crew exactly what they are inheriting. Sites that run year-round — rest areas, some state park facilities — skip the shutdown but keep the same checklist on a rotating basis. Crews also handle the grounds side of the property directly; where a scope calls for heavier landscaping, our <Link href="/services/landscaping-and-groundskeeping" className="text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">Landscaping &amp; Groundskeeping</Link> division picks it up under the same site plan.
                </p>
                <p className={body}>
                  Between the two bookends, the season has its own weather. A hard rain tests every culvert and low spot on the road network; a dry spell turns grass management and defensible space from routine to urgent; a holiday weekend doubles the wear on restrooms, fire rings, and trash infrastructure all at once. The maintenance plan is written to absorb exactly this — the cadence holds through normal weeks, the work-order queue absorbs the surprises, and the manager has the authority to re-sequence non-critical work when conditions demand it. What does not change is the record: every storm, every surge, every emergency repair is logged the same day it happens.
                </p>
                <p className={body}>
                  There is also a quieter season nobody photographs: the shoulder months before opening and after closing, when the site is technically shut but never truly unattended. Crews use that window for the work that cannot happen in front of visitors — resealing a bathhouse floor, rebuilding a retaining edge, swapping a corroded valve — plus security walks, storm-damage assessment after winter weather, and the inventory work that makes the next opening checklist faster. A property that treats the off-season as dead time discovers every deferred repair at once, on the first crowded weekend of May.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 5 — FAQ */}
        <ParkFaqBand
          eyebrow="Campground maintenance FAQ"
          heading="Questions from park & agency managers"
          intro="The practical questions facility directors, concession managers, and contracting officers ask before handing over a property — answered with the actual response windows, reporting formats, and seasonal scope a maintenance contract delivers on a real BA Services site."
          items={FAQS}
          tone="white"
        />

        {/* Band 5 — Inspire action */}
        <ClosingCta
          photo={{ src: '/images/burlingame-aerial.jpg', alt: 'Aerial view of Burlingame State Park campground' }}
          heading="Ready to talk about your campground?"
          text="Tell us about your property — its size, its season, the condition it is in today, and what your agency or district needs from a maintenance partner. We will walk it with you, put a scoped plan in writing, and show you the reporting before any crew rolls — whether the site needs a full-season operation or targeted repairs between seasons."
          primary={{ label: 'Request an Estimate', url: '/contact', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'See all services', url: '/services', kind: 'internal' }}
          siblings={[
            { label: 'Landscaping & Groundskeeping', href: '/services/landscaping-and-groundskeeping' },
            { label: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
          ]}
        />
        </div>
      </LakesideShell>

      <Footer />
    </main>
  )
}
