'use client'

import RestAreaExplorer from '@/components/maps/RestAreaExplorer'
import type { GoogleMapsApi } from '@/lib/google-maps-loader'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useRef, useEffect, useState, useMemo, useCallback } from 'react'
import 'leaflet/dist/leaflet.css'
import type { RestArea } from '@/data/utah-rest-areas'
import { useBaV2 } from '@/lib/ba-preview'
import { ExternalLinkIcon } from '@/components/ActionSymbol'
import { buildDotPinSvg } from '@/components/maps/map-pins'
import { AIRBNB_PARK_MAP_STYLE } from '@/lib/google-maps-loader'

const REGION_COLORS: Record<number, string> = {
  1: '#1565C0', // blue
  2: '#E65100', // orange
  3: '#2E7D32', // green
}

const REGION_META: Record<
  number,
  { shortLabel: string; color: string; tintBg: string; borderColor: string }
> = {
  1: {
    shortLabel: 'Region 1 · North',
    color: '#1565C0',
    tintBg: '#edf4fc',
    borderColor: '#bdd6f5',
  },
  2: {
    shortLabel: 'Region 2 · Central',
    color: '#E65100',
    tintBg: '#fef1e8',
    borderColor: '#f6cab0',
  },
  3: {
    shortLabel: 'Region 3 · South',
    color: '#2E7D32',
    tintBg: '#edf6ee',
    borderColor: '#b9dec0',
  },
}

const DEFAULT_PIN_COLOR = '#163822'

/* -------------------------------------------------------------------------- */
/* Minimal self-contained Google Maps JS runtime interfaces (no declare global */
/* to avoid collisions with sibling Wave-1 Google Maps loader declarations).  */
/* -------------------------------------------------------------------------- */

interface GMapLatLngLiteral {
  lat: number
  lng: number
}

interface GMapLatLng {
  lat(): number
  lng(): number
}

interface GMapLatLngBounds {
  extend(point: GMapLatLngLiteral): void
}

interface GMapSize {
  width: number
  height: number
}

interface GMapPoint {
  x: number
  y: number
}

interface GMapIcon {
  url: string
  scaledSize?: GMapSize
  anchor?: GMapPoint
}

interface GMapStyleRule {
  featureType?: string
  elementType?: string
  stylers: Array<Record<string, string | number>>
}

interface GMapEventListener {
  remove(): void
}

interface GMapInstance {
  panTo(latLng: GMapLatLngLiteral): void
  setZoom(zoom: number): void
  getZoom(): number | undefined
  setCenter(latLng: GMapLatLngLiteral): void
  setOptions(opts: Record<string, unknown>): void
  fitBounds(
    bounds: GMapLatLngBounds,
    padding?: number | { top?: number; right?: number; bottom?: number; left?: number },
  ): void
  addListener(eventName: string, handler: () => void): GMapEventListener
}

interface GMapMarker {
  setMap(map: GMapInstance | null): void
  setIcon(icon: GMapIcon): void
  setZIndex(zIndex: number): void
  addListener(eventName: string, handler: () => void): GMapEventListener
}

interface GMapStreetViewPanorama {
  setVisible(visible: boolean): void
}

interface GMapStreetViewPanoramaData {
  location?: {
    pano?: string
    latLng?: GMapLatLng
  }
}

interface GMapStreetViewService {
  getPanorama(
    request: {
      location: GMapLatLngLiteral
      radius?: number
      preference?: string
      source?: string
    },
    callback: (data: GMapStreetViewPanoramaData | null, status: string) => void,
  ): void
}

interface GMapNamespace {
  Map?: new (el: HTMLElement, opts: Record<string, unknown>) => GMapInstance
  Marker?: new (opts: Record<string, unknown>) => GMapMarker
  LatLngBounds?: new () => GMapLatLngBounds
  Size?: new (width: number, height: number) => GMapSize
  Point?: new (x: number, y: number) => GMapPoint
  StreetViewService?: new () => GMapStreetViewService
  StreetViewPanorama?: new (
    el: HTMLElement,
    opts: Record<string, unknown>,
  ) => GMapStreetViewPanorama
  event?: {
    addListenerOnce(
      instance: unknown,
      eventName: string,
      handler: () => void,
    ): GMapEventListener
    clearInstanceListeners(instance: unknown): void
    trigger(instance: unknown, eventName: string): void
  }
  importLibrary?: (name: string) => Promise<unknown>
}

interface GoogleWindowShape {
  google?: {
    maps?: GMapNamespace
  }
  gm_authFailure?: () => void
  [key: string]: unknown
}

function getGoogleMaps(): GMapNamespace | null {
  if (typeof window === 'undefined') return null
  return (window as unknown as GoogleWindowShape).google?.maps ?? null
}

function hasCoreConstructors(gm: GMapNamespace | null): boolean {
  return Boolean(gm && gm.Map && gm.Marker && gm.LatLngBounds)
}

/* Module-level singletons so navigating between DOT pages reuses config & SDK */
let cachedConfigKey: string | null | undefined = undefined
let inflightConfigPromise: Promise<string | null> | null = null
let googleMapsLoaderPromise: Promise<GMapNamespace> | null = null
let gmAuthFailedGlobal = false
const authFailureListeners = new Set<() => void>()
let authFailureHooked = false

function subscribeAuthFailure(fn: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  if (!authFailureHooked) {
    authFailureHooked = true
    const win = window as unknown as GoogleWindowShape
    const prev = typeof win.gm_authFailure === 'function' ? win.gm_authFailure : null
    win.gm_authFailure = () => {
      gmAuthFailedGlobal = true
      if (prev) {
        try {
          prev()
        } catch {
          // ignore upstream handler errors
        }
      }
      authFailureListeners.forEach((cb) => {
        try {
          cb()
        } catch {
          // ignore listener errors
        }
      })
    }
  }
  authFailureListeners.add(fn)
  return () => {
    authFailureListeners.delete(fn)
  }
}

async function fetchGoogleMapsBrowserKey(): Promise<string | null> {
  if (gmAuthFailedGlobal) return null
  if (cachedConfigKey !== undefined) return cachedConfigKey
  if (inflightConfigPromise) return inflightConfigPromise

  inflightConfigPromise = (async () => {
    try {
      const res = await fetch('/api/google-maps/config', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) return null
      const ct = res.headers.get('content-type') || ''
      if (!ct.includes('application/json')) return null
      const data = (await res.json()) as { browserKey?: unknown }
      const key =
        typeof data?.browserKey === 'string' && data.browserKey.trim().length > 10
          ? data.browserKey.trim()
          : null
      cachedConfigKey = key
      return key
    } catch {
      return null
    } finally {
      inflightConfigPromise = null
    }
  })()

  return inflightConfigPromise
}

async function ensureLibrariesReady(gm: GMapNamespace): Promise<GMapNamespace> {
  if (hasCoreConstructors(gm) && gm.StreetViewService && gm.StreetViewPanorama) {
    return gm
  }
  if (typeof gm.importLibrary === 'function') {
    await Promise.allSettled([
      gm.importLibrary('maps'),
      gm.importLibrary('marker'),
      gm.importLibrary('streetView'),
      gm.importLibrary('core'),
    ])
  }
  const refreshed = getGoogleMaps()
  if (refreshed && hasCoreConstructors(refreshed)) return refreshed
  throw new Error('Google Maps constructors unavailable after library load')
}

function loadGoogleMapsScript(browserKey: string): Promise<GMapNamespace> {
  if (gmAuthFailedGlobal) {
    return Promise.reject(new Error('Google Maps auth failed'))
  }

  const existingGm = getGoogleMaps()
  if (existingGm && hasCoreConstructors(existingGm)) {
    return ensureLibrariesReady(existingGm)
  }
  if (existingGm && typeof existingGm.importLibrary === 'function') {
    return ensureLibrariesReady(existingGm)
  }

  if (googleMapsLoaderPromise) return googleMapsLoaderPromise

  googleMapsLoaderPromise = new Promise<GMapNamespace>((resolve, reject) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      reject(new Error('No browser environment'))
      return
    }

    let settled = false
    const finishOk = (gm: GMapNamespace) => {
      if (settled) return
      ensureLibrariesReady(gm)
        .then((ready) => {
          if (settled) return
          settled = true
          window.clearTimeout(timeoutId)
          resolve(ready)
        })
        .catch((err) => {
          if (settled) return
          settled = true
          window.clearTimeout(timeoutId)
          googleMapsLoaderPromise = null
          reject(err)
        })
    }

    const finishErr = (msg: string) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeoutId)
      googleMapsLoaderPromise = null
      reject(new Error(msg))
    }

    const timeoutId = window.setTimeout(() => {
      finishErr('Google Maps script timed out')
    }, 12000)

    // Reuse an already-injected Google Maps script tag (e.g., from National Explorer)
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="maps.googleapis.com/maps/api/js"]',
    )
    if (existingScript) {
      const poll = window.setInterval(() => {
        const gm = getGoogleMaps()
        if (gm && (hasCoreConstructors(gm) || typeof gm.importLibrary === 'function')) {
          window.clearInterval(poll)
          finishOk(gm)
        }
      }, 60)
      existingScript.addEventListener(
        'error',
        () => {
          window.clearInterval(poll)
          finishErr('Existing Google Maps script failed')
        },
        { once: true },
      )
      return
    }

    const cbName = '__baRestAreaGmapsReady'
    const win = window as unknown as GoogleWindowShape
    win[cbName] = () => {
      delete win[cbName]
      const gm = getGoogleMaps()
      if (gm) {
        finishOk(gm)
      } else {
        finishErr('Google Maps namespace missing in callback')
      }
    }

    const script = document.createElement('script')
    script.id = 'ba-gmaps-sdk-script'
    script.async = true
    script.defer = true
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      browserKey,
    )}&v=weekly&libraries=places,geometry&callback=${cbName}`
    script.onerror = () => {
      delete win[cbName]
      finishErr('Google Maps script network error')
    }
    document.head.appendChild(script)
  })

  return googleMapsLoaderPromise
}

/* -------------------------------------------------------------------------- */
/* Helpers for Routes, Labels, SVG Markers & Spherical Heading                */
/* -------------------------------------------------------------------------- */

function getRestAreaKey(ra: RestArea): string {
  return `${ra.name}__${ra.route}__${ra.direction}__${ra.lat.toFixed(4)}__${ra.lng.toFixed(4)}`
}

function getPinColor(ra: RestArea, showRegionColors: boolean): string {
  if (!showRegionColors) return DEFAULT_PIN_COLOR
  return REGION_COLORS[ra.region] || DEFAULT_PIN_COLOR
}

function formatDirectionShort(direction: string): string {
  const d = direction.trim().toLowerCase()
  if (d === 'northbound') return 'NB'
  if (d === 'southbound') return 'SB'
  if (d === 'eastbound') return 'EB'
  if (d === 'westbound') return 'WB'
  if (d === 'both') return 'EB/WB'
  return direction.trim()
}

function formatRouteDirectionBadge(route: string, direction: string): string {
  const short = formatDirectionShort(direction)
  return short ? `${route} ${short}` : route
}

function formatMilepost(ra: RestArea): string {
  const match = ra.location.match(/Mile\s+(\d+(?:\.\d+)?)/i)
  if (match) return `Mile ${match[1]}`
  return ra.location
}

function formatCoords(lat: number, lng: number): string {
  return `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(4)}° ${
    lng >= 0 ? 'E' : 'W'
  }`
}

function routeSortRank(route: string): [number, number, string] {
  const upper = route.trim().toUpperCase()
  let prefixRank = 3
  if (upper.startsWith('I-')) prefixRank = 0
  else if (upper.startsWith('US-')) prefixRank = 1
  else if (upper.startsWith('SR-') || upper.startsWith('UT-') || upper.startsWith('IA-')) {
    prefixRank = 2
  }
  const numMatch = upper.match(/(\d+)/)
  const num = numMatch ? parseInt(numMatch[1], 10) : 9999
  return [prefixRank, num, upper]
}

function deriveRoutes(restAreas: RestArea[]): Array<{ route: string; count: number }> {
  const counts = new Map<string, number>()
  for (const ra of restAreas) {
    counts.set(ra.route, (counts.get(ra.route) || 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([route, count]) => ({ route, count }))
    .sort((a, b) => {
      const ra = routeSortRank(a.route)
      const rb = routeSortRank(b.route)
      if (ra[0] !== rb[0]) return ra[0] - rb[0]
      if (ra[1] !== rb[1]) return ra[1] - rb[1]
      return ra[2].localeCompare(rb[2])
    })
}

function computeHeadingDeg(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const phi1 = toRad(fromLat)
  const phi2 = toRad(toLat)
  const dLambda = toRad(toLng - fromLng)
  const y = Math.sin(dLambda) * Math.cos(phi2)
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda)
  const bearing = (Math.atan2(y, x) * 180) / Math.PI
  return (bearing + 360) % 360
}

function buildGoogleMarkerIcon(
  gm: GMapNamespace,
  color: string,
  selected: boolean,
  hovered = false,
  routeLabel = '',
): GMapIcon {
  const pin = buildDotPinSvg({
    selected,
    hovered,
    regionColor: color,
    routeLabel,
  })
  return {
    url: pin.url,
    scaledSize: gm.Size ? new gm.Size(pin.scaledSize.width, pin.scaledSize.height) : undefined,
    anchor: gm.Point ? new gm.Point(pin.anchor.x, pin.anchor.y) : undefined,
  }
}

/* -------------------------------------------------------------------------- */
/* Legacy Leaflet Fallback (preserved 100% untouched for ?v=1 and fallback)   */
/* -------------------------------------------------------------------------- */

function createLeafletPinIcon(region: number) {
  const color = REGION_COLORS[region] || '#1565C0'
  return new L.DivIcon({
    className: '',
    html: `<svg width="24" height="36" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="${color}"/>
      <circle cx="14" cy="14" r="6" fill="white"/>
    </svg>`,
    iconSize: [24, 36],
    iconAnchor: [12, 36],
    popupAnchor: [0, -36],
  })
}

function ScrollZoomHandler() {
  const map = useMap()
  useEffect(() => {
    map.scrollWheelZoom.disable()
    const el = map.getContainer()
    const handler = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        map.scrollWheelZoom.enable()
        setTimeout(() => map.scrollWheelZoom.disable(), 1000)
      }
    }
    el.addEventListener('wheel', handler)
    return () => el.removeEventListener('wheel', handler)
  }, [map])
  return null
}

function FitBounds({ restAreas }: { restAreas: RestArea[] }) {
  const map = useMap()
  useEffect(() => {
    if (restAreas.length > 0) {
      const bounds = L.latLngBounds(restAreas.map((ra) => [ra.lat, ra.lng]))
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [map, restAreas])
  return null
}

function LegacyRestAreaMarker({
  restArea,
  showRegionColor,
  v2,
}: {
  restArea: RestArea
  showRegionColor: boolean
  v2: boolean
}) {
  const markerRef = useRef<L.Marker>(null)
  const icon = showRegionColor ? createLeafletPinIcon(restArea.region) : createLeafletPinIcon(1)

  return (
    <Marker
      ref={markerRef}
      position={[restArea.lat, restArea.lng]}
      icon={icon}
      title={`${restArea.name} rest area${restArea.direction ? ` (${restArea.direction})` : ''}`}
      alt={`${restArea.name} rest area`}
      eventHandlers={{
        mouseover: () => markerRef.current?.openPopup(),
      }}
    >
      <Popup className={v2 ? 'ba-rest-area-popup' : undefined}>
        {v2 ? (
          <div
            data-ba-map-popup=""
            style={{
              minWidth: 232,
              padding: '4px 2px',
              fontFamily: "var(--font-dn-sans, 'Montserrat', 'Inter', system-ui, sans-serif)",
            }}
          >
            <div style={{ marginBottom: 8 }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '3px 8px',
                  backgroundColor: '#f5f6f5',
                  border: '1px solid #163822',
                  color: '#163822',
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  borderRadius: 0,
                }}
              >
                {restArea.route}
                {restArea.direction ? ` ${restArea.direction}` : ''}
              </span>
            </div>
            <h3 style={{ fontWeight: 600, fontSize: 15, color: '#163822', marginBottom: 6, lineHeight: 1.3 }}>
              {restArea.name}
            </h3>
            <div style={{ fontSize: 12.5, color: '#323234', lineHeight: 1.55, marginBottom: 12 }}>
              <p style={{ margin: '0 0 2px' }}>
                <span style={{ fontWeight: 600, color: '#1c2520' }}>Route:</span> {restArea.route}
                {restArea.direction ? ` ${restArea.direction}` : ''}
              </p>
              <p style={{ margin: '0 0 2px' }}>
                <span style={{ fontWeight: 600, color: '#1c2520' }}>Location:</span> {restArea.location}
              </p>
              <p style={{ margin: 0 }}>
                <span style={{ fontWeight: 600, color: '#1c2520' }}>City:</span> {restArea.city}
              </p>
            </div>
            <a
              href={restArea.googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              data-ba-map-popup-cta=""
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                minHeight: 44,
                padding: '10px 14px',
                backgroundColor: '#163822',
                color: '#ffffff',
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                borderRadius: 0,
                textDecoration: 'none',
              }}
            >
              Get Directions
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          </div>
        ) : (
          <div className="min-w-[200px] p-1">
            <h3 className="font-bold text-sm text-gray-900 mb-1">{restArea.name}</h3>
            <div className="space-y-0.5 text-xs text-gray-600">
              <p>
                <span className="font-medium">Route:</span> {restArea.route}
                {restArea.direction ? ` ${restArea.direction}` : ''}
              </p>
              <p>
                <span className="font-medium">Location:</span> {restArea.location}
              </p>
              <p>
                <span className="font-medium">City:</span> {restArea.city}
              </p>
            </div>
            <a
              href={restArea.googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-blue-600 hover:text-blue-800"
            >
              Get Directions
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          </div>
        )}
      </Popup>
    </Marker>
  )
}

function LeafletRestAreaMap({
  restAreas,
  center,
  zoom,
  showRegionColors,
  v2,
}: {
  restAreas: RestArea[]
  center: [number, number]
  zoom: number
  showRegionColors: boolean
  v2: boolean
}) {
  return (
    <div data-ba-rest-area-map="" className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
      <MapContainer
        center={center}
        zoom={zoom}
        className="w-full h-[500px] md:h-[600px] z-0"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          detectRetina={true}
        />
        <ScrollZoomHandler />
        <FitBounds restAreas={restAreas} />
        {restAreas.map((ra) => (
          <LegacyRestAreaMarker
            key={`${ra.name}-${ra.direction}`}
            restArea={ra}
            showRegionColor={showRegionColors}
            v2={v2}
          />
        ))}
      </MapContainer>
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs text-gray-500 z-[1000] pointer-events-none">
        Ctrl + scroll to zoom
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Google Maps Interstate Corridor Explorer (v2)                              */
/* -------------------------------------------------------------------------- */

type StreetViewAvailability =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'available'; panoId: string; panoLat: number; panoLng: number }
  | { status: 'unavailable' }

interface CorridorExplorerProps {
  restAreas: RestArea[]
  center: [number, number]
  zoom: number
  showRegionColors: boolean
  gm: GMapNamespace
}

function GoogleCorridorExplorer({
  restAreas,
  center,
  zoom,
  showRegionColors,
  gm,
}: CorridorExplorerProps) {
  const [regionFilter, setRegionFilter] = useState<'all' | number>('all')
  const [routeFilter, setRouteFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [mapLayer, setMapLayer] = useState<'terrain' | 'satellite'>('terrain')
  const [selectedKey, setSelectedKey] = useState<string | null>(() =>
    restAreas.length > 0 ? getRestAreaKey(restAreas[0]) : null,
  )
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'map' | 'list'>('list')
  const [isDesktop, setIsDesktop] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true)
  const [streetViewOpen, setStreetViewOpen] = useState<boolean>(false)
  const [svState, setSvState] = useState<StreetViewAvailability>({ status: 'idle' })

  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapPaneRef = useRef<HTMLDivElement>(null)
  const svContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<GMapInstance | null>(null)
  const panoramaRef = useRef<GMapStreetViewPanorama | null>(null)
  const markersRef = useRef<Map<string, GMapMarker>>(new Map())
  const listRowRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const svCacheRef = useRef<Map<string, StreetViewAvailability>>(new Map())

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    setCanFullscreen(Boolean(document.fullscreenEnabled))
    const onFs = () => setIsFullscreen(document.fullscreenElement === mapPaneRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      mq.removeEventListener('change', sync)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [])

  const handleZoomBy = useCallback((delta: number) => {
    const map = mapInstanceRef.current
    if (!map) return
    const z = map.getZoom()
    if (typeof z === 'number') map.setZoom(Math.max(3, Math.min(18, z + delta)))
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = mapPaneRef.current
    if (!el) return
    if (document.fullscreenElement === el) {
      void document.exitFullscreen()
    } else {
      void el.requestFullscreen()
    }
  }, [])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !gm.event?.trigger) return
    const timer = window.setTimeout(() => gm.event?.trigger(map, 'resize'), 80)
    return () => window.clearTimeout(timer)
  }, [mobileView, isDesktop, gm])

  const routes = useMemo(() => deriveRoutes(restAreas), [restAreas])

  const regionCounts = useMemo(() => {
    const map = new Map<number, number>()
    for (const ra of restAreas) {
      map.set(ra.region, (map.get(ra.region) || 0) + 1)
    }
    return map
  }, [restAreas])

  const filteredRestAreas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return restAreas.filter((ra) => {
      if (showRegionColors && regionFilter !== 'all' && ra.region !== regionFilter) {
        return false
      }
      if (routeFilter !== 'all' && ra.route !== routeFilter) {
        return false
      }
      if (q) {
        const dirShort = formatDirectionShort(ra.direction)
        const haystack =
          `${ra.name} ${ra.route} ${ra.direction} ${dirShort} ${ra.city} ${ra.location}`.toLowerCase()
        return haystack.includes(q)
      }
      return true
    })
  }, [restAreas, showRegionColors, regionFilter, routeFilter, searchQuery])

  const selectedRestArea = useMemo(() => {
    if (!selectedKey) return null
    return restAreas.find((ra) => getRestAreaKey(ra) === selectedKey) ?? null
  }, [restAreas, selectedKey])

  const fitToRestAreas = useCallback(
    (targets: RestArea[]) => {
      const map = mapInstanceRef.current
      if (!map || targets.length === 0) return

      if (targets.length === 1) {
        const only = targets[0]
        map.panTo({ lat: only.lat, lng: only.lng })
        map.setZoom(Math.max(12, Math.min(14, zoom)))
        return
      }

      if (!gm.LatLngBounds) return
      const bounds = new gm.LatLngBounds()
      for (const ra of targets) {
        bounds.extend({ lat: ra.lat, lng: ra.lng })
      }
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024
      map.fitBounds(bounds, {
        top: 28,
        right: 32,
        bottom: isDesktop ? 76 : 36,
        left: 32,
      })

      if (gm.event?.addListenerOnce) {
        gm.event.addListenerOnce(map, 'idle', () => {
          const z = map.getZoom()
          if (typeof z === 'number' && z > 15) {
            map.setZoom(15)
          }
        })
      }
    },
    [gm, zoom],
  )

  const flyToRestArea = useCallback(
    (ra: RestArea, opts?: { scrollList?: boolean; scrollMapOnMobile?: boolean }) => {
      const key = getRestAreaKey(ra)
      setSelectedKey(key)
      setInspectorOpen(true)
      setStreetViewOpen(false)

      const map = mapInstanceRef.current
      if (map) {
        map.panTo({ lat: ra.lat, lng: ra.lng })
        const targetZoom = zoom > 12 ? Math.min(15, zoom + 1) : 12
        map.setZoom(targetZoom)
      }

      if (opts?.scrollList) {
        const row = listRowRefs.current.get(key)
        if (row) {
          row.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
        }
      }

      if (opts?.scrollMapOnMobile && typeof window !== 'undefined' && window.innerWidth < 1024) {
        mapPaneRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    },
    [zoom],
  )

  /* 1. Initialize Google Map once */
  useEffect(() => {
    const container = mapContainerRef.current
    if (!container || !gm.Map) return

    const map = new gm.Map(container, {
      center: { lat: center[0], lng: center[1] },
      zoom,
      mapTypeId: 'roadmap',
      styles: AIRBNB_PARK_MAP_STYLE as unknown as GMapStyleRule[],
      gestureHandling: 'cooperative',
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: false,
      scaleControl: true,
      clickableIcons: false,
    })

    mapInstanceRef.current = map
    fitToRestAreas(restAreas)

    const markersMap = markersRef.current
    return () => {
      markersMap.forEach((m) => m.setMap(null))
      markersMap.clear()
      if (gm.event?.clearInstanceListeners) {
        gm.event.clearInstanceListeners(map)
      }
      mapInstanceRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gm])

  /* 2. Switch Terrain / Satellite layer cleanly */
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return
    if (mapLayer === 'satellite') {
      map.setOptions({ mapTypeId: 'hybrid', styles: null })
    } else {
      map.setOptions({ mapTypeId: 'roadmap', styles: AIRBNB_PARK_MAP_STYLE as unknown as GMapStyleRule[] })
    }
  }, [mapLayer])

  /* 3. Sync markers cleanly without flicker */
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !gm.Marker) return

    const visibleKeys = new Set(filteredRestAreas.map((ra) => getRestAreaKey(ra)))

    // Remove markers no longer visible
    markersRef.current.forEach((marker, key) => {
      if (!visibleKeys.has(key)) {
        marker.setMap(null)
        markersRef.current.delete(key)
      }
    })

    // Add or update visible markers
    filteredRestAreas.forEach((ra, idx) => {
      const key = getRestAreaKey(ra)
      const isSelected = inspectorOpen && selectedKey === key
      const isHovered = hoveredKey === key
      const pinColor = getPinColor(ra, showRegionColors)
      const icon = buildGoogleMarkerIcon(gm, pinColor, isSelected, isHovered, ra.route || 'DOT')
      const zIndex = isSelected ? 1000 : 10 + idx

      const existing = markersRef.current.get(key)
      if (existing) {
        existing.setIcon(icon)
        existing.setZIndex(zIndex)
      } else if (gm.Marker) {
        const marker = new gm.Marker({
          position: { lat: ra.lat, lng: ra.lng },
          map,
          title: `${ra.name} (${formatRouteDirectionBadge(ra.route, ra.direction)})`,
          icon,
          zIndex,
          optimized: false,
        })
        marker.addListener('click', () => {
          flyToRestArea(ra, { scrollList: true })
        })
        marker.addListener('mouseover', () => setHoveredKey(key))
        marker.addListener('mouseout', () => {
          setHoveredKey((prev) => (prev === key ? null : prev))
        })
        markersRef.current.set(key, marker)
      }
    })
  }, [filteredRestAreas, selectedKey, hoveredKey, inspectorOpen, showRegionColors, gm, flyToRestArea])

  /* 4. Refit bounds ONLY when filters/search actually change (never on pin selection!) */
  const selectedKeyRef = useRef<string | null>(selectedKey)
  selectedKeyRef.current = selectedKey
  const filteredRef = useRef<RestArea[]>(filteredRestAreas)
  filteredRef.current = filteredRestAreas
  const hasMountedFilterRef = useRef(false)
  useEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true
      return
    }
    const timer = window.setTimeout(() => {
      const currentFiltered = filteredRef.current
      if (currentFiltered.length > 0) {
        fitToRestAreas(currentFiltered)
        const currentSelected = selectedKeyRef.current
        if (
          currentSelected &&
          !currentFiltered.some((ra) => getRestAreaKey(ra) === currentSelected)
        ) {
          setSelectedKey(getRestAreaKey(currentFiltered[0]))
          setStreetViewOpen(false)
        }
      }
    }, searchQuery.trim() ? 220 : 0)

    return () => window.clearTimeout(timer)
  }, [regionFilter, routeFilter, searchQuery, fitToRestAreas])

  /* 5. Probe Google Street View availability for selected rest area */
  useEffect(() => {
    if (!selectedRestArea || !gm.StreetViewService) {
      setSvState({ status: 'idle' })
      return
    }
    const key = getRestAreaKey(selectedRestArea)
    const cached = svCacheRef.current.get(key)
    if (cached) {
      setSvState(cached)
      return
    }

    let cancelled = false
    setSvState({ status: 'checking' })
    const svc = new gm.StreetViewService()
    const target = { lat: selectedRestArea.lat, lng: selectedRestArea.lng }

    const handleResult = (
      data: GMapStreetViewPanoramaData | null,
      status: string,
      isRetry: boolean,
    ) => {
      if (cancelled) return
      if (status === 'OK' && data?.location?.pano) {
        const panoLat = data.location.latLng?.lat() ?? target.lat
        const panoLng = data.location.latLng?.lng() ?? target.lng
        const found: StreetViewAvailability = {
          status: 'available',
          panoId: data.location.pano,
          panoLat,
          panoLng,
        }
        svCacheRef.current.set(key, found)
        setSvState(found)
        return
      }
      if (!isRetry) {
        svc.getPanorama(
          { location: target, radius: 2500, preference: 'nearest' },
          (retryData, retryStatus) => handleResult(retryData, retryStatus, true),
        )
        return
      }
      const none: StreetViewAvailability = { status: 'unavailable' }
      svCacheRef.current.set(key, none)
      setSvState(none)
    }

    svc.getPanorama(
      { location: target, radius: 1200, preference: 'nearest', source: 'outdoor' },
      (data, status) => handleResult(data, status, false),
    )

    return () => {
      cancelled = true
    }
  }, [selectedRestArea, gm])

  /* 6. Mount / tear down StreetViewPanorama when toggled */
  useEffect(() => {
    if (
      !streetViewOpen ||
      !selectedRestArea ||
      svState.status !== 'available' ||
      !svContainerRef.current ||
      !gm.StreetViewPanorama
    ) {
      if (panoramaRef.current) {
        panoramaRef.current.setVisible(false)
        panoramaRef.current = null
      }
      return
    }

    const heading = computeHeadingDeg(
      svState.panoLat,
      svState.panoLng,
      selectedRestArea.lat,
      selectedRestArea.lng,
    )

    const pano = new gm.StreetViewPanorama(svContainerRef.current, {
      pano: svState.panoId,
      pov: { heading, pitch: 2 },
      zoom: 1,
      addressControl: false,
      enableCloseButton: false,
      fullscreenControl: true,
      motionTracking: false,
      motionTrackingControl: false,
      linksControl: true,
      panControl: true,
      zoomControl: true,
    })
    panoramaRef.current = pano

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStreetViewOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      pano.setVisible(false)
      panoramaRef.current = null
    }
  }, [streetViewOpen, selectedRestArea, svState, gm])

  const handleRegionClick = (nextRegion: 'all' | number) => {
    const resolved = regionFilter === nextRegion ? 'all' : nextRegion
    setRegionFilter(resolved)
    if (
      resolved !== 'all' &&
      routeFilter !== 'all' &&
      !restAreas.some((ra) => ra.region === resolved && ra.route === routeFilter)
    ) {
      setRouteFilter('all')
    }
  }

  const handleRouteClick = (nextRoute: string) => {
    const resolved = routeFilter === nextRoute ? 'all' : nextRoute
    setRouteFilter(resolved)
    if (
      resolved !== 'all' &&
      showRegionColors &&
      regionFilter !== 'all' &&
      !restAreas.some((ra) => ra.region === regionFilter && ra.route === resolved)
    ) {
      setRegionFilter('all')
    }
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    const q = value.trim().toLowerCase()
    if (!q) return
    const matchesCurrent = restAreas.some((ra) => {
      if (showRegionColors && regionFilter !== 'all' && ra.region !== regionFilter) return false
      if (routeFilter !== 'all' && ra.route !== routeFilter) return false
      const dirShort = formatDirectionShort(ra.direction)
      const haystack =
        `${ra.name} ${ra.route} ${ra.direction} ${dirShort} ${ra.city} ${ra.location}`.toLowerCase()
      return haystack.includes(q)
    })
    if (!matchesCurrent) {
      const matchesAny = restAreas.some((ra) => {
        const dirShort = formatDirectionShort(ra.direction)
        const haystack =
          `${ra.name} ${ra.route} ${ra.direction} ${dirShort} ${ra.city} ${ra.location}`.toLowerCase()
        return haystack.includes(q)
      })
      if (matchesAny) {
        if (regionFilter !== 'all') setRegionFilter('all')
        if (routeFilter !== 'all') setRouteFilter('all')
      }
    }
  }

  const handleResetView = () => {
    setRegionFilter('all')
    setRouteFilter('all')
    setSearchQuery('')
    setStreetViewOpen(false)
    if (restAreas.length > 0) {
      setSelectedKey(getRestAreaKey(restAreas[0]))
      setInspectorOpen(true)
    }
    fitToRestAreas(restAreas)
  }

  const hasActiveFilters =
    regionFilter !== 'all' || routeFilter !== 'all' || searchQuery.trim().length > 0

  const selectedRegionMeta =
    selectedRestArea && showRegionColors ? REGION_META[selectedRestArea.region] : null

  const showInspector = Boolean(selectedRestArea && inspectorOpen && !streetViewOpen)

  const renderInspectorBody = (ra: RestArea) => {
    const pinColor = getPinColor(ra, showRegionColors)
    return (
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span
              className="inline-flex items-center h-6 px-2.5 rounded-full text-[11.5px] font-semibold text-white"
              style={{ backgroundColor: pinColor }}
            >
              {formatRouteDirectionBadge(ra.route, ra.direction)}
            </span>
            {selectedRegionMeta ? (
              <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full border border-[#dddddd] bg-white text-[11.5px] font-medium text-[#222222]">
                <i
                  aria-hidden="true"
                  className="inline-block shrink-0 h-2 w-2 rounded-full"
                  style={{ backgroundColor: selectedRegionMeta.color }}
                />
                {selectedRegionMeta.shortLabel}
              </span>
            ) : (
              <span className="inline-flex items-center h-6 px-2.5 rounded-full border border-[#dddddd] bg-white text-[11.5px] font-medium text-[#222222]">
                {ra.route} Corridor
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setInspectorOpen(false)}
            aria-label="Close rest area details"
            className="shrink-0 -mr-1 -mt-1 h-8 w-8 inline-flex items-center justify-center rounded-full text-[#222222] hover:bg-[#f2f2f2] transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <h3 className="mt-2.5 text-[17px] font-semibold text-[#222222] leading-snug">{ra.name}</h3>

        <div className="mt-1 space-y-0.5 text-[13px] text-[#484848]">
          <p className="m-0">
            <span className="font-semibold text-[#222222]">Location:</span> {ra.location}
            {ra.city ? ` · ${ra.city}` : ''}
          </p>
          <p className="m-0 text-[12px] text-[#717171] tabular-nums">{formatCoords(ra.lat, ra.lng)}</p>
        </div>

        <div className="mt-3.5 flex flex-nowrap items-center gap-2">
          {svState.status === 'available' && (
            <button
              type="button"
              onClick={() => setStreetViewOpen(true)}
              className="flex-[1.25_1_auto] sm:flex-1 min-h-[44px] px-3 rounded-[8px] border border-[#dddddd] bg-white hover:border-[#222222] text-[#222222] text-[13px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" strokeWidth={1.8} />
                <ellipse cx="12" cy="12" rx="9" ry="3.6" strokeWidth={1.5} />
                <ellipse cx="12" cy="12" rx="4" ry="9" strokeWidth={1.5} />
              </svg>
              <span>360° Street View</span>
            </button>
          )}

          {svState.status === 'checking' && (
            <button
              type="button"
              disabled
              className="flex-[1.25_1_auto] sm:flex-1 min-h-[44px] px-3 rounded-[8px] border border-[#ebebeb] bg-[#f7f7f7] text-[#717171] text-[13px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-wait"
            >
              <span>Checking 360°…</span>
            </button>
          )}

          <a
            href={ra.googleMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-[1_1_auto] sm:flex-1 min-h-[44px] px-3.5 rounded-[8px] bg-[#163822] hover:bg-[#0f2918] text-white text-[13px] font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors no-underline"
          >
            <span>Directions</span>
            <ExternalLinkIcon className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>
    )
  }

  const pillBase =
    'inline-flex items-center gap-2 h-9 px-3.5 rounded-full border text-[13px] whitespace-nowrap transition-colors cursor-pointer'
  const pillSmBase =
    'inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[12.5px] whitespace-nowrap transition-colors cursor-pointer'
  const pillOff = 'border-[#dddddd] bg-white font-medium text-[#222222] hover:border-[#222222]'
  const pillOn =
    'border-[#222222] bg-[#f7f7f7] font-semibold text-[#222222] shadow-[inset_0_0_0_1px_#222222]'

  return (
    <div
      data-ba-corridor-explorer="1"
      className="w-full max-w-full overflow-hidden rounded-[16px] border border-[#e5e5e5] bg-white shadow-[0_6px_24px_rgba(0,0,0,0.06)]"
      style={{
        fontFamily: "var(--font-dn-sans, 'Montserrat', 'Inter', system-ui, sans-serif)",
      }}
    >
      {/* Clean white Airbnb-style header: search pill, region pills, corridor pills */}
      <div className="bg-white border-b border-[#ebebeb] px-4 py-3.5 sm:px-5 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          {showRegionColors ? (
            <div
              role="group"
              aria-label="Filter by UDOT region"
              className="flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto md:overflow-visible min-w-0"
            >
              <button
                type="button"
                aria-pressed={regionFilter === 'all'}
                onClick={() => setRegionFilter('all')}
                className={`shrink-0 ${pillBase} ${regionFilter === 'all' ? pillOn : pillOff}`}
              >
                <span>All</span>
              </button>

              {[1, 2, 3].map((regionId) => {
                const meta = REGION_META[regionId]
                const count = regionCounts.get(regionId) || 0
                if (!meta || count === 0) return null
                const active = regionFilter === regionId
                return (
                  <button
                    key={regionId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleRegionClick(regionId)}
                    className={`shrink-0 ${pillBase} ${active ? pillOn : pillOff}`}
                  >
                    <i
                      aria-hidden="true"
                      className="inline-block shrink-0 h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span>{meta.shortLabel}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="min-w-0">
              <span className="block text-[15px] font-semibold text-[#222222] truncate">
                Interstate Corridor Explorer
              </span>
              <span className="block text-[13px] text-[#717171] truncate">
                {restAreas.length} {restAreas.length === 1 ? 'Location' : 'Locations'}
              </span>
            </div>
          )}

          {/* Search pill + Reset */}
          <div className="flex items-center gap-2 xl:shrink-0">
            <div className="relative flex-1 sm:w-[300px] sm:flex-none min-w-0">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#222222]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search site, route, city..."
                aria-label="Search rest areas by name, highway, or city"
                className={`w-full h-[44px] pl-10 ${
                  searchQuery ? 'pr-10' : 'pr-4'
                } rounded-full bg-white border border-[#dddddd] text-[#222222] placeholder:text-[#717171] text-[16px] sm:text-[13.5px] shadow-[0_1px_2px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.05)] focus:outline-none focus:border-[#222222] transition-colors`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 inline-flex items-center justify-center rounded-full text-[#222222] hover:bg-[#f2f2f2] cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetView}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 h-[44px] px-4 rounded-full border border-[#dddddd] bg-white hover:border-[#222222] text-[#222222] text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Highway corridor pills derived from restAreas */}
        {routes.length > 0 && (
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline-block shrink-0 text-[12.5px] font-semibold text-[#717171]">
              Corridors
            </span>
            <div
              role="group"
              aria-label="Filter by highway corridor"
              className="flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto md:overflow-visible pb-0.5 md:pb-0 min-w-0"
            >
              <button
                type="button"
                aria-pressed={routeFilter === 'all'}
                onClick={() => setRouteFilter('all')}
                className={`shrink-0 ${pillSmBase} ${routeFilter === 'all' ? pillOn : pillOff}`}
              >
                All Routes
              </button>
              {routes.map(({ route }) => {
                const active = routeFilter === route
                return (
                  <button
                    key={route}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleRouteClick(route)}
                    className={`shrink-0 ${pillSmBase} ${active ? pillOn : pillOff}`}
                  >
                    <span>{route}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2-pane desktop workbench / mobile map + rounded bottom sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] lg:h-[640px] bg-white">
        {/* Sites list (desktop left column / mobile rounded-top bottom sheet below the map) */}
        <div className="relative z-[22] flex flex-col min-h-0 lg:h-full order-2 lg:order-1 bg-white -mt-4 lg:mt-0 rounded-t-[24px] lg:rounded-none border-t border-black/[0.08] lg:border-t-0 lg:border-r lg:border-[#ebebeb] shadow-[0_-6px_24px_rgba(0,0,0,0.08)] lg:shadow-none">
          <div aria-hidden="true" className="lg:hidden mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[#d0d0d0]" />

          {/* Mobile peek bar (full-map mode) */}
          {mobileView === 'map' && (
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className="lg:hidden w-full px-4 py-3 text-center text-[13.5px] font-semibold text-[#222222] cursor-pointer"
            >
              {filteredRestAreas.length} of {restAreas.length}{' '}
              {restAreas.length === 1 ? 'site' : 'sites'} · Show list
            </button>
          )}

          {/* Mobile selected-site card inside the sheet */}
          {!isDesktop && mobileView === 'map' && showInspector && selectedRestArea && (
            <div data-ba-corridor-inspector="1" className="lg:hidden border-t border-[#ebebeb]">
              {renderInspectorBody(selectedRestArea)}
            </div>
          )}

          <div
            className={`${
              mobileView === 'map' ? 'hidden lg:flex' : 'flex'
            } flex-col flex-1 min-h-0`}
          >
            <div className="px-4 pt-3 pb-2 lg:pt-4 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[14px] font-semibold text-[#222222] tabular-nums">
                {filteredRestAreas.length} of {restAreas.length}{' '}
                {restAreas.length === 1 ? 'site' : 'sites'}
              </span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetView}
                  className="text-[13px] font-semibold text-[#222222] underline underline-offset-4 decoration-[#222222]/40 hover:decoration-[#222222] cursor-pointer"
                >
                  Clear filters
                </button>
              ) : (
                <span className="text-[13px] text-[#717171]">Select a site to inspect</span>
              )}
            </div>

            {filteredRestAreas.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
                <p className="text-[15px] font-semibold text-[#222222] mb-1">No matching rest areas</p>
                <p className="text-[13px] text-[#717171] mb-4">
                  Try clearing your route filter or searching another city or highway.
                </p>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#163822] hover:bg-[#0f2918] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                role="list"
                aria-label="Rest area locations"
                className="overflow-y-auto max-h-[420px] lg:max-h-none lg:flex-1 px-2 pb-2"
              >
                {filteredRestAreas.map((ra) => {
                  const key = getRestAreaKey(ra)
                  const isSelected = inspectorOpen && selectedKey === key
                  const pinColor = getPinColor(ra, showRegionColors)
                  const routeBadge = formatRouteDirectionBadge(ra.route, ra.direction)
                  const milepost = formatMilepost(ra)

                  return (
                    <div key={key} role="listitem">
                      <button
                        ref={(el) => {
                          if (el) listRowRefs.current.set(key, el)
                          else listRowRefs.current.delete(key)
                        }}
                        type="button"
                        aria-current={isSelected ? 'location' : undefined}
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey((cur) => (cur === key ? null : cur))}
                        onClick={() => {
                          if (!isDesktop) setMobileView('map')
                          flyToRestArea(ra, { scrollList: false, scrollMapOnMobile: true })
                        }}
                        className={`w-full text-left px-3 py-3 rounded-[12px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#222222] ${
                          isSelected ? 'bg-[#f7f7f7]' : 'bg-white hover:bg-[#f7f7f7]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-[14.5px] text-[#222222] leading-snug truncate">
                            {ra.name}
                          </span>
                          <span
                            className="shrink-0 inline-flex items-center h-6 px-2.5 rounded-full border text-[11.5px] font-semibold"
                            style={
                              isSelected
                                ? { backgroundColor: pinColor, borderColor: pinColor, color: '#ffffff' }
                                : { backgroundColor: '#ffffff', borderColor: pinColor, color: '#222222' }
                            }
                          >
                            {routeBadge}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[13px] text-[#717171] truncate">
                          {ra.city}
                          {milepost && milepost !== `${ra.route} ${ra.direction}`.trim()
                            ? ` · ${milepost}`
                            : ''}
                        </div>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Compact corridor summary footer on desktop for small single-corridor contracts (e.g., Iowa DOT) */}
            {restAreas.length <= 4 && filteredRestAreas.length > 0 && (
              <div className="hidden lg:block mt-auto border-t border-[#ebebeb] bg-white px-4 py-4 space-y-2.5 shrink-0">
                <div className="text-[13px] font-semibold text-[#222222]">Corridor coverage</div>
                <dl className="grid grid-cols-2 gap-4 text-[13px] m-0">
                  <div>
                    <dt className="text-[12px] text-[#717171]">Highway</dt>
                    <dd className="mt-0.5 ml-0 font-semibold text-[#222222]">
                      {routes.map((r) => r.route).join(', ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#717171]">Locations</dt>
                    <dd className="mt-0.5 ml-0 font-semibold text-[#222222] tabular-nums">
                      {restAreas.length} Facilities
                    </dd>
                  </div>
                </dl>
                <p className="text-[12.5px] text-[#717171] leading-relaxed m-0">
                  Select any facility above or click a map pin to switch between Map and Satellite imagery and
                  360° Google Street View.
                </p>
              </div>
            )}

            {/* Mobile: back to map pill */}
            <div className="lg:hidden sticky bottom-3 flex justify-center pb-3 pt-1 pointer-events-none">
              <button
                type="button"
                onClick={() => setMobileView('map')}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#222222] px-4 py-2.5 min-h-[44px] text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,0.22)] cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                  />
                </svg>
                <span>Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Google map canvas (permanently mounted) + controls + inspector + 360° Street View */}
        <div
          ref={mapPaneRef}
          className={`relative min-h-0 order-1 lg:order-2 bg-[#f3f2ee] lg:h-full ${
            mobileView === 'map' ? 'h-[460px]' : 'h-[300px]'
          }`}
        >
          <div
            ref={mapContainerRef}
            className="absolute inset-0"
            aria-label="Interactive Google Map of managed highway rest areas"
          />

          {/* Custom top-right controls (bottom-right stays free for the Chat launcher) */}
          {!streetViewOpen && (
            <div className="absolute top-3.5 right-3.5 z-[20] flex flex-col items-end gap-2">
              <div
                role="group"
                aria-label="Map layer style"
                className="inline-flex items-center rounded-full bg-white/95 p-1 shadow-[0_2px_8px_rgba(0,0,0,0.14)]"
              >
                <button
                  type="button"
                  aria-pressed={mapLayer === 'terrain'}
                  onClick={() => setMapLayer('terrain')}
                  className={`h-8 px-3.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    mapLayer === 'terrain' ? 'bg-[#222222] text-white' : 'text-[#222222] hover:bg-[#f2f2f2]'
                  }`}
                >
                  Map
                </button>
                <button
                  type="button"
                  aria-pressed={mapLayer === 'satellite'}
                  onClick={() => setMapLayer('satellite')}
                  className={`h-8 px-3.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    mapLayer === 'satellite' ? 'bg-[#222222] text-white' : 'text-[#222222] hover:bg-[#f2f2f2]'
                  }`}
                >
                  Satellite
                </button>
              </div>

              {canFullscreen && (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit full screen map' : 'View map full screen'}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-full bg-white text-[#222222] shadow-[0_2px_8px_rgba(0,0,0,0.14)] hover:bg-[#f7f7f7] transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={
                        isFullscreen
                          ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'
                          : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'
                      }
                    />
                  </svg>
                </button>
              )}

              <div className="flex flex-col overflow-hidden rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.14)] divide-y divide-[#ebebeb]">
                <button
                  type="button"
                  onClick={() => handleZoomBy(1)}
                  aria-label="Zoom in"
                  className="h-10 w-10 inline-flex items-center justify-center text-[#222222] hover:bg-[#f7f7f7] transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeWidth={2} d="M12 5v14M5 12h14" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleZoomBy(-1)}
                  aria-label="Zoom out"
                  className="h-10 w-10 inline-flex items-center justify-center text-[#222222] hover:bg-[#f7f7f7] transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeWidth={2} d="M5 12h14" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* 360° Google Street View overlay inside the map frame */}
          {streetViewOpen && selectedRestArea && svState.status === 'available' && (
            <div className="absolute inset-0 z-30 bg-[#122418]">
              <div
                ref={svContainerRef}
                className="w-full h-full"
                aria-label={`360 degree Street View of ${selectedRestArea.name}`}
              />
              <div className="pointer-events-none absolute top-3 left-3 right-14 z-40 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStreetViewOpen(false)}
                  className="pointer-events-auto inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-white hover:bg-[#f7f7f7] text-[#222222] text-[13px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Back to Map</span>
                </button>
                <div className="pointer-events-auto inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-full bg-white/95 text-[#222222] text-[13px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.2)] max-w-full">
                  <i
                    aria-hidden="true"
                    className="inline-block shrink-0 h-2 w-2 rounded-full"
                    style={{ backgroundColor: getPinColor(selectedRestArea, showRegionColors) }}
                  />
                  <span className="truncate">
                    {selectedRestArea.name} ·{' '}
                    {formatRouteDirectionBadge(selectedRestArea.route, selectedRestArea.direction)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Desktop floating inspector card, clear of the Google logo (bottom-left) */}
          {isDesktop && showInspector && selectedRestArea && (
            <div
              data-ba-corridor-inspector="1"
              className="absolute bottom-6 left-4 z-[25] w-[348px] max-w-[calc(100%-32px)] max-h-[calc(100%-96px)] overflow-y-auto rounded-[16px] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.20)]"
            >
              {renderInspectorBody(selectedRestArea)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Public Component Entrypoint                                                */
/* -------------------------------------------------------------------------- */

interface RestAreaMapProps {
  restAreas: RestArea[]
  center: [number, number]
  zoom: number
  showRegionColors?: boolean
}

export default function RestAreaMap({
  restAreas,
  center,
  zoom,
  showRegionColors = false,
}: RestAreaMapProps) {
  const v2 = useBaV2()
  const [engineMode, setEngineMode] = useState<'loading' | 'google' | 'leaflet'>(() =>
    gmAuthFailedGlobal ? 'leaflet' : 'loading',
  )
  const [gmNamespace, setGmNamespace] = useState<GMapNamespace | null>(() => {
    const existing = getGoogleMaps()
    return hasCoreConstructors(existing) ? existing : null
  })

  useEffect(() => {
    if (!v2) return
    if (gmAuthFailedGlobal) {
      setEngineMode('leaflet')
      return
    }

    let cancelled = false
    const unsubscribe = subscribeAuthFailure(() => {
      if (!cancelled) {
        setGmNamespace(null)
        setEngineMode('leaflet')
      }
    })

    ;(async () => {
      const browserKey = await fetchGoogleMapsBrowserKey()
      if (cancelled) return
      if (!browserKey) {
        setEngineMode('leaflet')
        return
      }
      try {
        const gm = await loadGoogleMapsScript(browserKey)
        if (cancelled) return
        setGmNamespace(gm)
        setEngineMode('google')
      } catch {
        if (!cancelled) {
          setEngineMode('leaflet')
        }
      }
    })()

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [v2])

  // Preserve ?v=1 Leaflet rendering 100% untouched
  if (!v2) {
    return (
      <LeafletRestAreaMap
        restAreas={restAreas}
        center={center}
        zoom={zoom}
        showRegionColors={showRegionColors}
        v2={false}
      />
    )
  }

  // Graceful Leaflet fallback when browserKey is null or Google Maps fails
  if (engineMode === 'leaflet') {
    return (
      <LeafletRestAreaMap
        restAreas={restAreas}
        center={center}
        zoom={zoom}
        showRegionColors={showRegionColors}
        v2={true}
      />
    )
  }

  // Brief geometry-matched loading shell while /api/google-maps/config + SDK resolve
  if (engineMode === 'loading' || !gmNamespace) {
    return (
      <div
        data-ba-corridor-explorer="loading"
        className="w-full max-w-full overflow-hidden rounded-[8px] border border-[#cfd8d2] bg-white shadow-sm"
      >
        <div className="bg-white border-b border-[#ebebeb] px-5 py-4 flex items-center justify-between gap-4">
          <div className="h-7 w-56 rounded-[4px] bg-[#eceae4] animate-pulse" />
          <div className="h-9 w-48 rounded-[4px] bg-[#eceae4] animate-pulse hidden sm:block" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] min-h-[580px] lg:h-[620px]">
          <div className="hidden lg:block border-r border-[#d7ddd9] p-4 space-y-3 bg-white">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-14 rounded-[4px] bg-[#f1f5f2] animate-pulse" />
            ))}
          </div>
          <div className="flex items-center justify-center bg-[#edf2ee] min-h-[420px] lg:min-h-0">
            <div className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[#163822]/75">
              Loading Interstate Corridor Map…
            </div>
          </div>
        </div>
      </div>
    )
  }

  // v3 (Dec 10): same bar / pin / card / phone rules as the home map.
  // GoogleCorridorExplorer stays in this file as the previous v2 layout.
  return (
    <RestAreaExplorer
      restAreas={restAreas}
      showRegionColors={showRegionColors}
      googleMaps={gmNamespace as unknown as GoogleMapsApi}
    />
  )
}
