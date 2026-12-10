import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { PageSchema } from '@/components/SchemaMarkup'
import { og, twitter } from '@/lib/seo'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import '@/components/property/lakeside/guide-phone.css'

const title = 'Camping & Recreation Planning Guides'
const description = 'Practical BA Services guides for planning camping trips, group gatherings, pavilion days, and recreation area visits.'
export const metadata: Metadata = {title:{absolute:title},description,alternates:{canonical:'/blog'},openGraph:og('/blog',{title,description}),twitter:twitter(title,description)}
export default function Blog() {
  return (
    <main data-ba-blog-index="" data-ba-guide-phone="">
      <Navigation />
      <PageSchema url="/blog" name={title} description={description} type="CollectionPage" />
      <div data-ba-blog-index-inner="" className="mx-auto max-w-5xl px-6 py-20">
        <h1 className="font-lake-serif text-5xl text-lake-ink">Camping &amp; recreation planning guides</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-lake-mute">Plan a day out, an overnight stay, or a gathering that brings everyone together.</p>
        <div data-ba-blog-entry="" className="mt-12 border-t border-lake-line pt-8">
          <PhoneLeadPhoto photo={{ src: '/images/Burlingame1-hero.jpg', alt: 'Wooded shoreline and campsites at Burlingame State Park' }} />
          <h2 className="font-lake-serif text-3xl text-lake-ink"><Link className="hover:underline" href="/blog/group-camping-picnic-pavilion-day-use-planning-guide">Group camping, picnic pavilion &amp; day-use planning</Link></h2>
          <p className="mt-3 max-w-2xl text-lake-mute">Choose the right sites, shared shelter, parking plan, and accessible activities for your group.</p>
          <Link data-ba-blog-cta="" className="mt-5 inline-block underline" href="/blog/group-camping-picnic-pavilion-day-use-planning-guide">Read the guide</Link>
        </div>
        <div data-ba-blog-entry="" className="mt-12 border-t border-lake-line pt-8">
          <PhoneLeadPhoto photo={{ src: '/images/canal-bridge-bath-house.jpg', alt: 'Maintained bathhouse facility at Canal Bridge Campground in Maine' }} />
          <h2 className="font-lake-serif text-3xl text-lake-ink"><Link className="hover:underline" href="/guides/park-and-rest-area-operations-maintenance-sla-guide">Park and rest area operations SLA guide</Link></h2>
          <p className="mt-3 max-w-2xl text-lake-mute">For agency leaders: define sanitation, fee, staffing, safety, maintenance, and reporting standards.</p>
          <Link data-ba-blog-cta="" className="mt-5 inline-block underline" href="/guides/park-and-rest-area-operations-maintenance-sla-guide">Read the agency guide</Link>
        </div>
        <p data-ba-blog-foot="" className="mt-12">Browse all <Link className="underline" href="/experiences">parks and recreation areas</Link>.</p>
      </div>
      <Footer />
    </main>
  )
}
