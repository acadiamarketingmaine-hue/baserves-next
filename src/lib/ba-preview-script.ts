/**
 * Preview switch for the BA Services collection design (the parent-level
 * header, utility row, collection band and footer).
 *
 * The live default is the current design for every visitor. Opening any page
 * with `?v=2` turns the new design on for that browser (a `ba_v=2` cookie, 30
 * days); `?v=1` turns it off again. Requests that carry the switch are served
 * with `X-Robots-Tag: noindex` (see next.config.js) and the switch never
 * appears in the sitemap or in any canonical URL.
 *
 * The page HTML is static and identical for everyone; this inline script only
 * marks <html data-ba-v2="1"> when the switch is on, and the components read
 * that mark after hydration (src/lib/ba-preview.ts), so nothing about the
 * default page changes.
 *
 * While the preview is on it also keeps <html data-ba-scrolled="1"> in step
 * with the scroll position, so the collection header can sit on the hero
 * photo at the top of a page and turn solid once the page moves, with no
 * flash before hydration (see globals.css).
 */
export const BA_V2_PREPAINT = `(function(){try{var q=new URLSearchParams(location.search).get('v');if(q==='2'){document.cookie='ba_v=2; path=/; max-age=2592000; samesite=lax'}else if(q==='1'){document.cookie='ba_v=; path=/; max-age=0; samesite=lax'}if(q!=='1'&&/(?:^|; )ba_v=2(?:;|$)/.test(document.cookie)){var d=document.documentElement;d.setAttribute('data-ba-v2','1');var s=function(){if(window.scrollY>24){d.setAttribute('data-ba-scrolled','1')}else{d.removeAttribute('data-ba-scrolled')}};window.addEventListener('scroll',s,{passive:true});s()}}catch(e){}})()`
