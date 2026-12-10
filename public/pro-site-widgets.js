/* Reader Assist + sleek cookie consent. ONE engine for every site (engine v3, Dec 10 2026).
   Static sites load this file with a <script> tag; React/Next sites load the very same file
   through the thin ProSiteWidgets.tsx loader. Canonical copy: ~/.config/army-site-widgets/.
   Every control measures the page it is on instead of guessing from tag names:
   - Text Size scales each text element from its own computed size (px, clamp(), vw all work).
   - High Contrast marks the surfaces the page really paints, then checks the result and repairs
     any text still under 7:1 (WCAG AAA) with an inline fix.
   - Pause Motion ends CSS animation, pauses video, SVG animation and known carousels, freezes GIFs.
   - Read Page Aloud reads every visible text block in order, in short chunks. */
(function () {
  if (window.__proSiteWidgetsLoaded) return;
  window.__proSiteWidgetsLoaded = true;
  var VERSION = '3.0.2';

  /* Pause Motion also has to stop content that swaps itself on a timer (review rotators, hero
     slideshows). Those run on the page's own setInterval/setTimeout, so slow timers (2.5s+) are
     routed through a gate: while Pause Motion is on they wait, and carry on when it is turned off.
     ProSiteWidgets.tsx installs the same gate at module load so it is in place before React mounts. */
  (function () {
    if (window.__pswTimers) return;
    var st = window.__pswTimers = { paused: false, held: {}, n: 0 };
    try { st.paused = !!JSON.parse(localStorage.getItem('pro_reader_assist_v1') || '{}').pauseMotion; } catch (e) {}
    var oSI = window.setInterval, oST = window.setTimeout, oCT = window.clearTimeout;
    window.setInterval = function (fn, ms) {
      if (typeof fn !== 'function' || !(ms >= 2500)) return oSI.apply(window, arguments);
      var args = Array.prototype.slice.call(arguments, 2);
      return oSI.call(window, function () { if (st.paused) return; fn.apply(window, args); }, ms);
    };
    window.setTimeout = function (fn, ms) {
      if (typeof fn !== 'function' || !(ms >= 2500)) return oST.apply(window, arguments);
      var args = Array.prototype.slice.call(arguments, 2);
      var id = oST.call(window, function () {
        if (st.paused) { st.held[id] = function () { fn.apply(window, args); }; st.n++; return; }
        fn.apply(window, args);
      }, ms);
      return id;
    };
    window.clearTimeout = function (id) { if (st.held[id]) { delete st.held[id]; st.n--; } return oCT.apply(window, arguments); };
    st.set = function (on) {
      st.paused = !!on;
      if (on || !st.n) return;
      var run = st.held; st.held = {}; st.n = 0;
      for (var k in run) { try { run[k](); } catch (e) {} }
    };
  })();

  var script = document.currentScript;
  var cfg = (script && script.dataset) || {};
  var accent = cfg.accent || '#111827';
  var privacyHref = cfg.privacy || '/privacy';
  var mobileBottomOffset = parseInt(cfg.mobileBottom || '76', 10);
  var position = cfg.position === 'right' ? 'right' : 'left';
  // React/Next sites: ProSiteWidgets.tsx keeps its own cookie bar and button styling and gives
  // the engine an element to mount into (data-host). Static sites: the engine draws everything.
  var hostMode = !!cfg.host;
  var enableCookieConsent = !hostMode && cfg.cookie !== 'false';

  var A11Y_KEY = 'pro_reader_assist_v1';
  var CONSENT_KEY = 'pro_cookie_consent_v1';

  function blankPrefs() { return { scale: 0, readableFont: false, highContrast: false, highlightLinks: false, readingGuide: false, pauseMotion: false }; }
  var prefs = blankPrefs();
  try { var saved = localStorage.getItem(A11Y_KEY); if (saved) prefs = Object.assign(prefs, JSON.parse(saved)); } catch (e) {}
  if (prefs.scale !== 1 && prefs.scale !== 2) prefs.scale = 0;

  var open = false;
  var speaking = 'idle';
  var guideY = 280;
  var customize = false;
  var analyticsOk = true;
  var marketingOk = true;
  var showConsent = false;

  var root = document.documentElement;
  var speechSupported = ('speechSynthesis' in window) && typeof window.SpeechSynthesisUtterance === 'function';
  var isMac = /Mac|iPhone|iPad|iPod/i.test((navigator.platform || '') + ' ' + (navigator.userAgent || ''));
  var SHORTCUT = isMac ? 'Option+A' : 'Alt+A';

  var HC_BG = '#0a0e17', HC_FG = '#ffffff', HC_LINK = '#fde047', HC_BTN_BG = '#fde047', HC_BTN_FG = '#0a0e17';
  var NOT_UI = ':not([data-pro-widgets]):not([data-pro-widgets] *):not([data-pro-cookie]):not([data-pro-cookie] *):not([data-psw-guide])';
  var BTN_SEL = 'button,[role="button"],input[type="submit"],input[type="button"],input[type="reset"]';
  var BTN_IS = ':is(' + BTN_SEL + '):not(.psw-ui)' + NOT_UI;
  var FIELD_IS = ':is(input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="image"]):not([type="file"]),textarea,select)' + NOT_UI;
  var C = 'html.pro-a11y-contrast ';

  var style = document.createElement('style');
  style.setAttribute('data-psw-style', VERSION);
  style.textContent = [
    /* text size */
    'html[data-pro-scale="1"],html[data-pro-scale="2"],html[data-pro-scale="1"] body,html[data-pro-scale="2"] body{overflow-x:clip !important}',
    'html[data-pro-scale="1"] body,html[data-pro-scale="2"] body{overflow-wrap:break-word}',
    // a form field's built-in width grows with its text size and would push its column off a phone screen
    'html[data-pro-scale="1"] :is(input,textarea,select),html[data-pro-scale="2"] :is(input,textarea,select){max-width:100% !important}',
    'html.psw-measuring *,html.psw-measuring *::before,html.psw-measuring *::after{transition:none !important}',
    /* readable font (wider letter spacing can nudge a no-wrap row a few px past the edge) */
    'html.pro-a11y-readable,html.pro-a11y-readable body{overflow-x:clip !important}',
    'html.pro-a11y-readable body,html.pro-a11y-readable :is(h1,h2,h3,h4,h5,h6,p,li,a,span,div,button,label,input,textarea,select,td,th,blockquote,figcaption,dt,dd,summary,cite,small,strong,em,b,i,time,address):not([data-pro-widgets]):not([data-pro-widgets] *):not([data-pro-cookie]):not([data-pro-cookie] *):not(svg):not(svg *):not([class*="fa-"]):not([class*="icon"]){font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif !important;font-style:normal !important;letter-spacing:.025em !important;word-spacing:.08em !important}',
    'html.pro-a11y-readable :is(p,li,blockquote,dd,figcaption,td,th):not([data-pro-widgets] *):not([data-pro-cookie] *){line-height:1.72 !important}',
    'html.pro-a11y-readable :is(h1,h2,h3,h4,h5,h6):not([data-pro-widgets] *):not([data-pro-cookie] *){line-height:1.25 !important}',
    /* high contrast: text first, surfaces are marked by script (data-psw-hc) from what the page really paints */
    C + ',' + C + 'body{background-color:' + HC_BG + ' !important;background-image:none !important;color:' + HC_FG + ' !important}',
    C + 'body::before,' + C + 'body::after{background-image:none !important;background-color:transparent !important}',
    C + 'body :where(*):where(:not(img,picture,video,canvas,iframe,embed,object))' + NOT_UI + '{color:' + HC_FG + ' !important;-webkit-text-fill-color:currentColor !important;text-shadow:none !important;border-color:rgba(255,255,255,.6) !important;mix-blend-mode:normal !important;caret-color:' + HC_FG + ' !important}',
    C + '[data-psw-hc]{background-color:' + HC_BG + ' !important;background-image:none !important;-webkit-background-clip:border-box !important;background-clip:border-box !important}',
    C + 'a[href]' + NOT_UI + ',' + C + 'a[href]' + NOT_UI + ' :where(*){color:' + HC_LINK + ' !important;text-decoration:underline !important;text-decoration-thickness:2px !important;text-underline-offset:3px !important}',
    C + BTN_IS + '{background-color:' + HC_BTN_BG + ' !important;background-image:none !important;color:' + HC_BTN_FG + ' !important;outline:2px solid #ffffff !important;outline-offset:-2px !important;font-weight:700 !important;text-decoration:none !important}',
    C + BTN_IS + ' :where(*){color:' + HC_BTN_FG + ' !important;text-decoration:none !important}',
    C + BTN_IS + ' [data-psw-hc]{background-color:transparent !important}',
    C + FIELD_IS + '{background-color:#111827 !important;background-image:none !important;color:' + HC_FG + ' !important;-webkit-text-fill-color:' + HC_FG + ' !important;border-color:#ffffff !important;outline:1px solid #ffffff !important}',
    C + FIELD_IS + '::placeholder{color:#d1d5db !important;-webkit-text-fill-color:#d1d5db !important;opacity:1 !important}',
    C + 'option{background-color:#111827 !important;color:' + HC_FG + ' !important}',
    C + ':is(input[type="checkbox"],input[type="radio"],input[type="range"],progress)' + NOT_UI + '{accent-color:' + HC_LINK + ' !important}',
    C + '[data-psw-hc-bar]::before,' + C + '[data-psw-hc-bar]::after{background-color:currentColor !important}',
    C + ':focus-visible' + NOT_UI + '{outline:3px solid ' + HC_LINK + ' !important;outline-offset:2px !important}',
    C + '[data-psw-reading="true"]{background-color:#1f2937 !important}',
    /* highlight links */
    'html.pro-a11y-links :is(a[href],button:not(.psw-ui)):not([data-pro-widgets] *):not([data-pro-cookie] *){text-decoration:underline !important;text-decoration-thickness:2.5px !important;text-underline-offset:3px !important;outline:2px solid #facc15 !important;outline-offset:2px !important;box-shadow:0 0 0 4px rgba(15,23,42,.92) !important;border-radius:3px}',
    /* pause motion: animations jump to their end state instead of freezing half way */
    'html.pro-a11y-pause *,html.pro-a11y-pause *::before,html.pro-a11y-pause *::after{animation-duration:.001ms !important;animation-delay:0s !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;transition-delay:0s !important;scroll-behavior:auto !important}',
    'html.pro-a11y-pause :is(.reveal,[data-reveal],[class*="reveal"],[data-aos]){opacity:1 !important;transform:none !important}',
    /* read aloud */
    '[data-psw-reading="true"]{background-color:rgba(250,204,21,.22) !important;outline:2px solid #facc15 !important;outline-offset:4px !important;border-radius:4px}',
    /* widget chrome */
    '[data-psw-engine] .psw-trigger:focus-visible{outline:3px solid #ffffff;outline-offset:2px;box-shadow:0 0 0 7px #0f172a}',
    '[data-psw-engine] .psw-trigger::after{content:"";position:absolute;top:var(--psw-hit-t,0px);bottom:var(--psw-hit-b,0px);left:var(--psw-hit-l,0px);right:var(--psw-hit-r,0px)}',
    '.psw-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
    '[data-psw-engine] .psw-panel{box-sizing:border-box;font-size:calc(14px * var(--psw-zoom,1));line-height:1.35;width:min(24em,calc(100vw - 24px));max-height:calc(100vh - 96px);overflow-y:auto;overscroll-behavior:contain;background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,.28);border-radius:16px;padding:1.1em;box-shadow:0 20px 48px rgba(0,0,0,.38);text-align:left;letter-spacing:normal;text-transform:none}',
    '[data-psw-engine] .psw-panel *{box-sizing:border-box}',
    '[data-psw-engine] .psw-title{font-size:1.1em;font-weight:700;color:#ffffff}',
    '[data-psw-engine] .psw-hint{font-size:.86em;color:#cbd5e1;margin-top:.15em}',
    '[data-psw-engine] .psw-grid{display:grid;grid-template-columns:1fr 1fr;gap:.6em;margin-top:.85em}',
    '[data-psw-engine] .psw-tile{background:#1e293b;border:1px solid rgba(255,255,255,.3);color:#f1f5f9;border-radius:10px;padding:.7em;font-family:inherit;font-size:.95em;line-height:1.25;font-weight:600;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:.3em;min-height:4.1em;justify-content:space-between;letter-spacing:normal;text-transform:none;margin:0}',
    '[data-psw-engine] .psw-sub{display:flex;justify-content:space-between;gap:.5em;font-size:.88em;font-weight:600;color:#cbd5e1}',
    '[data-psw-engine] .psw-tile[aria-pressed="true"]{background:#ffffff;border-color:#ffffff;color:#0f172a}',
    '[data-psw-engine] .psw-tile[aria-pressed="true"] .psw-sub{color:#0f172a}',
    '[data-psw-engine] .psw-panel .psw-ui:focus-visible{outline:3px solid #fde047;outline-offset:2px}',
    '[data-psw-engine] .psw-panel .psw-btn-primary{background:#fde047;color:#0f172a;font-size:1em;font-weight:700;min-height:2.9em;padding:.6em 1em;border-radius:10px;letter-spacing:normal;text-transform:none}',
    '[data-psw-engine] .psw-panel .psw-btn-ghost{background:#1e293b;color:#f8fafc;border:1px solid rgba(255,255,255,.3);font-family:inherit;font-size:.9em;font-weight:600;min-height:2.6em;padding:.4em .8em;border-radius:10px;letter-spacing:normal;text-transform:none}'
  ].concat(hostMode ? [] : [
    '.psw-trigger-wrap{position:fixed;z-index:9990;bottom:20px;' + (position === 'left' ? 'left:18px;' : 'right:18px;') + 'font-family:var(--psw-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif)}',
    '@media (max-width:767px){.psw-trigger-wrap{bottom:' + mobileBottomOffset + 'px;' + (position === 'left' ? 'left:12px;' : 'right:12px;') + '}}',
    '.psw-trigger{width:44px;height:44px;border-radius:9999px;border:1px solid var(--psw-border,rgba(255,255,255,.22));background:var(--psw-trigger-bg,rgba(15,23,42,.9));backdrop-filter:blur(10px);color:var(--psw-trigger-text,#fff);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.22);transition:transform .16s ease,background .16s ease;position:relative;padding:0}',
    '@media (hover:hover) and (pointer:fine){.psw-trigger:hover{transform:translateY(-1px);background:var(--psw-accent,#111827)}}',
    '.psw-trigger:focus-visible{outline:3px solid #ffffff;outline-offset:2px;box-shadow:0 0 0 7px #0f172a}',
    '.psw-badge{position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;border-radius:9999px;background:var(--psw-accent,#2563eb);color:var(--psw-on-accent,#fff);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #0f172a}',
    '.psw-cookie{position:fixed;z-index:9989;bottom:16px;right:88px;left:auto;max-width:440px;width:calc(100vw - 104px);background:var(--psw-surface,rgba(15,23,42,.95));backdrop-filter:blur(16px);color:var(--psw-text,#f1f5f9);border:1px solid var(--psw-border,rgba(255,255,255,.14));border-radius:var(--psw-radius,14px);padding:14px 16px;box-shadow:var(--psw-shadow,0 16px 40px rgba(0,0,0,.3));font-family:var(--psw-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);font-size:13px;line-height:1.45}',
    '@media (max-width:767px){.psw-cookie{left:12px;right:12px;width:auto;max-width:none;bottom:max(' + mobileBottomOffset + 'px,12px)}html.psw-cookie-open .psw-trigger-wrap{bottom:calc(max(' + mobileBottomOffset + 'px,12px) + var(--psw-cookie-h,150px) + 10px);left:auto;right:12px}html.psw-cookie-open .psw-panel{left:auto;right:0}}',
    '.psw-btn-primary{background:var(--psw-accent,#2563eb);color:var(--psw-on-accent,#fff);border:none;border-radius:var(--psw-btn-radius,8px);padding:8px 14px;font-family:inherit;font-size:var(--psw-btn-size,12.5px);font-weight:600;letter-spacing:var(--psw-btn-tracking,normal);text-transform:var(--psw-btn-case,none);cursor:pointer;min-height:36px}',
    '.psw-btn-ghost{background:rgba(255,255,255,.08);color:#e2e8f0;border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:500;cursor:pointer;min-height:36px}',
    '.psw-cookie .psw-btn-ghost{background:var(--psw-ghost-bg,rgba(255,255,255,.08));color:var(--psw-ghost-text,#e2e8f0);border-color:var(--psw-border,rgba(255,255,255,.14));border-radius:var(--psw-btn-radius,8px);font-family:inherit;font-size:var(--psw-btn-size,12.5px);letter-spacing:var(--psw-btn-tracking,normal);text-transform:var(--psw-btn-case,none)}',
    '@media (max-width:480px){.psw-cookie .psw-ui{padding-left:10px !important;padding-right:10px !important;letter-spacing:calc(var(--psw-btn-tracking,0em)*.5)}.psw-cookie .psw-btn-ghost[data-consent="prefs"]{padding-left:4px !important;padding-right:0 !important}}',
    '.psw-panel{position:absolute;bottom:54px;' + (position === 'left' ? 'left:0;' : 'right:0;') + '}'
  ]).join('\n');

  var wrap = hostMode ? document.querySelector('[data-psw-host]') : null;
  if (hostMode && !wrap) { window.__proSiteWidgetsLoaded = false; return; }
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'psw-trigger-wrap';
    wrap.setAttribute('data-pro-widgets', 'true');
    wrap.style.setProperty('--psw-accent', accent);
  }
  wrap.setAttribute('data-psw-engine', VERSION);
  var uiRoot = wrap.closest('[data-pro-widgets]') || wrap;
  // Site theme (Dec 9 2026): the cookie bar is appended to <body>, outside `wrap`, so brand
  // variables go on <html>. Every value is optional; the defaults are the stock dark bar.
  if (!hostMode) root.style.setProperty('--psw-accent', accent);
  var themeMap = { surface: '--psw-surface', text: '--psw-text', muted: '--psw-muted', border: '--psw-border', font: '--psw-font', headingFont: '--psw-heading-font', radius: '--psw-radius', btnRadius: '--psw-btn-radius', onAccent: '--psw-on-accent', btnCase: '--psw-btn-case', btnTracking: '--psw-btn-tracking', btnSize: '--psw-btn-size', ghostBg: '--psw-ghost-bg', ghostText: '--psw-ghost-text', shadow: '--psw-shadow', triggerBg: '--psw-trigger-bg', triggerText: '--psw-trigger-text' };
  for (var tk in themeMap) { if (cfg[tk]) root.style.setProperty(themeMap[tk], cfg[tk]); }

  var sr = document.createElement('div');
  sr.className = 'psw-sr';
  sr.setAttribute('aria-live', 'polite');
  sr.setAttribute('aria-atomic', 'true');
  wrap.appendChild(sr);

  var panel = null;
  var guide = null;
  var banner = null;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function announce(msg) {
    if (!sr) return;
    sr.textContent = '';
    setTimeout(function () { sr.textContent = msg; }, 20);
  }

  function activeCount() {
    return (prefs.scale > 0 ? 1 : 0) + (prefs.readableFont ? 1 : 0) + (prefs.highContrast ? 1 : 0) +
      (prefs.highlightLinks ? 1 : 0) + (prefs.readingGuide ? 1 : 0) + (prefs.pauseMotion ? 1 : 0) + (speaking !== 'idle' ? 1 : 0);
  }

  function inUi(el) {
    return uiRoot.contains(el) || (banner && banner.contains(el)) || (guide && guide === el);
  }

  function hasOwnText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) return true;
    }
    return false;
  }

  /* ---------- colour maths (understands rgb(), oklch(), color() ... through a 1px canvas) ---------- */
  var colorCache = {};
  var colorCtx = null;
  function rgba(str) {
    if (!str) return null;
    if (colorCache[str] !== undefined) return colorCache[str];
    var out = null;
    var m = /^rgba?\(([^)]+)\)$/.exec(str);
    if (m) {
      var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
      if (p.length >= 3) out = { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    } else if (str !== 'none' && str.indexOf('url(') === -1) {
      try {
        if (!colorCtx) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; colorCtx = cv.getContext('2d', { willReadFrequently: true }); }
        colorCtx.clearRect(0, 0, 1, 1);
        colorCtx.fillStyle = '#000000';
        colorCtx.fillStyle = str;
        colorCtx.fillRect(0, 0, 1, 1);
        var d = colorCtx.getImageData(0, 0, 1, 1).data;
        out = d[3] === 0 ? { r: 0, g: 0, b: 0, a: 0 } : { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
      } catch (e) { out = null; }
    }
    colorCache[str] = out;
    return out;
  }
  function lum(c) {
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function ratio(a, b) {
    var l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  var RGB_BG = rgba('rgb(10, 14, 23)'), RGB_BTN = rgba('rgb(253, 224, 71)');

  /* ---------- inline style changes that can always be put back ---------- */
  function setInl(el, group, prop, value) {
    var store = el.__pswInl || (el.__pswInl = {});
    var g = store[group] || (store[group] = {});
    if (!(prop in g)) g[prop] = [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
    el.style.setProperty(prop, value, 'important');
    el.setAttribute('data-psw-' + group, '1');
  }
  function clearInl(group) {
    var nodes = document.querySelectorAll('[data-psw-' + group + ']');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var g = el.__pswInl && el.__pswInl[group];
      if (g) {
        for (var prop in g) {
          if (g[prop][0]) el.style.setProperty(prop, g[prop][0], g[prop][1] || '');
          else el.style.removeProperty(prop);
        }
        delete el.__pswInl[group];
      } else if (group === 'scaled') {
        el.style.removeProperty('font-size');
        el.style.removeProperty('line-height');
      }
      el.removeAttribute('data-psw-' + group);
    }
  }

  /* ---------- one scheduler for everything that has to follow page changes ---------- */
  var syncTimer = null;
  var syncWant = { scale: false, hc: false };
  var syncBurst = 0;
  var syncBurstAt = 0;
  var observer = null;
  var busy = false;

  function scheduleSync(what, delay) {
    if (what === 'scale' || what === 'all') syncWant.scale = true;
    if (what === 'hc' || what === 'all') syncWant.hc = true;
    if (syncTimer) return;
    var now = Date.now();
    if (now - syncBurstAt > 5000) { syncBurstAt = now; syncBurst = 0; }
    syncBurst++;
    // a page that never stops changing (tickers, carousels) gets checked less often, not never
    var wait = syncBurst > 6 ? Math.max(delay, 1500) : delay;
    syncTimer = setTimeout(function () {
      syncTimer = null;
      var w = syncWant;
      syncWant = { scale: false, hc: false };
      if (w.scale && prefs.scale > 0) syncTextScale(prefs.scale);
      if (w.hc && prefs.highContrast) hcPass();
      if (prefs.pauseMotion) pauseExtras(true);
    }, wait);
  }

  function watchPage() {
    var need = prefs.scale > 0 || prefs.highContrast || prefs.pauseMotion;
    if (!need) {
      if (observer) { observer.disconnect(); observer = null; }
      return;
    }
    if (observer || typeof MutationObserver !== 'function' || !document.body) return;
    observer = new MutationObserver(function (mutations) {
      if (busy) return;
      for (var i = 0; i < mutations.length; i++) {
        var t = mutations[i].target;
        if (t && t.nodeType === 1 && !inUi(t)) { scheduleSync('all', 200); return; }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- Text Size ---------- */
  var BLOCK_TEXT_TAGS = { H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, P: 1, LI: 1, BLOCKQUOTE: 1, FIGCAPTION: 1, DT: 1, DD: 1, LABEL: 1, TD: 1, TH: 1 };
  var SCALE_SKIP = 'svg,math,canvas,video,audio,iframe,script,style,noscript,template';

  function wantsScale(el) {
    var tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return true;
    if (BLOCK_TEXT_TAGS[tag] && (el.textContent || '').trim().length > 0) return true;
    return hasOwnText(el);
  }

  function nearClip(el) {
    for (var a = el.parentElement, d = 0; a && d < 5 && a !== document.body; a = a.parentElement, d++) {
      var s = window.getComputedStyle(a);
      if (/(hidden|clip)/.test(s.overflowX + ' ' + s.overflowY)) return a;
    }
    return null;
  }
  function isCut(a) { return a.scrollHeight > a.clientHeight + 2 || a.scrollWidth > a.clientWidth + 2; }
  // true when the element really runs off the right edge of the page (not a carousel slide or
  // a row the visitor can scroll sideways, which are cut by their own container on purpose)
  function offPage(el, vw) {
    var r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.right > vw + 2 && r.left < vw)) return false;
    for (var a = el.parentElement, d = 0; a && d < 8 && a !== document.body; a = a.parentElement, d++) {
      if (window.getComputedStyle(a).overflowX !== 'visible') {
        var ar = a.getBoundingClientRect();
        if (ar.right <= vw + 2 && ar.right < r.right - 2) return false;
      }
    }
    return true;
  }
  function setScaled(c, f) {
    c.f = f;
    setInl(c.el, 'scaled', 'font-size', (c.fs * f).toFixed(2) + 'px');
    if (!isNaN(c.lh)) setInl(c.el, 'scaled', 'line-height', (c.lh * f).toFixed(2) + 'px');
  }

  var fitLog = [];
  function syncTextScale(scale) {
    var factor = scale === 1 ? 1.12 : scale === 2 ? 1.25 : 1;
    wrap.style.setProperty('--psw-zoom', String(factor));
    if (!document.body) { root.dataset.proScale = String(scale); return; }
    busy = true;
    // sizes are read with the page's own transitions switched off, or a half-finished
    // "transition: all" hands back the previous size and the text gets scaled twice
    root.classList.add('psw-measuring');
    try {
      clearInl('scaled');
      root.dataset.proScale = '0';
      if (scale > 0) {
        var vw = root.clientWidth || window.innerWidth;
        var cands = [];
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
        var node;
        while ((node = walker.nextNode())) {
          if (inUi(node) || node.closest(SCALE_SKIP)) continue;
          if (!wantsScale(node)) continue;
          var cs = window.getComputedStyle(node);
          var baseFs = parseFloat(cs.fontSize);
          if (!baseFs || isNaN(baseFs) || baseFs <= 0) continue;
          var r0 = node.getBoundingClientRect();
          var clip = r0.width > 0 ? nearClip(node) : null;
          var own = '';
          for (var tn = node.firstChild; tn; tn = tn.nextSibling) if (tn.nodeType === 3) own += tn.nodeValue;
          var tag = node.tagName;
          cands.push({ el: node, fs: baseFs, lh: parseFloat(cs.lineHeight), f: 1, shown: r0.width > 0 && r0.height > 0, offBefore: r0.right > vw + 2, clip: clip, cutBefore: clip ? isCut(clip) : false,
            // things that set their own width and can push a whole column off the screen
            long: /\S{18,}/.test(own), rigid: cs.whiteSpace.indexOf('nowrap') === 0 || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' });
        }
        root.dataset.proScale = String(scale);
        var i;
        for (i = 0; i < cands.length; i++) {
          setScaled(cands[i], factor);
          // an e-mail address or URL cannot wrap, so at a larger size it would widen its column
          if (cands[i].long) setInl(cands[i].el, 'scaled', 'overflow-wrap', 'anywhere');
        }

        // Never trade bigger text for lost text: where a fixed-size row or card would now cut
        // words off, it steps down a size (125% -> 112% -> 100%) until it fits. First the piece
        // itself or its row, then (when the squeeze comes from its neighbours) the block around it.
        var steps = scale === 2 ? [1.12, 1] : [1];
        fitLog = [];
        var stepDown = function (groups, next) {
          for (var q = 0; q < cands.length; q++) {
            if (cands[q].f <= next) continue;
            for (var gi = 0; gi < groups.length; gi++) {
              if (groups[gi] === cands[q].el || groups[gi].contains(cands[q].el)) { setScaled(cands[q], next); break; }
            }
          }
        };
        for (var phase = window.__pswNoFit ? 2 : -1; phase < 2; phase++) {
          for (var si = 0; si < steps.length; si++) {
            var next = steps[si];
            var groups = [];
            for (i = 0; i < cands.length; i++) {
              var c = cands[i];
              if (!c.shown) continue;
              var g = null;
              if (phase === -1) {
                // first only the pieces that force their own width; a block stretched by one of
                // these goes back to normal by itself once the piece fits
                if (c.f <= next || c.offBefore) continue;
                if ((c.rigid || c.long || c.el.scrollWidth > c.el.clientWidth + 1) && offPage(c.el, vw)) g = c.el;
              } else if (phase === 0) {
                if (c.f <= next) continue;
                if (c.clip && !c.cutBefore && isCut(c.clip)) g = c.clip;
                else if (!c.offBefore && offPage(c.el, vw)) {
                  g = c.el;
                  for (var up = c.el.parentElement, d = 0; up && d < 8 && up !== document.body; up = up.parentElement, d++) {
                    var ur = up.getBoundingClientRect();
                    if (ur.height > 420) break;
                    g = up;
                    if (ur.right <= vw + 2) break;
                  }
                }
              } else if (!c.offBefore && offPage(c.el, vw)) {
                for (var up2 = c.el.parentElement, d2 = 0; up2 && d2 < 8 && up2 !== document.body; up2 = up2.parentElement, d2++) {
                  var r2 = up2.getBoundingClientRect();
                  if (r2.height > 1400) break;
                  if (r2.right <= vw + 2 && r2.left >= -2) { g = up2; break; }
                }
              }
              if (g && groups.indexOf(g) === -1) { groups.push(g); fitLog.push({ phase: phase, to: next, box: g.tagName + '.' + String(g.className || '').slice(0, 40), from: c.el.tagName + '.' + String(c.el.className || '').slice(0, 30) + '|' + (c.el.textContent || '').trim().slice(0, 24), why: phase === 0 && g === c.clip ? 'cut' : phase === -1 ? 'sets-own-width' : 'off-page' }); }
            }
            if (!groups.length) break;
            stepDown(groups, next);
          }
        }
      }
      void root.offsetWidth; // settle the new sizes before the page's transitions come back
    } finally {
      root.classList.remove('psw-measuring');
      if (observer) observer.takeRecords();
      busy = false;
    }
    fitPanel();
  }

  /* ---------- High Contrast ---------- */
  var HC_SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, IMG: 1, PICTURE: 1, VIDEO: 1, CANVAS: 1, IFRAME: 1, EMBED: 1, OBJECT: 1, SOURCE: 1, TRACK: 1, BR: 1, WBR: 1, HR: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, LINK: 1, META: 1, MAP: 1, AREA: 1 };
  var XHTML = 'http://www.w3.org/1999/xhtml';

  var hcQueue = { fresh: [], bars: [] };
  var hcVerifyTimer = null;

  function hcContext(el) {
    if (el.closest(BTN_SEL)) return 'btn';
    if (el.closest('a[href]')) return 'link';
    return 'text';
  }

  function hcPass() {
    if (!prefs.highContrast || !document.body) return;
    busy = true;
    try {
      var all = document.body.getElementsByTagName('*');
      var n = Math.min(all.length, 8000);
      var fresh = [];
      var bars = [];
      var i, el, cs, bgc, painted, empty, ctx, against, fg;
      // read everything first (the page's own colours), then write
      for (i = 0; i < n; i++) {
        el = all[i];
        if (el.namespaceURI !== XHTML || HC_SKIP[el.tagName]) continue;
        if (el.hasAttribute('data-psw-hc') || inUi(el)) continue;
        cs = window.getComputedStyle(el);
        bgc = rgba(cs.backgroundColor);
        painted = (bgc && bgc.a > 0.03) || (cs.backgroundImage && cs.backgroundImage !== 'none');
        empty = !el.firstChild;
        if (empty) {
          // thin solid shapes are usually icon strokes: menu bars, dividers, bullets
          if (painted && bgc && bgc.a > 0.5 && cs.backgroundImage === 'none') bars.push([el, bgc, parseFloat(cs.width), parseFloat(cs.height)]);
          continue;
        }
        if (painted) fresh.push([el, 's']);
        else if (hasOwnText(el)) fresh.push([el, 't']);
      }
      for (i = 0; i < fresh.length; i++) fresh[i][0].setAttribute('data-psw-hc', fresh[i][1]);
      root.classList.add('pro-a11y-contrast');
      hcQueue.fresh = hcQueue.fresh.concat(fresh);
      hcQueue.bars = hcQueue.bars.concat(bars);
    } catch (e) {
    } finally {
      if (observer) observer.takeRecords();
      busy = false;
    }
    if (!hcVerifyTimer) hcVerifyTimer = setTimeout(hcVerify, 350);
  }

  // second half: measure what the browser now paints and repair anything a page rule still wins
  function hcVerify() {
    hcVerifyTimer = null;
    var fresh = hcQueue.fresh, bars = hcQueue.bars;
    hcQueue = { fresh: [], bars: [] };
    if (!prefs.highContrast || !document.body) return;
    busy = true;
    try {
      var i, el, cs, bgc, ctx, against, fg;
      var opCache = typeof WeakMap === 'function' ? new WeakMap() : null;
      // measure the result and repair whatever a page rule still wins
      for (i = 0; i < fresh.length; i++) {
        el = fresh[i][0];
        ctx = hcContext(el);
        cs = window.getComputedStyle(el);
        var isBtn = ctx === 'btn' && el.matches(BTN_SEL);
        if (ctx !== 'btn' || isBtn) {
          var wantBg = isBtn ? RGB_BTN : RGB_BG;
          bgc = rgba(cs.backgroundColor);
          if (!bgc || bgc.a < 0.95 || ratio(bgc, wantBg) > 1.25) setInl(el, 'hcfix', 'background-color', isBtn ? HC_BTN_BG : HC_BG);
          if (cs.backgroundImage && cs.backgroundImage !== 'none') setInl(el, 'hcfix', 'background-image', 'none');
        }
        if (hasOwnText(el)) {
          against = ctx === 'btn' ? RGB_BTN : RGB_BG;
          fg = rgba(cs.webkitTextFillColor) || rgba(cs.color);
          if (!fg || fg.a < 0.95 || ratio(fg, against) < 7) {
            var want = ctx === 'btn' ? HC_BTN_FG : ctx === 'link' ? HC_LINK : HC_FG;
            setInl(el, 'hcfix', 'color', want);
            setInl(el, 'hcfix', '-webkit-text-fill-color', want);
            fg = rgba(want);
          }
          // text faded with opacity: lift it when the fade is a resting style, never mid-animation
          var op = 1, faded = [];
          for (var anc = el; anc && anc !== document.body; anc = anc.parentElement) {
            var ao = opCache ? opCache.get(anc) : undefined;
            if (ao === undefined) { ao = parseFloat(window.getComputedStyle(anc).opacity); if (isNaN(ao)) ao = 1; if (opCache) opCache.set(anc, ao); }
            if (ao < 0.999) { op *= ao; faded.push([anc, ao]); }
          }
          if (faded.length && op > 0.02 && fg) {
            var mixed = { r: fg.r * op + against.r * (1 - op), g: fg.g * op + against.g * (1 - op), b: fg.b * op + against.b * (1 - op) };
            if (ratio(mixed, against) < 7) {
              for (var fi = 0; fi < faded.length; fi++) {
                var fa = faded[fi][0];
                if (faded[fi][1] < 0.3) continue;
                if (typeof fa.getAnimations === 'function' && fa.getAnimations().length) continue;
                setInl(fa, 'hcfix', 'opacity', '1');
                if (opCache) opCache.set(fa, 1);
              }
            }
          }
        }
      }

      // icon strokes drawn with empty boxes or pseudo-elements
      for (i = 0; i < bars.length; i++) {
        el = bars[i][0];
        var w = bars[i][2], h = bars[i][3];
        if (isNaN(w) || isNaN(h)) { var r = el.getBoundingClientRect(); w = r.width; h = r.height; }
        if (!(Math.min(w, h) <= 8 && Math.max(w, h) <= 96)) continue;
        ctx = hcContext(el);
        against = ctx === 'btn' ? RGB_BTN : RGB_BG;
        if (ratio(bars[i][1], against) < 3) setInl(el, 'hcfix', 'background-color', ctx === 'btn' ? HC_BTN_FG : HC_FG);
      }
      var ctrls = document.body.querySelectorAll(BTN_SEL + ',summary,label');
      for (i = 0; i < ctrls.length && i < 400; i++) {
        var group = [ctrls[i]].concat(Array.prototype.slice.call(ctrls[i].querySelectorAll('*'), 0, 12));
        for (var gi = 0; gi < group.length; gi++) {
          el = group[gi];
          if (el.namespaceURI !== XHTML || el.hasAttribute('data-psw-hc-bar') || inUi(el)) continue;
          ctx = hcContext(el);
          against = ctx === 'btn' ? RGB_BTN : RGB_BG;
          var pseudos = ['::before', '::after'];
          for (var pi = 0; pi < 2; pi++) {
            var pcs = window.getComputedStyle(el, pseudos[pi]);
            if (!pcs || pcs.content === 'none' || pcs.content === 'normal') continue;
            var pb = rgba(pcs.backgroundColor);
            var pw = parseFloat(pcs.width), ph = parseFloat(pcs.height);
            if (pb && pb.a > 0.5 && Math.min(pw, ph) <= 8 && ratio(pb, against) < 3) { el.setAttribute('data-psw-hc-bar', '1'); break; }
          }
        }
      }

      // small inline SVG icons with hard-coded dark paint
      var svgs = document.body.querySelectorAll('svg:not([data-psw-hc-svg])');
      for (i = 0; i < svgs.length && i < 600; i++) {
        var svg = svgs[i];
        if (inUi(svg)) continue;
        svg.setAttribute('data-psw-hc-svg', '1');
        var sr2 = svg.getBoundingClientRect();
        if (sr2.width > 200 || sr2.height > 200) continue;
        var shapes = svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse,text');
        if (shapes.length > 60) continue;
        ctx = hcContext(svg);
        against = ctx === 'btn' ? RGB_BTN : RGB_BG;
        var paint = ctx === 'btn' ? HC_BTN_FG : HC_FG;
        for (var si = 0; si < shapes.length; si++) {
          var scs = window.getComputedStyle(shapes[si]);
          var fill = scs.fill && scs.fill !== 'none' ? rgba(scs.fill) : null;
          if (fill && fill.a > 0.15 && ratio(fill, against) < 3) setInl(shapes[si], 'hcfix', 'fill', paint);
          var stroke = scs.stroke && scs.stroke !== 'none' ? rgba(scs.stroke) : null;
          if (stroke && stroke.a > 0.15 && parseFloat(scs.strokeWidth) > 0 && ratio(stroke, against) < 3) setInl(shapes[si], 'hcfix', 'stroke', paint);
        }
      }

      // dark logos on a transparent background get a white plate so they stay visible
      var imgs = document.body.querySelectorAll('img:not([data-psw-hc-img])');
      var checked = 0;
      for (i = 0; i < imgs.length && checked < 16; i++) {
        var img = imgs[i];
        if (inUi(img)) continue;
        var hint = (img.alt || '') + ' ' + (img.className || '') + ' ' + (img.id || '') + ' ' + (img.currentSrc || img.src || '');
        if (!/logo|brand|wordmark/i.test(hint) && !img.closest('header,footer,nav')) continue;
        if (!img.complete || !img.naturalWidth) {
          if (!img.__pswWait) { img.__pswWait = true; img.addEventListener('load', function () { scheduleSync('hc', 100); }, { once: true }); }
          continue;
        }
        img.setAttribute('data-psw-hc-img', '1');
        if (img.getBoundingClientRect().width > 420) continue;
        // a logo the site already recolours with a CSS filter is not what the pixels say it is
        var ics = window.getComputedStyle(img);
        if ((ics.filter && ics.filter !== 'none') || parseFloat(ics.opacity) < 0.9 || (ics.mixBlendMode && ics.mixBlendMode !== 'normal')) continue;
        checked++;
        if (isDarkCutout(img)) {
          setInl(img, 'hcfix', 'background-color', '#ffffff');
          setInl(img, 'hcfix', 'outline', '6px solid #ffffff');
          setInl(img, 'hcfix', 'border-radius', '4px');
        }
      }
    } catch (e) {
    } finally {
      if (observer) observer.takeRecords();
      busy = false;
    }
  }

  function isDarkCutout(img) {
    try {
      var cv = document.createElement('canvas');
      cv.width = cv.height = 32;
      var cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, 32, 32);
      var d = cx.getImageData(0, 0, 32, 32).data;
      var clear = 0, solid = 0, sum = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 40) { clear++; continue; }
        solid++;
        sum += lum({ r: d[i], g: d[i + 1], b: d[i + 2] });
      }
      return solid > 20 && clear / 1024 > 0.12 && sum / solid < 0.2;
    } catch (e) { return false; }
  }

  function hcClear() {
    clearTimeout(hcVerifyTimer); hcVerifyTimer = null;
    hcQueue = { fresh: [], bars: [] };
    busy = true;
    try {
      clearInl('hcfix');
      var marks = ['data-psw-hc', 'data-psw-hc-bar', 'data-psw-hc-svg', 'data-psw-hc-img'];
      for (var m = 0; m < marks.length; m++) {
        var nodes = document.querySelectorAll('[' + marks[m] + ']');
        for (var i = 0; i < nodes.length; i++) nodes[i].removeAttribute(marks[m]);
      }
    } finally {
      if (observer) observer.takeRecords();
      busy = false;
    }
  }

  var hcWasOn = false;
  function syncContrast() {
    if (prefs.highContrast) {
      // hcPass reads the page's own surfaces, marks them, then switches the class on
      if (!hcWasOn) { hcWasOn = true; hcPass(); }
    } else {
      root.classList.remove('pro-a11y-contrast');
      if (hcWasOn) { hcWasOn = false; hcClear(); }
    }
  }

  /* ---------- Pause Motion ---------- */
  function onCaptureVideoPlay(e) {
    if (!prefs.pauseMotion) return;
    var t = e.target;
    if (t && t.tagName === 'VIDEO' && !t.controls) {
      try { t.__pswPaused = true; t.pause(); } catch (err) {}
    }
  }
  document.addEventListener('play', onCaptureVideoPlay, true);

  function freezeGif(img) {
    if (img.__pswGif || inUi(img)) return;
    var src = img.currentSrc || img.src || '';
    if (!/\.gif(\?|#|$)/i.test(src) || !img.complete || !img.naturalWidth) return;
    try {
      var cv = document.createElement('canvas');
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      cv.getContext('2d').drawImage(img, 0, 0);
      var still = cv.toDataURL('image/png');
      img.__pswGif = { src: img.getAttribute('src'), srcset: img.getAttribute('srcset') };
      if (img.hasAttribute('srcset')) img.removeAttribute('srcset');
      img.src = still;
    } catch (e) {}
  }
  function thawGifs() {
    var imgs = document.images;
    for (var i = 0; i < imgs.length; i++) {
      var g = imgs[i].__pswGif;
      if (!g) continue;
      if (g.srcset) imgs[i].setAttribute('srcset', g.srcset);
      if (g.src) imgs[i].setAttribute('src', g.src);
      imgs[i].__pswGif = null;
    }
  }

  // carousels and tickers from the common libraries, plus <marquee> and animated SVG
  function pauseExtras(on) {
    var i, list, jq = window.jQuery;
    try { list = document.querySelectorAll('.swiper,.swiper-container'); for (i = 0; i < list.length; i++) { var sw = list[i].swiper; if (sw && sw.autoplay) { if (on) { if (sw.autoplay.running) { sw.autoplay.stop(); list[i].__pswAuto = true; } } else if (list[i].__pswAuto) { sw.autoplay.start(); list[i].__pswAuto = false; } } } } catch (e) {}
    try { if (jq && jq.fn && jq.fn.slick) jq('.slick-initialized').slick(on ? 'slickPause' : 'slickPlay'); } catch (e) {}
    try { if (jq && jq.fn && jq.fn.owlCarousel) jq('.owl-carousel').trigger(on ? 'stop.owl.autoplay' : 'play.owl.autoplay'); } catch (e) {}
    try { if (window.Flickity) { list = document.querySelectorAll('.flickity-enabled'); for (i = 0; i < list.length; i++) { var fl = window.Flickity.data(list[i]); if (fl) { if (on) fl.pausePlayer(); else fl.unpausePlayer(); } } } } catch (e) {}
    try { if (window.bootstrap && window.bootstrap.Carousel) { list = document.querySelectorAll('.carousel'); for (i = 0; i < list.length; i++) { var bc = window.bootstrap.Carousel.getInstance(list[i]); if (bc) { if (on) bc.pause(); else bc.cycle(); } } } } catch (e) {}
    try { list = document.querySelectorAll('marquee'); for (i = 0; i < list.length; i++) { if (on) list[i].stop(); else list[i].start(); } } catch (e) {}
    try { list = document.querySelectorAll('svg'); for (i = 0; i < list.length; i++) { if (inUi(list[i]) || typeof list[i].pauseAnimations !== 'function') continue; if (on) list[i].pauseAnimations(); else list[i].unpauseAnimations(); } } catch (e) {}
    if (on) motionTick();
    else {
      for (i = 0; i < heldAnims.length; i++) { try { heldAnims[i].play(); } catch (e) {} }
      heldAnims = [];
    }
  }

  // video, GIFs and script-driven (Web Animations) motion, including anything that starts later
  var heldAnims = [];
  var motionTimer = null;
  function motionTick() {
    if (!prefs.pauseMotion) return;
    var i, list;
    try { list = document.querySelectorAll('video'); for (i = 0; i < list.length; i++) { if (!list[i].controls && !list[i].paused) { list[i].__pswPaused = true; list[i].pause(); } } } catch (e) {}
    try { for (i = 0; i < document.images.length; i++) freezeGif(document.images[i]); } catch (e) {}
    try {
      list = document.getAnimations ? document.getAnimations() : [];
      for (i = 0; i < list.length; i++) {
        var an = list[i];
        if (an.playState !== 'running') continue;
        var tgt = an.effect && an.effect.target;
        if (tgt && inUi(tgt)) continue;
        var endless = false;
        try { endless = an.effect.getComputedTiming().endTime === Infinity; } catch (e) {}
        if (endless) { an.pause(); heldAnims.push(an); }
        else { try { an.finish(); } catch (e) { an.pause(); heldAnims.push(an); } }
      }
    } catch (e) {}
  }

  var pauseWasOn = false;
  function syncPause() {
    root.classList.toggle('pro-a11y-pause', !!prefs.pauseMotion);
    try { if (window.__pswTimers && window.__pswTimers.set) window.__pswTimers.set(!!prefs.pauseMotion); } catch (e) {}
    if (prefs.pauseMotion) {
      pauseWasOn = true;
      pauseExtras(true);
      if (!motionTimer) motionTimer = setInterval(motionTick, 700);
    } else if (pauseWasOn) {
      pauseWasOn = false;
      clearInterval(motionTimer); motionTimer = null;
      pauseExtras(false);
      thawGifs();
      try { document.querySelectorAll('video').forEach(function (v) { if (!v.__pswPaused && !v.autoplay) return; v.__pswPaused = false; try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }); } catch (e) {}
    }
    try { window.dispatchEvent(new CustomEvent('a11y:reduce-motion-change', { detail: { reduceMotion: !!prefs.pauseMotion } })); } catch (e) {}
  }

  /* ---------- apply ---------- */
  function applyPrefs() {
    root.classList.toggle('pro-a11y-readable', !!prefs.readableFont);
    root.classList.toggle('pro-a11y-links', !!prefs.highlightLinks);
    syncContrast();
    syncTextScale(prefs.scale);
    syncPause();
    try { localStorage.setItem(A11Y_KEY, JSON.stringify(prefs)); } catch (e) {}
    if (prefs.readingGuide) { if (!guide) buildGuide(); } else if (guide) { guide.remove(); guide = null; }
    watchPage();
    updateBadge();
    syncPanelUI();
  }

  function setGuidePos(y) {
    guideY = y;
    if (guide) guide.style.top = Math.max(0, Math.round(guideY - 20)) + 'px';
  }

  function buildGuide() {
    guide = document.createElement('div');
    guide.setAttribute('aria-hidden', 'true');
    guide.setAttribute('data-psw-guide', 'true');
    guide.style.cssText = 'position:fixed;left:0;right:0;height:40px;border-top:2px solid #facc15;border-bottom:2px solid #facc15;background:rgba(250,204,21,.10);box-shadow:0 0 0 9999px rgba(15,23,42,.24);pointer-events:none;z-index:9988;top:' + Math.max(0, Math.round(guideY - 20)) + 'px';
    document.body.appendChild(guide);
  }

  function updateBadge() {
    var n = activeCount();
    var badge = wrap.querySelector('.psw-badge');
    if (n > 0) {
      if (!badge) { badge = document.createElement('span'); badge.className = 'psw-badge'; badge.setAttribute('aria-hidden', 'true'); trigger.appendChild(badge); }
      badge.textContent = String(n);
    } else if (badge) { badge.remove(); }
    trigger.setAttribute('aria-label', (open ? 'Close' : 'Open') + ' Reader Assist and Accessibility Options' + (n > 0 ? ' (' + n + ' on)' : ''));
  }

  function scaleLabel() { return prefs.scale === 0 ? '100%' : prefs.scale === 1 ? '112%' : '125%'; }

  function tile(label, sub, on, key) {
    return '<button type="button" class="psw-ui psw-tile" data-key="' + key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span class="psw-sub"><span data-psw-sub>' + esc(sub) + '</span><span data-psw-state aria-hidden="true">' + (on ? 'On' : 'Off') + '</span></span><span>' + esc(label) + '</span></button>';
  }

  function emitState() {
    try { window.dispatchEvent(new CustomEvent('psw:state', { detail: { open: open, speaking: speaking, prefs: JSON.parse(JSON.stringify(prefs)), active: activeCount() } })); } catch (e) {}
  }

  function syncPanelUI() {
    emitState();
    if (!panel) return;
    var map = { scale: prefs.scale > 0, readableFont: prefs.readableFont, highContrast: prefs.highContrast, highlightLinks: prefs.highlightLinks, readingGuide: prefs.readingGuide, pauseMotion: prefs.pauseMotion };
    panel.querySelectorAll('.psw-tile').forEach(function (b) {
      var k = b.dataset.key;
      b.setAttribute('aria-pressed', map[k] ? 'true' : 'false');
      var st = b.querySelector('[data-psw-state]');
      if (st) st.textContent = map[k] ? 'On' : 'Off';
      if (k === 'scale') { var sub = b.querySelector('[data-psw-sub]'); if (sub) sub.textContent = scaleLabel(); }
    });
    var resetBtn = panel.querySelector('[data-act="reset"]');
    if (resetBtn) resetBtn.style.display = activeCount() > 0 ? '' : 'none';
    var speechLabel = panel.querySelector('[data-psw-speech-label]');
    if (speechLabel) speechLabel.textContent = speaking === 'playing' ? 'Pause Reading' : speaking === 'paused' ? 'Resume Reading' : 'Read Page Aloud';
    var stopBtn = panel.querySelector('[data-act="stop"]');
    if (stopBtn) stopBtn.style.display = speaking !== 'idle' ? '' : 'none';
  }

  function markLive(scope) {
    try {
      var list = scope.tagName === 'BUTTON' ? [scope] : scope.querySelectorAll('button');
      for (var i = 0; i < list.length; i++) list[i]['__reactProps$psw'] = list[i]['__reactProps$psw'] || {};
    } catch (e) {}
  }

  function fitHit() {
    try {
      var r = trigger.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var dx = Math.max(0, 44 - r.width), dy = Math.max(0, 44 - r.height);
      var l = dx / 2, rt = dx / 2, t = dy / 2, b = dy / 2;
      if (r.left < l) { l = Math.max(0, r.left); rt = dx - l; }
      else if (window.innerWidth - r.right < rt) { rt = Math.max(0, window.innerWidth - r.right); l = dx - rt; }
      trigger.style.setProperty('--psw-hit-l', -l + 'px');
      trigger.style.setProperty('--psw-hit-r', -rt + 'px');
      trigger.style.setProperty('--psw-hit-t', -t + 'px');
      trigger.style.setProperty('--psw-hit-b', -b + 'px');
      if (dx || dy) trigger.style.setProperty('overflow', 'visible');
    } catch (e) {}
  }

  function fitPanel() {
    if (!panel) return;
    try {
      var top = trigger.getBoundingClientRect().top;
      panel.style.maxHeight = Math.max(180, Math.floor(top - 22)) + 'px';
    } catch (e) {}
  }

  function renderPanel() {
    if (!open) {
      if (panel) { panel.remove(); panel = null; }
      return;
    }
    if (panel) {
      syncPanelUI();
      return;
    }
    panel = document.createElement('div');
    panel.className = 'psw-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Reader Assist and Accessibility Tools');
    panel.innerHTML =
      '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.6em">' +
        '<div><div class="psw-title">Reader Assist</div>' +
        '<div class="psw-hint">Reading &amp; display preferences (' + SHORTCUT + ')</div></div>' +
        '<div style="display:flex;gap:.45em;flex-shrink:0">' +
          '<button type="button" class="psw-ui psw-btn-ghost" data-act="reset" style="' + (activeCount() > 0 ? '' : 'display:none') + '">Reset</button>' +
          '<button type="button" class="psw-ui psw-btn-ghost" data-act="close" aria-label="Close Reader Assist" style="display:inline-flex;align-items:center;justify-content:center;min-width:2.6em">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
      (speechSupported ?
        '<div style="margin-top:.8em;display:flex;gap:.45em">' +
          '<button type="button" class="psw-ui psw-btn-primary" data-act="speech" style="flex:1;display:flex;align-items:center;justify-content:center;gap:.45em">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>' +
            '<span data-psw-speech-label>' + (speaking === 'playing' ? 'Pause Reading' : speaking === 'paused' ? 'Resume Reading' : 'Read Page Aloud') + '</span>' +
          '</button>' +
          '<button type="button" class="psw-ui psw-btn-ghost" data-act="stop" aria-label="Stop Reading" style="' + (speaking !== 'idle' ? '' : 'display:none') + '">Stop</button>' +
        '</div>' : '') +
      '<div class="psw-grid">' +
        tile('Text Size', scaleLabel(), prefs.scale > 0, 'scale') +
        tile('Readable Font', 'Aa', prefs.readableFont, 'readableFont') +
        tile('High Contrast', 'AAA', prefs.highContrast, 'highContrast') +
        tile('Highlight Links', 'Links', prefs.highlightLinks, 'highlightLinks') +
        tile('Reading Guide', 'Line', prefs.readingGuide, 'readingGuide') +
        tile('Pause Motion', 'Still', prefs.pauseMotion, 'pauseMotion') +
      '</div>';
    markLive(panel);
    wrap.insertBefore(panel, trigger);
    fitPanel();
  }

  /* ---------- Read Page Aloud ---------- */
  var speechChunks = [];
  var speechIdx = 0;
  var activeReadingEl = null;
  var speechRunId = 0;
  var currentUtter = null; // held so the browser cannot garbage-collect it mid-sentence
  var softPaused = false;
  var speechWatch = null;
  var SPEECH_SKIP = 'nav,[role="navigation"],[aria-hidden="true"],[hidden],script,style,noscript,template,svg,select,button,textarea,iframe,[data-pro-widgets],[data-pro-cookie],[data-cookie-banner],[data-psw-guide]';

  function clearReadingHighlight() {
    activeReadingEl = null;
    document.querySelectorAll('[data-psw-reading="true"]').forEach(function (el) {
      el.removeAttribute('data-psw-reading');
    });
  }

  function splitIntoChunks(text, el) {
    var clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    var parts = clean.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [clean];
    var out = [];
    var buf = '';
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i].trim();
      if (!seg) continue;
      if (seg.length > 220) {
        if (buf) { out.push({ text: buf.trim(), el: el }); buf = ''; }
        var words = seg.split(/\s+/);
        var line = '';
        for (var w = 0; w < words.length; w++) {
          if ((line + ' ' + words[w]).trim().length > 220) {
            if (line) out.push({ text: line.trim(), el: el });
            line = words[w];
          } else {
            line = line ? (line + ' ' + words[w]) : words[w];
          }
        }
        if (line) out.push({ text: line.trim(), el: el });
      } else if ((buf + ' ' + seg).trim().length > 220) {
        if (buf) out.push({ text: buf.trim(), el: el });
        buf = seg;
      } else {
        buf = buf ? (buf + ' ' + seg) : seg;
      }
    }
    if (buf) out.push({ text: buf.trim(), el: el });
    return out;
  }

  function isShown(el) {
    if (!el || el.getClientRects().length === 0) return false;
    var r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    for (var a = el; a && a.nodeType === 1; a = a.parentElement) {
      var cs = window.getComputedStyle(a);
      if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) return false;
      if (a === document.body) break;
    }
    return true;
  }

  function blockOf(node) {
    for (var a = node.parentElement; a && a !== document.body; a = a.parentElement) {
      var d = window.getComputedStyle(a).display;
      if (d && d.indexOf('inline') !== 0 && d !== 'contents') return a;
    }
    return document.body;
  }

  // every visible text block in reading order, whatever tags the page uses
  function collectSpeechChunks() {
    var sel = window.getSelection ? window.getSelection().toString().trim() : '';
    if (sel.length > 2) return splitIntoChunks(sel, null);
    var mains = document.querySelectorAll('main,[role="main"]');
    var container = mains.length === 1 ? mains[0] : null;
    if (!container) { var arts = document.querySelectorAll('article'); if (arts.length === 1) container = arts[0]; }
    if (!container || (container.textContent || '').trim().length < 40) container = document.body;
    if (!container) return [];
    var blocks = [];
    var texts = [];
    var seen = typeof WeakMap === 'function' ? new WeakMap() : null;
    var shown = typeof WeakMap === 'function' ? new WeakMap() : null;
    var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var val = node.nodeValue;
      if (!val || !val.trim()) continue;
      var parent = node.parentElement;
      if (!parent || parent.closest(SPEECH_SKIP)) continue;
      var block = blockOf(node);
      var ok = shown ? shown.get(block) : undefined;
      if (ok === undefined) { ok = isShown(block); if (shown) shown.set(block, ok); }
      if (!ok || (parent !== block && !isShown(parent))) continue;
      var idx = seen ? seen.get(block) : blocks.indexOf(block);
      if (idx === undefined || idx === -1) { idx = blocks.length; blocks.push(block); texts.push(''); if (seen) seen.set(block, idx); }
      texts[idx] += ' ' + val;
    }
    var chunks = [];
    for (var i = 0; i < blocks.length && chunks.length < 600; i++) {
      var t = texts[i].replace(/\s+/g, ' ').trim();
      if (t.length < 2) continue;
      var c = splitIntoChunks(t, blocks[i] === document.body ? null : blocks[i]);
      for (var k = 0; k < c.length; k++) chunks.push(c[k]);
    }
    return chunks;
  }

  function speechDone() {
    clearReadingHighlight();
    clearInterval(speechWatch); speechWatch = null;
    currentUtter = null;
    softPaused = false;
    speaking = 'idle';
    syncPanelUI();
    updateBadge();
  }

  function speakChunk(runId) {
    if (!speechSupported || runId !== speechRunId) return;
    if (speechIdx >= speechChunks.length) {
      speechDone();
      announce('Finished reading page');
      return;
    }
    var item = speechChunks[speechIdx];
    clearReadingHighlight();
    if (item.el && item.el.isConnected) {
      activeReadingEl = item.el;
      item.el.setAttribute('data-psw-reading', 'true');
      try {
        var r = item.el.getBoundingClientRect();
        if (r.top < 60 || r.bottom > window.innerHeight - 60) {
          item.el.scrollIntoView({ block: 'center', behavior: prefs.pauseMotion ? 'auto' : 'smooth' });
        }
      } catch (e) {}
    }
    var utter = new SpeechSynthesisUtterance(item.text);
    utter.rate = 1.0;
    try { utter.lang = root.lang || navigator.language || 'en-US'; } catch (e) {}
    var advanced = false;
    function next() {
      if (advanced || runId !== speechRunId || speaking !== 'playing') return;
      advanced = true;
      speechIdx++;
      speakChunk(runId);
    }
    utter.onend = next;
    utter.onerror = function (ev) {
      if (runId !== speechRunId) return;
      if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
      // one bad chunk should not end the whole page
      next();
    };
    currentUtter = utter;
    utter.__pswStart = Date.now();
    try { window.speechSynthesis.speak(utter); } catch (e) { speechDone(); return; }
    if (!speechWatch) {
      // some browsers never fire "end"; move on when the voice has gone quiet
      speechWatch = setInterval(function () {
        if (speaking !== 'playing' || !currentUtter) return;
        var synth = window.speechSynthesis;
        var age = Date.now() - (currentUtter.__pswStart || 0);
        if (!synth.speaking && !synth.pending && age > 1500) currentUtter.onend && currentUtter.onend();
      }, 700);
    }
  }

  function startSpeaking() {
    var synth = window.speechSynthesis;
    var runId = ++speechRunId;
    var wasBusy = synth.speaking || synth.pending || synth.paused;
    try { synth.cancel(); } catch (e) {}
    // a speak() straight after cancel() is dropped by some browsers
    if (wasBusy) setTimeout(function () { speakChunk(runId); }, 80);
    else speakChunk(runId);
  }

  function toggleSpeech() {
    if (!speechSupported) return;
    var synth = window.speechSynthesis;
    if (speaking === 'playing') {
      speaking = 'paused';
      softPaused = false;
      try { synth.pause(); } catch (e) {}
      var runAtPause = speechRunId;
      setTimeout(function () {
        // Android Chrome ignores pause(): stop the voice and restart this chunk on resume
        if (speaking === 'paused' && runAtPause === speechRunId && !synth.paused) { softPaused = true; speechRunId++; try { synth.cancel(); } catch (e) {} }
      }, 250);
      syncPanelUI();
      updateBadge();
      announce('Reading paused');
      return;
    }
    if (speaking === 'paused') {
      speaking = 'playing';
      if (synth.paused && !softPaused) {
        try { synth.resume(); } catch (e) {}
        if (currentUtter) currentUtter.__pswStart = Date.now();
      } else {
        softPaused = false;
        startSpeaking();
      }
      syncPanelUI();
      updateBadge();
      announce('Reading resumed');
      return;
    }
    speechChunks = collectSpeechChunks();
    speechIdx = 0;
    if (!speechChunks.length) { announce('No readable text found'); return; }
    speaking = 'playing';
    softPaused = false;
    syncPanelUI();
    updateBadge();
    announce('Reading page aloud');
    startSpeaking();
  }

  function stopSpeech() {
    speechRunId++;
    if (speechSupported) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    speechChunks = [];
    speechIdx = 0;
    speechDone();
  }

  /* ---------- trigger + panel events ---------- */
  var trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'psw-ui psw-trigger';
  trigger.setAttribute('aria-label', 'Open Reader Assist and Accessibility Options');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.title = 'Reader Assist (' + SHORTCUT + ')';
  trigger.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M5 9h14"/><path d="M12 9v5"/><path d="M9 20l3-6 3 6"/></svg>';

  function setOpen(v, restoreFocus) {
    open = v;
    trigger.setAttribute('aria-expanded', v ? 'true' : 'false');
    renderPanel();
    updateBadge();
    emitState();
    if (v && panel) {
      var firstBtn = panel.querySelector('.psw-tile') || panel.querySelector('button');
      var speechBtn = panel.querySelector('[data-act="speech"]');
      try { (speechBtn || firstBtn).focus(); } catch (e) {}
    } else if (!v && restoreFocus) {
      try { trigger.focus(); } catch (e) {}
    }
  }

  trigger.addEventListener('click', function () { setOpen(!open, open); });

  document.addEventListener('click', function (e) {
    if (!wrap.contains(e.target)) return;
    var btn = e.target.closest('[data-act],[data-key]');
    if (!btn) return;
    if (btn.dataset.act === 'close') { setOpen(false, true); return; }
    if (btn.dataset.act === 'reset') {
      prefs = blankPrefs();
      stopSpeech();
      applyPrefs();
      announce('Reader Assist preferences reset');
      var firstTile = panel && panel.querySelector('.psw-tile');
      if (firstTile) try { firstTile.focus(); } catch (err) {}
      return;
    }
    if (btn.dataset.act === 'speech') { toggleSpeech(); return; }
    if (btn.dataset.act === 'stop') {
      stopSpeech();
      announce('Reading stopped');
      var sb = panel && panel.querySelector('[data-act="speech"]');
      if (sb) try { sb.focus(); } catch (err2) {}
      return;
    }
    var k = btn.dataset.key;
    if (k === 'scale') {
      prefs.scale = (prefs.scale + 1) % 3;
      announce('Text size ' + scaleLabel());
    } else if (k) {
      prefs[k] = !prefs[k];
      var labels = { readableFont: 'Readable font', highContrast: 'High contrast', highlightLinks: 'Highlight links', readingGuide: 'Reading guide', pauseMotion: 'Pause motion' };
      announce((labels[k] || k) + ' ' + (prefs[k] ? 'on' : 'off'));
    }
    applyPrefs();
  });

  markLive(trigger);
  wrap.appendChild(trigger);

  /* ---------- cookie consent (unchanged behaviour) ---------- */
  function saveConsent(mode) {
    var analytics = mode === 'all' ? true : mode === 'essential' ? false : analyticsOk;
    var marketing = mode === 'all' ? true : mode === 'essential' ? false : marketingOk;
    var payload = { essential: true, analytics: analytics, marketing: marketing, ts: new Date().toISOString() };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
      document.cookie = CONSENT_KEY + '=' + encodeURIComponent(mode) + '; path=/; max-age=31536000; SameSite=Lax';
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          analytics_storage: analytics ? 'granted' : 'denied',
          ad_storage: marketing ? 'granted' : 'denied',
          ad_user_data: marketing ? 'granted' : 'denied',
          ad_personalization: marketing ? 'granted' : 'denied'
        });
      }
      window.dispatchEvent(new CustomEvent('site:consent-updated', { detail: payload }));
    } catch (e) {}
    showConsent = false;
    renderBanner();
  }

  function renderBanner() {
    if (banner) { banner.remove(); banner = null; }
    document.documentElement.classList.remove('psw-cookie-open');
    root.style.setProperty('--ba-banner-lift', '0px');
    if (!showConsent) return;
    banner = document.createElement('aside');
    banner.className = 'psw-cookie';
    banner.setAttribute('data-cookie-banner', 'true');
    banner.setAttribute('data-pro-cookie', 'true');
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie Preferences');
    banner.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:10px">' +
        '<div style="color:var(--psw-muted,#cbd5e1)"><strong style="color:var(--psw-text,#fff);font-weight:600;font-family:var(--psw-heading-font,inherit)">Cookie Preferences.</strong> ' +
          'We use essential cookies to keep this site fast and reliable, plus optional analytics to improve your experience. ' +
          '<a href="' + esc(privacyHref) + '" style="color:var(--psw-text,#fff);text-decoration:underline;text-underline-offset:3px">Privacy Policy</a></div>' +
        (customize ?
          '<div style="display:flex;flex-wrap:wrap;gap:12px;padding:8px 10px;border-radius:8px;background:var(--psw-ghost-bg,rgba(255,255,255,.05));font-size:12px">' +
            '<label style="display:inline-flex;align-items:center;gap:6px;opacity:.75"><input type="checkbox" checked disabled> Essential</label>' +
            '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-c="analytics"' + (analyticsOk ? ' checked' : '') + '> Analytics</label>' +
            '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-c="marketing"' + (marketingOk ? ' checked' : '') + '> Performance &amp; Ads</label>' +
          '</div>' : '') +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
          '<button type="button" class="psw-ui psw-btn-primary" data-consent="all">Accept All</button>' +
          '<button type="button" class="psw-ui psw-btn-ghost" data-consent="essential">Essential Only</button>' +
          (customize ?
            '<button type="button" class="psw-ui psw-btn-ghost" data-consent="custom">Save Choices</button>' :
            '<button type="button" class="psw-ui psw-btn-ghost" data-consent="prefs" style="margin-left:auto;border:none;background:transparent;color:var(--psw-muted,#94a3b8);padding:6px 8px">Preferences</button>') +
        '</div>' +
      '</div>';
    markLive(banner);
    document.body.appendChild(banner);
    // Dec 9 2026: on phones the bar docks at the bottom and the Reader Assist button rides above it,
    // so the bar covers less of the first screen.
    try { document.documentElement.classList.add('psw-cookie-open'); document.documentElement.style.setProperty('--psw-cookie-h', banner.offsetHeight + 'px'); } catch (e) {}
    var apply = function () {
      if (!banner) return;
      var top = banner.getBoundingClientRect().top;
      var fromBottom = Math.ceil(window.innerHeight - top + 12);
      root.style.setProperty('--ba-banner-lift', Math.max(0, fromBottom) + 'px');
    };
    apply();
    window.addEventListener('resize', apply);
    banner.addEventListener('change', function (e) {
      if (e.target.dataset.c === 'analytics') analyticsOk = e.target.checked;
      if (e.target.dataset.c === 'marketing') marketingOk = e.target.checked;
    });
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (!b) return;
      if (b.dataset.consent === 'prefs') { customize = true; renderBanner(); return; }
      saveConsent(b.dataset.consent);
    });
  }

  /* ---------- start ---------- */
  function onRoute() {
    if (speaking !== 'idle') stopSpeech();
    scheduleSync('all', 120);
    setTimeout(function () { scheduleSync('all', 50); }, 900);
  }

  function start() {
    (document.head || root).appendChild(style);
    if (!hostMode) document.body.appendChild(wrap);
    applyPrefs();
    fitHit();
    setTimeout(fitHit, 1200);

    document.addEventListener('keydown', function (e) {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyA' || (e.key && e.key.toLowerCase() === 'a'))) {
        e.preventDefault();
        setOpen(!open, open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false, true);
      }
    });
    document.addEventListener('mousedown', function (e) {
      if (open && panel && !panel.contains(e.target) && !trigger.contains(e.target)) setOpen(false, false);
    });
    // menus, tabs and accordions change what is painted without adding nodes
    document.addEventListener('click', function (e) {
      if (prefs.highContrast && !inUi(e.target)) scheduleSync('hc', 350);
    }, true);
    var scrollTick = 0;
    window.addEventListener('scroll', function () {
      if (!prefs.highContrast) return;
      var now = Date.now();
      if (now - scrollTick < 500) return;
      scrollTick = now;
      scheduleSync('hc', 250);
    }, { passive: true });
    window.addEventListener('resize', function () {
      if (prefs.scale > 0) scheduleSync('scale', 180);
      fitPanel();
      fitHit();
    }, { passive: true });
    window.addEventListener('load', function () { if (prefs.highContrast || prefs.scale > 0) scheduleSync('all', 150); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && speaking !== 'idle') stopSpeech();
    });
    window.addEventListener('pagehide', function () { if (speaking !== 'idle') stopSpeech(); });
    window.addEventListener('popstate', onRoute);
    try {
      ['pushState', 'replaceState'].forEach(function (name) {
        var orig = history[name];
        if (typeof orig !== 'function') return;
        history[name] = function () {
          var before = location.pathname;
          var out = orig.apply(this, arguments);
          if (location.pathname !== before) onRoute();
          return out;
        };
      });
    } catch (e) {}
    window.addEventListener('mousemove', function (e) { if (prefs.readingGuide && guide) setGuidePos(e.clientY); }, { passive: true });
    window.addEventListener('touchstart', function (e) { if (prefs.readingGuide && guide && e.touches[0]) setGuidePos(e.touches[0].clientY); }, { passive: true });
    window.addEventListener('touchmove', function (e) { if (prefs.readingGuide && guide && e.touches[0]) setGuidePos(e.touches[0].clientY); }, { passive: true });
    document.addEventListener('focusin', function (e) {
      if (!prefs.readingGuide || !guide || !e.target || typeof e.target.getBoundingClientRect !== 'function') return;
      if (inUi(e.target)) return;
      var r = e.target.getBoundingClientRect();
      if (r.height > 0) setGuidePos(r.top + r.height / 2);
    });

    if (enableCookieConsent) {
      try {
        var existingConsent = localStorage.getItem(CONSENT_KEY) || document.cookie.indexOf(CONSENT_KEY + '=') !== -1;
        var otherBanner = document.querySelector('[data-cookie-banner]:not([data-pro-cookie]), #CybotCookiebotDialog');
        if (!existingConsent && !otherBanner) {
          setTimeout(function () { showConsent = true; renderBanner(); }, 600);
        }
      } catch (e) {}
    }
  }

  window.ProReaderAssist = {
    version: VERSION,
    open: function () { setOpen(true, false); },
    close: function () { setOpen(false, false); },
    reset: function () { prefs = blankPrefs(); stopSpeech(); applyPrefs(); },
    prefs: function () { return JSON.parse(JSON.stringify(prefs)); },
    stopSpeech: function () { stopSpeech(); },
    fitLog: function () { return fitLog.slice(); },
    // host mode: the React component re-rendered and handed over a new element
    mount: function (el) {
      if (!el || el === wrap) return;
      while (wrap.firstChild) el.appendChild(wrap.firstChild);
      wrap = el;
      wrap.setAttribute('data-psw-engine', VERSION);
      wrap.style.setProperty('--psw-zoom', String(prefs.scale === 1 ? 1.12 : prefs.scale === 2 ? 1.25 : 1));
      uiRoot = wrap.closest('[data-pro-widgets]') || wrap;
      emitState();
    }
  };

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
