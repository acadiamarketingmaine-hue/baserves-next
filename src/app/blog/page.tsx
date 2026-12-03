import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { PageSchema } from '@/components/SchemaMarkup'
import { og, twitter } from '@/lib/seo'
const title = 'Camping & Recreation Planning Guides'
const description = 'Practical BA Services guides for planning camping trips, group gatherings, pavilion days, and recreation area visits.'
export const metadata: Metadata = {title:{absolute:title},description,alternates:{canonical:'/blog'},openGraph:og('/blog',{title,description}),twitter:twitter(title,description)}
export default function Blog() { return <main><Navigation/><PageSchema url="/blog" name={title} description={description} type="CollectionPage"/><div className="mx-auto max-w-5xl px-6 py-20"><h1 className="font-lake-serif text-5xl text-lake-ink">Camping & recreation planning guides</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-lake-mute">Plan a day out, an overnight stay, or a gathering that brings everyone together.</p><div className="mt-12 border-t border-lake-line pt-8"><h2 className="font-lake-serif text-3xl text-lake-ink"><Link className="hover:underline" href="/blog/group-camping-picnic-pavilion-day-use-planning-guide">Group camping, picnic pavilion & day-use planning</Link></h2><p className="mt-3 max-w-2xl text-lake-mute">Choose the right sites, shared shelter, parking plan, and accessible activities for your group.</p><Link className="mt-5 inline-block underline" href="/blog/group-camping-picnic-pavilion-day-use-planning-guide">Read the guide</Link></div><p className="mt-12">Browse all <Link className="underline" href="/experiences">parks and recreation areas</Link>.</p></div><Footer/></main> }
