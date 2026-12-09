'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { GallerySlide } from '@/lib/park-galleries'

export interface ModalPhotoSlideshowProps {
  slides: GallerySlide[]
  title: string
  aspectClassName?: string
  roundedClassName?: string
  fit?: 'cover' | 'contain'
  showThumbnails?: boolean
  overlayBottomLeft?: ReactNode
  className?: string
  /** Optional external trigger to open the full-screen lightbox at a specific slide index. */
  externalLightboxRequest?: { index: number; nonce: number } | null
}

/**
 * Shared interactive multi-photo slideshow + full-screen zoom lightbox for all
 * BA Services booking and quick-view modals.
 * - Inline stage: clickable photo (opens lightbox), top-right expand counter pill,
 *   prev/next circular controls, mobile swipe, and interactive thumbnail filmstrip.
 * - Full-screen lightbox (portal at z-[10080]): Escape closes ONLY the lightbox
 *   (preserving the underlying booking/quick-view modal), arrow keys + swipe navigate,
 *   and bottom thumbnail dock jumps to any photo.
 */
export default function ModalPhotoSlideshow({
  slides,
  title,
  aspectClassName = 'aspect-[16/10]',
  roundedClassName = 'rounded-[12px]',
  fit = 'cover',
  showThumbnails = true,
  overlayBottomLeft,
  className = '',
  externalLightboxRequest,
}: ModalPhotoSlideshowProps) {
  const [failedSrcs, setFailedSrcs] = useState<Set<string>>(() => new Set())
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const touchStartX = useRef<number | null>(null)
  const lightboxTouchStartX = useRef<number | null>(null)

  const validSlides = useMemo(() => {
    const seen = new Set<string>()
    const out: GallerySlide[] = []
    for (const s of slides) {
      if (!s?.src || failedSrcs.has(s.src) || seen.has(s.src)) continue
      seen.add(s.src)
      out.push(s)
    }
    return out.length > 0 ? out : slides.slice(0, 1)
  }, [slides, failedSrcs])

  // Reset active index to 0 when the lead photo changes (e.g., switching park/unit/site)
  const leadSrc = slides[0]?.src ?? ''
  useEffect(() => {
    setActiveIndex(0)
  }, [leadSrc])

  // Clamp index if failed images shortened the list
  useEffect(() => {
    if (activeIndex >= validSlides.length && validSlides.length > 0) {
      setActiveIndex(0)
    }
  }, [activeIndex, validSlides.length])

  // Allow parent (e.g. clicking a Step 2 campsite thumbnail) to open the lightbox directly
  useEffect(() => {
    if (!externalLightboxRequest) return
    const idx = Math.max(0, Math.min(externalLightboxRequest.index, Math.max(0, validSlides.length - 1)))
    setActiveIndex(idx)
    setLightboxOpen(true)
  }, [externalLightboxRequest, validSlides.length])

  const goPrev = useCallback(() => {
    if (validSlides.length <= 1) return
    setActiveIndex((i) => (i - 1 + validSlides.length) % validSlides.length)
  }, [validSlides.length])

  const goNext = useCallback(() => {
    if (validSlides.length <= 1) return
    setActiveIndex((i) => (i + 1) % validSlides.length)
  }, [validSlides.length])

  const markFailed = useCallback((src: string) => {
    setFailedSrcs((prev) => {
      if (prev.has(src)) return prev
      const next = new Set(prev)
      next.add(src)
      return next
    })
  }, [])

  // Capture-phase keyboard handler so Escape closes ONLY the lightbox (not parent modal!)
  useEffect(() => {
    if (!lightboxOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        setLightboxOpen(false)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        e.stopImmediatePropagation()
        goPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        e.stopImmediatePropagation()
        goNext()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [lightboxOpen, goPrev, goNext])

  const current = validSlides[activeIndex] ?? validSlides[0]
  if (!current) return null

  const total = validSlides.length
  const visibleThumbs = validSlides.slice(0, 6)
  const overflowCount = Math.max(0, total - visibleThumbs.length)

  return (
    <div data-ba-slideshow="" className={`w-full ${className}`}>
      {/* Inline Main Stage */}
      <div
        className={`group/slide relative w-full overflow-hidden border border-[#e5e7eb]/80 ${aspectClassName} ${roundedClassName} ${
          fit === 'contain' ? 'bg-white p-3' : 'bg-[#132218]'
        }`}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || total <= 1) return
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
          const delta = endX - touchStartX.current
          touchStartX.current = null
          if (delta < -40) goNext()
          else if (delta > 40) goPrev()
        }}
      >
        <button
          type="button"
          data-ba-slideshow-open=""
          onClick={() => setLightboxOpen(true)}
          aria-label={`Open full-screen photo gallery for ${title} (${activeIndex + 1} of ${total})`}
          className="relative block h-full w-full cursor-zoom-in text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#c9a227]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={current.src}
            src={current.src}
            alt={current.caption || title}
            onError={() => {
              if (validSlides.length > 1) markFailed(current.src)
            }}
            className={
              fit === 'contain'
                ? 'h-full w-full object-contain'
                : 'h-full w-full object-cover transition-transform duration-300 group-hover/slide:scale-[1.025]'
            }
          />
          {fit === 'cover' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
            />
          )}
        </button>

        {/* Top-right expand & counter pill */}
        <button
          type="button"
          data-ba-slideshow-pill=""
          onClick={() => setLightboxOpen(true)}
          aria-label={`Expand ${title} photo gallery`}
          className="absolute right-2.5 top-2.5 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/62 px-2.5 py-1 text-[11.5px] font-semibold tabular-nums text-white backdrop-blur-sm transition-colors hover:bg-black/82"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5 shrink-0"
          >
            <path d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9.25 6.75M2.5 13.5l4.25-4.25" />
          </svg>
          <span>{total > 1 ? `${activeIndex + 1} / ${total}` : 'Zoom'}</span>
        </button>

        {/* Left / Right Slideshow Arrows */}
        {total > 1 && (
          <>
            <button
              type="button"
              data-ba-slideshow-prev=""
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation()
                goPrev()
              }}
              className="absolute left-2.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/58 text-white backdrop-blur-sm transition-colors hover:bg-black/82 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.3} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <button
              type="button"
              data-ba-slideshow-next=""
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation()
                goNext()
              }}
              className="absolute right-2.5 top-1/2 z-10 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/58 text-white backdrop-blur-sm transition-colors hover:bg-black/82 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.3} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </>
        )}

        {/* Optional Bottom-Left Overlay Slot */}
        {overlayBottomLeft && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-12 z-10">
            {overlayBottomLeft}
          </div>
        )}
      </div>

      {/* Interactive Thumbnail Filmstrip */}
      {showThumbnails && total > 1 && (
        <div
          data-ba-slideshow-thumbs=""
          className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5"
        >
          {visibleThumbs.map((slide, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={`${slide.src}-${idx}`}
                type="button"
                aria-label={`Show photo ${idx + 1} of ${total}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => setActiveIndex(idx)}
                className={`relative h-9 w-[54px] shrink-0 cursor-pointer overflow-hidden rounded-[6px] border transition-all ${
                  isActive
                    ? 'border-[#163822] opacity-100 ring-2 ring-[#163822]/45'
                    : 'border-[#d6dfd9] opacity-65 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.src}
                  alt={slide.caption || `${title} photo ${idx + 1}`}
                  loading="eager"
                  onError={() => markFailed(slide.src)}
                  className="h-full w-full object-cover"
                />
              </button>
            )
          })}
          {overflowCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveIndex(6)
                setLightboxOpen(true)
              }}
              aria-label={`View all ${total} photos in lightbox`}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#163822]/25 bg-[#f2f6f4] px-2.5 text-[11.5px] font-bold text-[#163822] transition-colors hover:border-[#163822] hover:bg-[#e5efe9]"
            >
              +{overflowCount}
            </button>
          )}
        </div>
      )}

      {/* Full-Screen Portal Lightbox */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} photo gallery`}
            data-ba-lightbox="open"
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[10080] flex flex-col bg-[#07110b]/94 text-white backdrop-blur-md"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex shrink-0 items-center justify-between gap-4 border-b border-white/12 px-4 py-3.5 sm:px-6"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#e2c25a] tabular-nums">
                  Photo {activeIndex + 1} of {total}
                </p>
                <p className="truncate text-[15px] font-semibold text-white sm:text-[17px]">
                  {current.caption || title}
                </p>
              </div>
              <button
                type="button"
                data-ba-lightbox-close=""
                aria-label="Close photo lightbox"
                onClick={() => setLightboxOpen(false)}
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-white/25 bg-white/10 text-white transition-colors hover:border-white/60 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Center Full-Res Photo Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                lightboxTouchStartX.current = e.touches[0]?.clientX ?? null
              }}
              onTouchEnd={(e) => {
                if (lightboxTouchStartX.current === null || total <= 1) return
                const endX = e.changedTouches[0]?.clientX ?? lightboxTouchStartX.current
                const delta = endX - lightboxTouchStartX.current
                lightboxTouchStartX.current = null
                if (delta < -40) goNext()
                else if (delta > 40) goPrev()
              }}
              className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-16"
            >
              {total > 1 && (
                <button
                  type="button"
                  data-ba-lightbox-prev=""
                  aria-label="Previous photo"
                  onClick={goPrev}
                  className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/85 sm:left-5 sm:h-12 sm:w-12"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={`lb-${current.src}`}
                src={current.src}
                alt={current.caption || title}
                className="max-h-[72vh] max-w-[90vw] rounded-[8px] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
              />

              {total > 1 && (
                <button
                  type="button"
                  data-ba-lightbox-next=""
                  aria-label="Next photo"
                  onClick={goNext}
                  className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/85 sm:right-5 sm:h-12 sm:w-12"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              )}
            </div>

            {/* Bottom Thumbnail Dock */}
            {total > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex shrink-0 items-center justify-start gap-2 overflow-x-auto border-t border-white/12 bg-black/45 px-4 py-3 sm:justify-center sm:px-6"
              >
                {validSlides.map((slide, idx) => {
                  const active = idx === activeIndex
                  return (
                    <button
                      key={`lb-thumb-${slide.src}-${idx}`}
                      type="button"
                      aria-label={`Jump to photo ${idx + 1}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`relative h-12 w-[72px] shrink-0 cursor-pointer overflow-hidden rounded-[6px] border-2 transition-all ${
                        active
                          ? 'border-[#c9a227] opacity-100 scale-[1.04]'
                          : 'border-transparent opacity-55 hover:opacity-95'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.src}
                        alt={slide.caption || `${title} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
