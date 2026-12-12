/**
 * Hosts a photograph published through the website editor may be served from.
 *
 * The same `CONTENT_IMAGE_HOSTS` list that src/content/overrides.ts checks an
 * override's `src` against. Two lists that have to agree should be one list:
 * a host the validator accepts but the image optimiser will not load is a
 * broken picture on a live page, and a host the optimiser will load but the
 * validator rejects is dead configuration.
 *
 * Empty by default — with nothing configured, no image override is accepted
 * and nothing is added here.
 */
const contentImageHosts = (process.env.CONTENT_IMAGE_HOSTS || '')
  .split(',')
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean)
  .map((hostname) => ({ protocol: 'https', hostname, port: '', pathname: '/**' }))

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  deploymentId: process.env.NEXT_DEPLOYMENT_ID || 'dev',
  experimental: {
    inlineCss: true,
  },
  images: {
    // Pictures are served and resized by Cloudflare Images; see cloudflare-image-loader.js.
    // Source photos are at most 2048px wide. The 640 and 750 slots serve the
    // 2048px original (see the loader). 1080 and 1200 are real renditions so a
    // 3x phone filling a ~360-400px box downloads ~1,100px instead of 2048;
    // 2048 keeps the original for anything wider (desktop heroes, 2x cards
    // over 600px).
    deviceSizes: [640, 750, 1080, 1200, 2048],
    // 80 = 2x the 40px list thumbnails, so retina picks w=80 instead of w=96.
    imageSizes: [16, 32, 48, 64, 80, 96, 128, 256, 384],
    loader: 'custom',
    loaderFile: './cloudflare-image-loader.js',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'baserves.com',
        port: '',
        pathname: '/wp-content/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/**',
      },
      ...contentImageHosts,
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // Keep the *.vercel.app preview/production alias out of the index.
        source: '/:path*',
        has: [{ type: 'host', value: '(.*)\\.(vercel\\.app|fly\\.dev)' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        // The previous design (?v=1, then the ba_v=1 cookie): never indexed.
        source: '/:path*',
        has: [{ type: 'query', key: 'v', value: '1' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/:path*',
        has: [{ type: 'cookie', key: 'ba_v', value: '1' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        // Park maps, forest facts and activity guides are downloads, not landing
        // pages: they stay served inline and stay linked from their park pages,
        // but they carry no <title>/description, so they are kept out of the
        // index and out of sitemap.xml (see src/app/sitemap.ts).
        source: '/downloads/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Disposition', value: 'inline' },
          { key: 'Cache-Control', value: 'public, max-age=86400' },
        ],
      },
      {
        // Self-hosted webfonts: immutable year-long cache.
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // Home hero video and poster: without this they revalidate on every visit.
        // Names are not hashed, so keep the fresh window to a day.
        source: '/videos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/employment-application.pdf',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Content-Disposition', value: 'inline' },
        ],
      },
    ]
  },
  async redirects() {
    return [
      // National Forest contract pages: hyphenated slugs moved to the URLs given to the Forest Service.
      {
        source: '/ozark-st-francis-national-forest',
        destination: '/ozark-st.francis-national-forest',
        permanent: true,
      },
      {
        source: '/ozark-st-francis-national-forest/:path*',
        destination: '/ozark-st.francis-national-forest/:path*',
        permanent: true,
      },
      {
        source: '/rogue-river-siskiyou-national-forest',
        destination: '/rogueriver-siskiyou-national-forest',
        permanent: true,
      },
      {
        // Canonical host is the apex; 308 www -> apex (also set at the Vercel domain layer).
        source: '/:path*',
        has: [{ type: 'host', value: 'www.baserves.com' }],
        destination: 'https://baserves.com/:path*',
        permanent: true,
      },
      {
        // Ads/GSC booking entry on the marketing site; checkout lives on escape.baserves.com.
        source: '/book',
        destination: 'https://escape.baserves.com/',
        permanent: true,
      },
      {
        source: '/book/:path*',
        destination: 'https://escape.baserves.com/:path*',
        permanent: true,
      },
      {
        // FareHarbor post-stay emails still point at the old survey path.
        // Query params (item, booking, start-at) pass through; leave-a-review
        // maps `item` to the park they stayed at.
        source: '/customer-comment-survey',
        destination: '/leave-a-review?type=campground',
        permanent: false,
      },
      {
        // Short park URLs guests and old links use; the real pages live elsewhere.
        source: '/meramec-state-park',
        destination: '/experiences/meramec-state-park',
        permanent: true,
      },
      {
        source: '/:old(canal-bridge|canal-bridge-campground)',
        destination: '/experiences/canal-bridge',
        permanent: true,
      },
      {
        source: '/experiences/washington-state-park',
        destination: '/washington-state-park',
        permanent: true,
      },
      {
        // The two wedding-page drafts Elle reviewed; /noindex1 became the live page.
        source: '/:draft(noindex1|noindex2)',
        destination: '/long-lake-outdoor-center/weddings',
        permanent: true,
      },
      {
        // High-intent plural/short category aliases guests and searchers type directly.
        source: '/:alias(campgrounds|campground|camping|cabins)',
        destination: '/experiences/categories/campground-rentals',
        permanent: true,
      },
      {
        source: '/parks',
        destination: '/experiences',
        permanent: true,
      },
      {
        source: '/locations',
        destination: '/experiences',
        statusCode: 301,
      },
      {
        source: '/partners',
        destination: '/services',
        statusCode: 301,
      },
      {
        source: '/partners/:path*',
        destination: '/services',
        statusCode: 301,
      },
      {
        source: '/:alias(kayaks|watercraft)',
        destination: '/experiences/categories/kayak-and-watercraft-rentals',
        permanent: true,
      },
      {
        source: '/:alias(hiking|trails)',
        destination: '/experiences/categories/hiking',
        permanent: true,
      },
      {
        source: '/scenic-drives',
        destination: '/experiences/categories/scenic-drives',
        permanent: true,
      },
      {
        source: '/pavilions',
        destination: '/experiences/categories/lookout-pavillions',
        permanent: true,
      },
      {
        source: '/experiences/categories/day-use',
        destination: '/experiences',
        permanent: true,
      },
      {
        // Old camping index. The live campground list is the category page.
        source: '/experiences/camping',
        destination: '/experiences/categories/campground-rentals',
        permanent: true,
      },
      {
        source: '/experiences/camping/:path*',
        destination: '/experiences/categories/campground-rentals',
        permanent: true,
      },
      {
        // Canonical editorial & park guides hub lives at /experiences.
        source: '/guides',
        destination: '/experiences',
        permanent: true,
      },
      {
        source: '/guides/:path((?!rv-hookup-and-group-camping-guide$|rv-camping-hookups-site-selection-guide$|rv-hookups-cabin-rentals-boat-launch-access-guide$|maine-recreation-seasonal-access-day-use-guide$|maine-lake-access-boating-kayaking-guide$|maine-day-use-parks-swimming-beaches-pavilions-guide$|maine-trail-hiking-wildlife-safety-guide$|maine-fall-foliage-shoulder-season-camping-guide$|family-pet-friendly-accessible-maine-camping-guide$|maine-winter-recreation-snowshoeing-off-season-access-guide$|maine-shoulder-season-winter-cabin-recreation-guide$|first-time-tent-camping-maine-gear-checklist-guide$|campground-reservation-timing-peak-season-planning-guide$|campground-reservation-planning$|national-forest-camping-etiquette-fire-safety$|national-forest-group-camping-pavilion-reservations$|campground-host-work-camper-guide$|2027-seasonal-campground-host-application-checklist$|municipal-state-park-campground-management-partner-guide$|ada-accessible-camping-group-pavilions-multi-family-planning-guide$|federal-recreation-concession-mobilization-transition-guide$|park-and-rest-area-operations-maintenance-sla-guide$).*)',
        destination: '/experiences',
        permanent: true,
      },
      {
        // Legacy / mistyped URLs surfaced in GSC 120d coverage audit (Dec 2 2026).
        source: '/home',
        destination: '/',
        permanent: true,
      },
      {
        source: '/downloads/long-lake/weddings.pdf',
        destination: '/long-lake-outdoor-center/weddings',
        permanent: true,
      },
      {
        source: '/experiences/categories/10450',
        destination: '/experiences/categories',
        permanent: true,
      },
      {
        source: '/experiences/clear-creek-area',
        destination: '/experiences/clear-creek-recreation-area',
        permanent: true,
      },
      {
        source: '/experiences/yankee-springs-recreation-area',
        destination: '/yankee-springs-recreation-area',
        permanent: true,
      },
      {
        source: '/yankee-springs-area',
        destination: '/yankee-springs-recreation-area',
        permanent: true,
      },
      {
        source: '/indian-celina-lakes-reteation-area',
        destination: '/indian-celina-lakes-recreation-area',
        permanent: true,
      },
      {
        source: '/monongahela-national-forest/spruce-knob-lake',
        destination: '/monongahela-national-forest/spruce-knob-lake-campground',
        permanent: true,
      },
      {
        source: '/tipsaw-lake-rea-1553248621532656038',
        destination: '/tipsaw-lake-recreation-area',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
