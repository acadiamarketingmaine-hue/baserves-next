import { NextRequest, NextResponse } from 'next/server'
import { getParkWeatherCoords } from '@/data/park-verified-seasons'

export const revalidate = 1800

export interface ParkWeatherSuccess {
  available: true
  slug: string
  tempF: number
  code: number
  isDay: boolean
  condition: string
  fetchedAt: string
}

export interface ParkWeatherUnavailable {
  available: false
}

export type ParkWeatherResponse = ParkWeatherSuccess | ParkWeatherUnavailable

interface OpenMeteoCurrentResponse {
  current?: {
    temperature_2m?: number
    weather_code?: number
    is_day?: number
  }
}

const CACHE_TTL_MS = 30 * 60 * 1000
const UPSTREAM_TIMEOUT_MS = 5500

const weatherCache = new Map<string, { expiresAt: number; data: ParkWeatherSuccess }>()

function readCache(slug: string): ParkWeatherSuccess | null {
  const hit = weatherCache.get(slug)
  if (!hit) return null
  if (Date.now() > hit.expiresAt) {
    weatherCache.delete(slug)
    return null
  }
  return hit.data
}

function writeCache(slug: string, data: ParkWeatherSuccess): void {
  weatherCache.set(slug, { expiresAt: Date.now() + CACHE_TTL_MS, data })
}

function describeWmoCondition(code: number): string {
  if (code === 0) return 'Clear'
  if (code === 1) return 'Mostly Clear'
  if (code === 2) return 'Partly Cloudy'
  if (code === 3) return 'Overcast'
  if (code >= 45 && code <= 48) return 'Fog'
  if (code >= 51 && code <= 57) return 'Drizzle'
  if (code >= 61 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Showers'
  if (code >= 85 && code <= 86) return 'Snow Showers'
  if (code >= 95 && code <= 99) return 'Thunderstorm'
  return 'Current'
}

/**
 * Server-cached Open-Meteo current-conditions proxy for allowlisted BA Services
 * property microsites. Never accepts arbitrary coordinates and never echoes
 * latitude/longitude in the JSON response.
 */
export async function GET(request: NextRequest) {
  const rawSlug = request.nextUrl.searchParams.get('slug')
  const slug = rawSlug?.trim().toLowerCase() ?? ''
  const coords = getParkWeatherCoords(slug)

  if (!coords) {
    return NextResponse.json<ParkWeatherUnavailable>(
      { available: false },
      {
        status: 400,
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=300',
        },
      },
    )
  }

  const cached = readCache(slug)
  if (cached) {
    return NextResponse.json<ParkWeatherSuccess>(cached, {
      headers: {
        'Cache-Control': 'public, max-age=600, s-maxage=1800, stale-while-revalidate=3600',
      },
    })
  }

  try {
    const upstreamUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=auto`
    const res = await fetch(upstreamUrl, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      return NextResponse.json<ParkWeatherUnavailable>(
        { available: false },
        {
          status: 200,
          headers: { 'Cache-Control': 'public, max-age=60, s-maxage=120' },
        },
      )
    }

    const json = (await res.json()) as OpenMeteoCurrentResponse
    const rawTemp = json.current?.temperature_2m
    const rawCode = json.current?.weather_code
    const rawIsDay = json.current?.is_day

    if (
      typeof rawTemp !== 'number' ||
      !Number.isFinite(rawTemp) ||
      typeof rawCode !== 'number' ||
      !Number.isFinite(rawCode)
    ) {
      return NextResponse.json<ParkWeatherUnavailable>(
        { available: false },
        {
          status: 200,
          headers: { 'Cache-Control': 'public, max-age=60, s-maxage=120' },
        },
      )
    }

    const payload: ParkWeatherSuccess = {
      available: true,
      slug,
      tempF: Math.round(rawTemp),
      code: rawCode,
      isDay: rawIsDay !== 0,
      condition: describeWmoCondition(rawCode),
      fetchedAt: new Date().toISOString(),
    }

    writeCache(slug, payload)

    return NextResponse.json<ParkWeatherSuccess>(payload, {
      headers: {
        'Cache-Control': 'public, max-age=600, s-maxage=1800, stale-while-revalidate=3600',
      },
    })
  } catch {
    return NextResponse.json<ParkWeatherUnavailable>(
      { available: false },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, max-age=60, s-maxage=120' },
      },
    )
  }
}
