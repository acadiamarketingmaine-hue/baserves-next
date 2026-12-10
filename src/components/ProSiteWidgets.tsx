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

  // Apply reader-assist preferences to <html> & <video> elements
  const triggerRef = useRef<HTMLButtonElement>(null);
  const srRef = useRef<HTMLDivElement>(null);
  const prevOpenRef = useRef<boolean>(false);
  const origInlineMapRef = useRef<WeakMap<HTMLElement, { fs: string; fsP: string; lh: string; lhP: string }>>(new WeakMap());
  const isScalingRef = useRef<boolean>(false);
  const speechStateRef = useRef<{ chunks: { text: string; el: HTMLElement | null }[]; idx: number; activeEl: HTMLElement | null; runId: number }>({
    chunks: [],
    idx: 0,
    activeEl: null,
    runId: 0,
  });
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

  const announce = (msg: string) => {
    const el = srRef.current;
    if (!el) return;
    el.textContent = '';
    window.setTimeout(() => {
      if (srRef.current) srRef.current.textContent = msg;
    }, 20);
  };

  const clearInlineScale = () => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-psw-scaled="1"]');
    nodes.forEach((el) => {
      const orig = origInlineMapRef.current.get(el);
      if (orig) {
        if (orig.fs) el.style.setProperty('font-size', orig.fs, orig.fsP || '');
        else el.style.removeProperty('font-size');
        if (orig.lh) el.style.setProperty('line-height', orig.lh, orig.lhP || '');
        else el.style.removeProperty('line-height');
        origInlineMapRef.current.delete(el);
      } else {
        el.style.removeProperty('font-size');
        el.style.removeProperty('line-height');
      }
      el.removeAttribute('data-psw-scaled');
    });
  };

  const syncTextScale = (scale: 0 | 1 | 2) => {
    const root = document.documentElement;
    if (!document.body) {
      root.dataset.proScale = String(scale);
      return;
    }
    if (scale <= 0) {
      isScalingRef.current = true;
      root.dataset.proScale = '0';
      clearInlineScale();
      isScalingRef.current = false;
      return;
    }
    const factor = scale === 1 ? 1.12 : 1.25;
    isScalingRef.current = true;
    try {
      clearInlineScale();
      root.dataset.proScale = '0';
      const candidates: [HTMLElement, number, number][] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
      let node = walker.nextNode();
      while (node) {
        const el = node as HTMLElement;
        node = walker.nextNode();
        if (el.closest('[data-pro-widgets],[data-pro-cookie],svg,math,canvas,video,audio,iframe,script,style,noscript,template')) continue;
        const tag = el.tagName;
        let hasText = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' ||
          ((tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4' || tag === 'H5' || tag === 'H6' || tag === 'P' || tag === 'LI' || tag === 'BLOCKQUOTE' || tag === 'FIGCAPTION') && (el.textContent || '').trim().length > 0);
        if (!hasText) {
          for (let child = el.firstChild; child; child = child.nextSibling) {
            if (child.nodeType === 3 && child.nodeValue && child.nodeValue.trim().length > 0) {
              hasText = true;
              break;
            }
          }
        }
        if (!hasText) continue;
        const cs = window.getComputedStyle(el);
        const baseFs = parseFloat(cs.fontSize);
        if (!baseFs || Number.isNaN(baseFs) || baseFs <= 0) continue;
        const baseLh = parseFloat(cs.lineHeight);
        candidates.push([el, baseFs, baseLh]);
      }
      root.dataset.proScale = String(scale);
      for (let j = 0; j < candidates.length; j++) {
        const [target, baseFs, baseLh] = candidates[j];
        const targetFs = baseFs * factor;
        const targetLh = !Number.isNaN(baseLh) ? baseLh * factor : null;
        if (!origInlineMapRef.current.has(target)) {
          origInlineMapRef.current.set(target, {
            fs: target.style.getPropertyValue('font-size'),
            fsP: target.style.getPropertyPriority('font-size'),
            lh: target.style.getPropertyValue('line-height'),
            lhP: target.style.getPropertyPriority('line-height'),
          });
        }
        target.setAttribute('data-psw-scaled', '1');
        target.style.setProperty('font-size', `${targetFs.toFixed(2)}px`, 'important');
        if (targetLh !== null) {
          target.style.setProperty('line-height', `${targetLh.toFixed(2)}px`, 'important');
        }
      }
    } finally {
      isScalingRef.current = false;
    }
  };

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.toggle('pro-a11y-readable', prefs.readableFont);
    root.classList.toggle('pro-a11y-contrast', prefs.highContrast);
    root.classList.toggle('pro-a11y-links', prefs.highlightLinks);
    root.classList.toggle('pro-a11y-pause', prefs.pauseMotion);
    syncTextScale(prefs.scale);

    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(prefs));
    } catch {}

    if (prefs.pauseMotion) {
      document.querySelectorAll('video').forEach((v) => {
        try { v.pause(); } catch {}
      });
      root.dataset.proWasPaused = '1';
    } else if (root.dataset.proWasPaused === '1') {
      delete root.dataset.proWasPaused;
      document.querySelectorAll('video[autoplay]').forEach((v) => {
        try { (v as HTMLVideoElement).play().catch(() => {}); } catch {}
      });
    }
    try {
      window.dispatchEvent(new CustomEvent('a11y:reduce-motion-change', { detail: { reduceMotion: prefs.pauseMotion } }));
    } catch {}
  }, [prefs, mounted]);

  // Keep text scaling synced on route changes, resize, and dynamic DOM mounts while scale > 0
  useEffect(() => {
    if (!mounted || prefs.scale <= 0) return;
    let resizeTimer: number | null = null;
    let rafId: number | null = null;
    const schedule = () => {
      if (isScalingRef.current) return;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!isScalingRef.current) syncTextScale(prefs.scale);
      });
    };
    schedule();
    const onResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => syncTextScale(prefs.scale), 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    let observer: MutationObserver | null = null;
    if (typeof MutationObserver === 'function' && document.body) {
      observer = new MutationObserver((mutations) => {
        if (isScalingRef.current) return;
        for (let i = 0; i < mutations.length; i++) {
          const t = mutations[i].target;
          if (t && t.nodeType === 1 && !(t as Element).closest('[data-pro-widgets],[data-pro-cookie]')) {
            schedule();
            break;
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener('resize', onResize);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [mounted, prefs.scale, pathname]);

  // Capture-phase video play blocker while Pause Motion is active
  useEffect(() => {
    if (!mounted || !prefs.pauseMotion) return;
    const onPlay = (e: Event) => {
      const t = e.target as HTMLVideoElement | null;
      if (t && t.tagName === 'VIDEO' && !t.controls) {
        try { t.pause(); } catch {}
      }
    };
    document.addEventListener('play', onPlay, true);
    return () => document.removeEventListener('play', onPlay, true);
  }, [mounted, prefs.pauseMotion]);

  // Reading guide pointer + touch + keyboard focus tracker
  useEffect(() => {
    if (!prefs.readingGuide) return;
    const onMove = (e: MouseEvent) => setGuideY(e.clientY);
    const onTouch = (e: TouchEvent) => {
      if (e.touches[0]) setGuideY(e.touches[0].clientY);
    };
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t || typeof t.getBoundingClientRect !== 'function') return;
      if (t.closest('[data-pro-widgets],[data-pro-cookie]')) return;
      const r = t.getBoundingClientRect();
      if (r.height > 0) setGuideY(r.top + r.height / 2);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    document.addEventListener('focusin', onFocusIn);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [prefs.readingGuide]);

  // Keyboard shortcuts (Alt+A / Mac Option+A toggles Reader Assist, Escape closes) + focus management
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyA' || (e.key && e.key.toLowerCase() === 'a'))) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (open && panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      const firstBtn = panelRef.current?.querySelector<HTMLButtonElement>('.psw-panel button');
      if (firstBtn) {
        try { firstBtn.focus(); } catch {}
      }
    }
    prevOpenRef.current = open;
  }, [open]);

  const clearReadingHighlight = () => {
    const st = speechStateRef.current;
    if (st.activeEl) {
      st.activeEl.removeAttribute('data-psw-reading');
      st.activeEl = null;
    }
    document.querySelectorAll('[data-psw-reading="true"]').forEach((el) => {
      el.removeAttribute('data-psw-reading');
    });
  };

  const stopSpeech = () => {
    speechStateRef.current.runId += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    clearReadingHighlight();
    speechStateRef.current.chunks = [];
    speechStateRef.current.idx = 0;
    setSpeaking('idle');
  };

  // Cleanup speech on unmount, route change, or hidden tab
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && speaking !== 'idle') stopSpeech();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [speaking]);

  useEffect(() => {
    return () => {
      speechStateRef.current.runId += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      clearReadingHighlight();
    };
  }, [pathname]);

  const splitSpeechChunks = (text: string, el: HTMLElement | null): { text: string; el: HTMLElement | null }[] => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const parts = clean.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [clean];
    const out: { text: string; el: HTMLElement | null }[] = [];
    let buf = '';
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i].trim();
      if (!seg) continue;
      if (seg.length > 220) {
        if (buf) { out.push({ text: buf.trim(), el }); buf = ''; }
        const words = seg.split(/\s+/);
        let line = '';
        for (let w = 0; w < words.length; w++) {
          if ((`${line} ${words[w]}`).trim().length > 220) {
            if (line) out.push({ text: line.trim(), el });
            line = words[w];
          } else {
            line = line ? `${line} ${words[w]}` : words[w];
          }
        }
        if (line) out.push({ text: line.trim(), el });
      } else if ((`${buf} ${seg}`).trim().length > 220) {
        if (buf) out.push({ text: buf.trim(), el });
        buf = seg;
      } else {
        buf = buf ? `${buf} ${seg}` : seg;
      }
    }
    if (buf) out.push({ text: buf.trim(), el });
    return out;
  };

  const speakNextChunk = (runId: number) => {
    const st = speechStateRef.current;
    if (!speechSupported || runId !== st.runId) return;
    if (st.idx >= st.chunks.length) {
      clearReadingHighlight();
      setSpeaking('idle');
      announce('Finished reading page');
      return;
    }
    const item = st.chunks[st.idx];
    clearReadingHighlight();
    if (item.el) {
      st.activeEl = item.el;
      item.el.setAttribute('data-psw-reading', 'true');
      try {
        const r = item.el.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) {
          item.el.scrollIntoView({ block: 'nearest', behavior: prefs.pauseMotion ? 'auto' : 'smooth' });
        }
      } catch {}
    }
    const utter = new SpeechSynthesisUtterance(item.text);
    utter.rate = 1.0;
    utter.onend = () => {
      if (runId !== speechStateRef.current.runId) return;
      speechStateRef.current.idx += 1;
      speakNextChunk(runId);
    };
    utter.onerror = (ev) => {
      if (runId !== speechStateRef.current.runId) return;
      if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
      clearReadingHighlight();
      setSpeaking('idle');
    };
    window.speechSynthesis.speak(utter);
  };

  const toggleSpeech = () => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    if (speaking === 'playing') {
      synth.pause();
      setSpeaking('paused');
      announce('Reading paused');
      return;
    }
    if (speaking === 'paused') {
      setSpeaking('playing');
      if (synth.paused) {
        synth.resume();
      } else {
        speechStateRef.current.runId += 1;
        synth.cancel();
        speakNextChunk(speechStateRef.current.runId);
      }
      announce('Reading resumed');
      return;
    }
    synth.cancel();
    const sel = window.getSelection ? window.getSelection()?.toString().trim() || '' : '';
    let chunks: { text: string; el: HTMLElement | null }[] = [];
    if (sel.length > 2) {
      chunks = splitSpeechChunks(sel, null);
    } else {
      const container = document.querySelector('main, article, [role="main"]') || document.body;
      const selector = 'h1, h2, h3, h4, p, li, blockquote, figcaption';
      const raw = Array.from(container.querySelectorAll<HTMLElement>(selector));
      for (let i = 0; i < raw.length; i++) {
        const el = raw[i];
        if (el.closest('[data-pro-widgets],[data-pro-cookie],[data-cookie-banner],nav,[aria-hidden="true"],[hidden],script,style')) continue;
        if (el.hidden || el.getAttribute('aria-hidden') === 'true') continue;
        const cs = window.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0 || el.getClientRects().length === 0) continue;
        if (el.querySelector(selector)) continue;
        const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length <= 2) continue;
        chunks.push(...splitSpeechChunks(txt, el));
        if (chunks.length >= 250) break;
      }
    }
    if (!chunks.length) {
      announce('No readable text found');
      return;
    }
    speechStateRef.current.chunks = chunks;
    speechStateRef.current.idx = 0;
    speechStateRef.current.runId += 1;
    setSpeaking('playing');
    announce('Reading page aloud');
    speakNextChunk(speechStateRef.current.runId);
  };

  const resetAll = () => {
    setPrefs(DEFAULT_A11Y);
    stopSpeech();
    announce('Reader Assist preferences reset');
  };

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
        html[data-pro-scale="1"],
        html[data-pro-scale="2"],
        html[data-pro-scale="1"] body,
        html[data-pro-scale="2"] body { overflow-x: clip !important; }
        html[data-pro-scale="1"] :is(h1,h2,h3,h4,p,li,a,blockquote,td,th),
        html[data-pro-scale="2"] :is(h1,h2,h3,h4,p,li,a,blockquote,td,th) { overflow-wrap: break-word; }
        html.pro-a11y-readable body,
        html.pro-a11y-readable :is(h1,h2,h3,h4,h5,h6,p,li,a,span,div,button,label,input,textarea,select,td,th,blockquote,figcaption,dt,dd,summary,cite,small,strong,em,b,i,time,address):not([data-pro-widgets]):not([data-pro-widgets] *):not([data-pro-cookie]):not([data-pro-cookie] *):not(svg):not(svg *):not([class*="fa-"]):not([class*="icon"]) {
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
          font-style: normal !important;
          letter-spacing: 0.025em !important;
          word-spacing: 0.08em !important;
        }
        html.pro-a11y-readable :is(p,li,blockquote,dd,figcaption,td,th):not([data-pro-widgets] *):not([data-pro-cookie] *) {
          line-height: 1.72 !important;
        }
        html.pro-a11y-readable :is(h1,h2,h3,h4,h5,h6):not([data-pro-widgets] *):not([data-pro-cookie] *) {
          line-height: 1.25 !important;
        }
        html.pro-a11y-contrast body::before,
        html.pro-a11y-contrast body::after { background-image: none !important; }
        html.pro-a11y-contrast body,
        html.pro-a11y-contrast :is(main,section,article,header,footer,nav,aside,form,fieldset,table,thead,tbody,tr,td,th,blockquote,details,dialog):not([data-pro-widgets]):not([data-pro-widgets] *):not([data-pro-cookie]):not([data-pro-cookie] *) {
          background-color: #0a0e17 !important;
          background-image: none !important;
          color: #ffffff !important;
          border-color: rgba(255,255,255,0.45) !important;
        }
        html.pro-a11y-contrast :is(h1,h2,h3,h4,h5,h6,p,li,span,div,label,td,th,blockquote,figcaption,dt,dd,summary,cite,small,strong,em,b,i,time,address):not([data-pro-widgets]):not([data-pro-widgets] *):not([data-pro-cookie]):not([data-pro-cookie] *):not(a):not(a *):not(button):not(button *) {
          color: #ffffff !important;
          opacity: 1 !important;
          text-shadow: 0 1px 2px rgba(0,0,0,0.85) !important;
        }
        html.pro-a11y-contrast a[href]:not([data-pro-widgets] *):not([data-pro-cookie] *),
        html.pro-a11y-contrast a[href]:not([data-pro-widgets] *):not([data-pro-cookie] *) * {
          color: #fde047 !important;
          background-color: #0a0e17 !important;
          background-image: none !important;
          border-color: #fde047 !important;
          text-decoration: underline !important;
          text-decoration-thickness: 2px !important;
          text-underline-offset: 3px !important;
          opacity: 1 !important;
        }
        html.pro-a11y-contrast :is(button,input[type="submit"],input[type="button"]):not(.psw-ui):not([data-pro-widgets] *):not([data-pro-cookie] *) {
          background-color: #fde047 !important;
          background-image: none !important;
          color: #0a0e17 !important;
          border: 2px solid #ffffff !important;
          text-shadow: none !important;
          font-weight: 700 !important;
          opacity: 1 !important;
        }
        html.pro-a11y-contrast :is(button,input[type="submit"],input[type="button"]):not(.psw-ui):not([data-pro-widgets] *):not([data-pro-cookie] *) * {
          color: #0a0e17 !important;
          background-color: transparent !important;
          text-shadow: none !important;
        }
        html.pro-a11y-contrast :is(input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]),textarea,select):not([data-pro-widgets] *):not([data-pro-cookie] *) {
          background-color: #111827 !important;
          color: #ffffff !important;
          border: 2px solid #ffffff !important;
        }
        html.pro-a11y-contrast :is(section,header,[class*="hero"]) > :is(img,video,picture),
        html.pro-a11y-contrast [class*="hero"] :is(img,video) {
          filter: brightness(0.42) contrast(1.1) !important;
        }
        html.pro-a11y-links :is(a[href],button:not(.psw-ui)):not([data-pro-widgets] *):not([data-pro-cookie] *) {
          text-decoration: underline !important;
          text-decoration-thickness: 2.5px !important;
          text-underline-offset: 3px !important;
          outline: 2px solid #facc15 !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 0 4px rgba(15,23,42,0.92) !important;
          border-radius: 3px;
        }
        html.pro-a11y-pause *,
        html.pro-a11y-pause *::before,
        html.pro-a11y-pause *::after {
          animation-duration: 0.001ms !important;
          animation-iteration-count: 1 !important;
          animation-play-state: paused !important;
          transition-duration: 0.001ms !important;
          scroll-behavior: auto !important;
        }
        html.pro-a11y-pause :is(.reveal,[data-reveal],[class*="reveal"]) {
          opacity: 1 !important;
          transform: none !important;
        }
        [data-psw-reading="true"] {
          background-color: rgba(250, 204, 21, 0.22) !important;
          outline: 2px solid #facc15 !important;
          outline-offset: 4px !important;
          border-radius: 4px;
        }
        .psw-sr {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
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

      <div ref={srRef} className="psw-sr" aria-live="polite" aria-atomic="true" />

      {prefs.readingGuide && (
        <div
          aria-hidden="true"
          data-psw-guide="true"
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            top: Math.max(0, Math.round(guideY - 20)),
            height: 40,
            borderTop: '2px solid #facc15',
            borderBottom: '2px solid #facc15',
            background: 'rgba(250, 204, 21, 0.10)',
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.24)',
            pointerEvents: 'none',
            zIndex: 9988,
          }}
        />
      )}

      <div ref={panelRef} className="psw-trigger-wrap" data-psw-top={atTop && !open ? 'true' : 'false'}>
        {open && (
          <div className="psw-panel" role="dialog" aria-label="Reader Assist and Accessibility Tools">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em' }}>Reader Assist</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Reading &amp; display preferences (Alt+A)</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {activeCount > 0 && (
                  <button type="button" className="psw-ui psw-btn-ghost" style={{ padding: '4px 8px', minHeight: 28, fontSize: 11 }} onClick={resetAll}>
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  className="psw-ui psw-btn-ghost"
                  style={{ padding: '4px 8px', minHeight: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                  aria-label="Close Reader Assist"
                  onClick={() => { setOpen(false); triggerRef.current?.focus(); }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Read Aloud bar */}
            {speechSupported && (
              <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="psw-ui psw-btn-primary"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                  onClick={toggleSpeech}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                  {speaking === 'playing' ? 'Pause Reading' : speaking === 'paused' ? 'Resume Reading' : 'Read Page Aloud'}
                </button>
                {speaking !== 'idle' && (
                  <button type="button" className="psw-ui psw-btn-ghost" onClick={() => { stopSpeech(); announce('Reading stopped'); }} aria-label="Stop Reading">
                    Stop
                  </button>
                )}
              </div>
            )}

            <div className="psw-grid">
              <button
                type="button"
                className="psw-ui psw-tile"
                aria-pressed={prefs.scale > 0}
                onClick={() => setPrefs((p) => {
                  const next = ((p.scale + 1) % 3) as 0 | 1 | 2;
                  announce(`Text size ${next === 0 ? '100%' : next === 1 ? '112%' : '125%'}`);
                  return { ...p, scale: next };
                })}
              >
                <span style={{ fontSize: 11, opacity: 0.8 }}>{prefs.scale === 0 ? '100%' : prefs.scale === 1 ? '112%' : '125%'}</span>
                <span>Text Size</span>
              </button>

              <button
                type="button"
                className="psw-ui psw-tile"
                aria-pressed={prefs.readableFont}
                onClick={() => setPrefs((p) => {
                  const next = !p.readableFont;
                  announce(`Readable font ${next ? 'enabled' : 'disabled'}`);
                  return { ...p, readableFont: next };
                })}
              >
                <span style={{ fontSize: 11, opacity: 0.8 }}>Aa</span>
                <span>Readable Font</span>
              </button>

              <button
                type="button"
                className="psw-ui psw-tile"
                aria-pressed={prefs.highContrast}
                onClick={() => setPrefs((p) => {
                  const next = !p.highContrast;
                  announce(`High contrast ${next ? 'enabled' : 'disabled'}`);
                  return { ...p, highContrast: next };
                })}
              >
                <span style={{ fontSize: 11, opacity: 0.8 }}>AAA</span>
                <span>High Contrast</span>
              </button>

              <button
                type="button"
                className="psw-ui psw-tile"
                aria-pressed={prefs.highlightLinks}
                onClick={() => setPrefs((p) => {
                  const next = !p.highlightLinks;
                  announce(`Highlight links ${next ? 'enabled' : 'disabled'}`);
                  return { ...p, highlightLinks: next };
                })}
              >
                <span style={{ fontSize: 11, opacity: 0.8 }}>Links</span>
                <span>Highlight Links</span>
              </button>

              <button
                type="button"
                className="psw-ui psw-tile"
                aria-pressed={prefs.readingGuide}
                onClick={() => setPrefs((p) => {
                  const next = !p.readingGuide;
                  announce(`Reading guide ${next ? 'enabled' : 'disabled'}`);
                  return { ...p, readingGuide: next };
                })}
              >
                <span style={{ fontSize: 11, opacity: 0.8 }}>Line</span>
                <span>Reading Guide</span>
              </button>

              <button
                type="button"
                className="psw-ui psw-tile"
                aria-pressed={prefs.pauseMotion}
                onClick={() => setPrefs((p) => {
                  const next = !p.pauseMotion;
                  announce(`Pause motion ${next ? 'enabled' : 'disabled'}`);
                  return { ...p, pauseMotion: next };
                })}
              >
                <span style={{ fontSize: 11, opacity: 0.8 }}>Still</span>
                <span>Pause Motion</span>
              </button>
            </div>
          </div>
        )}

        <button
          ref={triggerRef}
          type="button"
          className="psw-ui psw-trigger"
          aria-label="Open Reader Assist and Accessibility Options"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          title="Reader Assist (Alt+A)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="5" r="2" />
            <path d="M5 9h14" />
            <path d="M12 9v5" />
            <path d="M9 20l3-6 3 6" />
          </svg>
          {activeCount > 0 && <span className="psw-badge">{activeCount}</span>}
        </button>
      </div>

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
