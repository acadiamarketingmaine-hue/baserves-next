import type { Metadata } from 'next'
import './globals.css'
import AssistantChat from '@/components/AssistantChat'
import { ReaderProvider, ReaderPill } from '@/components/reader'
import { A11yWidget, A11Y_PREPAINT_SCRIPT } from '@/components/a11y'
import ProSiteWidgets from '@/components/ProSiteWidgets'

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "if(!location.hash){try{history.scrollRestoration='manual';window.scrollTo(0,0)}catch(e){}}" }} />
        {/* Google tag (gtag.js) — GA4 + Google Ads conversion tracking.
             Conversion IDs are not yet configured for this account. The data
             layer and gtag function are initialized here; replace the commented
             config calls with the real GA4 measurement ID and AW conversion ID
             once the Google Ads account is provisioned, and add the matching
             async gtag.js script tags. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              // gtag('config', 'GA_MEASUREMENT_ID');
              // gtag('config', 'AW_CONVERSION_ID');
              // Track phone-call clicks as a dedicated phone-call lead conversion.
              document.addEventListener('click', function(e) {
                var link = e.target.closest && e.target.closest('a[href^="tel:"]');
                if (link && typeof gtag === 'function') {
                  gtag('event', 'conversion', {
                    send_to: 'AW_CONVERSION_ID/CONVERSION_LABEL', // TODO: replace with real BAServes conversion ID
                    event_category: 'Lead',
                    event_label: 'Phone Call',
                  })
                }
              })
            `,
          }}
        />
      </head>
      <body className="bg-white text-gray-900 antialiased">
        {/* Applies persisted a11y settings (text size, motion, contrast, ...) to
            <html> before anything below paints — no flash. See
            src/components/a11y/prepaint.ts. */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_PREPAINT_SCRIPT }} />
        <ReaderProvider>
          {/* A11yWidget provides the shared open/close panel state, so both
              the floating launcher (rendered by A11yWidget itself, desktop
              only) and the header icon button (rendered inside {children},
              via Navigation.tsx, on narrower screens) can open the same
              dialog. It has to wrap {children} for that context to reach
              Navigation. */}
          <A11yWidget>
            {/* Only the page content scales with the text-size control (CSS
                `zoom` on this wrapper, driven by --a11y-zoom — see globals.css).
                The launcher/panel/chat/pills below are siblings, so they never
                scale or reflow with it. */}
            <div data-a11y-scale-root>{children}</div>
            <AssistantChat />
            <ReaderPill />
            <ProSiteWidgets accentColor="#1a472a" privacyHref="/privacy" mobileBottomOffset={76} />
          </A11yWidget>
        </ReaderProvider>
      </body>
    </html>
  )
}
