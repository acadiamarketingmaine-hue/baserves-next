/**
 * Conversion tracking for BA Services.
 *
 * One place where the site's Google tags are identified and where a lead is
 * reported. The ids come from `[build.args]` in fly.toml (they are public
 * identifiers, not secrets) so a property can be attached without touching
 * code:
 *
 *   NEXT_PUBLIC_GA4_ID                    GA4 web stream  ("G-XXXXXXXXXX")
 *   NEXT_PUBLIC_GOOGLE_ADS_ID             Ads account     ("AW-123456789")
 *   NEXT_PUBLIC_GOOGLE_ADS_PHONE_LABEL    phone-call conversion label
 *   NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL     form-lead conversion label
 *
 * With no ids configured nothing is sent anywhere; every event still lands in
 * `window.dataLayer`, so no tap or submit is lost while a property is pending.
 * Phone taps are reported once, by the delegated listener in the bootstrap
 * below, for every `tel:` link on every page.
 */

export const GA4_ID = (process.env.NEXT_PUBLIC_GA4_ID || '').trim()
export const GOOGLE_ADS_ID = (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || '').trim()
export const GOOGLE_ADS_PHONE_LABEL = (process.env.NEXT_PUBLIC_GOOGLE_ADS_PHONE_LABEL || '').trim()
export const GOOGLE_ADS_LEAD_LABEL = (process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || '').trim()

/** A real Ads id looks like AW-123456789; a placeholder must never be sent. */
export const HAS_ADS_ID = /^AW-\d{6,}$/.test(GOOGLE_ADS_ID)
export const TRACKING_ENABLED = GA4_ID !== '' || HAS_ADS_ID

type GtagFn = (...args: unknown[]) => void

function gtag(): GtagFn | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { gtag?: GtagFn }
  return typeof w.gtag === 'function' ? w.gtag : null
}

/** Sends the Google Ads conversion for a lead when a real Ads id and label exist. */
export function trackAdsConversion(label: string): void {
  const send = gtag()
  if (!send || !HAS_ADS_ID || !label) return
  send('event', 'conversion', { send_to: `${GOOGLE_ADS_ID}/${label}` })
}

/** A contact form was confirmed submitted by the server. */
export function trackLead(source: string): void {
  const send = gtag()
  if (!send) return
  send('event', 'generate_lead', { method: 'contact_form', form_topic: source })
  trackAdsConversion(GOOGLE_ADS_LEAD_LABEL)
}

/**
 * The <head> bootstrap, as plain JS text (same reason as the a11y prepaint
 * script: it has to run before any module code, and a tap that lands before
 * hydration must still count). Exported so the tracking test can execute this
 * exact string rather than a copy of it.
 */
export function analyticsBootstrap(opts?: {
  ga4Id?: string
  adsId?: string
  phoneLabel?: string
}): string {
  const ga4Id = opts?.ga4Id ?? GA4_ID
  const adsId = opts?.adsId ?? GOOGLE_ADS_ID
  const phoneLabel = opts?.phoneLabel ?? GOOGLE_ADS_PHONE_LABEL
  const hasAds = /^AW-\d{6,}$/.test(adsId)
  const phoneSendTo = hasAds && phoneLabel ? `${adsId}/${phoneLabel}` : ''

  return `
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag('js', new Date());

    // Consent Mode v2, seeded from the cookie bar's saved choice
    // (pro_cookie_consent_v1, written by ProSiteWidgets). The bar treats
    // analytics and marketing as allowed for a first-time visitor, which is
    // what this site has always assumed.
    (function () {
      var analyticsOk = true;
      var marketingOk = true;
      try {
        var saved = window.localStorage.getItem('pro_cookie_consent_v1');
        if (saved) {
          var parsed = JSON.parse(saved);
          analyticsOk = parsed.analytics !== false;
          marketingOk = parsed.marketing !== false;
        }
      } catch (e) {}
      gtag('consent', 'default', {
        analytics_storage: analyticsOk ? 'granted' : 'denied',
        ad_storage: marketingOk ? 'granted' : 'denied',
        ad_user_data: marketingOk ? 'granted' : 'denied',
        ad_personalization: marketingOk ? 'granted' : 'denied'
      });
    })();

    ${ga4Id ? `gtag('config', ${JSON.stringify(ga4Id)});` : ''}
    ${hasAds ? `gtag('config', ${JSON.stringify(adsId)});` : ''}

    // Phone-call conversion: one event per tap on any tel: link, anywhere.
    document.addEventListener('click', function (event) {
      var link = event.target && event.target.closest ? event.target.closest('a[href^="tel:"]') : null;
      if (!link) return;
      var number = (link.getAttribute('href') || '').replace(/^tel:/i, '').replace(/[^0-9+]/g, '');
      gtag('event', 'phone_call', {
        phone_number: number,
        link_url: link.getAttribute('href') || '',
        link_text: (link.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 100),
        placement: link.getAttribute('data-phone-placement') || 'link'
      });
      ${phoneSendTo ? `gtag('event', 'conversion', { send_to: ${JSON.stringify(phoneSendTo)} });` : ''}
    }, true);
  `
}
