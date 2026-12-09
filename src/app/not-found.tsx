import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: { absolute: 'Page Not Found | BA Services' },
}

const destinations = [
  { href: '/experiences', label: 'All experiences' },
  { href: '/long-lake-outdoor-center', label: 'Long Lake Outdoor Center' },
  { href: '/chief-noonday-outdoor-center', label: 'Chief Noonday Outdoor Center' },
  { href: '/yankee-springs-recreation-area', label: 'Yankee Springs Recreation Area' },
  { href: '/services', label: 'Our services' },
  { href: '/contact', label: 'Contact us' },
]

export default function NotFound() {
  return (
    <main data-ba-404-page="" className="min-h-screen">
      <Navigation />

      <section data-ba-hero="" data-ba-404-hero="" className="relative pt-32 pb-16 bg-forest-DEFAULT overflow-hidden">
        <div data-ba-404-inner="" className="container-custom px-6 relative z-10">
          <div className="max-w-3xl">
            <span data-ba-404-eyebrow="" className="badge bg-white/10 text-white mb-4">
              404<span data-ba-404-eyebrow-ext="" className="hidden"> — Page Not Found</span>
            </span>
            <h1 data-ba-404-title="" className="font-display headline-xl text-white mb-6">
              We couldn&apos;t find that <span data-ba-404-accent="" className="text-green-400">page</span>
            </h1>
            <p data-ba-404-lead="" className="text-xl text-white/90 leading-relaxed">
              The link may be old or mistyped. Try one of these, or call us at{' '}
              <a href="tel:+12073077903" className="underline underline-offset-4 hover:text-white">207-307-7903</a>.
            </p>
          </div>
        </div>
      </section>

      <section data-ba-404-body="" className="py-16 bg-white">
        <div data-ba-404-inner="" className="container-custom px-6">
          <ul data-ba-404-ledger="" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl">
            {destinations.map((d) => (
              <li key={d.href} data-ba-404-item="">
                <Link
                  href={d.href}
                  data-ba-404-row=""
                  className="flex items-center justify-between min-h-[52px] px-5 py-3 rounded-xl border border-gray-200 text-forest-DEFAULT font-semibold hover:bg-gray-50 transition-colors"
                >
                  <span>{d.label}</span>
                  <span data-ba-404-arrow="" aria-hidden="true">&rarr;</span>
                </Link>
              </li>
            ))}
          </ul>
          <p data-ba-404-cta-wrap="" className="mt-8">
            <Link href="/" data-ba-404-home-cta="" className="btn-primary">Back to the home page</Link>
          </p>
        </div>
      </section>

      <Footer />
    </main>
  )
}
