export interface SocialFeedPost {
  id: string;
  platform: 'facebook' | 'instagram';
  accountId: string;
  accountName: string;
  handle: string;
  profileUrl: string;
  caption: string;
  timestamp: string;
  permalink: string;
  image: string;
  /** Local bundled photo shown if a live CDN image fails or has expired. */
  fallbackImage?: string;
  /** Cross-posts: 'first' card of a caption shared by several cards shows it
   *  in full; 'repeat' cards clamp it. Unset when the caption is unique. */
  captionRole?: 'first' | 'repeat';
  width: number;
  height: number;
}

interface AccountProfile {
  platform: 'facebook' | 'instagram';
  accountName: string;
  handle: string;
  profileUrl: string;
  fallbackImage: string;
}

const ACCOUNT_PROFILES: Record<string, AccountProfile> = {
  '236832203168671': {
    platform: 'facebook',
    accountName: 'Canal Bridge Campground',
    handle: 'canalbridgecampground',
    profileUrl: 'https://www.facebook.com/canalbridgecampground',
    fallbackImage: '/images/canal-bridge/beach-1.jpg',
  },
  '614241355098396': {
    platform: 'facebook',
    accountName: 'Corinth Recreation Area - Bankhead National Forest',
    handle: '',
    profileUrl: 'https://www.facebook.com/people/Corinth-Recreation-Area-Bankhead-National-Forest/61574073770901/',
    fallbackImage: '/images/social-feed/post-3.webp',
  },
  '17841473265673317': {
    platform: 'instagram',
    accountName: 'Corinth Recreation Area - Bankhead National Forest',
    handle: 'bankheadcorinth',
    profileUrl: 'https://www.instagram.com/bankheadcorinth/',
    fallbackImage: '/images/social-feed/post-3.webp',
  },
  '286561725389998': {
    platform: 'facebook',
    accountName: 'Indian-Celina Lakes Recreation Area',
    handle: 'IndianCelinaRecreationArea',
    profileUrl: 'https://www.facebook.com/IndianCelinaRecreationArea',
    fallbackImage: '/images/social-feed/post-3.webp',
  },
  '384944394893894': {
    platform: 'facebook',
    accountName: 'Meramec State Park Concessions',
    handle: 'MeramecStateParkConsessions',
    profileUrl: 'https://www.facebook.com/MeramecStateParkConsessions',
    fallbackImage: '/images/social-feed/post-1.webp',
  },
  '2328351563864708': {
    platform: 'facebook',
    accountName: 'Tipsaw Lake Recreation Area',
    handle: 'TipsawRecreationArea',
    profileUrl: 'https://www.facebook.com/TipsawRecreationArea',
    fallbackImage: '/images/social-feed/post-2.webp',
  },
  '620287621157167': {
    platform: 'facebook',
    accountName: 'Washington State Park Recreation Areas',
    handle: '',
    profileUrl: 'https://www.facebook.com/people/Washington-State-Park-Recreation-Areas/61573563526773/',
    fallbackImage: '/images/social-feed/post-1.webp',
  },
  '17841473180237435': {
    platform: 'instagram',
    accountName: 'Washington State Park Recreation Areas',
    handle: 'wastatepark',
    profileUrl: 'https://www.instagram.com/wastatepark/',
    fallbackImage: '/images/social-feed/post-1.webp',
  },
  '518902701316351': {
    platform: 'facebook',
    accountName: 'Yankee Springs Recreation Areas',
    handle: '',
    profileUrl: 'https://www.facebook.com/people/Yankee-Springs-Recreation-Areas/61573616533859/',
    fallbackImage: '/images/social-feed/post-2.webp',
  },
  '17841473178047392': {
    platform: 'instagram',
    accountName: 'Yankee Springs Recreation Areas',
    handle: 'yankeespringsrec',
    profileUrl: 'https://www.instagram.com/yankeespringsrec/',
    fallbackImage: '/images/social-feed/post-2.webp',
  },
};

const ACCOUNT_IDS = Object.keys(ACCOUNT_PROFILES);

/** Cloudflare Images edge rendition of /images/canal-bridge/beach-1.jpg (~108 KB
 *  vs 906 KB raw JPEG from public/), with local fallback in fallbackImage. */
const CANAL_BRIDGE_BEACH_IMAGE =
  'https://imagedelivery.net/guGnKFPGmNyl83A0zoJbdQ/baserves/images/canal-bridge/beach-1.jpg/w=1080%2Cq=75%2Cfit=scale-down%2Cformat=auto';

export const BUNDLED_SOCIAL_POSTS: SocialFeedPost[] = [
  {
    id: '384944394893894_941500531861324',
    platform: 'facebook',
    accountId: '384944394893894',
    accountName: 'Meramec State Park Concessions',
    handle: '@MeramecStateParkConsessions',
    profileUrl: 'https://www.facebook.com/MeramecStateParkConsessions',
    caption: 'Recent update from Meramec State Park Concessions.',
    timestamp: '2026-04-10T16:52:10+0000',
    permalink: 'https://www.facebook.com/1587721943381931/posts/941500531861324?substory_index=941500531861324',
    image: '/images/social-feed/post-1.webp',
    width: 960,
    height: 720,
  },
  {
    id: '2328351563864708_2387268791697519',
    platform: 'facebook',
    accountId: '2328351563864708',
    accountName: 'Tipsaw Lake Recreation Area',
    handle: '@TipsawRecreationArea',
    profileUrl: 'https://www.facebook.com/TipsawRecreationArea',
    caption: 'Recent update from Tipsaw Lake Recreation Area.',
    timestamp: '2026-04-10T16:50:29+0000',
    permalink: 'https://www.facebook.com/1532501592022344/posts/2387268791697519?substory_index=2387268791697519',
    image: '/images/social-feed/post-2.webp',
    width: 960,
    height: 720,
  },
  {
    id: '286561725389998_2019510518941813',
    platform: 'facebook',
    accountId: '286561725389998',
    accountName: 'Indian-Celina Lakes Recreation Area',
    handle: '@IndianCelinaRecreationArea',
    profileUrl: 'https://www.facebook.com/IndianCelinaRecreationArea',
    caption: 'Recent update from Indian-Celina Lakes Recreation Area.',
    timestamp: '2026-04-10T16:49:30+0000',
    permalink: 'https://www.facebook.com/1770728038396837/posts/2019510518941813?substory_index=2019510518941813',
    image: '/images/social-feed/post-3.webp',
    width: 960,
    height: 720,
  },
  {
    id: '236832203168671_1307141894798565',
    platform: 'facebook',
    accountId: '236832203168671',
    accountName: 'Canal Bridge Campground',
    handle: '@canalbridgecampground',
    profileUrl: 'https://www.facebook.com/canalbridgecampground',
    caption: '“This is your sign to book the camping trip.” www.canalbridgeme.com 2026 camping reservations open now',
    timestamp: '2026-03-15T09:25:23+0000',
    permalink: 'https://www.facebook.com/reel/1488177046236062/',
    image: CANAL_BRIDGE_BEACH_IMAGE,
    fallbackImage: '/images/canal-bridge/beach-1.jpg',
    width: 1080,
    height: 720,
  },
];

function stripEmojis(text: string): string {
  return text
    .replace(new RegExp('(?![©®™])[\\p{Extended_Pictographic}\\p{Emoji_Presentation}\\u200D\\uFE0F\\u20E3]', 'gu'), '')
    .replace(/\uFE0F|\u200D/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function findAccountProfile(
  platform: 'facebook' | 'instagram',
  accountId: string,
  handle: string,
  accountName: string,
): { id: string; profile: AccountProfile } | undefined {
  if (accountId && ACCOUNT_PROFILES[accountId]) {
    return { id: accountId, profile: ACCOUNT_PROFILES[accountId] };
  }
  const h = handle.toLowerCase();
  const n = accountName.toLowerCase();
  for (const [id, profile] of Object.entries(ACCOUNT_PROFILES)) {
    if (profile.platform !== platform) continue;
    if (h && profile.handle.toLowerCase() === h) return { id, profile };
    if (n && profile.accountName.toLowerCase() === n) return { id, profile };
  }
  return undefined;
}

function accountIdFrom(
  item: Record<string, unknown>,
  platform: 'facebook' | 'instagram',
  handle: string,
  accountName: string,
): string {
  const explicit = str(item.accountId);
  if (explicit) return explicit;
  if (platform === 'facebook') {
    const match = str(item.id).match(/^(\d+)_\d+$/);
    if (match) return match[1];
  }
  return findAccountProfile(platform, '', handle, accountName)?.id ?? '';
}

function profileUrlFor(
  platform: 'facebook' | 'instagram',
  accountId: string,
  handle: string,
  accountName: string,
  permalink: string,
): string {
  const matched = findAccountProfile(platform, accountId, handle, accountName);
  if (matched) return matched.profile.profileUrl;
  const bundled = BUNDLED_SOCIAL_POSTS.find(
    (p) => (accountId && p.accountId === accountId) || (handle && p.handle.replace(/^@/, '').toLowerCase() === handle.toLowerCase()),
  );
  if (bundled) return bundled.profileUrl;
  if (handle) {
    return platform === 'instagram'
      ? `https://www.instagram.com/${encodeURIComponent(handle)}/`
      : `https://www.facebook.com/${encodeURIComponent(handle)}`;
  }
  if (platform === 'facebook') {
    const fbPage = permalink.match(/^https:\/\/www\.facebook\.com\/(\d+)\/posts\//);
    if (fbPage) return `https://www.facebook.com/${fbPage[1]}`;
  }
  return 'https://www.facebook.com/canalbridgecampground';
}

function fallbackImageFor(
  platform: 'facebook' | 'instagram',
  accountId: string,
  handle: string,
  accountName: string,
  index: number,
): string {
  const matched = findAccountProfile(platform, accountId, handle, accountName);
  if (matched) return matched.profile.fallbackImage;
  const bundled = BUNDLED_SOCIAL_POSTS.find(
    (p) => (accountId && p.accountId === accountId) || (handle && p.handle.replace(/^@/, '').toLowerCase() === handle.toLowerCase()),
  );
  return (bundled ?? BUNDLED_SOCIAL_POSTS[index % BUNDLED_SOCIAL_POSTS.length]).image;
}

/** Marks captions shared by several cards (cross-posts): the first shows in full, the rest clamp. */
function markRepeatCaptions(posts: SocialFeedPost[]): SocialFeedPost[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    const key = post.caption.toLowerCase();
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const seen = new Set<string>();
  return posts.map((post) => {
    const key = post.caption.toLowerCase();
    if (!key || (counts.get(key) ?? 0) < 2) return post;
    const captionRole: 'first' | 'repeat' = seen.has(key) ? 'repeat' : 'first';
    seen.add(key);
    return { ...post, captionRole };
  });
}

const SOCIAL_FEED_ENDPOINT = 'https://launchwithlimn.com/api/public/social-feed';
export const SOCIAL_FEED_URL = `${SOCIAL_FEED_ENDPOINT}?accounts=${ACCOUNT_IDS.join(',')}&limit=4`;

function itemsOf(data: unknown): Record<string, unknown>[] {
  const list: unknown = Array.isArray(data) ? data : (data as { posts?: unknown } | null)?.posts;
  return Array.isArray(list)
    ? list.filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    : [];
}

function timeOf(item: Record<string, unknown>): number {
  const t = Date.parse(str(item.timestamp ?? item.publishedAt));
  return Number.isNaN(t) ? 0 : t;
}

/** The parks cross-post one caption to every account, so the newest four
 *  items are usually one post four times. Picks the newest post of each
 *  distinct caption, each from a park not already shown (preferring parks
 *  with fewer distinct captions first so parks with older unique posts stay
 *  free for those slots); repeats fill in only when fewer than four distinct
 *  captions exist. */
export function pickDistinctPosts(items: Record<string, unknown>[], max = 4): Record<string, unknown>[] {
  const usable = items
    .filter((item) => str(item.permalink) !== '' && str(item.image ?? item.imageUrl) !== '')
    .sort((a, b) => timeOf(b) - timeOf(a));
  const seenIds = new Set<string>();
  const unique = usable.filter((item) => {
    const id = str(item.permalink);
    if (seenIds.has(id)) return false;
    seenIds.add(id);
    return true;
  });
  const captionKey = (item: Record<string, unknown>) => stripEmojis(str(item.caption ?? item.text)).toLowerCase();
  const parkKey = (item: Record<string, unknown>) => str(item.accountName).toLowerCase();
  const parkCaptions = new Map<string, Set<string>>();
  for (const item of unique) {
    const caption = captionKey(item);
    const park = parkKey(item);
    if (!caption || !park) continue;
    let set = parkCaptions.get(park);
    if (!set) {
      set = new Set<string>();
      parkCaptions.set(park, set);
    }
    set.add(caption);
  }
  const picked: Record<string, unknown>[] = [];
  const usedCaptions = new Set<string>();
  const usedParks = new Set<string>();
  for (const item of unique) {
    if (picked.length >= max) break;
    const caption = captionKey(item);
    if (!caption || usedCaptions.has(caption)) continue;
    const sameCaption = unique.filter((other) => captionKey(other) === caption);
    const unused = sameCaption.filter((other) => !usedParks.has(parkKey(other)));
    let choice = item;
    if (unused.length > 0) {
      choice = unused.reduce((best, candidate) => {
        const bestCount = parkCaptions.get(parkKey(best))?.size ?? Number.MAX_SAFE_INTEGER;
        const candCount = parkCaptions.get(parkKey(candidate))?.size ?? Number.MAX_SAFE_INTEGER;
        return candCount < bestCount ? candidate : best;
      });
    }
    picked.push(choice);
    usedCaptions.add(caption);
    usedParks.add(parkKey(choice));
  }
  return picked;
}

function toPost(item: Record<string, unknown>, i: number): SocialFeedPost {
  const platform: 'facebook' | 'instagram' = item.platform === 'instagram' ? 'instagram' : 'facebook';
  const accountName = str(item.accountName) || 'BA Services';
  const rawHandle = str(item.handle).replace(/^@/, '');
  const accountId = accountIdFrom(item, platform, rawHandle, accountName);
  const permalink = str(item.permalink);
  // A post that is also bundled keeps its hand-picked photo (the Canal Bridge
  // reel's cover is a letterboxed logo frame).
  const curated = BUNDLED_SOCIAL_POSTS.find((p) => p.permalink === permalink);
  if (curated) {
    return { ...curated, caption: stripEmojis(str(item.caption ?? item.text)) || curated.caption };
  }
  const matched = findAccountProfile(platform, accountId, rawHandle, accountName);
  const effectiveHandle = rawHandle || matched?.profile.handle || '';
  return {
    id: String(item.id ?? `live-${i}`),
    platform,
    accountId,
    accountName,
    handle: effectiveHandle ? `@${effectiveHandle}` : '@baserves',
    profileUrl: str(item.profileUrl) || profileUrlFor(platform, accountId, effectiveHandle, accountName, permalink),
    caption: stripEmojis(str(item.caption ?? item.text)),
    timestamp: str(item.timestamp ?? item.publishedAt),
    permalink,
    image: str(item.image ?? item.imageUrl),
    fallbackImage: fallbackImageFor(platform, accountId, effectiveHandle, accountName, i),
    width: platform === 'instagram' ? 1080 : 960,
    height: platform === 'instagram' ? 810 : 720,
  };
}

/** Live feed items arrive as `{ image, caption, timestamp }` (older) or
 *  `{ imageUrl, text, publishedAt }` (current Limn endpoint); both are read. */
export function normalizeSocialFeed(data: unknown): SocialFeedPost[] {
  const items = itemsOf(data);
  const live: SocialFeedPost[] = pickDistinctPosts(items).map(toPost);
  if (live.length === 0) return live;
  // Fewer than four distinct live posts: fill from bundled posts that carry
  // real post text (never the "Recent update from" filler), then repeats.
  const captions = new Set(live.map((p) => p.caption.toLowerCase()));
  const filled = [...live];
  for (const post of BUNDLED_SOCIAL_POSTS) {
    if (filled.length >= 4) break;
    if (post.caption.startsWith('Recent update from') || captions.has(post.caption.toLowerCase())) continue;
    filled.push(post);
    captions.add(post.caption.toLowerCase());
  }
  // Still short: cross-posts of a shown caption from other parks (clamped by markRepeatCaptions).
  const shown = new Set(filled.map((p) => p.permalink));
  const parks = new Set(filled.map((p) => p.accountName.toLowerCase()));
  for (const item of items.slice().sort((a, b) => timeOf(b) - timeOf(a))) {
    if (filled.length >= 4) break;
    const post = toPost(item, filled.length);
    if (!post.caption || !post.image || !post.permalink || shown.has(post.permalink) || parks.has(post.accountName.toLowerCase())) continue;
    filled.push(post);
    shown.add(post.permalink);
    parks.add(post.accountName.toLowerCase());
  }
  return markRepeatCaptions(filled);
}

async function fetchFeed(url: string, signal: AbortSignal): Promise<Record<string, unknown>[]> {
  const res = await fetch(url, { next: { revalidate: 1800 }, signal });
  if (!res.ok) throw new Error(`social feed ${res.status}`);
  return itemsOf(await res.json());
}

/** The endpoint returns at most six posts per call, newest first, and every
 *  park cross-posts, so the combined call is one caption six times. Three
 *  single-account calls (Canal Bridge, Yankee Springs, Tipsaw) add earlier
 *  distinct posts across different parks. Four parallel calls, one 3s budget;
 *  bundled if none answer. */
const TIMELINE_ACCOUNTS = ['236832203168671', '17841473178047392', '2328351563864708'];

export async function getSocialFeed(endpoint: string = SOCIAL_FEED_ENDPOINT): Promise<SocialFeedPost[]> {
  try {
    const signal = AbortSignal.timeout(3000);
    const urls = [
      `${endpoint}?accounts=${ACCOUNT_IDS.join(',')}&limit=4`,
      ...TIMELINE_ACCOUNTS.map((id) => `${endpoint}?accounts=${id}&limit=4`),
    ];
    const results = await Promise.allSettled(urls.map((url) => fetchFeed(url, signal)));
    const items = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
    const normalized = normalizeSocialFeed(items);
    return normalized.length > 0 ? normalized : BUNDLED_SOCIAL_POSTS;
  } catch {
    return BUNDLED_SOCIAL_POSTS;
  }
}
