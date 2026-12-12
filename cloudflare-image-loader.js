'use client'

// Every picture in public/ is hosted on Cloudflare Images under "baserves/<path>",
// so Cloudflare resizes and caches it at its edge and the Fly machine never does.
const DELIVERY = 'https://imagedelivery.net/guGnKFPGmNyl83A0zoJbdQ/baserves'

// Masters with something baked into an edge of the frame. Cloudflare trims
// these source pixels (top;right;bottom;left) before resizing, so every card,
// grid, hero and modal that uses the photo shows the clean frame.
// corinth-boat-ramp: a white car hood fills the bottom-right corner (bottom 46
// of 1365 rows in the 2048 master; the 2880 hero rendition scales it by 1.406).
const TRIM = {
    'images/corinth-boat-ramp.jpg': '0%3B0%3B72%3B0',
    'images/corinth-boat-ramp-hero.jpg': '0%3B0%3B101%3B0',
}

export default function cloudflareImageLoader(args) {
    const url = buildUrl(args)
    if (!url.startsWith(DELIVERY + '/')) return url
    const path = url.slice(DELIVERY.length + 1).split('/w=')[0]
    const trim = TRIM[path]
    return trim ? `${url}%2Ctrim=${trim}` : url
}

function buildUrl({ src, width, quality }) {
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

    // A fill image whose `sizes` exceeds every configured device size can make
    // Next call the custom loader without a width. Keep the generated Cloudflare
    // URL valid and request the largest source rendition available.
    const pixelWidth = Number.isFinite(width) ? width : 2048

    // `next dev` reads straight from public/.
    if (process.env.NODE_ENV === 'development') return `${src}?w=${pixelWidth}`

    // Flexible variant: Cloudflare never enlarges (fit=scale-down). The
    // variant string is the cache key. format=auto lets the edge serve
    // WebP/AVIF wherever the plan negotiates it.
    const path = src.split('?')[0].replace(/^\//, '')
    // Campgrounds hero. sizes=130vw drops every srcset candidate (640 * 1.3
    // is past the largest device size), so Next calls this with width
    // undefined and the fallback stamps dpr=1. The file is a lanczos
    // rendition of the 2048 corinth-boat-ramp master at 2880, which covers
    // a 1440 CSS slot at 2x. Never ask Cloudflare to enlarge the 2048 decode.
    if (path === 'images/corinth-boat-ramp-hero.jpg') {
        return `${DELIVERY}/${path}/w=2880%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    }
    // /experiences hero. Downscaled 2:1 from the 6000x4000 Drive original
    // (Burlingame1.jpg) to 3000x2000 so the 1449 CSS slot gets >=2900 real
    // pixels with no w=undefined and no dpr=1.
    if (path === 'images/Burlingame1-hero.jpg') {
        return `${DELIVERY}/${path}/w=3000%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    }
    // /services and /pricing full-bleed heroes (1440 CSS px on desktop).
    // Downscaled from 4500x3000 (Indian-Celina boat launch) and 6000x4000
    // (Drive Cabin 2-1.JPG) originals to 3000x2000 so desktop >= 1.5x (2160px).
    if (path === 'images/services-hero.jpg' || path === 'images/meramec-state-park/cabin-2-hero.jpg') {
        return `${DELIVERY}/${path}/w=3000%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    }
    // 40px list thumbnails (w=80, 2x retina) carry no extra dpr.
    if (pixelWidth === 80) return `${DELIVERY}/${path}/w=${pixelWidth}%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    // Listing cards render about 400 CSS px. srcset stops at 750 (deviceSizes),
    // which is the slot a retina screen selects, but that slot's URL is the
    // 2048px original. An 828px file in a matching slot made the measured
    // naturalWidth collapse to the sizes length. Icons stay on the width Next
    // asked for. fit=scale-down still will not enlarge a master under 800px.
    // 1080 and 1200 are real renditions: a 3x phone (390 CSS px) asking for
    // ~1,100px gets that, not the 2048 original (2-2.6s per photo on a phone).
    if (pixelWidth === 1080 || pixelWidth === 1200) {
        return `${DELIVERY}/${path}/w=${pixelWidth}%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    }
    if (pixelWidth >= 640) {
        return `${DELIVERY}/${path}/w=2048%2Cq=${quality || 75}%2Cfit=scale-down%2Cformat=auto`
    }
    return `${DELIVERY}/${path}/w=${pixelWidth}%2Cq=${quality || 75}%2Cfit=scale-down%2Cdpr=1%2Cformat=auto`
}
