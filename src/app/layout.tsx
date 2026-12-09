import type { Metadata } from 'next'
import './globals.css'
import AssistantChat from '@/components/AssistantChat'
import { ReaderProvider, ReaderPill } from '@/components/reader'
import { A11Y_PREPAINT_SCRIPT } from '@/components/a11y'
import ProSiteWidgets from '@/components/ProSiteWidgets'
import PdfViewerModal from '@/components/PdfViewerModal'
import UnifiedBookingModal from '@/components/UnifiedBookingModal'
import SuperfusionStyles from '@/components/superfusion/SuperfusionStyles'
import SeasonalTripPopup from '@/components/superfusion/SeasonalTripPopup'
import Analytics from '@/components/Analytics'
import { BA_V2_PREPAINT } from '@/lib/ba-preview-script'

export const metadata: Metadata = {
  title: {
    default: 'BA Services | Recreation Area Management & DOT Rest Areas',
    template: '%s | BA Services',
  },
  description: 'BA Services manages campgrounds, national forests, state parks, and DOT rest areas across 9 states, with well-kept facilities for visitors.',
  keywords: 'recreation area management, campground management, DOT rest areas, national forest campgrounds, state park management, outdoor recreation, BA Services, camping, hiking',
  metadataBase: new URL('https://baserves.com'),
  openGraph: {
    title: 'BA Services | Recreation Area Management & DOT Rest Areas',
    description: 'Professional campground, national forest, state park, and DOT rest area management across 9 states. Well-maintained facilities and exceptional visitor experiences.',
    url: 'https://baserves.com',
    siteName: 'BA Services',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://baserves.com/images/logo.png',
        width: 800,
        height: 600,
        alt: 'BA Services - Recreation Area Management',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BA Services | Recreation Area Management & DOT Rest Areas',
    description: 'Professional campground, national forest, state park, and DOT rest area management across 9 states.',
    images: ['https://baserves.com/opengraph-image'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-ba-v2="1" suppressHydrationWarning>
      <head>
        {/* Webfonts. These were an `@import` at the top of globals.css, which
            made every page wait for our CSS, then discover the Google CSS, then
            fetch the font files — three serial round trips before the first
            text could paint (home's LCP element is hero copy). A plain
            stylesheet link starts in the first HTML response, and the two
            preconnects open the TLS connections while the HTML is still
            parsing. Keep them here rather than back in globals.css. */}
        <link rel="preconnect" href="https://imagedelivery.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://imagedelivery.net" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bree+Serif&family=Inter:wght@400;500;600;700;800;900&family=Lexend:wght@700;800;900&family=Montserrat:wght@200;300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap"
        />
        {/* Design switch: the collection design is the default, ?v=1 shows the previous one. See src/lib/ba-preview-script.ts. */}
        <script dangerouslySetInnerHTML={{ __html: BA_V2_PREPAINT }} />
        <script dangerouslySetInnerHTML={{ __html: "if(!location.hash){try{history.scrollRestoration='manual';window.scrollTo(0,0)}catch(e){}}" }} />
        {/* Google tag (gtag.js) — GA4 pageviews and the phone-call conversion.
            Ids live in fly.toml [build.args]; see src/lib/analytics.ts. */}
        <Analytics />
      </head>
      <body className="bg-white text-gray-900 antialiased">
        {/* Applies persisted a11y settings (text size, motion, contrast, ...) to
            <html> before anything below paints — no flash. See
            src/components/a11y/prepaint.ts. */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_PREPAINT_SCRIPT }} />
        <ReaderProvider>
            <div data-a11y-scale-root>{children}</div>
            <AssistantChat />
            <ReaderPill />
            <PdfViewerModal />
            <UnifiedBookingModal />
            <SuperfusionStyles />
            <SeasonalTripPopup />
            <ProSiteWidgets accentColor="#1a472a" privacyHref="/privacy" mobileBottomOffset={12} />
        </ReaderProvider>
      </body>
    </html>
  )
}
