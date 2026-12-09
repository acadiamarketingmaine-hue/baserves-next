import { NextRequest, NextResponse } from 'next/server'
import {
  NATIONAL_MAP_LOCATIONS,
  findNationalMapLocation,
  type NationalMapLocation,
} from '@/lib/national-map-catalog'

export const dynamic = 'force-dynamic'

export interface DriveTimeEstimate {
  id: string
  durationMinutes: number
  durationText: string
  distanceMiles: number
  distanceText: string
  estimated: boolean
}

export interface DrivingRouteResult {
  targetId: string
  encodedPolyline: string
  durationMinutes: number
  durationText: string
  distanceMiles: number
  distanceText: string
  viewport: {
    north: number
    south: number
    east: number
    west: number
  } | null
  source: 'google-routes' | 'google-directions'
}

export interface DriveTimesResponse {
  origin: {
    lat: number
    lng: number
    formattedAddress: string
  }
  source: 'google-routes' | 'google-distance-matrix' | 'haversine-estimate'
  byId: Record<string, DriveTimeEstimate>
  destinations: DriveTimeEstimate[]
  targetId: string | null
  durationMinutes: number | null
  distanceMiles: number | null
  durationText: string | null
  distanceText: string | null
  route: DrivingRouteResult | null
  fetchedAt: string
}

interface DriveTimesRequestBody {
  originText?: unknown
  originLat?: unknown
  originLng?: unknown
  targetId?: unknown
  includeRestAreas?: unknown
}

const CACHE_TTL_MS = 15 * 60 * 1000
const MAX_CACHE_ENTRIES = 500
const UPSTREAM_TIMEOUT_MS = 7000
const METERS_PER_MILE = 1609.344

const driveCache = new Map<string, { expiresAt: number; data: DriveTimesResponse }>()
const matrixCache = new Map<
  string,
  {
    expiresAt: number
    source: DriveTimesResponse['source']
    entries: Map<string, DriveTimeEstimate>
  }
>()

function readCache(key: string): DriveTimesResponse | null {
  const hit = driveCache.get(key)
  if (!hit) return null
  if (Date.now() > hit.expiresAt) {
    driveCache.delete(key)
    return null
  }
  return hit.data
}

function writeCache(key: string, data: DriveTimesResponse): void {
  if (driveCache.size >= MAX_CACHE_ENTRIES) {
    const now = Date.now()
    driveCache.forEach((v, k) => {
      if (v.expiresAt <= now) driveCache.delete(k)
    })
    if (driveCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = driveCache.keys().next().value
      if (oldestKey) driveCache.delete(oldestKey)
    }
  }
  driveCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data })
}

function readMatrixCache(
  key: string,
): { source: DriveTimesResponse['source']; entries: Map<string, DriveTimeEstimate> } | null {
  const hit = matrixCache.get(key)
  if (!hit) return null
  if (Date.now() > hit.expiresAt) {
    matrixCache.delete(key)
    return null
  }
  return { source: hit.source, entries: hit.entries }
}

function writeMatrixCache(
  key: string,
  source: DriveTimesResponse['source'],
  entries: Map<string, DriveTimeEstimate>,
): void {
  if (matrixCache.size >= MAX_CACHE_ENTRIES) {
    const now = Date.now()
    matrixCache.forEach((v, k) => {
      if (v.expiresAt <= now) matrixCache.delete(k)
    })
    if (matrixCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = matrixCache.keys().next().value
      if (oldestKey) matrixCache.delete(oldestKey)
    }
  }
  matrixCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, source, entries })
}

function isValidLatLng(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  )
}

function parseProtoDurationSeconds(raw: string | undefined | null): number | null {
  if (!raw || typeof raw !== 'string') return null
  const match = raw.trim().match(/^(\d+(?:\.\d+)?)s$/)
  if (!match) return null
  const secs = Number(match[1])
  return Number.isFinite(secs) && secs >= 0 ? secs : null
}

function formatDurationText(totalMinutes: number): string {
  const mins = Math.max(1, Math.round(totalMinutes))
  if (mins < 60) return `${mins} min`
  const hours = Math.floor(mins / 60)
  const rem = mins % 60
  if (rem === 0) return `${hours} hr`
  return `${hours} hr ${rem} min`
}

function formatDistanceMiles(meters: number): { distanceMiles: number; distanceText: string } {
  const rawMiles = meters / METERS_PER_MILE
  const distanceMiles = rawMiles < 10 ? Math.round(rawMiles * 10) / 10 : Math.round(rawMiles)
  const distanceText = `${distanceMiles.toLocaleString('en-US')} mi`
  return { distanceMiles, distanceText }
}

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const R = 3958.7613
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function buildHaversineEstimate(
  originLat: number,
  originLng: number,
  dest: NationalMapLocation,
): DriveTimeEstimate {
  const straightMiles = haversineMiles(originLat, originLng, dest.lat, dest.lng)
  const roadMiles = Math.max(1, Math.round(straightMiles * 1.22))
  const durationMinutes = Math.max(1, Math.round((roadMiles / 55) * 60))
  return {
    id: dest.id,
    durationMinutes,
    durationText: formatDurationText(durationMinutes),
    distanceMiles: roadMiles,
    distanceText: `${roadMiles.toLocaleString('en-US')} mi`,
    estimated: true,
  }
}

async function geocodeOrigin(
  originText: string,
  serverKey: string,
): Promise<{ lat: number; lng: number; formattedAddress: string } | { notFound: true } | null> {
  // Primary: Google Geocoding API
  if (serverKey) {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        originText,
      )}&region=us&key=${encodeURIComponent(serverKey)}`
      const res = await fetch(url, {
        cache: 'no-store',
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        const data = (await res.json()) as {
          status?: string
          results?: Array<{
            formatted_address?: string
            geometry?: { location?: { lat?: number; lng?: number } }
          }>
        }
        if (data.status === 'OK') {
          const first = data.results?.[0]
          const lat = first?.geometry?.location?.lat
          const lng = first?.geometry?.location?.lng
          if (typeof lat === 'number' && typeof lng === 'number') {
            return {
              lat,
              lng,
              formattedAddress: first?.formatted_address || originText,
            }
          }
        }
        if (data.status === 'ZERO_RESULTS') {
          return { notFound: true }
        }
      }
    } catch {
      // Fall through to secondary geocoder
    }
  }

  // Fallback: Nominatim if serverKey absent or Google Geocoding transiently failed
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us,ca&q=${encodeURIComponent(
      originText,
    )}`
    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BAServicesNationalExplorer/1.0 (+https://baserves.com)',
      },
    })
    if (res.ok) {
      const rows = (await res.json()) as Array<{
        lat?: string
        lon?: string
        display_name?: string
      }>
      if (rows.length === 0) return { notFound: true }
      const lat = Number(rows[0].lat)
      const lng = Number(rows[0].lon)
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        return {
          lat,
          lng,
          formattedAddress: rows[0].display_name || originText,
        }
      }
    }
  } catch {
    // Graceful null
  }

  return null
}

async function computeMatrixViaRoutesApi(
  originLat: number,
  originLng: number,
  destinations: NationalMapLocation[],
  serverKey: string,
): Promise<Map<string, DriveTimeEstimate> | null> {
  if (!serverKey || destinations.length === 0) return null

  try {
    const res = await fetch('https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': serverKey,
        'X-Goog-FieldMask':
          'originIndex,destinationIndex,duration,distanceMeters,status,condition',
      },
      body: JSON.stringify({
        origins: [
          {
            waypoint: {
              location: {
                latLng: { latitude: originLat, longitude: originLng },
              },
            },
          },
        ],
        destinations: destinations.map((d) => ({
          waypoint: {
            location: {
              latLng: { latitude: d.lat, longitude: d.lng },
            },
          },
        })),
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
      }),
    })

    if (!res.ok) return null

    const rows = (await res.json()) as Array<{
      originIndex?: number
      destinationIndex?: number
      duration?: string
      distanceMeters?: number
      condition?: string
      status?: { code?: number }
    }>
    if (!Array.isArray(rows) || rows.length === 0) return null

    const map = new Map<string, DriveTimeEstimate>()
    for (const row of rows) {
      const idx = row.destinationIndex
      if (typeof idx !== 'number' || idx < 0 || idx >= destinations.length) continue
      if (row.condition && row.condition !== 'ROUTE_EXISTS') continue
      if (row.status?.code && row.status.code !== 0) continue

      const seconds = parseProtoDurationSeconds(row.duration)
      const meters = row.distanceMeters
      if (seconds === null || typeof meters !== 'number' || !Number.isFinite(meters)) continue

      const dest = destinations[idx]
      const durationMinutes = Math.max(1, Math.round(seconds / 60))
      const { distanceMiles, distanceText } = formatDistanceMiles(meters)
      map.set(dest.id, {
        id: dest.id,
        durationMinutes,
        durationText: formatDurationText(durationMinutes),
        distanceMiles,
        distanceText,
        estimated: false,
      })
    }

    return map.size > 0 ? map : null
  } catch {
    return null
  }
}

async function computeMatrixViaDistanceMatrixApi(
  originLat: number,
  originLng: number,
  destinations: NationalMapLocation[],
  serverKey: string,
): Promise<Map<string, DriveTimeEstimate> | null> {
  if (!serverKey || destinations.length === 0) return null

  const CHUNK_SIZE = 25
  const chunks: NationalMapLocation[][] = []
  for (let i = 0; i < destinations.length; i += CHUNK_SIZE) {
    chunks.push(destinations.slice(i, i + CHUNK_SIZE))
  }

  try {
    const chunkResults = await Promise.all(
      chunks.map(async (chunk) => {
        const destParam = chunk.map((d) => `${d.lat},${d.lng}`).join('|')
        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originLat},${originLng}&destinations=${encodeURIComponent(
          destParam,
        )}&units=imperial&mode=driving&key=${encodeURIComponent(serverKey)}`
        const res = await fetch(url, {
          cache: 'no-store',
          signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
          headers: { Accept: 'application/json' },
        })
        if (!res.ok) return null
        const data = (await res.json()) as {
          status?: string
          rows?: Array<{
            elements?: Array<{
              status?: string
              duration?: { value?: number }
              distance?: { value?: number }
            }>
          }>
        }
        if (data.status !== 'OK') return null
        return { chunk, elements: data.rows?.[0]?.elements ?? [] }
      }),
    )

    const map = new Map<string, DriveTimeEstimate>()
    for (const part of chunkResults) {
      if (!part) continue
      part.elements.forEach((el, idx) => {
        const dest = part.chunk[idx]
        if (!dest || el.status !== 'OK') return
        const seconds = el.duration?.value
        const meters = el.distance?.value
        if (typeof seconds !== 'number' || typeof meters !== 'number') return
        const durationMinutes = Math.max(1, Math.round(seconds / 60))
        const { distanceMiles, distanceText } = formatDistanceMiles(meters)
        map.set(dest.id, {
          id: dest.id,
          durationMinutes,
          durationText: formatDurationText(durationMinutes),
          distanceMiles,
          distanceText,
          estimated: false,
        })
      })
    }

    return map.size > 0 ? map : null
  } catch {
    return null
  }
}

async function computeDrivingRoute(
  originLat: number,
  originLng: number,
  target: NationalMapLocation,
  serverKey: string,
): Promise<DrivingRouteResult | null> {
  if (!serverKey) return null

  // Primary: Google Routes API computeRoutes
  try {
    const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': serverKey,
        'X-Goog-FieldMask':
          'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.viewport',
      },
      body: JSON.stringify({
        origin: {
          location: { latLng: { latitude: originLat, longitude: originLng } },
        },
        destination: {
          location: { latLng: { latitude: target.lat, longitude: target.lng } },
        },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_UNAWARE',
        units: 'IMPERIAL',
      }),
    })

    if (res.ok) {
      const data = (await res.json()) as {
        routes?: Array<{
          duration?: string
          distanceMeters?: number
          polyline?: { encodedPolyline?: string }
          viewport?: {
            low?: { latitude?: number; longitude?: number }
            high?: { latitude?: number; longitude?: number }
          }
        }>
      }
      const r = data.routes?.[0]
      const encodedPolyline = r?.polyline?.encodedPolyline
      const seconds = parseProtoDurationSeconds(r?.duration)
      const meters = r?.distanceMeters
      if (encodedPolyline && seconds !== null && typeof meters === 'number') {
        const durationMinutes = Math.max(1, Math.round(seconds / 60))
        const { distanceMiles, distanceText } = formatDistanceMiles(meters)
        const low = r.viewport?.low
        const high = r.viewport?.high
        const viewport =
          typeof high?.latitude === 'number' &&
          typeof low?.latitude === 'number' &&
          typeof high?.longitude === 'number' &&
          typeof low?.longitude === 'number'
            ? {
                north: high.latitude,
                south: low.latitude,
                east: high.longitude,
                west: low.longitude,
              }
            : null
        return {
          targetId: target.id,
          encodedPolyline,
          durationMinutes,
          durationText: formatDurationText(durationMinutes),
          distanceMiles,
          distanceText,
          viewport,
          source: 'google-routes',
        }
      }
    }
  } catch {
    // Fall back to Directions API below
  }

  // Fallback: Google Directions API
  try {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originLat},${originLng}&destination=${target.lat},${target.lng}&mode=driving&units=imperial&key=${encodeURIComponent(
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
        routes?: Array<{
          overview_polyline?: { points?: string }
          bounds?: {
            northeast?: { lat?: number; lng?: number }
            southwest?: { lat?: number; lng?: number }
          }
          legs?: Array<{
            duration?: { value?: number }
            distance?: { value?: number }
          }>
        }>
      }
      const r = data.routes?.[0]
      const leg = r?.legs?.[0]
      const encodedPolyline = r?.overview_polyline?.points
      const seconds = leg?.duration?.value
      const meters = leg?.distance?.value
      if (
        data.status === 'OK' &&
        encodedPolyline &&
        typeof seconds === 'number' &&
        typeof meters === 'number'
      ) {
        const durationMinutes = Math.max(1, Math.round(seconds / 60))
        const { distanceMiles, distanceText } = formatDistanceMiles(meters)
        const ne = r.bounds?.northeast
        const sw = r.bounds?.southwest
        const viewport =
          typeof ne?.lat === 'number' &&
          typeof sw?.lat === 'number' &&
          typeof ne?.lng === 'number' &&
          typeof sw?.lng === 'number'
            ? {
                north: ne.lat,
                south: sw.lat,
                east: ne.lng,
                west: sw.lng,
              }
            : null
        return {
          targetId: target.id,
          encodedPolyline,
          durationMinutes,
          durationText: formatDurationText(durationMinutes),
          distanceMiles,
          distanceText,
          viewport,
          source: 'google-directions',
        }
      }
    }
  } catch {
    // Graceful null
  }

  return null
}

export async function POST(request: NextRequest) {
  let body: DriveTimesRequestBody
  try {
    body = (await request.json()) as DriveTimesRequestBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }

  const originText = typeof body.originText === 'string' ? body.originText.trim().slice(0, 160) : ''
  const hasCoords = isValidLatLng(body.originLat, body.originLng)
  const rawTargetId = typeof body.targetId === 'string' ? body.targetId.trim() : ''
  const includeRestAreas = body.includeRestAreas === true

  if (!hasCoords && originText.length < 2) {
    return NextResponse.json(
      { error: 'Provide a valid originText (city, state, or ZIP) or originLat and originLng' },
      { status: 400 },
    )
  }

  const serverKey = (process.env.GOOGLE_MAPS_SERVER_KEY || '').trim()

  let originLat: number
  let originLng: number
  let formattedAddress: string

  if (hasCoords) {
    originLat = body.originLat as number
    originLng = body.originLng as number
    formattedAddress = originText || 'Your Location'
  } else {
    const geocoded = await geocodeOrigin(originText, serverKey)
    if (!geocoded) {
      return NextResponse.json(
        { error: 'Unable to resolve that starting location right now. Please try again.' },
        { status: 502 },
      )
    }
    if ('notFound' in geocoded) {
      return NextResponse.json(
        { error: 'Could not find that location. Try entering a city and state or ZIP code.' },
        { status: 404 },
      )
    }
    originLat = geocoded.lat
    originLng = geocoded.lng
    formattedAddress = geocoded.formattedAddress
  }

  const targetLocation = rawTargetId ? findNationalMapLocation(rawTargetId) : undefined
  const resolvedTargetId = targetLocation?.id ?? null

  const cacheKey = `${originLat.toFixed(2)},${originLng.toFixed(2)}|${resolvedTargetId || ''}|${
    includeRestAreas ? '1' : '0'
  }`
  const cached = readCache(cacheKey)
  if (cached) {
    return NextResponse.json(cached, {
      headers: {
        'Cache-Control': 'private, max-age=300',
      },
    })
  }

  const baseDestinations = includeRestAreas
    ? [...NATIONAL_MAP_LOCATIONS]
    : NATIONAL_MAP_LOCATIONS.filter((loc) => loc.kind === 'recreation')

  if (targetLocation && !baseDestinations.some((d) => d.id === targetLocation.id)) {
    baseDestinations.push(targetLocation)
  }

  const matrixKey = `${originLat.toFixed(2)},${originLng.toFixed(2)}|${includeRestAreas ? '1' : '0'}`
  const cachedMatrix = readMatrixCache(matrixKey)
  const canReuseMatrix =
    cachedMatrix !== null && baseDestinations.every((d) => cachedMatrix.entries.has(d.id))

  const [matrixResult, route] = await Promise.all([
    canReuseMatrix && cachedMatrix
      ? Promise.resolve({ source: cachedMatrix.source, matrixMap: cachedMatrix.entries })
      : (async () => {
          let source: DriveTimesResponse['source'] = 'google-routes'
          let matrixMap = await computeMatrixViaRoutesApi(
            originLat,
            originLng,
            baseDestinations,
            serverKey,
          )
          if (!matrixMap) {
            source = 'google-distance-matrix'
            matrixMap = await computeMatrixViaDistanceMatrixApi(
              originLat,
              originLng,
              baseDestinations,
              serverKey,
            )
          }
          if (!matrixMap) {
            source = 'haversine-estimate'
            matrixMap = new Map<string, DriveTimeEstimate>()
          } else {
            writeMatrixCache(matrixKey, source, matrixMap)
          }
          return { source, matrixMap }
        })(),
    targetLocation
      ? computeDrivingRoute(originLat, originLng, targetLocation, serverKey)
      : Promise.resolve(null),
  ])

  const { source, matrixMap } = matrixResult
  const byId: Record<string, DriveTimeEstimate> = {}
  for (const dest of baseDestinations) {
    const entry = matrixMap.get(dest.id) ?? buildHaversineEstimate(originLat, originLng, dest)
    byId[dest.id] = entry
  }

  // If computeRoutes succeeded for targetLocation, ensure byId[target] matches exact route metrics
  if (route && targetLocation) {
    byId[targetLocation.id] = {
      id: targetLocation.id,
      durationMinutes: route.durationMinutes,
      durationText: route.durationText,
      distanceMiles: route.distanceMiles,
      distanceText: route.distanceText,
      estimated: false,
    }
  }

  const destinations = Object.values(byId).sort(
    (a, b) => a.durationMinutes - b.durationMinutes || a.distanceMiles - b.distanceMiles,
  )

  const targetMetrics = targetLocation ? byId[targetLocation.id] : null

  const payload: DriveTimesResponse = {
    origin: {
      lat: originLat,
      lng: originLng,
      formattedAddress,
    },
    source,
    byId,
    destinations,
    targetId: resolvedTargetId,
    durationMinutes: route?.durationMinutes ?? targetMetrics?.durationMinutes ?? null,
    distanceMiles: route?.distanceMiles ?? targetMetrics?.distanceMiles ?? null,
    durationText: route?.durationText ?? targetMetrics?.durationText ?? null,
    distanceText: route?.distanceText ?? targetMetrics?.distanceText ?? null,
    route,
    fetchedAt: new Date().toISOString(),
  }

  if (source !== 'haversine-estimate' || route !== null) {
    writeCache(cacheKey, payload)
  }

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'private, max-age=300',
    },
  })
}
