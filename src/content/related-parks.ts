export interface RelatedParkRef {
  slug: string
  href: string
}

export interface StateHubRef {
  code: string
  name: string
  href: string
}

/**
 * State hub links for park & recreation area pages: every park links back to
 * its own state hub at /states/<state> (or /states where the state has no hub).
 */
export const PARK_STATE_HUB: Record<string, StateHubRef> = {
  'hardin-ridge-recreation-area': { code: 'IN', name: 'Indiana', href: '/states/indiana' },
  'tipsaw-lake-recreation-area': { code: 'IN', name: 'Indiana', href: '/states/indiana' },
  'indian-celina-lakes-recreation-area': { code: 'IN', name: 'Indiana', href: '/states/indiana' },
  'hoosier-national-forest': { code: 'IN', name: 'Indiana', href: '/states/indiana' },
  'yankee-springs-recreation-area': { code: 'MI', name: 'Michigan', href: '/states/michigan' },
  'long-lake-outdoor-center': { code: 'MI', name: 'Michigan', href: '/states/michigan' },
  'chief-noonday-outdoor-center': { code: 'MI', name: 'Michigan', href: '/states/michigan' },
  'burlingame-state-park': { code: 'RI', name: 'Rhode Island', href: '/states/rhode-island' },
  'canal-bridge': { code: 'ME', name: 'Maine', href: '/states/maine' },
  'clear-creek-recreation-area': { code: 'AL', name: 'Alabama', href: '/states/alabama' },
  'corinth-recreation-area': { code: 'AL', name: 'Alabama', href: '/states/alabama' },
  'bankhead-national-forest': { code: 'AL', name: 'Alabama', href: '/states/alabama' },
  'meramec-state-park': { code: 'MO', name: 'Missouri', href: '/states/missouri' },
  'washington-state-park': { code: 'MO', name: 'Missouri', href: '/states/missouri' },
  'monongahela-national-forest': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'big-bend-campground': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'gatewood-group-campground': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'jess-judy-group-campground': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'seneca-shadows-campground': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'spruce-knob-lake-campground': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'stuart-recreation-area': { code: 'WV', name: 'West Virginia', href: '/states/west-virginia' },
  'white-rock-mountain': { code: 'AR', name: 'Arkansas', href: '/states' },
}

/**
 * Curated nearby-park & related-recreation cross-links for Lakeside detail pages.
 * Every slug resolves via `getPropertyContent(slug)` so photos, names, and
 * location lines stay 100% synced with the property's canonical content.
 */
export const RELATED_PARKS: Record<string, RelatedParkRef[]> = {
  'hardin-ridge-recreation-area': [
    { slug: 'tipsaw-lake-recreation-area', href: '/tipsaw-lake-recreation-area' },
    { slug: 'indian-celina-lakes-recreation-area', href: '/indian-celina-lakes-recreation-area' },
    { slug: 'hoosier-national-forest', href: '/hoosier-national-forest' },
  ],
  'tipsaw-lake-recreation-area': [
    { slug: 'hardin-ridge-recreation-area', href: '/hardin-ridge-recreation-area' },
    { slug: 'indian-celina-lakes-recreation-area', href: '/indian-celina-lakes-recreation-area' },
    { slug: 'hoosier-national-forest', href: '/hoosier-national-forest' },
  ],
  'indian-celina-lakes-recreation-area': [
    { slug: 'hardin-ridge-recreation-area', href: '/hardin-ridge-recreation-area' },
    { slug: 'tipsaw-lake-recreation-area', href: '/tipsaw-lake-recreation-area' },
    { slug: 'hoosier-national-forest', href: '/hoosier-national-forest' },
  ],
  'yankee-springs-recreation-area': [
    { slug: 'long-lake-outdoor-center', href: '/long-lake-outdoor-center' },
    { slug: 'burlingame-state-park', href: '/experiences/burlingame-state-park' },
    { slug: 'canal-bridge', href: '/experiences/canal-bridge' },
  ],
  'long-lake-outdoor-center': [
    { slug: 'yankee-springs-recreation-area', href: '/yankee-springs-recreation-area' },
    { slug: 'burlingame-state-park', href: '/experiences/burlingame-state-park' },
    { slug: 'canal-bridge', href: '/experiences/canal-bridge' },
  ],
  'burlingame-state-park': [
    { slug: 'canal-bridge', href: '/experiences/canal-bridge' },
    { slug: 'yankee-springs-recreation-area', href: '/yankee-springs-recreation-area' },
    { slug: 'meramec-state-park', href: '/experiences/meramec-state-park' },
  ],
  'canal-bridge': [
    { slug: 'burlingame-state-park', href: '/experiences/burlingame-state-park' },
    { slug: 'long-lake-outdoor-center', href: '/long-lake-outdoor-center' },
    { slug: 'meramec-state-park', href: '/experiences/meramec-state-park' },
  ],
  'clear-creek-recreation-area': [
    { slug: 'corinth-recreation-area', href: '/experiences/corinth-recreation-area' },
    { slug: 'bankhead-national-forest', href: '/bankhead-national-forest' },
    { slug: 'white-rock-mountain', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
  ],
  'corinth-recreation-area': [
    { slug: 'clear-creek-recreation-area', href: '/experiences/clear-creek-recreation-area' },
    { slug: 'bankhead-national-forest', href: '/bankhead-national-forest' },
    { slug: 'white-rock-mountain', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
  ],
  'meramec-state-park': [
    { slug: 'washington-state-park', href: '/washington-state-park' },
    { slug: 'white-rock-mountain', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
    { slug: 'hardin-ridge-recreation-area', href: '/hardin-ridge-recreation-area' },
  ],
  'washington-state-park': [
    { slug: 'meramec-state-park', href: '/experiences/meramec-state-park' },
    { slug: 'white-rock-mountain', href: '/ozark-st.francis-national-forest/white-rock-mountain' },
    { slug: 'tipsaw-lake-recreation-area', href: '/tipsaw-lake-recreation-area' },
  ],
  'white-rock-mountain': [
    { slug: 'meramec-state-park', href: '/experiences/meramec-state-park' },
    { slug: 'washington-state-park', href: '/washington-state-park' },
    { slug: 'clear-creek-recreation-area', href: '/experiences/clear-creek-recreation-area' },
  ],
}
