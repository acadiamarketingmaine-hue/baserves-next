'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { getParkConditionsForPath } from '@/data/park-verified-seasons'
import './park-conditions.css'

interface CachedParkWeather {
  tempF: number
  code: number
  isDay: boolean
  condition: string
  fetchedAt: number
}

const CLIENT_CACHE_TTL_MS = 30 * 60 * 1000
const FETCH_TIMEOUT_MS = 6500

function readSessionWeather(slug: string): CachedParkWeather | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(`ba_park_weather_v1:${slug}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CachedParkWeather>
    if (
      typeof parsed.tempF === 'number' &&
      typeof parsed.code === 'number' &&
      typeof parsed.isDay === 'boolean' &&
      typeof parsed.condition === 'string' &&
      typeof parsed.fetchedAt === 'number' &&
      Date.now() - parsed.fetchedAt < CLIENT_CACHE_TTL_MS
    ) {
      return parsed as CachedParkWeather
    }
  } catch {
    // Ignore storage read restrictions
  }
  return null
}

function writeSessionWeather(slug: string, entry: CachedParkWeather): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(`ba_park_weather_v1:${slug}`, JSON.stringify(entry))
  } catch {
    // Ignore storage quota restrictions
  }
}

/**
 * Minimalist 22px 1.75px-stroke weather icon (Grand Canyon weather style;
 * zero cartoon fills, zero icon boxes, zero clip-art).
 */
function WeatherStrokeIcon({ code, isDay }: { code: number; isDay: boolean }) {
  if (code === 0 || code === 1) {
    if (isDay) {
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ba-pc-icon"
        >
          <circle cx="12" cy="12" r="4.25" />
          <path d="M12 2.75v2M12 19.25v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.75 12h2M19.25 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )
    }
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ba-pc-icon"
      >
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
    )
  }

  if (code === 2) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ba-pc-icon"
      >
        <path d="M12 3v1.75M5.6 5.6l1.2 1.2M18.4 5.6l-1.2 1.2" />
        <path d="M8.5 11.25a3.5 3.5 0 0 1 6.2-2.2" />
        <path d="M7.5 19h9.25a3.75 3.75 0 0 0 .55-7.46 5 5 0 0 0-9.55-1.04A3.5 3.5 0 0 0 7.5 19Z" />
      </svg>
    )
  }

  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ba-pc-icon"
      >
        <path d="M6.5 15h11a3.5 3.5 0 0 0 .5-6.96 5 5 0 0 0-9.65-1.2A3.75 3.75 0 0 0 6.5 15Z" />
        <path d="M9 18.25l-.75 2M13 18.25l-.75 2M17 18.25l-.75 2" />
      </svg>
    )
  }

  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ba-pc-icon"
      >
        <path d="M6.5 15h11a3.5 3.5 0 0 0 .5-6.96 5 5 0 0 0-9.65-1.2A3.75 3.75 0 0 0 6.5 15Z" />
        <path d="M9 18.5h.01M12.5 20h.01M16 18.5h.01" strokeWidth={2.4} />
      </svg>
    )
  }

  if (code >= 95 && code <= 99) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ba-pc-icon"
      >
        <path d="M6.5 14.5h11a3.5 3.5 0 0 0 .5-6.96 5 5 0 0 0-9.65-1.2A3.75 3.75 0 0 0 6.5 14.5Z" />
        <path d="M12.75 14.5L10 19h3l-1.25 3" />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ba-pc-icon"
    >
      <path d="M6.5 16.5h11a3.5 3.5 0 0 0 .5-6.96 5 5 0 0 0-9.65-1.2A3.75 3.75 0 0 0 6.5 16.5Z" />
    </svg>
  )
}

function SeasonCalendarStrokeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ba-pc-icon"
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3.25v3.5M16 3.25v3.5M3.5 9.75h17" />
    </svg>
  )
}

/**
 * Live Park Weather & Verified Operating Season Strip mounted strictly on
 * allowlisted baserves.com v2 property microsite routes beneath the hero.
 *
 * - Strictly hidden on `?v=1` and non-property routes via both allowlist lookup
 *   and `html[data-ba-v2="1"]:has([data-ba-property-header="1"])` CSS gating.
 * - Zero GPS lat/long coordinates anywhere in DOM or API JSON.
 * - Zero CLS via SSR-stable height and fixed-width tabular-nums weather slot.
 * - Live modal CTAs obey Dec 10 06:22 ("Book Now" + <ActionSymbol />).
 */
export default function ParkLiveConditionsStrip() {
  const pathname = usePathname()
  const entry = getParkConditionsForPath(pathname)
  const slug = entry?.slug ?? null

  const [weather, setWeather] = useState<CachedParkWeather | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')

  useEffect(() => {
    if (!slug) return
    if (document.documentElement.getAttribute('data-ba-v2') !== '1') return

    const cached = readSessionWeather(slug)
    if (cached) {
      setWeather(cached)
      setStatus('ready')
      return
    }

    setWeather(null)
    setStatus('loading')

    let cancelled = false
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

    fetch(`/api/park-weather?slug=${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(
        (json: {
          available?: boolean
          tempF?: number
          code?: number
          isDay?: boolean
          condition?: string
        }) => {
          if (cancelled) return
          if (
            json?.available &&
            typeof json.tempF === 'number' &&
            Number.isFinite(json.tempF) &&
            typeof json.code === 'number' &&
            typeof json.condition === 'string'
          ) {
            const next: CachedParkWeather = {
              tempF: Math.round(json.tempF),
              code: json.code,
              isDay: json.isDay !== false,
              condition: json.condition,
              fetchedAt: Date.now(),
            }
            writeSessionWeather(slug, next)
            setWeather(next)
            setStatus('ready')
          } else {
            setStatus('unavailable')
          }
        },
      )
      .catch(() => {
        if (!cancelled) setStatus('unavailable')
      })
      .finally(() => {
        window.clearTimeout(timeoutId)
      })

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [slug])

  if (!entry) return null

  const showWeather = status === 'loading' || (status === 'ready' && weather !== null)
  const showSeason = Boolean(entry.seasonLabel)

  if (!showWeather && !showSeason) return null

  const isExternalBook = /^https?:\/\//.test(entry.bookHref)

  return (
    <aside
      data-ba-park-conditions="1"
      data-pc-slug={entry.slug}
      data-pc-weather-state={status}
      data-pc-no-weather={!showWeather ? '1' : undefined}
      data-pc-no-season={!showSeason ? '1' : undefined}
      data-reader-skip=""
      aria-label={`${entry.name} live weather and operating season`}
    >
      <div className="ba-pc-inner">
        {showWeather && (
          <div className="ba-pc-metric ba-pc-weather" data-ba-live-weather={status}>
            <WeatherStrokeIcon
              code={weather?.code ?? 2}
              isDay={weather?.isDay ?? true}
            />
            <div className="ba-pc-stack">
              <span className="ba-pc-eyebrow">Live Park Weather</span>
              <span className="ba-pc-value">
                {status === 'ready' && weather ? (
                  <>
                    <span className="ba-pc-temp">{weather.tempF}&deg;F</span>
                    <span className="ba-pc-cond">{weather.condition}</span>
                  </>
                ) : (
                  <span
                    className="ba-pc-skeleton"
                    aria-label="Loading current park weather"
                  />
                )}
              </span>
            </div>
          </div>
        )}

        {showWeather && showSeason && (
          <span aria-hidden="true" className="ba-pc-divider" />
        )}

        {showSeason && entry.seasonLabel && (
          <div className="ba-pc-metric ba-pc-season">
            <SeasonCalendarStrokeIcon />
            <div className="ba-pc-stack">
              <span className="ba-pc-eyebrow">Operating Season</span>
              <span className="ba-pc-value">
                {entry.seasonLabel.split(' · ').map((part, i, all) => (
                  <span key={part} className="ba-pc-part">
                    {part}
                    {i < all.length - 1 && <span className="ba-pc-sep">&nbsp;·</span>}
                  </span>
                ))}
              </span>
            </div>
          </div>
        )}

        <div className="ba-pc-actions">
          {entry.anchorHref && entry.anchorLabel && (
            <a href={entry.anchorHref} className="ba-pc-anchor">
              <span>{entry.anchorLabel}</span>
              <ActionSymbol href={entry.anchorHref} className="h-3.5 w-3.5 shrink-0" />
            </a>
          )}

          {isExternalBook ? (
            <a
              href={entry.bookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="ba-pc-cta"
            >
              <ModalBookingLabel
                href={entry.bookHref}
                fallback={entry.bookFallbackLabel}
                variant="book-now"
              />
              <ActionSymbol href={entry.bookHref} v2Only className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : (
            <Link href={entry.bookHref} className="ba-pc-cta">
              <ModalBookingLabel
                href={entry.bookHref}
                fallback={entry.bookFallbackLabel}
                variant="book-now"
              />
              <ActionSymbol href={entry.bookHref} v2Only className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  )
}
