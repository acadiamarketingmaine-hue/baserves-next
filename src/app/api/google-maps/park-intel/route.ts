import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export interface ParkWeatherIntel {
  tempF: number
  condition: string
  windMph: number | null
  isDaytime: boolean | null
  humidityPct?: number | null
  feelsLikeF?: number | null
  source: 'google-weather' | 'open-meteo'
}

export interface ParkStreetViewIntel {
  available: boolean
  panoId: string | null
  lat: number | null
  lng: number | null
}

export interface ParkIntelResponse {
  weather: ParkWeatherIntel | null
  elevationFt: number | null
  streetView: ParkStreetViewIntel
  fetchedAt: string
}

const CACHE_TTL_MS = 30 * 60 * 1000
const MAX_CACHE_ENTRIES = 500
const UPSTREAM_TIMEOUT_MS = 6000

const intelCache = new Map<string, { expiresAt: number; data: ParkIntelResponse }>()

function readCache(key: string): ParkIntelResponse | null {
  const hit = intelCache.get(key)
  if (!hit) return null
  if (Date.now() > hit.expiresAt) {
    intelCache.delete(key)
    return null
  }
  return hit.data
}

function writeCache(key: string, data: ParkIntelResponse): void {
  if (intelCache.size >= MAX_CACHE_ENTRIES) {
    const now = Date.now()
    intelCache.forEach((v, k) => {
      if (v.expiresAt <= now) intelCache.delete(k)
    })
    if (intelCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = intelCache.keys().next().value
      if (oldestKey) intelCache.delete(oldestKey)
    }
  }
  intelCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data })
}

function formatGoogleConditionType(raw: string | undefined): string {
  if (!raw) return 'Current Conditions'
  return raw
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function describeWmoWeatherCode(code: number | undefined): string {
  if (typeof code !== 'number' || !Number.isFinite(code)) return 'Current Conditions'
  switch (code) {
    case 0:
      return 'Clear'
    case 1:
      return 'Mostly Clear'
    case 2:
      return 'Partly Cloudy'
    case 3:
      return 'Overcast'
    case 45:
    case 48:
      return 'Fog'
    case 51:
    case 53:
    case 55:
      return 'Drizzle'
    case 56:
    case 57:
      return 'Freezing Drizzle'
    case 61:
    case 63:
    case 65:
      return 'Rain'
    case 66:
    case 67:
      return 'Freezing Rain'
    case 71:
    case 73:
    case 75:
      return 'Snow'
    case 77:
      return 'Snow Grains'
    case 80:
    case 81:
    case 82:
      return 'Rain Showers'
    case 85:
    case 86:
      return 'Snow Showers'
    case 95:
      return 'Thunderstorm'
    case 96:
    case 99:
      return 'Severe Thunderstorm'
    default:
      return 'Clear'
  }
}

interface GoogleWeatherRaw {
  isDaytime?: boolean
  weatherCondition?: {
    type?: string
    description?: { text?: string }
  }
  temperature?: { degrees?: number; unit?: string }
  feelsLikeTemperature?: { degrees?: number; unit?: string }
  relativeHumidity?: number
  wind?: {
    speed?: { value?: number; unit?: string }
  }
}

interface OpenMeteoWeatherRaw {
  current?: {
    temperature_2m?: number
    weather_code?: number
    wind_speed_10m?: number
    is_day?: number
  }
}

async function fetchParkWeather(
  lat: number,
  lng: number,
  serverKey: string,
): Promise<ParkWeatherIntel | null> {
  // Primary: Google Maps Platform Weather API
  if (serverKey) {
    try {
      const googleUrl = `https://weather.googleapis.com/v1/currentConditions:lookup?key=${encodeURIComponent(
        serverKey,
      )}&location.latitude=${lat}&location.longitude=${lng}&unitsSystem=IMPERIAL`
      const res = await fetch(googleUrl, {
        cache: 'no-store',
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        const data = (await res.json()) as GoogleWeatherRaw
        const rawTemp = data.temperature?.degrees
        if (typeof rawTemp === 'number' && Number.isFinite(rawTemp)) {
          const tempF =
            data.temperature?.unit === 'CELSIUS'
              ? Math.round((rawTemp * 9) / 5 + 32)
              : Math.round(rawTemp)
          const rawWind = data.wind?.speed?.value
          const windMph =
            typeof rawWind === 'number' && Number.isFinite(rawWind)
              ? data.wind?.speed?.unit === 'KILOMETERS_PER_HOUR'
                ? Math.round(rawWind * 0.621371)
                : Math.round(rawWind)
              : null
          const rawFeels = data.feelsLikeTemperature?.degrees
          const feelsLikeF =
            typeof rawFeels === 'number' && Number.isFinite(rawFeels)
              ? data.feelsLikeTemperature?.unit === 'CELSIUS'
                ? Math.round((rawFeels * 9) / 5 + 32)
                : Math.round(rawFeels)
              : null
          const condition =
            data.weatherCondition?.description?.text?.trim() ||
            formatGoogleConditionType(data.weatherCondition?.type)

          return {
            tempF,
            condition,
            windMph,
            isDaytime: typeof data.isDaytime === 'boolean' ? data.isDaytime : null,
            humidityPct:
              typeof data.relativeHumidity === 'number' && Number.isFinite(data.relativeHumidity)
                ? Math.round(data.relativeHumidity)
                : null,
            feelsLikeF,
            source: 'google-weather',
          }
        }
      }
    } catch {
      // Transparently fall back to Open-Meteo below
    }
  }

  // Fallback: Open-Meteo live current weather (free, keyless, reliable)
  try {
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,wind_speed_10m,is_day&temperature_unit=fahrenheit&wind_speed_unit=mph`
    const res = await fetch(omUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })
    if (res.ok) {
      const data = (await res.json()) as OpenMeteoWeatherRaw
      const cur = data.current
      if (typeof cur?.temperature_2m === 'number' && Number.isFinite(cur.temperature_2m)) {
        return {
          tempF: Math.round(cur.temperature_2m),
          condition: describeWmoWeatherCode(cur.weather_code),
          windMph:
            typeof cur.wind_speed_10m === 'number' && Number.isFinite(cur.wind_speed_10m)
              ? Math.round(cur.wind_speed_10m)
              : null,
          isDaytime: typeof cur.is_day === 'number' ? cur.is_day === 1 : null,
          source: 'open-meteo',
        }
      }
    }
  } catch {
    // Graceful null
  }

  return null
}

async function fetchElevationFt(
  lat: number,
  lng: number,
  serverKey: string,
): Promise<number | null> {
  // Primary: Google Elevation API
  if (serverKey) {
    try {
      const url = `https://maps.googleapis.com/maps/api/elevation/json?locations=${lat},${lng}&key=${encodeURIComponent(
        serverKey,
      )}`
      const res = await fetch(url, {
        cache: 'no-store',
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        const data = (await res.json()) as {
          status?: string
          results?: Array<{ elevation?: number }>
        }
        const meters = data.results?.[0]?.elevation
        if (data.status === 'OK' && typeof meters === 'number' && Number.isFinite(meters)) {
          return Math.round(meters * 3.28084)
        }
      }
    } catch {
      // Fallback below
    }
  }

  // Fallback: Open-Meteo Elevation API
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`,
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        headers: { Accept: 'application/json' },
      },
    )
    if (res.ok) {
      const data = (await res.json()) as { elevation?: number[] }
      const meters = data.elevation?.[0]
      if (typeof meters === 'number' && Number.isFinite(meters)) {
        return Math.round(meters * 3.28084)
      }
    }
  } catch {
    // Graceful null
  }

  return null
}

async function fetchStreetViewMeta(
  lat: number,
  lng: number,
  serverKey: string,
): Promise<ParkStreetViewIntel> {
  const unavailable: ParkStreetViewIntel = {
    available: false,
    panoId: null,
    lat: null,
    lng: null,
  }
  if (!serverKey) return unavailable

  try {
    const url = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&radius=2500&source=outdoor&key=${encodeURIComponent(
      serverKey,
    )}`
    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return unavailable
    const data = (await res.json()) as {
      status?: string
      pano_id?: string
      location?: { lat?: number; lng?: number }
    }
    if (data.status === 'OK') {
      return {
        available: true,
        panoId: data.pano_id ?? null,
        lat: typeof data.location?.lat === 'number' ? data.location.lat : lat,
        lng: typeof data.location?.lng === 'number' ? data.location.lng : lng,
      }
    }
  } catch {
    // Graceful unavailable
  }

  return unavailable
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawLat = searchParams.get('lat')
  const rawLng = searchParams.get('lng')

  if (rawLat === null || rawLng === null || rawLat.trim() === '' || rawLng.trim() === '') {
    return NextResponse.json(
      { error: 'Valid numeric lat (-90..90) and lng (-180..180) query parameters are required' },
      { status: 400 },
    )
  }

  const lat = Number(rawLat)
  const lng = Number(rawLng)
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json(
      { error: 'lat must be between -90 and 90 and lng must be between -180 and 180' },
      { status: 400 },
    )
  }

  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`
  const cached = readCache(cacheKey)
  if (cached) {
    return NextResponse.json(cached, {
      headers: {
        'Cache-Control': 'public, max-age=600, s-maxage=1800',
      },
    })
  }

  const serverKey = (process.env.GOOGLE_MAPS_SERVER_KEY || '').trim()

  const [weather, elevationFt, streetView] = await Promise.all([
    fetchParkWeather(lat, lng, serverKey),
    fetchElevationFt(lat, lng, serverKey),
    fetchStreetViewMeta(lat, lng, serverKey),
  ])

  const payload: ParkIntelResponse = {
    weather,
    elevationFt,
    streetView,
    fetchedAt: new Date().toISOString(),
  }

  if (weather !== null || elevationFt !== null) {
    writeCache(cacheKey, payload)
  }

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'public, max-age=600, s-maxage=1800',
    },
  })
}
