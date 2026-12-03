'use client'

// Every picture in public/ is hosted on Cloudflare Images under "baserves/<path>",
// so Cloudflare resizes and caches it at its edge and the Fly machine never does.
const DELIVERY = 'https://imagedelivery.net/guGnKFPGmNyl83A0zoJbdQ/baserves'

export default function cloudflareImageLoader({ src, width, quality }) {
    // Inline data, blobs, SVGs and AVIFs are not on Cloudflare Images: send them untouched.
    if (src.startsWith('data:') || src.startsWith('blob:') || /\.(svg|avif)($|\?)/i.test(src)) return src

    // Pictures on another host stay on that host. Sanity's CDN resizes its own.
    if (/^https?:\/\//i.test(src)) {
        if (src.includes('cdn.sanity.io')) {
            return `${src}${src.includes('?') ? '&' : '?'}w=${width}&q=${quality || 75}&auto=format&fit=max`
        }
        return src
    }

    // Build-time imports (/_next/static/...) are not in public/, so they are not uploaded.
    if (src.startsWith('/_next/')) return src

    // `next dev` reads straight from public/.
    if (process.env.NODE_ENV === 'development') return `${src}?w=${width}`

    // Flexible variant: Cloudflare never enlarges (fit=scale-down) and the
    // browser still picks the srcset candidate. The variant string is also
    // the cache key (48h TTL), so a changed dpr/width is a fresh edge URL.
    // format=auto lets the edge serve WebP/AVIF wherever the plan negotiates it.
    const path = src.split('?')[0].replace(/^\//, '')
    // 40px list thumbnails (w=80, 2x retina) carry no extra dpr.
    if (width === 80) return `${DELIVERY}/${path}/w=${width}%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    // Listing and state cards render about 400 CSS px. On a 2x screen the
    // browser picks the 828 slot, and dpr=1 left that bitmap at 828px, short
    // of 2x. Card-sized slots ask for at least w=1200 and dpr=2. Icons stay
    // on the width Next asked for. fit=scale-down still will not enlarge a
    // small original.
    const slot = width >= 384 ? Math.max(width, 1200) : width
    const dpr = width >= 384 ? 2 : 1
    return `${DELIVERY}/${path}/w=${slot}%2Cq=${quality || 75}%2Cfit=scale-down%2Cdpr=${dpr}%2Cformat=auto`
}
