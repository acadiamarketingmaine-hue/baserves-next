import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { PageSchema } from '@/components/SchemaMarkup'
import { og, twitter } from '@/lib/seo'
import { ID, ORIGIN, ref } from '@/lib/schema'
import { LakesideShell, frame, bandTint } from '@/components/property/lakeside'
import PhoneLeadPhoto from '@/components/property/lakeside/PhoneLeadPhoto'
import PhoneReadMore from '@/components/property/lakeside/PhoneReadMore'
import { PhoneFaqItem } from '@/components/PhoneFold'

const path = '/guides/2027-seasonal-campground-host-application-checklist'
const title = '2027 Seasonal Campground Host Application Checklist'
const description = 'Prepare your 2027 BA Services campground host application: choose a state and season, confirm RV arrangements, and send the online form or PDF.'
const url = `${ORIGIN}${path}`
const states = ['Alabama', 'Indiana', 'Iowa', 'Maine', 'Michigan', 'Missouri', 'Rhode Island', 'Utah', 'West Virginia']
const faqs = [
  { question: 'When should I apply for a 2027 host season?', answer: 'Winter is a practical time to identify spring and summer properties and submit your preferred locations and dates. BA Services does not promise priority or a particular placement based on application date.' },
  { question: 'Do I need to own an RV?', answer: 'The Campground Host posting does not require an RV. Host-site utilities and arrangements vary by property, so confirm the setup for the location you choose.' },
  { question: 'How do I send the application?', answer: 'Apply online on the BA Services careers page, or email the PDF employment application to OfficeManager@BAServes.com. You can also fax it to 207-307-7902.' },
]
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: path },
  openGraph: og(path, { title, description, image: '/images/long-lake/fall-aerial.jpg' }),
  twitter: twitter(title, description, '/images/long-lake/fall-aerial.jpg'),
}
const link = 'underline underline-offset-4 hover:text-lake-spruce'
export default function ChecklistPage() {
  return <main data-ba-host-checklist=""><Navigation /><PageSchema url={path} name={title} crumbName="2027 Host Application Checklist" description={description} image="/images/long-lake/fall-aerial.jpg" mainEntity={`${url}#article`} crumbs={[{name:'Careers',url:'/careers'}]} nodes={[
    { '@type':'Article', '@id':`${url}#article`, headline:title, description, image:`${ORIGIN}/images/long-lake/fall-aerial.jpg`, datePublished:'2026-12-04', dateModified:'2026-12-04', author:ref(ID.business), publisher:ref(ID.business), mainEntityOfPage:ref(url), inLanguage:'en-US' },
    { '@type':'FAQPage', '@id':`${url}#faq`, mainEntity:faqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}})) }
  ]}/><LakesideShell>
    <header data-ba-hero="" data-ba-host-hero="" className="relative bg-lake-spruce pt-32 pb-20 text-white"><div className={frame}><p data-ba-host-eyebrow="" className="mb-4">BA Services careers guide</p><h1 data-ba-host-title="" className="max-w-4xl font-lake-serif text-4xl leading-tight md:text-6xl">{title}</h1><p data-ba-host-lead="" className="mt-6 max-w-2xl text-lg leading-relaxed">Choose the season and property you can work, check your travel setup, and send a complete application for a seasonal campground host role.</p><Link data-ba-host-cta="light" href="/careers?position=Campground%20Host#apply" className="mt-8 inline-block rounded-full bg-white px-7 py-4 text-lake-spruce">Start the application</Link></div></header>
    <section className="py-16"><div className={frame}><PhoneLeadPhoto photo={{ src: '/images/long-lake/fall-aerial.jpg', alt: 'Aerial view of forested campground and lake at Long Lake Outdoor Center' }} /><h2 className="font-lake-serif text-3xl">Choose a state and a season</h2><PhoneReadMore height={82}><p className="mt-5 max-w-3xl leading-relaxed">BA Services operates in nine states: {states.join(', ')}. Browse the <Link href="/states" className={link}>state directory</Link> and <Link href="/experiences" className={link}>recreation areas</Link> to identify properties that fit your plans. Winter is a useful time to apply for spring and summer work, but no application date guarantees first choice of a park. Confirm the actual season and opening with the operations team.</p></PhoneReadMore></div></section>
    <section className={`py-16 ${bandTint}`}><div className={frame}><PhoneLeadPhoto photo={{ src: '/images/indian-celina/gatehouse.jpg', alt: 'Staffed campground gatehouse at Indian-Celina Lakes Recreation Area' }} /><h2 className="font-lake-serif text-3xl">Understand the work before you apply</h2><PhoneReadMore height={82}><p className="mt-5 max-w-3xl leading-relaxed">Campground hosts greet visitors, answer questions, share maps and rules, inspect sites and facilities, and help with daily upkeep. Maintenance crews handle repairs. Read the <Link href="/guides/campground-host-work-camper-guide" className={link}>campground host and work camper guide</Link> for the day-to-day details and examples of property-specific seasons.</p></PhoneReadMore></div></section>
    <section className="py-16"><div className={frame}><PhoneLeadPhoto photo={{ src: '/images/Corinth-Camp-2048x1365.jpg', alt: 'Wooded RV and host campsites at Corinth Recreation Area' }} /><h2 className="font-lake-serif text-3xl">Check your RV and travel arrangements</h2><PhoneReadMore height={112}><ul className="mt-6 max-w-3xl list-disc space-y-3 pl-6 leading-relaxed"><li>Decide how you will get to the property; the application asks about transportation.</li><li>If you plan to bring an RV, ask whether a host site is available and confirm its size and utility connections.</li><li>Confirm water, electricity, sewage or dump access for your chosen property. Arrangements differ by site.</li><li>Do not assume an RV is required: the posting does not list one as a condition.</li></ul></PhoneReadMore></div></section>
    <section className={`py-16 ${bandTint}`}><div className={frame}><PhoneLeadPhoto photo={{ src: '/images/monongahela/spruce-knob-sign.jpg', alt: 'Campground entrance sign in Monongahela National Forest, West Virginia' }} /><h2 className="font-lake-serif text-3xl">Send a complete application</h2><PhoneReadMore height={112}><ol className="mt-6 max-w-3xl list-decimal space-y-3 pl-6 leading-relaxed"><li>Choose Campground Host and name the property or state you want.</li><li>Give the dates you can start and the season you can work, plus how you will get there.</li><li>Review your contact details and submit the <Link href="/careers?position=Campground%20Host#apply" className={link}>online careers form</Link>. You can also open the <a href="/employment-application.pdf" data-pdf-title="BA Services — Employment Application" className={link}>PDF application</a> and email it to OfficeManager@BAServes.com or fax it to 207-307-7902.</li></ol></PhoneReadMore><p className="mt-6">Learn <Link href="/about" className={link}>about the BA Services team</Link> before you apply.</p></div></section>
    <section className="py-16"><div className={frame}><PhoneLeadPhoto photo={{ src: '/images/meramec-entrance-sign.jpg', alt: 'Meramec State Park entrance sign in Missouri' }} /><h2 className="font-lake-serif text-3xl">Applicant questions</h2><div data-ba-guide-faq-list="" className="mt-6 max-w-3xl space-y-8">{faqs.map(f=><PhoneFaqItem key={f.question} q={f.question} a={<p className="mt-2 leading-relaxed">{f.answer}</p>} headingClassName="font-lake-serif text-xl" itemProps={{ 'data-ba-host-faq': '' }} />)}</div><Link data-ba-host-cta="primary" href="/careers?position=Campground%20Host#apply" className="mt-10 inline-block rounded-full bg-lake-spruce px-7 py-4 text-white">Apply for Campground Host</Link></div></section>
  </LakesideShell><Footer /></main>
}
