'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export interface ProSiteWidgetsProps {
  /** Brand primary hex color (e.g. "#c8102e", "#0f172a", "#f97316") */
  accentColor?: string;
  /** Privacy policy link for cookie consent */
  privacyHref?: string;
  /** Bottom offset in px on mobile so floating trigger clears sticky mobile call/booking bars */
  mobileBottomOffset?: number;
  /** Side for the floating reader-assist trigger ("left" avoids right-side chat bubbles) */
  position?: 'left' | 'right';
  /** Disable built-in cookie bar only if the site already renders a dedicated sleek consent bar */
  enableCookieConsent?: boolean;
}

interface A11yPrefs {
  scale: 0 | 1 | 2; // 100%, 112%, 125%
  readableFont: boolean;
  highContrast: boolean;
  highlightLinks: boolean;
  readingGuide: boolean;
  pauseMotion: boolean;
}

const DEFAULT_A11Y: A11yPrefs = {
  scale: 0,
  readableFont: false,
  highContrast: false,
  highlightLinks: false,
  readingGuide: false,
  pauseMotion: false,
};

const A11Y_KEY = 'pro_reader_assist_v1';
const CONSENT_KEY = 'pro_cookie_consent_v1';

// Pause Motion gate (Reader Assist engine v3). Review rotators and hero slideshows change on the
// page's own slow timers. Timers of 2.5s or more go through this gate so "Pause Motion" can hold
// them; they carry on when it is turned off. It is installed here, at module load, so it is in
// place before any component mounts. public/pro-site-widgets.js carries the same gate.
type PswTimers = { paused: boolean; held: Record<number, () => void>; n: number; set?: (on: boolean) => void };
type PswFn = (...args: unknown[]) => unknown;
if (typeof window !== 'undefined' && !(window as unknown as { __pswTimers?: PswTimers }).__pswTimers) {
  const st: PswTimers = { paused: false, held: {}, n: 0 };
  const w = window as unknown as { __pswTimers?: PswTimers; setInterval: PswFn; setTimeout: PswFn; clearTimeout: PswFn };
  w.__pswTimers = st;
  try { st.paused = !!JSON.parse(localStorage.getItem('pro_reader_assist_v1') || '{}').pauseMotion; } catch {}
  const oSI = w.setInterval.bind(window);
  const oST = w.setTimeout.bind(window);
  const oCT = w.clearTimeout.bind(window);
  w.setInterval = (fn: unknown, ms?: unknown, ...args: unknown[]) => {
    if (typeof fn !== 'function' || !(typeof ms === 'number' && ms >= 2500)) return oSI(fn, ms, ...args);
    return oSI(() => { if (st.paused) return; (fn as PswFn)(...args); }, ms);
  };
  w.setTimeout = (fn: unknown, ms?: unknown, ...args: unknown[]) => {
    if (typeof fn !== 'function' || !(typeof ms === 'number' && ms >= 2500)) return oST(fn, ms, ...args);
    const id = oST(() => {
      if (st.paused) { st.held[id] = () => { (fn as PswFn)(...args); }; st.n++; return; }
      (fn as PswFn)(...args);
    }, ms) as number;
    return id;
  };
  w.clearTimeout = (id?: unknown) => {
    if (typeof id === 'number' && st.held[id]) { delete st.held[id]; st.n--; }
    return oCT(id);
  };
  st.set = (on: boolean) => {
    st.paused = !!on;
    if (on || !st.n) return;
    const run = st.held;
    st.held = {};
    st.n = 0;
    for (const k of Object.keys(run)) { try { run[Number(k)](); } catch {} }
  };
}

export default function ProSiteWidgets({
  accentColor = '#111827',
  privacyHref = '/privacy',
  mobileBottomOffset = 76,
  position = 'left',
  enableCookieConsent = true,
}: ProSiteWidgetsProps) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Route-change Top-of-Page Guarantee: <head> already pins cold load at t=0ms before paint.
  // NEVER fire delayed setTimeout/rAF scrollTo(0,0) on initial hydration — on iPhone Safari over
  // mobile latency, hydration arrives 1-3s after paint and yanks/freezes the user's first touch/scroll!
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
    } catch {}
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    if (window.location.hash) return;

    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, 0);
    }
    html.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    html.style.scrollBehavior = prevBehavior;
  }, [pathname]);
  const [open, setOpen] = useState(false);
  // v2 mobile: keep the Reader Assist trigger out of the hero / PLAN YOUR STAY zone until the visitor scrolls.
  // The attribute only has an effect inside html[data-ba-v2="1"] at <768px (see the scoped CSS below).
  const [atTop, setAtTop] = useState(true);
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULT_A11Y);
  const [guideY, setGuideY] = useState<number>(280);
  const [speaking, setSpeaking] = useState<'idle' | 'playing' | 'paused'>('idle');

  const [showConsent, setShowConsent] = useState(false);
  const [customizeConsent, setCustomizeConsent] = useState(false);
  const [analyticsOk, setAnalyticsOk] = useState(true);
  const [marketingOk, setMarketingOk] = useState(true);

  const panelRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLElement>(null);

  // Shared lift so the chat pill and accessibility buttons sit above the
  // cookie banner instead of covering Accept All / Preferences. Publishes
  // --ba-cookie-lift independently of --ba-bookbar-lift so dismissing cookies
  // never clobbers the mobile booking bar lift, while keeping --ba-banner-lift
  // synced as their CSS max() for backwards compatibility.
  useEffect(() => {
    const root = document.documentElement;
    const syncCompositeBannerLift = () => {
      const composite = 'max(var(--ba-cookie-lift, 0px), var(--ba-bookbar-lift, 0px))';
      if (root.style.getPropertyValue('--ba-banner-lift') !== composite) {
        root.style.setProperty('--ba-banner-lift', composite);
      }
    };
    if (!showConsent) {
      root.style.setProperty('--ba-cookie-lift', '0px');
      syncCompositeBannerLift();
      return;
    }
    const el = bannerRef.current;
    if (!el) return;
    let lastVal = '';
    const apply = () => {
      const top = el.getBoundingClientRect().top;
      const gap = window.innerWidth < 768 ? 10 : 12;
      const fromBottom = Math.ceil(window.innerHeight - top + gap);
      const nextVal = `${Math.max(0, fromBottom)}px`;
      if (nextVal !== lastVal) {
        lastVal = nextVal;
        root.style.setProperty('--ba-cookie-lift', nextVal);
        syncCompositeBannerLift();
      }
    };
    apply();
    const rafApply = () => requestAnimationFrame(apply);
    const ro = new ResizeObserver(rafApply);
    ro.observe(el);
    const mo = new MutationObserver(rafApply);
    mo.observe(root, { attributes: true, attributeFilter: ['style'] });
    window.addEventListener('resize', rafApply);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', rafApply);
      root.style.setProperty('--ba-cookie-lift', '0px');
      syncCompositeBannerLift();
    };
  }, [showConsent, customizeConsent]);

  useEffect(() => {
    const syncTop = () => setAtTop(window.scrollY < 220);
    syncTop();
    window.addEventListener('scroll', syncTop, { passive: true });
    return () => window.removeEventListener('scroll', syncTop);
  }, []);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(A11Y_KEY);
      if (saved) setPrefs({ ...DEFAULT_A11Y, ...JSON.parse(saved) });
    } catch {}

    if (enableCookieConsent) {
      try {
        const existingConsent = localStorage.getItem(CONSENT_KEY) || document.cookie.includes(`${CONSENT_KEY}=`);
        const otherBanner = document.querySelector('[data-cookie-banner]:not([data-pro-cookie]), #CybotCookiebotDialog');
        if (!existingConsent && !otherBanner) {
          const t = setTimeout(() => setShowConsent(true), 600);
          return () => clearTimeout(t);
        }
      } catch {}
    }
  }, [enableCookieConsent]);

  // Reader Assist engine v3 (Dec 10 2026): the accessibility controls are ONE shared engine,
  // public/pro-site-widgets.js, the same file the static sites load. This component keeps
  // the site's cookie bar and button styling and gives the engine an element to mount into.
  // Fix or change a control in ~/.config/army-site-widgets/pro-site-widgets.js, then copy it here.
  useEffect(() => {
    const onState = (e: Event) => {
      const d = (e as CustomEvent<{ open?: boolean; speaking?: 'idle' | 'playing' | 'paused'; prefs?: Partial<A11yPrefs> }>).detail;
      if (!d) return;
      if (d.prefs) setPrefs({ ...DEFAULT_A11Y, ...d.prefs });
      setOpen(!!d.open);
      if (d.speaking) setSpeaking(d.speaking);
    };
    window.addEventListener('psw:state', onState);
    return () => window.removeEventListener('psw:state', onState);
  }, []);
  useEffect(() => {
    const host = panelRef.current;
    if (!host || host.getAttribute('data-psw-engine')) return;
    const w = window as unknown as { ProReaderAssist?: { mount?: (el: HTMLElement) => void } };
    if (w.ProReaderAssist?.mount) { w.ProReaderAssist.mount(host); return; }
    if (document.querySelector('script[data-psw-engine-src]')) return;
    const s = document.createElement('script');
    s.src = '/pro-site-widgets.js?v=3.0.1';
    s.setAttribute('data-psw-engine-src', '1');
    s.setAttribute('data-host', 'react');
    document.body.appendChild(s);
  });

  const saveConsent = (mode: 'all' | 'essential' | 'custom') => {
    const analytics = mode === 'all' ? true : mode === 'essential' ? false : analyticsOk;
    const marketing = mode === 'all' ? true : mode === 'essential' ? false : marketingOk;
    const payload = { essential: true, analytics, marketing, ts: new Date().toISOString() };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
      document.cookie = `${CONSENT_KEY}=${encodeURIComponent(mode)}; path=/; max-age=31536000; SameSite=Lax`;
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === 'function') {
        w.gtag('consent', 'update', {
          analytics_storage: analytics ? 'granted' : 'denied',
          ad_storage: marketing ? 'granted' : 'denied',
          ad_user_data: marketing ? 'granted' : 'denied',
          ad_personalization: marketing ? 'granted' : 'denied',
        });
      }
      window.dispatchEvent(new CustomEvent('site:consent-updated', { detail: payload }));
    } catch {}
    setShowConsent(false);
    setCustomizeConsent(false);
  };

  if (!mounted) return null;

  const activeCount =
    (prefs.scale > 0 ? 1 : 0) +
    (prefs.readableFont ? 1 : 0) +
    (prefs.highContrast ? 1 : 0) +
    (prefs.highlightLinks ? 1 : 0) +
    (prefs.readingGuide ? 1 : 0) +
    (prefs.pauseMotion ? 1 : 0) +
    (speaking !== 'idle' ? 1 : 0);

  return (
    <div data-pro-widgets="true" style={{ ['--psw-accent' as string]: accentColor }}>
      <style>{`
        .psw-trigger-wrap {
          position: fixed;
          z-index: 9990;
          bottom: max(calc(20px + env(safe-area-inset-bottom, 0px)), var(--ba-cookie-lift, 0px), var(--ba-bookbar-lift, 0px), var(--ba-banner-lift, 0px));
          ${position === 'left' ? 'left: 18px;' : 'right: 18px;'}
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        @media (max-width: 767px) {
          .psw-trigger-wrap { bottom: max(calc(${mobileBottomOffset}px + env(safe-area-inset-bottom, 0px)), var(--ba-cookie-lift, 0px), var(--ba-bookbar-lift, 0px), var(--ba-banner-lift, 0px)); ${position === 'left' ? 'left: 12px;' : 'right: 12px;'} }
          html[data-ba-v2="1"] .psw-trigger-wrap[data-psw-top="true"] { display: none; }
          html[data-ba-v2="1"] .psw-trigger { width: 38px; height: 38px; }
        }
        .psw-trigger {
          width: 44px;
          height: 44px;
          border-radius: 9999px;
          border: 1px solid rgba(255,255,255,0.22);
          background: rgba(15, 23, 42, 0.9);
          backdrop-filter: blur(10px);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
          transition: transform 0.16s ease, background 0.16s ease;
          position: relative;
          padding: 0;
        }
        @media (hover: hover) and (pointer: fine) { .psw-trigger:hover { transform: translateY(-1px); background: var(--psw-accent, #111827); } }
        .psw-trigger:focus-visible { outline: 2px solid var(--psw-accent, #2563eb); outline-offset: 3px; }
        .psw-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          min-width: 18px;
          height: 18px;
          border-radius: 9999px;
          background: var(--psw-accent, #2563eb);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #0f172a;
        }
        .psw-panel {
          position: absolute;
          bottom: 54px;
          ${position === 'left' ? 'left: 0;' : 'right: 0;'}
          width: min(336px, calc(100vw - 24px));
          background: rgba(15, 23, 42, 0.97);
          backdrop-filter: blur(16px);
          color: #f8fafc;
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 20px 48px rgba(0,0,0,0.38);
        }
        .psw-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 12px;
        }
        .psw-tile {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          color: #e2e8f0;
          border-radius: 10px;
          padding: 10px;
          font-size: 12.5px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-height: 54px;
          justify-content: space-between;
        }
        .psw-tile[aria-pressed="true"] {
          background: var(--psw-accent, #2563eb);
          border-color: rgba(255,255,255,0.35);
          color: var(--psw-on-accent, #ffffff);
        }
        .psw-cookie {
          position: fixed;
          z-index: 9989;
          bottom: 16px;
          right: 16px;
          left: auto;
          max-width: 440px;
          width: calc(100vw - 32px);
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(16px);
          color: #f1f5f9;
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 14px;
          padding: 14px 16px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.3);
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          font-size: 13px;
          line-height: 1.45;
        }
        @media (max-width: 767px) {
          .psw-cookie {
            left: 12px;
            right: 12px;
            width: auto;
            max-width: none;
            bottom: max(${mobileBottomOffset}px, var(--ba-bookbar-lift, 0px));
            padding: 10px 12px;
            font-size: 12px;
          }
        }
        .psw-btn-primary {
          background: var(--psw-accent, #2563eb);
          color: #ffffff;
          border: none;
          border-radius: 8px;
          padding: 8px 14px;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          min-height: 36px;
        }
        .psw-btn-ghost {
          background: rgba(255,255,255,0.08);
          color: #e2e8f0;
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          min-height: 36px;
        }
      `}</style>

      {/* Reader Assist panel and button are drawn here by public/pro-site-widgets.js */}
      <div ref={panelRef} className="psw-trigger-wrap" data-psw-top={atTop && !open ? 'true' : 'false'} data-psw-host="true" />

      {showConsent && (
        <aside ref={bannerRef} className="psw-cookie" data-cookie-banner="true" data-pro-cookie="true" role="region" aria-label="Cookie Preferences">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ color: '#cbd5e1' }}>
              <strong style={{ color: '#ffffff', fontWeight: 600 }}>Cookie Preferences.</strong>{' '}
              We use essential cookies to keep this site fast and reliable, plus optional analytics to improve your experience.{' '}
              <a href={privacyHref} style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                Privacy Policy
              </a>
            </div>

            {customizeConsent && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, padding: '8px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', fontSize: 12 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: 0.75 }}>
                  <input type="checkbox" checked disabled /> Essential
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={analyticsOk} onChange={(e) => setAnalyticsOk(e.target.checked)} /> Analytics
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={marketingOk} onChange={(e) => setMarketingOk(e.target.checked)} /> Performance &amp; Ads
                </label>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <button type="button" className="psw-ui psw-btn-primary" onClick={() => saveConsent('all')}>
                Accept All
              </button>
              <button type="button" className="psw-ui psw-btn-ghost" onClick={() => saveConsent('essential')}>
                Essential Only
              </button>
              {customizeConsent ? (
                <button type="button" className="psw-ui psw-btn-ghost" onClick={() => saveConsent('custom')}>
                  Save Choices
                </button>
              ) : (
                <button
                  type="button"
                  className="psw-ui psw-btn-ghost"
                  style={{ marginLeft: 'auto', border: 'none', background: 'transparent', color: '#94a3b8', padding: '6px 8px' }}
                  onClick={() => setCustomizeConsent(true)}
                >
                  Preferences
                </button>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
