/**
 * Design switch for baserves.com.
 *
 * The collection design (parent header, utility row, collection band and
 * footer) is the live default for every visitor (John, Dec 9 2026: "make the
 * v2 versions live now"). The server sends <html data-ba-v2="1"> and renders
 * the collection header and footer, so the page is complete without scripts.
 *
 * Opening any page with `?v=1` shows the previous design in that browser (a
 * `ba_v=1` cookie, 30 days); `?v=2` returns to the live design. Requests that
 * ask for the previous design are served `X-Robots-Tag: noindex` (see
 * next.config.js), and the switch never appears in the sitemap or in any
 * canonical URL.
 *
 * This inline script runs before paint. For a browser that asked for the
 * previous design it removes the mark from <html>; the components read the
 * mark (src/lib/ba-preview.ts) and swap after hydration. Otherwise it keeps
 * <html data-ba-scrolled="1"> in step with the scroll position, so the header
 * can sit on the hero photo at the top of a page and turn solid once the page
 * moves, with no flash (see globals.css).
 */
export const BA_V2_PREPAINT = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get('v');if(q==='1'){document.cookie='ba_v=1; path=/; max-age=2592000; samesite=lax'}else if(q==='2'){document.cookie='ba_v=; path=/; max-age=0; samesite=lax'}if(q==='1'||(q!=='2'&&/(?:^|; )ba_v=1(?:;|$)/.test(document.cookie))){d.removeAttribute('data-ba-v2');return}d.setAttribute('data-ba-v2','1');var s=function(){if(window.scrollY>24){d.setAttribute('data-ba-scrolled','1')}else{d.removeAttribute('data-ba-scrolled')}};window.addEventListener('scroll',s,{passive:true});s()}catch(e){}})()`
