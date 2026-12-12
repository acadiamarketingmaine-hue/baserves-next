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

const ACCOUNT_IDS = [
  '236832203168671',
  '614241355098396',
  '17841473265673317',
  '286561725389998',
  '384944394893894',
  '2328351563864708',
  '620287621157167',
  '17841473180237435',
  '518902701316351',
  '17841473178047392',
];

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
    image: '/images/canal-bridge/beach-1.jpg',
    width: 2048,
    height: 1365,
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

function profileUrlFor(platform: 'facebook' | 'instagram', accountId: string, handle: string): string {
  const bundled = BUNDLED_SOCIAL_POSTS.find(
    (p) => (accountId && p.accountId === accountId) || (handle && p.handle.replace(/^@/, '').toLowerCase() === handle.toLowerCase()),
  );
  if (bundled) return bundled.profileUrl;
  if (handle) {
    return platform === 'instagram'
      ? `https://www.instagram.com/${encodeURIComponent(handle)}/`
      : `https://www.facebook.com/${encodeURIComponent(handle)}`;
  }
  return 'https://www.facebook.com/canalbridgecampground';
}

function fallbackImageFor(accountId: string, handle: string, index: number): string {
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
 *  distinct caption, each from a park not already shown; repeats fill in
 *  only when there are fewer than four distinct captions. */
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
  const picked: Record<string, unknown>[] = [];
  const usedCaptions = new Set<string>();
  const usedParks = new Set<string>();
  for (const item of unique) {
    if (picked.length >= max) break;
    const caption = captionKey(item);
    if (!caption || usedCaptions.has(caption)) continue;
    const sameCaption = unique.filter((other) => captionKey(other) === caption);
    const choice = sameCaption.find((other) => !usedParks.has(parkKey(other))) ?? item;
    picked.push(choice);
    usedCaptions.add(caption);
    usedParks.add(parkKey(choice));
  }
  return picked;
}

function toPost(item: Record<string, unknown>, i: number): SocialFeedPost {
  const platform: 'facebook' | 'instagram' = item.platform === 'instagram' ? 'instagram' : 'facebook';
  const accountId = str(item.accountId);
  const rawHandle = str(item.handle).replace(/^@/, '');
  // A post that is also bundled keeps its hand-picked photo (the Canal Bridge
  // reel's cover is a letterboxed logo frame).
  const curated = BUNDLED_SOCIAL_POSTS.find((p) => p.permalink === str(item.permalink));
  if (curated) {
    return { ...curated, caption: stripEmojis(str(item.caption ?? item.text)) || curated.caption };
  }
  return {
    id: String(item.id ?? `live-${i}`),
    platform,
    accountId,
    accountName: str(item.accountName) || 'BA Services',
    handle: rawHandle ? `@${rawHandle}` : '@baserves',
    profileUrl: str(item.profileUrl) || profileUrlFor(platform, accountId, rawHandle),
    caption: stripEmojis(str(item.caption ?? item.text)),
    timestamp: str(item.timestamp ?? item.publishedAt),
    permalink: str(item.permalink),
    image: str(item.image ?? item.imageUrl),
    fallbackImage: fallbackImageFor(accountId, rawHandle, i),
    width: 960,
    height: 720,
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
 *  park cross-posts, so the combined call is one caption six times. Two
 *  single-account calls (Canal Bridge, Yankee Springs) add each account's
 *  earlier posts. Three parallel calls, one 3s budget; bundled if none answer. */
const TIMELINE_ACCOUNTS = ['236832203168671', '518902701316351'];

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
