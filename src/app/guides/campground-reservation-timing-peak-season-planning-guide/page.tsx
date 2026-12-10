import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og, twitter } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ID, ORIGIN, ref } from '@/lib/schema'
import {
  CardRow,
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
import ShowAllList from '@/components/property/lakeside/ShowAllList'
import { PhoneFaqItem } from '@/components/PhoneFold'

const PAGE_PATH = '/guides/campground-reservation-timing-peak-season-planning-guide'
const PAGE_URL = `${ORIGIN}${PAGE_PATH}`
const TITLE = 'Campground Reservation Timing & Peak Season Guide'
const DESCRIPTION =
  'Plan campground reservation timing: when to book, holiday weekend strategy, shoulder-season savings, and how to pick the right BA Services recreation area.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: og(PAGE_PATH, {
    title: TITLE,
    description: DESCRIPTION,
    image: '/images/Burlingame1-2048x1365.jpg',
  }),
  twitter: twitter(TITLE, DESCRIPTION),
}

const bookingTimeline = [
  { when: 'Winter and early spring', action: 'Browse parks and map your dates', detail: 'Compare recreation areas, site types and hookup options while calendars are open, then reserve the holiday weekends and waterfront sites you want most.' },
  { when: 'Once your dates are set', action: 'Reserve online', detail: 'Popular weekends and waterfront loops fill first. Book as soon as you know your dates rather than waiting for a final plan.' },
  { when: 'Week before arrival', action: 'Confirm and prepare', detail: 'Re-check your confirmation, arrival time, quiet hours and any hookup or group-shelter details with the park.' },
  { when: 'Day of arrival', action: 'Check in', detail: 'Most campgrounds open check-in in the afternoon. Bring your confirmation details and note gatehouse hours.' },
]

const dayTips = [
  { type: 'Weekend and holiday stays', tip: 'Memorial Day, July 4th and August weekends fill fastest. Reserve these first and keep a flexible backup date.' },
  { type: 'Weekday stays (Sunday to Thursday)', tip: 'Wider site choice and quieter loops. Ideal if your schedule allows it.' },
  { type: 'Group and RV sites', tip: 'Group shelters and full-hookup pads are limited. Confirm hookup type, pad length and shelter capacity before you reserve, and book earlier than tent sites.' },
  { type: 'Shoulder season (spring and fall)', tip: 'Fewer crowds and easier availability. Confirm each park opening and closing dates and when seasonal water turns on or off.' },
]

const featuredParks = [
  { key: 'canal-bridge', title: 'Canal Bridge Campground (Fryeburg, ME)', meta: 'Western Maine foothills and Saco River', body: 'Wooded campsites and tent sites on the Saco River. A popular base for Memorial Day, summer and fall foliage weekends.', photo: { src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg', alt: 'Wooded entrance and pine forest corridor at Canal Bridge Campground in Fryeburg, Maine' }, href: '/experiences/canal-bridge', linkLabel: 'View Canal Bridge' },
  { key: 'burlingame', title: 'Burlingame State Park (RI)', meta: 'Southern New England shoreline camping', body: 'Wooded campground beside the water, well suited to planning a holiday weekend or a quieter midweek stay.', photo: { src: '/images/Burlingame1-2048x1365.jpg', alt: 'Wooded New England campground and pine canopy at Burlingame State Park' }, href: '/experiences/burlingame-state-park', linkLabel: 'View Burlingame' },
  { key: 'all', title: 'All Recreation Areas', meta: 'Parks and forests across multiple states', body: 'Compare campgrounds, day-use areas and group facilities operated by BA Services to choose the right fit for your dates.', photo: { src: '/images/bankhead-bicycle-trail-summer.jpg', alt: 'Tree-lined trail and recreation area operated by BA Services' }, href: '/experiences', linkLabel: 'Browse Recreation Areas' },
]

const guideFaqs = [
  { q: 'When should I book a campground for a holiday weekend?', a: 'As early as you know your dates. Memorial Day, July 4th and August weekends fill fastest, so reserve those first and check each park page for its reservation details.' },
  { q: 'Are weekdays easier to book than weekends?', a: 'Yes. Sunday through Thursday stays generally offer wider site choice and quieter loops than weekends.' },
  { q: 'Is shoulder season a good time to camp?', a: 'Spring and fall bring fewer crowds and easier availability. Confirm each park opening and closing dates and seasonal water shutoffs before you go.' },
  { q: 'How early should I book group or RV sites?', a: 'Earlier than tent sites, because group shelters and hookup pads are limited. Confirm hookup type, pad length and shelter capacity when you reserve.' },
  { q: 'What do I need at check-in?', a: 'Bring your confirmation details. Most campgrounds open check-in in the afternoon and enforce quiet hours overnight, so note gatehouse hours before you arrive.' },
  { q: 'How do I choose the right recreation area?', a: 'Match the park to your trip: site type, hookups, water access and dates. Browse all BA Services recreation areas or call (207) 307-7903 for help.' },
]

const link = 'underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink'

export default function CampgroundReservationTimingGuidePage() {
  return (
    <main className="min-h-screen">
      <Navigation />

      <PageSchema
        url={PAGE_PATH}
        routeKey={PAGE_PATH}
        name={TITLE}
        crumbName="Campground Reservation Timing & Peak Season Guide"
        description={DESCRIPTION}
        type="WebPage"
        image="/images/Burlingame1-2048x1365.jpg"
        crumbs={[
          { name: 'Experiences', url: '/experiences' },
          { name: 'Campground Rentals', url: '/experiences/categories/campground-rentals' },
        ]}
        nodes={[
          {
            '@type': 'Article',
            '@id': `${PAGE_URL}#article`,
            headline: TITLE,
            description: DESCRIPTION,
            image: `${ORIGIN}/images/Burlingame1-2048x1365.jpg`,
            datePublished: '2026-12-02',
            dateModified: '2026-12-02',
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
          photo={{ src: '/images/Burlingame1-2048x1365.jpg', alt: 'Wooded New England campground and pine canopy at Burlingame State Park' }}
          eyebrow="Reservation Planning Guide"
          title="Campground Reservation Timing & Peak Season Planning"
          subhead="Know when to book, how to win a holiday weekend, and where shoulder season saves you the crowds."
          subline="Headquartered in Bangor, Maine and operating campgrounds and public recreation areas across multiple states."
          booking={{
            title: 'Plan Your Reservation',
            text: 'Explore BA Services recreation areas and reserve your dates online.',
            availabilityCue: 'Direct online reservations',
            cta: { label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' },
            phone: '+1 207 307-7903',
          }}
        />

        <IntroFacts
          eyebrowRule
          eyebrow="Peak Season Planning"
          heading="The Best Sites Go to the Campers Who Plan First"
          lead="Holiday weekends and waterfront loops fill first. A simple booking timeline and a flexible backup date keep your trip on track."
          phonePhoto={{
            src: '/images/canal-bridge/beach-1.jpg',
            alt: 'Summer riverside beach at Canal Bridge Campground in Fryeburg, Maine',
          }}
          phoneFold
          facts={[
            { key: 'a', value: 'Book Early', label: 'Holiday Weekends' },
            { key: 'b', value: 'Sun to Thu', label: 'Easiest Availability' },
            { key: 'c', value: 'Spring and Fall', label: 'Shoulder Season' },
          ]}
        >
          <SectionActions
            className="mt-8"
            primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
            secondary={[{ label: 'Campground Planning Guide', url: '/campground-planning-guide', kind: 'internal', style: 'link' }]}
          />
        </IntroFacts>

        <section id="booking-timeline" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Corinth-Camp-2048x1365.jpg',
                alt: 'Shaded lakeside campground loops at Corinth Recreation Area in Alabama',
              }}
            />
            <SectionHeader
              eyebrowRule
              eyebrow="How It Works"
              heading="Your Campground Booking Timeline"
              intro="Four steps from first idea to the front gate."
            />
            <div className="mt-10 space-y-12">
              <div>
                <h3 className="font-lake-serif text-[23px] text-lake-ink mb-4">Booking Timeline</h3>
                <div className="overflow-x-auto rounded-xl border border-lake-line bg-white">
                  <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-lake-line bg-lake-tint/60 text-lake-ink">
                        <th className="px-5 py-3.5 font-semibold">When</th>
                        <th className="px-5 py-3.5 font-semibold">What to Do</th>
                        <th className="px-5 py-3.5 font-semibold">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-lake-line text-lake-mute">
                      {bookingTimeline.map((row) => (
                        <tr key={row.when}>
                          <td className="px-5 py-4 font-medium text-lake-ink">{row.when}</td>
                          <td className="px-5 py-4">{row.action}</td>
                          <td className="px-5 py-4">{row.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <PhoneLeadPhoto
                  photo={{
                    src: '/images/long-lake/fall-foliage.jpg',
                    alt: 'Quiet shoulder-season shoreline at Long Lake Outdoor Center',
                  }}
                />
                <h3 className="font-lake-serif text-[23px] text-lake-ink mb-4">Weekday vs. Weekend, Group and RV, Shoulder Season</h3>
                <ShowAllList total={dayTips.length} visible={2} noun="tips">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {dayTips.map((item) => (
                      <div key={item.type} className="rounded-xl border border-lake-line bg-white p-6">
                        <h4 className="font-lake-serif text-[19px] leading-snug text-lake-ink">{item.type}</h4>
                        <p className="mt-2 text-[15px] leading-[1.6] text-lake-mute">{item.tip}</p>
                      </div>
                    ))}
                  </div>
                </ShowAllList>
              </div>
            </div>
          </div>
        </section>

        <section id="choose-a-recreation-area" className={`py-14 md:py-24 ${bandTint} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <SectionHeader
              eyebrowRule
              eyebrow="Choose Your Park"
              heading="Recreation Areas to Book"
              intro={<>Pick the park first, such as <Link href="/experiences/burlingame-state-park" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Burlingame State Park</Link>, then match your dates to its season or review our <Link href="/guides/rv-hookup-and-group-camping-guide" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">RV and group camping guide</Link> for larger rigs.</>}
            />
            <div className="mt-10">
              <CardRow columns={3} shape="wide" phoneSwipe items={featuredParks} />
            </div>
            <SectionActions
              className="mt-10"
              primary={{ label: 'Explore All Recreation Areas', url: '/experiences', kind: 'internal' }}
              secondary={[
                { label: 'Fall Foliage and Shoulder Season', url: '/guides/maine-fall-foliage-shoulder-season-camping-guide', kind: 'internal', style: 'link' },
              ]}
            />
          </div>
        </section>

        <section id="reservation-faq" className={`py-14 md:py-20 ${bandWhite} border-t border-lake-line scroll-mt-28`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/lake-view.jpg',
                alt: 'Calm morning water at Tipsaw Lake Recreation Area in Hoosier National Forest',
              }}
            />
            <div className="max-w-3xl mx-auto">
              <Eyebrow label="Quick Answers" rule className="mb-4" />
              <h2 className={`${h2Class} text-lake-ink mb-8`}>Frequently Asked Questions</h2>
              <div data-ba-guide-faq-list="" className="divide-y divide-lake-line border-t border-b border-lake-line">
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
              <p className="mt-8 text-sm text-lake-mute">
                Keep planning with a look at <Link href="/experiences/canal-bridge" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Canal Bridge Campground</Link> or the wider <Link href="/states/maine" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">Maine parks hub</Link>.
              </p>
              <p className="mt-3 text-sm text-lake-mute">
                Recreation passes, group pavilions, and seasonal opening dates are in the <Link href="/guides/campground-reservation-planning" className="underline decoration-lake-line decoration-1 underline-offset-4 hover:decoration-lake-ink">campground reservation planning guide</Link>.
              </p>
            </div>
          </div>
        </section>

        <ClosingCta
          photo={{ src: '/images/Canal-Bridge-Entrance-1-2048x1365.jpg', alt: 'Wooded entrance at Canal Bridge Campground in Fryeburg, Maine' }}
          heading="Ready to Reserve Your Dates?"
          text="Browse BA Services recreation areas and reserve your campsite online."
          primary={{ label: 'Explore Recreation Areas', url: '/experiences', kind: 'internal' }}
          phone="+1 207 307-7903"
          secondary={{ label: 'View Canal Bridge (ME)', url: '/experiences/canal-bridge', kind: 'internal' }}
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
