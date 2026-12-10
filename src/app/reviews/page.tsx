import Link from 'next/link'
import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { og } from '@/lib/seo'
import { PageSchema } from '@/components/SchemaMarkup'
import { ListenButton } from '@/components/reader'
import { reviews as reviewNodes, faq } from '@/lib/schema'
import {
  LakesideShell,
  SectionHeader,
  ClosingCta,
  frame,
  bandTint,
  pillLight,
  pillGhostLight,
  textLink,
  RelatedPagesBand,
} from '@/components/property/lakeside'
import {
  BA_GOOGLE_MAPS_URL,
  BA_GOOGLE_WRITE_REVIEW_URL,
  VERIFIED_GOOGLE_REVIEWS,
} from '@/data/reviews'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import { PhoneFaqItem } from '@/components/PhoneFold'
import '@/components/property/lakeside/hubs-phone.css'

export const metadata = {
  title: { absolute: 'BA Services Reviews | Camper & Guest Feedback on Google' },
  description:
    'Read verified Google reviews from campers and visitors at BA Services campgrounds and recreation areas, or share feedback from your stay.',
  alternates: {
    canonical: '/reviews',
  },
  openGraph: og('/reviews'),
}

const REVIEW_THEMES = [
  {
    title: 'On-Site Campground Crews',
    body: 'Campers notice when site hosts and maintenance crews step in during rough weather, keep grounds clean, and stay visible across the park.',
    link: { label: 'Explore Tipsaw Lake Recreation Area', href: '/tipsaw-lake-recreation-area' },
  },
  {
    title: 'Repeat Family Campgrounds',
    body: 'Multi-season guests return to familiar lakes, wooded loops, and boat launches maintained across our national forest and state park sites.',
    link: { label: 'Explore Corinth Recreation Area', href: '/experiences/corinth-recreation-area' },
  },
  {
    title: 'Straightforward Operations',
    body: 'From public agencies awarding multi-year contracts to families booking a weekend cabin, BA Services has operated recreation facilities since 2001.',
    link: { label: 'See how BA Services operates', href: '/about' },
  },
]

const FEEDBACK_STEPS = [
  {
    step: '01',
    title: 'Read Every Public & Direct Note',
    body: 'Google reviews and direct visit-feedback submissions are reviewed by BA Services leadership and routed to the manager responsible for that park or rest area.',
  },
  {
    step: '02',
    title: 'Recognize Field Staff',
    body: 'When a camper names a host or maintenance crew member who went out of their way, that recognition goes directly back to the on-site team.',
  },
  {
    step: '03',
    title: 'Act on Facility Issues Fast',
    body: 'Maintenance, restroom, or reservation notes are logged with the site supervisor so crews can address the issue and follow up when requested.',
  },
]

const REVIEWS_FAQS = [
  {
    question: 'Where do the reviews on this page come from?',
    answer:
      'Every review shown on this page is a real Google review published on the BA Services Google Business Profile, quoted verbatim with a direct link to the original Google review.',
  },
  {
    question: 'How can I leave a review after visiting a BA Services campground or rest area?',
    answer:
      'You can publish a public review directly on our Google Business Profile or send location-specific feedback to the site manager through our Leave a Review form.',
  },
  {
    question: 'Who sees feedback submitted through the BA Services website?',
    answer:
      'Direct submissions are tagged to the exact campground, park, or highway rest area you visited and routed to the BA Services supervisor overseeing that location.',
  },
  {
    question: 'Can I request a follow-up about my stay or reservation?',
    answer:
      'Yes. Use the Leave a Review form and check the follow-up option, or call our Bangor office at (207) 307-7903 Monday through Friday, 9 AM to 5 PM Eastern.',
  },
]

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`h-4 w-4 ${i < rating ? 'text-amber-500' : 'text-stone-300'}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 01-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.12A12 12 0 0012 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27A7.2 7.2 0 014.9 12c0-.79.14-1.56.38-2.27V6.61H1.28A12 12 0 000 12c0 1.94.46 3.77 1.28 5.39l4-3.12z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 001.28 6.61l4 3.12c.95-2.84 3.6-4.96 6.72-4.96z"
      />
    </svg>
  )
}

export default function ReviewsPage() {
  return (
    <main id="main-content" data-ba-hubs-phone="" className="min-h-screen bg-white">
      <Navigation />
      <PageSchema
        url="/reviews"
        name="BA Services Reviews | Camper & Guest Feedback on Google"
        crumbName="Reviews"
        description="Read verified Google reviews from campers and visitors at BA Services campgrounds and recreation areas, or share feedback from your stay."
        image="/images/Corinth-Camp-2048x1365.jpg"
        showReviews
        nodes={[
          ...reviewNodes(
            VERIFIED_GOOGLE_REVIEWS.map((r) => ({
              author: r.author,
              date: r.date,
              rating: r.rating,
              body: r.body,
            })),
          ),
          faq('/reviews', REVIEWS_FAQS),
        ]}
      />

      <LakesideShell>
        <div data-ba-reviews-page="">
        {/* Band 1 — Hook */}
        <section data-ba-hero="" data-ba-inner-hero="photo" className="relative pt-32 pb-20 bg-lake-spruce overflow-hidden">
          <Image
            src="/images/Corinth-Camp-2048x1365.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-20"
            aria-hidden="true"
          />
          <div className={`relative z-10 ${frame}`}>
            <div data-ba-hero-copy="" className="max-w-3xl">
              <h1 data-ba-hero-title="" className="font-lake-serif headline-xl text-white mb-4">
                BA Services Reviews
              </h1>
              <h2 data-ba-hero-subhead="" className="text-xl md:text-2xl font-medium text-white/95 mb-5 leading-snug">
                Verified Google feedback from campers and visitors across our managed parks.
              </h2>
              <p data-ba-hero-subline="" className="text-base md:text-lg text-white/90 leading-relaxed max-w-xl">
                Real words from guests who stayed at our campgrounds and worked with our on-site teams.
              </p>
              <div data-ba-hero-cta-group="">
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={BA_GOOGLE_WRITE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={pillLight}
                >
                  Leave a Google Review
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
                <Link href="/leave-a-review" className={pillGhostLight}>
                  Send Site Feedback
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  data-ba-google-profile-link=""
                  href={BA_GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-medium text-stone-900 shadow-sm transition hover:bg-white"
                >
                  <GoogleMark />
                  <span>View BA Services on Google</span>
                </a>
                <ListenButton variant="light" />
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2 — Verified Google Reviews */}
        <section className="py-16 md:py-20 bg-white">
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/tipsaw-lake/beach-swimming.jpg',
                alt: 'Swimmers and wooded shoreline at Tipsaw Lake Recreation Area in Hoosier National Forest, Indiana',
              }}
            />
            <SectionHeader
              eyebrow="Google Business Profile"
              heading="Verified Reviews From Google"
              intro="Quoted verbatim from the BA Services Google profile, with a direct link to each original review."
            />

            <div data-ba-reviews-grid="" className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {VERIFIED_GOOGLE_REVIEWS.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <StarRow rating={review.rating} />
                      <span className="text-xs font-medium text-stone-500">{review.dateLabel}</span>
                    </div>
                    <blockquote className="mt-4 text-base leading-relaxed text-stone-800">
                      &ldquo;{review.body}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-6 border-t border-stone-100 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{review.author}</p>
                        <p className="text-xs text-stone-500">Verified Google Review</p>
                      </div>
                      <a
                        href={review.googleMapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-lake-spruce hover:underline"
                      >
                        <GoogleMark />
                        <span>View on Google</span>
                      </a>
                    </div>
                    {review.parkMentioned && (
                      <div className="mt-3">
                        <Link href={review.parkMentioned.href} className={textLink}>
                          {review.parkMentioned.name}
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Band 3 — Peak Interest: What Visitors Mention */}
        <section className={`py-16 md:py-20 ${bandTint}`}>
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/Corinth-Entrance-2048x1365.jpg',
                alt: 'Wooded entrance road and campground grounds at Corinth Recreation Area on Lewis Smith Lake, Alabama',
              }}
            />
            <SectionHeader
              eyebrow="On the Ground"
              heading="What Guests Notice at Our Parks"
              intro="From Indiana national forest campgrounds to Alabama lakeshores, our crews live and work on site."
            />

            <div data-ba-reviews-themes="" className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {REVIEW_THEMES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-stone-200/80 bg-white p-6"
                >
                  <h3 className="font-lake-serif text-xl font-semibold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">{item.body}</p>
                  <div className="mt-4">
                    <Link href={item.link.href} className={textLink}>
                      {item.link.label}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Band 4 — Authority: How We Handle Feedback + FAQs */}
        <section className="py-16 md:py-20 bg-white">
          <div className={frame}>
            <PhoneLeadPhoto
              photo={{
                src: '/images/canal-bridge/beach-1.jpg',
                alt: 'Sandy Saco River beach and maintained shoreline at Canal Bridge Campground in Fryeburg, Maine',
              }}
            />
            <SectionHeader
              eyebrow="Accountability"
              heading="How We Respond to Every Review"
              intro="Every public review and direct visit survey goes straight to the operations team."
            />

            <div data-ba-hubs-steps="" className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEEDBACK_STEPS.map((item) => (
                <div key={item.step} className="rounded-2xl border border-stone-200 p-6">
                  <span className="text-xs font-semibold tracking-wider text-lake-spruce">
                    <span data-ba-step-word="">STEP </span>{item.step}
                  </span>
                  <h3 className="mt-2 font-lake-serif text-xl font-semibold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">{item.body}</p>
                </div>
              ))}
            </div>

            <div data-ba-reviews-faq-block="" className="mt-16 max-w-3xl">
              <PhoneLeadPhoto
                photo={{
                  src: '/images/yankee-springs/lake-cabins-shore.jpg',
                  alt: 'Tall pines and sunlit dock overlooking Long Lake at Yankee Springs Recreation Area, Michigan',
                }}
              />
              <h2 className="font-lake-serif text-2xl md:text-3xl font-semibold text-stone-900">
                Frequently Asked Questions About BA Services Reviews
              </h2>
              <div data-ba-hubs-faq="" className="mt-6 divide-y divide-stone-200 border-t border-b border-stone-200">
                {REVIEWS_FAQS.map((item) => (
                  <PhoneFaqItem
                    key={item.question}
                    q={item.question}
                    a={<p className="mt-2 text-sm leading-relaxed text-stone-600">{item.answer}</p>}
                    className="py-5"
                    headingClassName="text-base font-semibold text-stone-900"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Band 5 — Closing Conversion Door */}
        <ClosingCta
          heading="Stayed at a BA Services Campground Recently?"
          text="Leave a public review on Google or send a note directly to the site manager for the park or rest area you visited."
          primary={{ label: 'Leave a Google Review', url: BA_GOOGLE_WRITE_REVIEW_URL, kind: 'external' }}
          secondary={{ label: 'Send Site Feedback', url: '/leave-a-review', kind: 'internal' }}
        />

        <RelatedPagesBand
          heading="Explore More From BA Services"
          links={[
            {
              meta: 'Parks & Campgrounds',
              title: 'All Recreation Areas',
              description: 'Browse campgrounds, lakes, and national forest sites we manage.',
              href: '/experiences',
              image: { src: '/images/clear-creek-swimming.jpg', alt: 'Swimming beach at Clear Creek Recreation Area, Alabama' },
            },
            {
              meta: 'Rates',
              title: 'Published Pricing',
              description: 'See cabin, motel, watercraft, shelter, and wedding rates in one place.',
              href: '/pricing',
              image: { src: '/images/meramec-state-park/cabin-2.jpg', alt: 'Cabin at Meramec State Park, Missouri' },
            },
            {
              meta: 'Direct Feedback',
              title: 'Leave a Review',
              description: 'Send visit feedback directly to the campground or rest area manager.',
              href: '/leave-a-review',
              image: { src: '/images/long-lake/fall-aerial.jpg', alt: 'Aerial view of Long Lake Outdoor Center in Michigan' },
            },
          ]}
        />
        </div>
      </LakesideShell>

      <Footer />
    </main>
  )
}
