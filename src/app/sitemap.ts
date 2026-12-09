import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { lastmodFor } from '@/lib/lastmod';
import { onlyListed } from '@/data/new-forests';

type Freq = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

// [path, fallback lastmod, changeFrequency, priority]
// lastmod comes from src/data/lastmod.json (git commit dates via scripts/gen-lastmod.mjs) — the same
// value WebPage.dateModified uses — with the hand date as fallback. Never new Date().
const ROUTES: [string, string, Freq, number][] = [
  // Static pages
  ['/', '2026-04-24', 'weekly', 1],
  ['/about', '2026-04-24', 'monthly', 0.8],
  ['/contact', '2026-04-15', 'monthly', 0.8],
  ['/careers', '2026-04-15', 'weekly', 0.7],
  ['/services', '2026-09-17', 'monthly', 0.8],
  ['/pricing', '2026-11-28', 'monthly', 0.7],
  ['/reviews', '2026-12-02', 'monthly', 0.8],
  ['/faq', '2026-11-29', 'monthly', 0.7],
  ['/experiences', '2026-04-24', 'weekly', 0.9],
  ['/blog', '2026-12-04', 'monthly', 0.7],
  ['/blog/group-camping-picnic-pavilion-day-use-planning-guide', '2026-12-04', 'monthly', 0.8],
  ['/experiences/rv-and-group-finder', '2026-12-03', 'weekly', 0.9],
  ['/campground-planning-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/campground-reservation-timing-peak-season-planning-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/campground-reservation-planning', '2026-12-03', 'monthly', 0.8],
  ['/guides/national-forest-camping-etiquette-fire-safety', '2026-12-03', 'monthly', 0.8],
  ['/guides/national-forest-group-camping-pavilion-reservations', '2026-12-03', 'monthly', 0.8],
  ['/guides/campground-host-work-camper-guide', '2026-12-03', 'monthly', 0.8],
  ['/guides/2027-seasonal-campground-host-application-checklist', '2026-12-04', 'monthly', 0.8],
  ['/guides/municipal-state-park-campground-management-partner-guide', '2026-12-04', 'monthly', 0.8],
  ['/guides/federal-recreation-concession-mobilization-transition-guide', '2026-12-04', 'monthly', 0.8],
  ['/guides/park-and-rest-area-operations-maintenance-sla-guide', '2026-12-04', 'monthly', 0.8],
  ['/guides/ada-accessible-camping-group-pavilions-multi-family-planning-guide', '2026-12-04', 'monthly', 0.8],
  ['/government-concession-rfp-partner-guide', '2026-12-03', 'monthly', 0.8],
  ['/guides/rv-hookup-and-group-camping-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/rv-camping-hookups-site-selection-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/rv-hookups-cabin-rentals-boat-launch-access-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-recreation-seasonal-access-day-use-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-lake-access-boating-kayaking-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-day-use-parks-swimming-beaches-pavilions-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-trail-hiking-wildlife-safety-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-fall-foliage-shoulder-season-camping-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/family-pet-friendly-accessible-maine-camping-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-winter-recreation-snowshoeing-off-season-access-guide', '2026-12-02', 'monthly', 0.8],
  ['/guides/maine-shoulder-season-winter-cabin-recreation-guide', '2026-12-04', 'monthly', 0.8],
  ['/guides/first-time-tent-camping-maine-gear-checklist-guide', '2026-12-02', 'monthly', 0.8],
  ['/states', '2026-11-29', 'weekly', 0.9],
  // State hubs (/states/[state]) — one per state with camping or recreation
  ['/states/alabama', '2026-12-01', 'monthly', 0.8],
  ['/states/indiana', '2026-12-01', 'monthly', 0.8],
  ['/states/maine', '2026-12-01', 'monthly', 0.8],
  ['/states/michigan', '2026-12-01', 'monthly', 0.8],
  ['/states/missouri', '2026-12-01', 'monthly', 0.8],
  ['/states/rhode-island', '2026-12-01', 'monthly', 0.8],
  ['/states/iowa', '2026-12-02', 'monthly', 0.8],
  ['/states/utah', '2026-12-02', 'monthly', 0.8],
  ['/states/west-virginia', '2026-12-01', 'monthly', 0.8],
  ['/privacy', '2026-03-21', 'yearly', 0.3],
  ['/refund_returns', '2026-03-21', 'yearly', 0.3],
  ['/sms-terms', '2026-03-21', 'yearly', 0.3],
  ['/leave-a-review', '2026-09-03', 'monthly', 0.6],
  ['/rewards', '2026-03-21', 'monthly', 0.5],
  ['/small-business-connection', '2026-09-02', 'monthly', 0.3],

  // Location pages (dedicated routes + [slug] fallbacks)
  ['/hoosier-national-forest', '2026-04-17', 'weekly', 0.8],
  ['/tipsaw-lake-recreation-area', '2026-04-24', 'weekly', 0.8],
  ['/hardin-ridge-recreation-area', '2026-04-17', 'weekly', 0.8],
  ['/indian-celina-lakes-recreation-area', '2026-04-24', 'weekly', 0.8],
  ['/yankee-springs-recreation-area', '2026-09-17', 'weekly', 0.8],
  ['/monongahela-national-forest', '2026-04-17', 'weekly', 0.8],
  ['/washington-state-park', '2026-04-24', 'weekly', 0.8],
  ['/long-lake-outdoor-center', '2026-04-25', 'weekly', 0.8],
  ['/long-lake-outdoor-center/weddings', '2026-10-13', 'monthly', 0.8],
  ['/chief-noonday-outdoor-center', '2026-05-09', 'weekly', 0.8],
  ['/bankhead-national-forest', '2026-09-17', 'weekly', 0.8],

  // New National Forests (listed once NEW_FORESTS_PUBLIC is true)
  ['/allegheny-national-forest', '2026-11-26', 'weekly', 0.8],
  ['/allegheny-national-forest/day-use-pass', '2026-12-09', 'weekly', 0.8],
  ['/ozark-st.francis-national-forest', '2026-11-26', 'weekly', 0.8],
  ['/ozark-st.francis-national-forest/white-rock-mountain', '2026-11-26', 'weekly', 0.8],
  ['/ozark-st.francis-national-forest/shores-lake', '2026-12-09', 'weekly', 0.8],
  ['/rogueriver-siskiyou-national-forest', '2026-11-26', 'weekly', 0.8],

  // Monongahela campground sub-pages
  ['/monongahela-national-forest/big-bend-campground', '2026-04-24', 'monthly', 0.7],
  ['/monongahela-national-forest/gatewood-group-campground', '2026-04-24', 'monthly', 0.7],
  ['/monongahela-national-forest/jess-judy-group-campground', '2026-04-17', 'monthly', 0.7],
  ['/monongahela-national-forest/seneca-shadows-campground', '2026-04-17', 'monthly', 0.7],
  ['/monongahela-national-forest/spruce-knob-lake-campground', '2026-04-17', 'monthly', 0.7],
  ['/monongahela-national-forest/stuart-recreation-area', '2026-04-24', 'monthly', 0.7],

  // Service pages (services/[slug] + dedicated DOT pages)
  ['/services/campground-park-maintenance', '2026-03-26', 'monthly', 0.7],
  ['/services/landscaping-and-groundskeeping', '2026-03-26', 'monthly', 0.7],
  ['/services/rest-area-cleaning-and-upkeep', '2026-03-26', 'monthly', 0.7],
  ['/services/preventive-maintenance-and-repairs', '2026-03-26', 'monthly', 0.7],
  ['/services/iowa-dot', '2026-04-17', 'monthly', 0.7],
  ['/services/utah-dot', '2026-04-17', 'monthly', 0.7],

  // Experience pages (dedicated routes + experiences/[slug] fallback)
  ['/experiences/canal-bridge', '2026-04-14', 'weekly', 0.7],
  ['/experiences/corinth-recreation-area', '2026-04-17', 'weekly', 0.7],
  ['/experiences/meramec-state-park', '2026-04-17', 'weekly', 0.7],
  ['/experiences/celina-lakes-recreation-area', '2026-03-26', 'weekly', 0.7],
  ['/experiences/clear-creek-recreation-area', '2026-04-17', 'weekly', 0.7],
  ['/experiences/burlingame-state-park', '2026-04-14', 'weekly', 0.7],

  // Category pages (experiences/categories/[category])
  ['/experiences/categories', '2026-12-01', 'monthly', 0.7],
  ['/experiences/categories/fishing', '2026-12-01', 'monthly', 0.7],
  ['/experiences/categories/rv-camping', '2026-12-02', 'monthly', 0.7],
  ['/experiences/categories/cabin-rentals', '2026-12-02', 'monthly', 0.7],
  ['/experiences/categories/swimming-and-beaches', '2026-12-01', 'monthly', 0.7],
  ['/experiences/categories/boating-and-boat-launches', '2026-12-01', 'monthly', 0.7],
  ['/experiences/categories/day-use-and-picnicking', '2026-12-01', 'monthly', 0.7],
  ['/experiences/categories/kayak-and-watercraft-rentals', '2026-04-14', 'monthly', 0.6],
  ['/experiences/categories/campground-rentals', '2026-04-14', 'monthly', 0.6],
  ['/experiences/categories/hiking', '2026-04-14', 'monthly', 0.6],
  ['/experiences/categories/scenic-drives', '2026-04-14', 'monthly', 0.6],
  ['/experiences/categories/conference-center-rentals', '2026-04-14', 'monthly', 0.6],
  ['/experiences/categories/lookout-pavillions', '2026-04-14', 'monthly', 0.6],
];

// HTML pages only. Every public PDF (public/downloads/** and the root
// employment-application.pdf) returns 200 but has no <title> or description, so
// listing them here only added 76 empty-title URLs to the feed and diluted its
// quality while spending crawl budget. The files stay live, stay linked from the
// "Resources & Downloads" sections of their park pages, and now ship
// `X-Robots-Tag: noindex` from next.config.js so they remain downloadable but
// unindexed (card, Nov 29 2026).
export default function sitemap(): MetadataRoute.Sitemap {
  return onlyListed(ROUTES, ([path]) => path).map(([path, lastmod, changeFrequency, priority]) => ({
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: lastmodFor(path, lastmod),
    changeFrequency,
    priority,
  }));
}
