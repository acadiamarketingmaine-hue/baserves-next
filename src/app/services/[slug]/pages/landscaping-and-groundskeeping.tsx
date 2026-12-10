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
  RuledRows,
  IconChipList,
  SplitFeature,
  ParkFaqBand,
  ClosingCta,
  bandTint,
  bandWhite,
  body,
  frame,
  h3,
  pillLight,
  pillGhostLight,
} from '@/components/property/lakeside'
import ServicePhoneFold, { FoldBody } from '@/components/services/ServicePhoneFold'

const FAQS: { question: string; answer: string }[] = [
  {
    question: 'How often are trails and open areas mowed or cleared?',
    answer:
      'Cadence is set per site in the scoped plan, but a typical recreation-area contract runs a full mowing pass every two to three weeks through the growing season, with corridor and sight-line clearing on a tighter weekly or biweekly rotation wherever foot traffic concentrates. High-use picnic areas, pavilion aprons, and trailheads get touched more often; remote loops get cleared on a monthly or quarterly cycle unless hazard trees or storm damage force an earlier visit.',
  },
  {
    question: 'How quickly can you respond after a storm takes down trees or floods a shoreline?',
    answer:
      'Storm response is built into the contract rather than treated as an extra. Crews carry chainsaws, grapples, and chippers on routed days, and the work order identifies which corridors get cleared first — ingress roads and egress routes ahead of secondary trails. Documented response windows are agreed site by site; on most managed areas, a blocking hazard on a main route is assessed within a day or two of the call and cleared on the next scheduled crew visit or sooner when it closes a loop.',
  },
  {
    question: 'Do you handle invasive species, or is that a separate contractor?',
    answer:
      'Invasive species management is part of the groundskeeping scope, not an add-on. Crews are trained to identify the species that matter on each property — kudzu and mile-a-minute vine in the southern forests, autumn olive and multiflora rose in the Midwest, garlic mustard and Japanese knotweed along shaded corridors — and the plan combines mechanical pulling or cutting with targeted herbicide application where the terrain and label allow it. Repeat visits are scheduled because one treatment rarely finishes the job.',
  },
  {
    question: 'What does trail clearing actually involve — width, tread, and drainage?',
    answer:
      'Clearing restores the corridor to its designed tread rather than widening it into a road. On foot trails we typically maintain a clear walking width of three to four feet, pull brush and saplings back from the edge, and keep the tread crowned so water sheds off instead of pooling. Where slopes shed sediment onto the tread, crews re-establish water bars, grade dips, and drainage dips on the same visit so the trail does not have to be reworked every spring.',
  },
  {
    question: 'How do you document the work for park managers and auditors?',
    answer:
      'Every visit produces a work log tied to the site: date, crew, areas treated, linear or area footage cleared, materials applied, and before-and-after photos of anything a reviewer would want to see — a culvert repaired, an eroded bank re-vegetated, an invasive patch treated. Managers get a monthly summary plus photos on request, and storm or hazard work is logged the same day it happens so there is always a paper trail behind the property.',
  },
  {
    question: 'Can the same crew handle mowing, planting, and erosion work together?',
    answer:
      'Yes — that is the point of bundling landscaping and groundskeeping into one contract. One routed crew covers the mowing cadence, the bed and border maintenance, the trail clearing, and the erosion repairs, which avoids the scheduling gaps you get when three vendors each visit on their own calendar. Planting and restoration work is typically phased with the mowing schedule so new stock is not run over by the next pass, and mulch or stone deliveries are coordinated with the same crew that grades the bed.',
  },
]

const stepCards = [
  {
    key: 'survey',
    title: 'Site survey and vegetation assessment',
    body: 'Before a single blade of grass is cut, a crew walks every maintained corridor, slope, shoreline, and open area on the property and maps what is actually there: trail widths and tread condition, deadfall and hazard trees within striking distance of picnic areas, invasive species patches by type and density, bare or eroding soil, and the spots where visitors actually walk versus where they are supposed to walk. The output is a vegetation inventory and a condition report the manager can act on — not a guess based on a satellite photo.',
  },
  {
    key: 'plan',
    title: 'Scoped plan and mowing cadence',
    body: 'The assessment becomes a written scope: which areas get mowed on a two-week cycle, which on a monthly cycle, which trails are cleared weekly versus seasonally, and where crews stop mowing entirely to protect a restoration planting. The plan also fixes crew size and routing so the same two- or three-person team covers the property in a predictable order, with storm response and invasive follow-up visits pre-scheduled into the season instead of discovered as emergencies.',
  },
  {
    key: 'execution',
    title: 'Crew execution on a fixed route',
    body: 'Work happens on a route, not on a whim. Mowers run the open turf and pavilion aprons first while the grass is dry, string trimmers and brush crews follow on corridors and fence lines, and chainsaw work on hazard trees is scheduled for low-traffic hours. Crews carry the tools the job needs — not a pickup truck full of borrowed equipment — so a corridor that needs clearing on Tuesday does not wait until the chipping trailer arrives on Friday.',
  },
  {
    key: 'reporting',
    title: 'Reporting and documentation',
    body: 'Every visit closes with a work log: linear feet of trail cleared, acres or square feet mowed, hazard trees removed, invasive treatments applied, materials used, and photos of anything a reviewer would want to see. Managers receive a monthly summary tied to the contract, and storm or hazard work is documented the same day it happens. The trail is that when an inspector, an insurer, or a board member asks what was done on the property, the answer is a file — not a memory.',
  },
]

const siteRows = [
  {
    key: 'bankhead',
    title: 'Bankhead National Forest',
    body: 'Forest roads, recreation-area trails, and lakeside day-use pockets across the Bankhead in northeast Alabama, where kudzu, sweetgum saplings, and storm-felled hardwoods keep corridors closing if nobody maintains them.',
    href: '/bankhead-national-forest',
    linkLabel: 'Explore the forest',
  },
  {
    key: 'monongahela',
    title: 'Monongahela National Forest',
    body: 'High-elevation forest in West Virginia with steep slopes, rhododendron-choked understories, and lake and stream corridors that erode fast when tread drainage is ignored.',
    href: '/monongahela-national-forest',
    linkLabel: 'Explore the forest',
  },
  {
    key: 'big-bend',
    title: 'Big Bend Campground',
    body: 'A developed lakeside campground in the Monongahela where spurs, tent pads, and shoreline access routes need constant mowing, edging, and leaf cleanup through a short, intense season.',
    href: '/monongahela-national-forest/big-bend-campground',
    linkLabel: 'View the campground',
  },
  {
    key: 'stuart',
    title: 'Stuart Recreation Area',
    body: 'A recreation destination with day-use areas, trails, and maintained grounds where sight lines at trailheads and parking aprons are a safety issue, not just a cosmetic one.',
    href: '/monongahela-national-forest/stuart-recreation-area',
    linkLabel: 'View the recreation area',
  },
  {
    key: 'hoosier',
    title: 'Hoosier National Forest',
    body: 'Southern Indiana forest and lake country where garlic mustard, autumn olive, and heavy leaf fall keep understory corridors and shoreline edges in a constant state of re-encroachment.',
    href: '/hoosier-national-forest',
    linkLabel: 'Explore the forest',
  },
  {
    key: 'corinth',
    title: 'Corinth Recreation Area',
    body: 'A developed campground and day-use area on Lewis Smith Lake in the Bankhead, where two paved loops, a swimming beach, and the Bobwhite Trail all depend on a crew that shows up on schedule.',
    href: '/experiences/corinth-recreation-area',
    linkLabel: 'View the recreation area',
  },
]

const ecologyRows = [
  {
    key: 'corridors',
    title: 'Trail corridor clearing and sight-line safety',
    body: 'Clearing is measured against the corridor, not the horizon. Foot trails get a maintained tread width of roughly three to four feet with brush pulled back far enough that shoulders do not snag clothing or hide hazards; multi-use and vehicle corridors get wider swaths with sight lines checked at every curve and junction. Downed limbs inside the sight envelope get cut flush or removed entirely, because a limb at handlebar height is a crash waiting for a rider, and a branch at eye level is the same problem for a hiker on a headlamp.',
  },
  {
    key: 'hazard-trees',
    title: 'Deadfall and hazard-tree assessment',
    body: 'Every routed visit includes a walking hazard assessment: widow-makers over campsites and picnic tables, hollow or cracked trees leaning toward corridors, root-heaved trees on slopes, and fresh deadfall from wind or ice. Work that needs a climber or a crane gets flagged for a qualified tree contractor rather than improvised by a grounds crew, while smaller removals — leaning saplings, storm-downed stems small enough to drag — happen on the spot with the chipping trailer on site.',
  },
  {
    key: 'invasives',
    title: 'Invasive species management',
    body: 'Invasives are treated as a recurring program, not a one-time pull. Kudzu and mile-a-minute vine on southern sites get cut back hard and re-treated on a follow-up cycle; autumn olive and multiflora rose on Midwest ground get foliar or cut-stump treatment timed to translocation season; garlic mustard gets hand-pulled before seed set in spring. Crews document each treatment location so the same patch is revisited until the seed bank runs down, and so the manager can see the decline over seasons instead of trusting a promise.',
  },
  {
    key: 'erosion',
    title: 'Erosion control on slopes and lakebanks',
    body: 'Where slopes shed sediment onto trails, docks, or swimming beaches, crews re-establish the drainage the hillside needs: water bars and grade dips on steeper treads, check dams in active gullies, coir logs or silt fencing on bare banks while vegetation re-establishes, and riprap or rock edging where foot traffic has shortcut a bank and started a gully. The goal is to slow water before it concentrates, because a gully that is two feet wide in May is six feet wide by August.',
  },
  {
    key: 'restoration',
    title: 'Native plant restoration',
    body: 'Restoration plantings use species that belong in the local forest, not generic landscaping stock. On southern sites that means wiregrass, bluestem, coneflower, and native sedges that tolerate drought and acid soil; on lake and stream corridors, willow stakes, dogwood, and buttonbush for bank stabilization; in shaded understories, ferns and woodland perennials that hold soil without competing with mature canopy. Plantings are mulched, flagged, and excluded from the mowing rotation until established, typically two full seasons.',
  },
  {
    key: 'cadence',
    title: 'Seasonal mowing and cleanup cadence',
    body: 'The mowing calendar follows growth, not the calendar page. Spring starts with cleanup — leaf litter out of corridors, winter deadfall cleared, beds edged before the first flush — then moves to a two- to three-week mow cycle through the growing season, tightening to weekly on high-use aprons and relaxing to monthly on remote turf. Fall brings a final cut, leaf removal from beaches and shoreline edges, and a pre-winter hazard walk. Winter shifts to structural work: hazard-tree assessment, trail regrading, erosion repairs, and invasive treatment while the ground is dormant and crews can work without crushing new growth.',
  },
  {
    key: 'storm',
    title: 'Leaf, debris, and storm cleanup response',
    body: 'Storm cleanup is routed by priority, not by arrival order. Ingress and egress roads and main trail corridors get cleared first so the property stays reachable; then picnic areas, then secondary trails, then remote loops. Crews bring chipper trailers and grapple trucks sized to the site, and windrows of debris are chipped on site where terrain allows or staged for hauling where it does not. After a named storm, the work log records what was cleared, what remains queued, and estimated reopening status for each affected corridor so the manager is not reconstructing events from memory.',
  },
]

const scopeItems = [
  {
    key: 'mowing',
    title: 'Mowing and edging',
    body: 'Scheduled mowing of open turf, pavilion aprons, picnic areas, and roadside shoulders on the cadence set in the scoped plan, with string-trimmed edges along beds, fences, and hardscape so nothing encroaches on the pavement.',
  },
  {
    key: 'trimming',
    title: 'Trimming, pruning, and brush control',
    body: 'Hand pruning of shrubs and small trees, crown cleaning on specimen trees, brush clearing along corridors and fence lines, and removal of sucker growth and low-hanging limbs that block sight lines or snag gear.',
  },
  {
    key: 'mulching',
    title: 'Mulching and bed maintenance',
    body: 'Fresh mulch in flower beds, tree rings, and entrance areas on a seasonal cycle, with beds edged and weeded before the mulch goes down so the finish lasts the season instead of three weeks.',
  },
  {
    key: 'planting',
    title: 'Planting and restoration',
    body: 'Seasonal plantings of annuals and perennials in maintained beds, native stock for shoreline and slope restoration, and replanting of anything storm or vandalism has taken out, all coordinated with the mowing schedule so new stock is not clipped.',
  },
  {
    key: 'tree-care',
    title: 'Tree care coordination',
    body: 'Hazard assessment on every routed visit, flagging of trees that need a climber or crane, coordination with qualified tree contractors when removal or large pruning is beyond grounds scope, and documentation of every tree that touches a corridor or structure.',
  },
  {
    key: 'flower-beds',
    title: 'Flower beds at pavilions and rest areas',
    body: 'Seasonal color and maintained beds at high-visibility spots — pavilion approaches, trailheads, entrance signs, and rest-area shelters — planted, mulched, and deadheaded on a schedule that keeps the property looking intentional through the visitor season.',
  },
]

const routingRows = [
  {
    key: 'routing',
    title: 'Fixed crew routing',
    body: 'Each managed property gets a route, not a rotating cast of whoever is available. The same crew — typically two or three people — covers the same ground in the same order week to week, which means they learn the property the way a homeowner learns a yard: where the water stands after rain, which corner of the bed always needs extra mulch, which trail segment grows back fastest after clearing. That institutional memory is what makes a two-week mowing cycle look effortless instead of rushed, and it is why a new hire on the route takes a season to reach the same standard the regular crew holds without thinking about it.',
  },
  {
    key: 'equipment',
    title: 'Equipment sized to the terrain',
    body: 'Crews carry what the ground actually requires. On developed campgrounds and rest areas that means commercial mowers, string trimmers, bed edgers, and a trailer for mulch and stone deliveries. On forest corridors and lakebanks it means brush chippers, grapple trucks or trailers, chainsaws with the PPE to match, and sometimes low-impact equipment that can work on slopes without tearing up the tread it is meant to protect. The equipment list is part of the scope discussion, because a crew that shows up with a pickup truck and hand tools cannot clear a quarter-mile of corridor on the same visit a crew with a chipper trailer finishes before lunch.',
  },
  {
    key: 'multi-site',
    title: 'Multiple properties, one standard',
    body: 'BA Services manages grounds across a wide geography — from the hardwood forests of Bankhead National Forest in Alabama to the high country of the Monongahela in West Virginia, the lake country of the Hoosier in Indiana, and recreation areas in between. The crews are routed so that properties in the same region share a visit window where it makes sense, and each property keeps its own scoped plan regardless of what the neighbor needs. A manager on one site is not competing with another site for crew time; the route is built so every contracted property gets its cadence.',
  },
  {
    key: 'weather',
    title: 'Weather and ground conditions',
    body: 'Grounds work is weather work, and the schedule flexes with it. Mowing waits for dry ground so tires do not rut turf and equipment does not compact soil that is already saturated. Trail clearing and erosion repair go the other way — scheduled for the shoulder seasons when the ground is firm enough to take equipment but before the next growing season closes the corridor again. Storm response overrides everything, because a downed tree across a main route does not wait for a dry day. The route is planned around these windows so the property is never caught with a schedule that cannot be executed.',
  },
]

const seasonRows = [
  {
    key: 'spring',
    title: 'Spring: cleanup and assessment',
    body: 'The first routed visits of the year clear winter debris from corridors and beaches, cut back dead stems from last season, and walk every maintained area with fresh eyes for storm damage, new hazard trees, and erosion that opened over the winter. Beds are edged and prepped, invasive patches are mapped while they are still small, and the mowing cadence restarts on turf that has been dormant long enough to show every rut and washout.',
  },
  {
    key: 'summer',
    title: 'Summer: peak cadence',
    body: 'Growing season is when the contract earns its keep. Mowing runs on the tightest cycle, corridors are cleared of new growth before it shades the tread, sight lines at trailheads and parking areas are re-verified after leaf-out, and storm response is at full readiness because summer is when wind and lightning do the most damage. Beach and shoreline edges get extra attention as vegetation pushes toward the waterline visitors actually use.',
  },
  {
    key: 'fall',
    title: 'Fall: leaf, final cut, and pre-winter prep',
    body: 'Leaf removal from trails, beaches, and shoreline edges dominates October and November, timed so it does not fight the peak color on property where that is the attraction. Beds get their last planting and mulching, a final mowing pass closes the growing season, and crews shift toward structural work: hazard-tree assessment after the first freeze, trail regrading while the ground is firm, and invasive treatment timed to root translocation before dormancy.',
  },
  {
    key: 'winter',
    title: 'Winter: structural work and dormant-season treatment',
    body: 'Dormancy is the cheapest time to do the hard work. Trails are regraded and water bars rebuilt when the ground is firm enough to take equipment, hazard trees are assessed and removed before spring visitors arrive, erosion repairs are made while runoff is visible and fixable, and invasive species get cut-stump or foliar treatment on leaves that are still physiologically active but not competing with new growth. Snow routes and access roads get inspected for the hazards winter itself creates.',
  },
]

export default function LandscapingGroundskeepingPage() {
  return (
    <main className="min-h-screen" data-ba-svc-phone="">
      <Navigation />
      <PageSchema
        url="/services/landscaping-and-groundskeeping"
        name="Landscaping & Groundskeeping | BA Services"
        crumbName="Landscaping & Groundskeeping"
        description="Trail clearing, tree care, erosion control, and native plant work that keep BA Services recreation areas safe and looking like the forest around them."
        type="WebPage"
        image="/images/DSC_0103-2048x1365.jpg"
        mainEntity={serviceId('landscaping-and-groundskeeping')}
        crumbs={[{ name: 'Services', url: '/services' }]}
        nodes={[
          service('landscaping-and-groundskeeping', {
            image: '/images/DSC_0103-2048x1365.jpg',
            description:
              'Trail clearing, tree care, erosion control, and native plant work that keep BA Services recreation areas safe and looking like the forest around them.',
            subServices: [
              'Trail clearing and maintenance',
              'Hazard tree assessment and removal coordination',
              'Invasive species management',
              'Erosion control and bank stabilization',
              'Native plant restoration',
              'Seasonal mowing and cleanup',
              'Storm debris and deadfall response',
              'Flower bed and entrance landscaping',
            ],
          }),
          faq('/services/landscaping-and-groundskeeping', FAQS),
        ]}
      />

      <LakesideShell>
        <div data-ba-service-subpage="">
        {/* Band 1 — Hook */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative overflow-hidden bg-lake-spruce pt-32 pb-20">
          <div data-ba-hero-media="" className="absolute inset-0">
            <Image
              src="/images/DSC_0103-2048x1365.jpg"
              alt="Forest understory and trail corridor at a BA Services recreation area"
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div data-ba-hero-scrim="" aria-hidden="true" className="absolute inset-0 bg-black/40" />
          </div>
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <span data-ba-hero-eyebrow="" className="mb-4 inline-flex items-center rounded-full border border-white/30 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white/90">
                Our Services
              </span>
              <h1 data-ba-hero-title="" className="font-lake-serif text-[44px] leading-[1.05] tracking-[-0.01em] text-white md:text-[64px]">
                Landscaping & Groundskeeping
              </h1>
              <p data-ba-hero-subline="" className="mt-6 text-xl leading-relaxed text-white/90">
                Trail corridors cleared to a safe tread, hazard trees out of the sight lines, eroding banks stabilized, and native plantings that make a recreation area look like the forest around it — maintained on a route, not on a promise.
              </p>
              <div data-ba-hero-cta-group="">
              <div className="mt-6">
                <ListenButton variant="light" />
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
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
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame}>
            <SplitFeature
              photo={{ src: '/images/bankhead-forest.jpg', alt: 'A shaded hardwood forest corridor in Bankhead National Forest, Alabama' }}
              eyebrow="Visual Awe"
              eyebrowRule
              heading="Grounds that read as forest, not lawn"
              paragraphs={[
                'A recreation area should feel like it belongs where it sits. On a National Forest hillside in Alabama or a lake shelf in West Virginia, that means the maintained ground stops looking maintained — corridors open to the sky the way game trails do, understories cleared back but not sterilized, and the forest floor visible between plantings instead of a manicured carpet that fights the terrain. BA Services crews work the boundary between the two: enough clearing for safety and access, enough left standing for the property to belong to the woods.',
                'The difference is in the details a visitor feels before they can name it. A tread that sheds water instead of pooling. A sight line around a blind curve. A shoreline edge where grass gives way to sedge and stone instead of eroding into the swim area. A pavilion bed that looks planted, not weedy. That is the work this service covers, and it is why a property can be busy on a Saturday and still feel like it has always been there.',
                'It also matters for the people who are not visiting. A corridor that is cleared on schedule is a corridor that does not become a shortcut, does not widen into a gully, and does not hide a hazard tree until the day it falls. An eroding bank that is re-vegetated before the gully starts is a bank that never needs a retaining wall. The work done in the shoulder season is what makes the busy season look effortless — and what keeps the property out of the news entirely.',
              ]}
            />
            <div data-ba-fold-hide="" className="relative mt-12 aspect-[21/9] overflow-hidden rounded-md md:mt-16">
              <Image
                src="/images/bankhead-forest.jpg"
                alt="Hardwood forest and understory at Bankhead National Forest in Alabama"
                fill
                sizes="(min-width: 1440px) 1296px, 100vw"
                className="object-cover"
              />
            </div>
          </ServicePhoneFold>
        </section>

        {/* Band 3 — Peak interest & mechanism */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/DSC_0103-1536x1024.jpg', alt: 'Timber trail steps and a trail marker on a forest slope at a BA Services recreation area' }}>
            <SectionHeader
              eyebrow="How it works"
              eyebrowRule
              heading="The risk a park manager actually carries"
              intro="For a recreation area, landscaping and groundskeeping is not curb appeal — it is the thing standing between a beautiful property and a liability. Overgrown corridors hide hazards, deadfall closes routes without warning, eroding banks carry sediment into swim areas, and invasive species quietly take over the understory while everyone is looking at the buildings. This is the work that keeps the property safe and the forest intact."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  The exposure is real and it compounds. A trail that goes one season without clearing does not just look overgrown — it becomes a route visitors leave, which widens the tread, which sheds more sediment, which makes the next clearing harder. A hazard tree that stands one more winter over a picnic area is not a maintenance item, it is an incident waiting for a date. A shoreline that loses its vegetation edge does not stay a beach problem; it becomes a turbidity problem, then a closure. The cost of catching these things early is a crew visit. The cost of catching them late is a claim.
                </p>
                <p className={body}>
                  That is why the work is structured the way it is. Every property gets a survey before work starts, a written scope that says what gets done and how often, a fixed crew route so nothing depends on whoever is free that week, and a documentation trail that proves the work happened. Managers get a predictable cadence, crews get a predictable route, and the property gets the steady attention that keeps a forest edge looking like a forest edge instead of a construction site.
                </p>
              </div>
              <div data-ba-svc-rows="" className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {stepCards.map((step, i) => (
                  <div key={step.key} className="rounded-md border border-lake-line bg-white p-6">
                    <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-lake-moss">
                      Step {i + 1}
                    </p>
                    <h3 className={`${h3} text-lake-ink`}>{step.title}</h3>
                    <p className="mt-3 text-[15px] leading-[1.6] text-lake-mute">{step.body}</p>
                  </div>
                ))}
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4a — Where this work happens */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={{ src: '/images/Corinth-Entrance-2048x1365.jpg', alt: 'Corinth Recreation Area entrance sign in Bankhead National Forest, Alabama' }}>
            <SectionHeader
              heading="Where this work happens"
              intro="The same crews and the same scope discipline apply whether the property is a developed campground on a lake or a remote forest corridor miles from the nearest road. These are real sites BA Services manages."
            />
            <FoldBody>
              <RuledRows rows={siteRows} phoneVisible={4} phoneNoun="sites" />
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <p className={body}>
                  The common thread across these properties is that the grounds are the product. A visitor does not come to Bankhead National Forest to see a mowed lawn — they come to walk a corridor that feels like the forest. A guest does not book Big Bend Campground for the landscaping — they book it for the lake and the trees, and the landscaping is what makes those trees feel maintained instead of neglected. BA Services treats the grounds as the thing visitors are actually buying.
                </p>
                <p className={body}>
                  If your property needs the same steady attention, the first step is a conversation about scope. See how this fits alongside <Link href="/services/campground-park-maintenance" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">campground and park maintenance</Link>, or check <Link href="/pricing" className="font-medium text-lake-ink underline decoration-lake-line decoration-1 underline-offset-[6px] hover:decoration-lake-ink">pricing</Link> to see how contracted work is structured.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4b — Ecology & safety specifics */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandWhite}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/DSC_0110-1536x1024.jpg', alt: 'A cleared trail and footbridge through hardwood forest at a BA Services recreation area' }}>
            <SectionHeader
              eyebrow="Ecology & safety"
              eyebrowRule
              heading="The specifics that keep a property safe and the forest intact"
              intro="Groundskeeping on a recreation area is ecological work as much as it is maintenance. Every corridor cleared, every bank stabilized, and every invasive treated is a decision about what the property becomes over the next five years."
            />
            <FoldBody>
              <RuledRows rows={ecologyRows} twoUp={false} phoneVisible={4} phoneNoun="practices" />
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4c — Scope band */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={{ src: '/images/hardin-ridge/shelter.jpg', alt: 'Mowed lawn and picnic shelter at Hardin Ridge Recreation Area in Hoosier National Forest' }}>
            <SectionHeader
              eyebrow="Scope of work"
              eyebrowRule
              heading="What a landscaping & groundskeeping contract covers"
              intro="The scope is written per property and adjusted per season, but these are the categories of work that show up on every managed site — the mowing, the clearing, the planting, and the coordination that keeps it all on one calendar."
            />
            <FoldBody>
              <RuledRows rows={scopeItems} phoneVisible={4} phoneNoun="services" />
              <div className="mt-10">
                <IconChipList
                  items={[
                    'Mowing and string trimming',
                    'Trail corridor clearing',
                    'Brush and sapling removal',
                    'Hazard tree flagging',
                    'Deadfall and storm cleanup',
                    'Invasive species treatment',
                    'Erosion control and water bars',
                    'Bank stabilization',
                    'Native plant restoration',
                    'Seasonal flower beds',
                    'Mulching and bed maintenance',
                    'Leaf and debris removal',
                    'Sight-line maintenance',
                    'Pre- and post-storm assessment',
                  ]}
                />
              </div>
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <p className={body}>
                  What is not in this scope is as important as what is. BA Services groundskeeping crews do not improvise structural tree work that needs a certified arborist or a crane — they flag it, document it, and coordinate with a qualified contractor so the work happens safely and the liability stays with the right party. They do not treat a shoreline erosion problem with a truckload of riprap when the real fix is re-vegetation; they recommend the fix that will still be standing in five years.
                </p>
                <p className={body}>
                  The result is a property that looks like it has always been cared for, because the care is steady enough to be invisible. Visitors notice the absence of problems — the trail that is always passable, the beach that is always clean, the bed that is never weedy — more than they notice any single visit. That is the standard this service is built to hold, from the campgrounds of the Monongahela to the forest roads of the Bankhead and beyond.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4d — Routing & equipment */}
        <section className="py-14 md:py-24 lg:py-[120px]">
          <ServicePhoneFold className={frame} photo={{ src: '/images/corinth-camping-loop.jpg', alt: 'A paved camping loop road through pines at Corinth Recreation Area' }}>
            <SectionHeader
              eyebrow="Routing & equipment"
              eyebrowRule
              heading="How the work actually gets done"
              intro="The scope is only as good as the route that executes it. A groundskeeping contract lives or dies on whether the same crew shows up on the same schedule with the right equipment — and whether the schedule flexes with weather and storm events instead of breaking on them."
            />
            <FoldBody>
              <RuledRows rows={routingRows} twoUp={false} />
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <p className={body}>
                  The practical effect of fixed routing is that problems get caught early because the crew sees the property every week or two instead of once a season. A new washout on a hillside shows up on the next visit, not in a spring photo audit. A branch that has started leaning over a picnic table gets flagged while it is still small enough to schedule, not after it has come down on a Saturday. The route is the inspection program — there is no separate audit because the audit is the work.
                </p>
                <p className={body}>
                  For a manager, that translates into fewer surprises and fewer emergency calls. The property is maintained on a cadence that is already on the calendar, the documentation already exists when someone asks what was done, and the crew already knows the site well enough to notice when something is off. That is the difference between a groundskeeping contract and a landscaping subscription: one is a service that shows up on a route, the other is a vendor that shows up when called.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 4e — Seasonal cycle */}
        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/allegheny/photo/woodland-trail-autumn-1200.jpg', alt: 'An autumn woodland trail in Allegheny National Forest' }}>
            <SectionHeader
              eyebrow="Seasonal cycle"
              eyebrowRule
              heading="A year on the grounds"
              intro="The work changes with the season because the threats change with the season. What follows is the rhythm a managed property actually runs on — the same rhythm that keeps a campground ready for its opening weekend and a forest corridor passable through mud season."
            />
            <FoldBody>
              <RuledRows rows={seasonRows} twoUp={false} />
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <p className={body}>
                  This seasonal rhythm is what separates a groundskeeping contract from a landscaping subscription. A subscription mows the lawn and leaves. A contract watches the property through the year — the spring washouts that open new gullies, the summer growth that closes sight lines, the fall leaf load that smothers a shoreline, the winter ice that turns a healthy tree into a hazard. Each season has its own work, and the crews are routed to match it.
                </p>
                <p className={body}>
                  For managers, that means the property is never in a surprise state. The spring assessment is already done before the season opens. The summer cadence is already on the calendar before the heat arrives. The fall cleanup is already scheduled before the leaves peak. And the winter structural work is already queued before the first spring visitor walks the trail. That predictability is the product — the visible part is a property that always looks ready.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        <section className={`py-14 md:py-24 lg:py-[120px] ${bandTint}`}>
          <ServicePhoneFold className={frame} photo={{ src: '/images/clear-creek-shelter.jpg', alt: 'Shaded picnic area and walkway at Clear Creek Recreation Area' }}>
            <SectionHeader
              eyebrow="Working around visitors"
              eyebrowRule
              heading="Keeping the property beautiful while the public is still using it"
              intro="A recreation area never really closes — it just changes pace. This is how grounds crews keep working through the season without turning a maintained property back into a construction zone for the people visiting it."
            />
            <FoldBody>
              <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
                <p className={body}>
                  Timing is the whole game. Mowing happens in windows — early morning before the beach fills, midweek when occupancy dips, shoulder hours when day-use traffic is lightest. Trail work gets scheduled the same way: a corridor that sees a hundred hikers on a Saturday is cleared on a Tuesday, and the crew plans the approach so equipment never blocks the tread for longer than a visit requires. On campgrounds the same logic applies to loops and spurs — crews work one section at a time so a family arriving to their site never finds their whole row torn up.
                </p>
                <p className={body}>
                  Communication fills the gaps timing cannot. Before any visible work begins, crews check the site's event calendar, talk to the office or host about scheduled programs, and post simple signage where a project will run more than a day. Visitors forgive a mowing crew they can see coming; they do not forgive a washed-out path they discover at the trailhead. When a job cannot be hidden — a large tree removal, a shoreline stabilization — the schedule is built around minimizing the window, and the site staff get a heads-up before visitors do.
                </p>
                <p className={body}>
                  Safety during active work is treated as seriously as the finished result. Crews mask or sign hazard zones, keep power tools away from foot traffic, and route equipment through service roads and parking areas rather than across lawns visitors are using. On steep slopes and lakebanks, work gets sequenced so erosion controls are in place before the next rain, not after it. The goal is a property that is always safe and always presentable — because on a public recreation site, those two things are the same requirement.
                </p>
                <p className={body}>
                  The payoff is that visitors never see the machinery behind the scenery. They see a trail that is clear, a shoreline that is stable, a lawn that is mowed, and a property that feels cared for — which is exactly the impression a well-run recreation area is supposed to give.
                </p>
              </div>
            </FoldBody>
          </ServicePhoneFold>
        </section>

        {/* Band 5 — FAQ + Inspire action */}
        <ParkFaqBand
          eyebrow="Landscaping & groundskeeping FAQ"
          heading="Questions from park & grounds managers"
          intro="The questions below come up on almost every groundskeeping conversation — cadence, response windows, invasive species, documentation, and how the work fits into a larger maintenance contract."
          items={FAQS}
          tone="white"
        />

        <ClosingCta
          photo={{ src: '/images/bankhead-forest.jpg', alt: 'A shaded forest corridor at Bankhead National Forest in Alabama' }}
          heading="Ready to talk about your grounds?"
          text="Tell us about the property — the trails, the shorelines, the open areas, and the problems that keep recurring — and we will scope the work to match."
          primary={{ label: 'Request an Estimate', url: '/contact', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'See all services', url: '/services', kind: 'internal' }}
          siblings={[
            { label: 'Campground & Park Maintenance', href: '/services/campground-park-maintenance' },
            { label: 'Preventive Maintenance & Repairs', href: '/services/preventive-maintenance-and-repairs' },
          ]}
        />
        </div>
      </LakesideShell>

      <Footer />
    </main>
  )
}
