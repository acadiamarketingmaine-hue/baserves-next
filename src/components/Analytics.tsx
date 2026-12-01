import Script from 'next/script'
import { analyticsBootstrap, GA4_ID, GOOGLE_ADS_ID, TRACKING_ENABLED } from '@/lib/analytics'

/**
 * Google tag for BA Services: GA4 pageviews plus the phone-call conversion.
 *
 * The bootstrap below runs in `<head>` before the page paints, so a phone tap
 * that lands before hydration is still counted, and it owns the one listener
 * that reports every `tel:` link on the site. `gtag.js` itself is only fetched
 * once a tag id is configured (see `lib/analytics.ts`); until then the events
 * queue in `window.dataLayer` and nothing leaves the browser.
 */
export default function Analytics() {
  return (
    <>
      <script id="ba-google-tag" dangerouslySetInnerHTML={{ __html: analyticsBootstrap() }} />
      {TRACKING_ENABLED ? (
        <Script
          id="ba-gtag-js"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID || GOOGLE_ADS_ID}`}
          strategy="afterInteractive"
        />
      ) : null}
    </>
  )
}
