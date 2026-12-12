'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const CF_MAP_DELIVERY = 'https://imagedelivery.net/guGnKFPGmNyl83A0zoJbdQ/baserves'
const CF_MAP_TRIM: Record<string, string> = {
  'images/corinth-boat-ramp.jpg': '0%3B0%3B72%3B0',
}

function mapPhotoUrl(src: string, width: number): string {
  if (!src || !src.startsWith('/images/') || /\.(svg|avif)($|\?)/i.test(src)) return src
  const path = src.split('?')[0].replace(/^\//, '')
  const trim = CF_MAP_TRIM[path]
  return `${CF_MAP_DELIVERY}/${path}/w=${width}%2Cq=75%2Cfit=scale-down%2Cformat=auto${trim ? `%2Ctrim=${trim}` : ''}`
}

function fallbackRawPhoto(e: React.SyntheticEvent<HTMLImageElement>, rawSrc: string) {
  const img = e.currentTarget
  if (!img.dataset.cfFallback) {
    img.dataset.cfFallback = '1'
    img.src = rawSrc
  }
}
import {
  NATIONAL_MAP_LOCATIONS,
  findNationalMapLocation,
  getGoogleDirectionsUrl,
  matchesNationalMapCategory,
  type NationalMapCategory,
  type NationalMapLocation,
} from '@/lib/national-map-catalog'
import {
  AIRBNB_PARK_MAP_STYLE,
  decodeGooglePolyline,
  loadGoogleMapsApi,
  type GoogleMap,
  type GoogleMapOptions,
  type GoogleMapsApi,
  type GoogleMarker,
  type GooglePolyline,
} from '@/lib/google-maps-loader'
import {
  BackIcon,
  ChevronDownIcon,
  CloseIcon,
  EXPLORER_MAP_STYLE,
  EXPLORER_PLAIN_STYLE,
  FiltersIcon,
  LayersIcon,
  LocateIcon,
  MinusIcon,
  PinLayer,
  PlusIcon,
  RecentreIcon,
  SearchIcon,
  clearLabelWidthCache,
  computeFit,
  findCleanCamera,
  layoutPins,
  makePinMetrics,
  mapControlClass,
  mapControlTouchClass,
  projectWorld,
  zoomToSplit,
  type FitPadding,
  type PinInput,
  type PinNodeCluster,
  type ScreenRect,
} from '@/components/maps/explorer-kit'
import { GoogleStreetViewPanel } from '@/components/maps/GoogleStreetViewPanel'
import ModalPhotoSlideshow from '@/components/ui/ModalPhotoSlideshow'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { tourStops } from '@/data/property-tour'

type MapLayerMode = 'terrain' | 'satellite' | 'road'
type ChipCategory = Exclude<NationalMapCategory, 'dot'>

interface GoogleMapsConfigPayload {
  browserKey: string | null
  hasServerIntel?: boolean
}

interface ParkWeatherIntel {
  tempF: number
  condition: string
  windMph: number | null
  isDaytime: boolean | null
  humidityPct?: number | null
  feelsLikeF?: number | null
  source: 'google-weather' | 'open-meteo'
}

interface ParkStreetViewIntel {
  available: boolean
  panoId: string | null
  lat: number | null
  lng: number | null
}

interface ParkIntelPayload {
  weather: ParkWeatherIntel | null
  elevationFt: number | null
  streetView: ParkStreetViewIntel
  fetchedAt: string
}

interface DriveTimeEstimate {
  id: string
  durationMinutes: number
  durationText: string
  distanceMiles: number
  distanceText: string
  estimated: boolean
}

interface DrivingRouteResult {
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

interface DriveTimesPayload {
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
  error?: string
}

interface DriveOrigin {
  lat: number
  lng: number
  formattedAddress: string
}

interface PlacePrediction {
  description: string
  place_id: string
}

type AutocompleteServiceCtor = new () => {
  getPlacePredictions(
    req: { input: string; types?: string[]; componentRestrictions?: { country: string } },
    cb: (preds: PlacePrediction[] | null, status: string) => void,
  ): void
}

const COMPACT_USA_BOUNDS = {
  north: 47.0,
  south: 27.5,
  east: -67.5,
  west: -116.5,
}

const CHIPS: ReadonlyArray<{ id: ChipCategory; label: string; short: string }> = [
  { id: 'all', label: 'All', short: 'All' },
  { id: 'recreation', label: 'Parks & Campgrounds', short: 'Parks' },
  { id: 'cabins', label: 'Cabins', short: 'Cabins' },
  { id: 'rv', label: 'RV Hookups', short: 'RV' },
  { id: 'water', label: 'Lakes & Boating', short: 'Lakes' },
]

const MAX_FIT_ZOOM = 11
const PREVIEW_ROWS = 6

let cachedConfigPromise: Promise<GoogleMapsConfigPayload> | null = null

export function fetchGoogleMapsConfig(): Promise<GoogleMapsConfigPayload> {
  if (!cachedConfigPromise) {
    cachedConfigPromise = fetch('/api/google-maps/config', {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) return { browserKey: null, hasServerIntel: false }
        const data = (await res.json()) as GoogleMapsConfigPayload
        return {
          browserKey: typeof data.browserKey === 'string' && data.browserKey.trim() ? data.browserKey.trim() : null,
          hasServerIntel: Boolean(data.hasServerIntel),
        }
      })
      .catch(() => ({ browserKey: null, hasServerIntel: false }))
  }
  return cachedConfigPromise
}

function formatShortOrigin(address: string): string {
  const cleaned = address.replace(/,\s*USA$/i, '').trim()
  if (cleaned.length <= 28) return cleaned
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean)
  if (parts.length >= 2) {
    const compact = `${parts[0]}, ${parts[1]}`
    if (compact.length <= 32) return compact
  }
  return parts[0] || cleaned
}

function driveLabel(dt: DriveTimeEstimate | undefined): string | null {
  if (!dt) return null
  return `${dt.estimated ? 'About ' : ''}${dt.durationText} drive`
}

function locationHaystack(loc: NationalMapLocation): string {
  return [
    loc.name,
    loc.shortName,
    loc.where,
    loc.stateName,
    loc.stateCode,
    loc.regionLabel,
    loc.excerpt,
    ...loc.highlights,
    loc.dotMeta?.route || '',
    loc.dotMeta?.city || '',
    loc.dotMeta?.location || '',
  ]
    .join(' ')
    .toLowerCase()
}

function placeFacts(loc: NationalMapLocation): string[] {
  if (loc.kind === 'dot') {
    return [
      [loc.dotMeta?.route, loc.dotMeta?.direction].filter(Boolean).join(' '),
      loc.dotMeta?.region ? `Region ${loc.dotMeta.region}` : '',
      'Rest area',
    ].filter(Boolean)
  }
  return loc.highlights.slice(0, 3)
}

/** One line of facts; items that do not fit drop whole (never cut mid-word). */
function FactsLine({ facts, className = '' }: { facts: string[]; className?: string }) {
  return (
    <p className={`flex h-[20px] flex-wrap items-center overflow-hidden text-[13px] leading-[20px] text-[#3d4a42] ${className}`}>
      {facts.map((f, i) => (
        <span key={f} className="whitespace-nowrap">
          {i > 0 ? <span aria-hidden="true" className="px-1.5 text-[#9aa49e]">·</span> : null}
          {f}
        </span>
      ))}
    </p>
  )
}

/**
 * Lightweight, non-interactive Google Maps overview for ParentFooter (`<PropertyMap compact />`).
 */
export function CompactGoogleOverviewMap({ onFallback }: { onFallback?: () => void }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    const markers: GoogleMarker[] = []

    fetchGoogleMapsConfig()
      .then((cfg) => {
        if (cancelled) return null
        if (!cfg.browserKey) {
          throw new Error('Missing browser key')
        }
        return loadGoogleMapsApi(cfg.browserKey)
      })
      .then((maps) => {
        if (cancelled || !maps || !containerRef.current) return

        const map = new maps.Map(containerRef.current, {
          center: { lat: 39.2, lng: -94.0 },
          zoom: 3,
          mapTypeId: 'roadmap',
          styles: AIRBNB_PARK_MAP_STYLE,
          disableDefaultUI: true,
          zoomControl: false,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
          draggable: false,
          scrollwheel: false,
          disableDoubleClickZoom: true,
          keyboardShortcuts: false,
          gestureHandling: 'none',
          backgroundColor: '#f3f2ee',
        })

        map.fitBounds(COMPACT_USA_BOUNDS, 6)

        for (const loc of NATIONAL_MAP_LOCATIONS) {
          const isRec = loc.kind === 'recreation'
          const marker = new maps.Marker({
            map,
            position: { lat: loc.lat, lng: loc.lng },
            clickable: false,
            zIndex: isRec ? 20 : 10,
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: isRec ? 4.5 : 3.2,
              fillColor: isRec ? '#163822' : '#1565C0',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: isRec ? 1.5 : 1,
            },
          })
          markers.push(marker)
        }

        setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        setStatus('error')
        onFallback?.()
      })

    return () => {
      cancelled = true
      for (const m of markers) {
        m.setMap(null)
      }
    }
  }, [onFallback])

  return (
    <div
      data-ba-property-map="compact-gmaps"
      className="relative z-10 h-full min-h-0 w-full overflow-hidden bg-[#dce8dc]"
      aria-label="BA Services nationwide locations overview map"
    >
      <div ref={containerRef} className="h-full w-full" />
      {status === 'loading' ? (
        <div
          aria-hidden="true"
          className="ba-dark-topo absolute inset-0 flex items-center justify-center bg-[#163822]/90 text-[11px] font-medium tracking-wide text-white/80"
        >
          Loading map...
        </div>
      ) : null}
    </div>
  )
}

export interface NationalExplorerMapProps {
  onFallback?: () => void
}

type Suggestion =
  | { kind: 'place'; key: string; loc: NationalMapLocation }
  | { kind: 'drive'; key: string; text: string; label: string }

export default function NationalExplorerMap({ onFallback }: NationalExplorerMapProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [mapsApi, setMapsApi] = useState<GoogleMapsApi | null>(null)
  const [map, setMap] = useState<GoogleMap | null>(null)
  const [mapLoadError, setMapLoadError] = useState<string | null>(null)

  // Filters
  const [category, setCategory] = useState<ChipCategory>('all')
  const [selectedState, setSelectedState] = useState<string>('ALL')
  const [showRestAreas, setShowRestAreas] = useState(false)
  const [inputText, setInputText] = useState('')
  const [layerMode, setLayerMode] = useState<MapLayerMode>('terrain')

  // Camera
  const [zoom, setZoom] = useState(4)
  const [view, setView] = useState({ w: 0, h: 0 })
  const [moved, setMoved] = useState(false)
  const [fontsTick, setFontsTick] = useState(0)
  const [cameraTick, setCameraTick] = useState(0)

  // Selection
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panel, setPanel] = useState<'card' | 'detail' | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [streetViewOpen, setStreetViewOpen] = useState(false)

  // Live park intel
  const [parkIntel, setParkIntel] = useState<ParkIntelPayload | null>(null)
  const [intelLoading, setIntelLoading] = useState(false)
  const intelCacheRef = useRef<Map<string, ParkIntelPayload>>(new Map())

  // Drive times
  const [driveOrigin, setDriveOrigin] = useState<DriveOrigin | null>(null)
  const [driveTimesById, setDriveTimesById] = useState<Record<string, DriveTimeEstimate>>({})
  const [activeRoute, setActiveRoute] = useState<DrivingRouteResult | null>(null)
  const [driveLoading, setDriveLoading] = useState(false)
  const [routeLoading, setRouteLoading] = useState(false)
  const [driveError, setDriveError] = useState<string | null>(null)
  const [geoLoading, setGeoLoading] = useState(false)
  const [predictions, setPredictions] = useState<PlacePrediction[]>([])

  // Tours
  const [guidedTourIndex, setGuidedTourIndex] = useState<number | null>(null)
  const [assistantTourMode, setAssistantTourMode] = useState(false)
  // Outside the home module (e.g. the small square on /about) the map renders on its own.
  const [embedded, setEmbedded] = useState(false)

  // Layout / UI
  const [isDesktop, setIsDesktop] = useState(true)
  const [wideRows, setWideRows] = useState(true)
  const [roomyBar, setRoomyBar] = useState(true)
  const [touch, setTouch] = useState(false)
  const [cardPhoto, setCardPhoto] = useState(0)
  const [headerH, setHeaderH] = useState(110)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [stateMenuOpen, setStateMenuOpen] = useState(false)
  const [layersOpen, setLayersOpen] = useState(false)
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [activeSuggest, setActiveSuggest] = useState(-1)
  const [showAll, setShowAll] = useState(false)
  const [cardSize, setCardSize] = useState({ w: 300, h: 300 })

  const rootRef = useRef<HTMLDivElement | null>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapBoxRef = useRef<HTMLDivElement | null>(null)
  const listTopRef = useRef<HTMLDivElement | null>(null)
  const searchWrapRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const filtersWrapRef = useRef<HTMLDivElement | null>(null)
  const stateWrapRef = useRef<HTMLDivElement | null>(null)
  const stateBtnRef = useRef<HTMLButtonElement | null>(null)
  const layersWrapRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const cardHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const detailHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const lastPinElRef = useRef<HTMLElement | null>(null)
  const routeLinesRef = useRef<GooglePolyline[]>([])
  const fittedRef = useRef<{ zoom: number; x: number; y: number } | null>(null)
  const driveReqSeqRef = useRef(0)
  const routeReqSeqRef = useRef(0)
  const tourTimersRef = useRef<number[]>([])
  const cameraRafRef = useRef<number | null>(null)

  const metrics = useMemo(() => makePinMetrics(touch), [touch])
  const mapOnly = assistantTourMode || embedded

  // ---------------------------------------------------------------- viewport
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mqDesk = window.matchMedia('(min-width: 1024px)')
    const mqCoarse = window.matchMedia('(pointer: coarse)')
    const mqNarrow = window.matchMedia('(max-width: 767px)')
    const mqWide = window.matchMedia('(min-width: 1280px)')
    const mqRoomy = window.matchMedia('(min-width: 640px)')
    const all = [mqDesk, mqCoarse, mqNarrow, mqWide, mqRoomy]
    const sync = () => {
      setIsDesktop(mqDesk.matches)
      setTouch(mqCoarse.matches || mqNarrow.matches)
      setWideRows(mqWide.matches)
      setRoomyBar(mqRoomy.matches)
    }
    sync()
    for (const mq of all) mq.addEventListener('change', sync)
    return () => {
      for (const mq of all) mq.removeEventListener('change', sync)
    }
  }, [])

  useLayoutEffect(() => {
    const el = rootRef.current
    if (el) setEmbedded(!el.closest('#property-map-container, [data-ba-about-map-wrap]'))
  }, [])

  // Fixed site header height (the sticky map sits just below it).
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('[data-ba-parent-header]')
    if (!header) return
    const read = () => {
      const r = header.getBoundingClientRect()
      if (r.height > 0) setHeaderH(Math.round(r.bottom > 0 ? r.bottom : r.height))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(header)
    return () => ro.disconnect()
  }, [])

  // Webfont loads change pin label widths: re-measure once fonts are in.
  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) return
    let alive = true
    document.fonts.ready.then(() => {
      if (!alive) return
      clearLabelWidthCache()
      setFontsTick((t) => t + 1)
    })
    return () => {
      alive = false
    }
  }, [])

  // Phone: Reader Assist and chat launcher step aside while the module is on screen.
  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const html = document.documentElement
    const io = new IntersectionObserver(
      (entries) => {
        const on = entries.some((e) => e.isIntersecting)
        if (on) html.setAttribute('data-ba-explorer-onscreen', '1')
        else html.removeAttribute('data-ba-explorer-onscreen')
      },
      { rootMargin: '-60px 0px -60px 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      html.removeAttribute('data-ba-explorer-onscreen')
    }
  }, [])

  // ---------------------------------------------------------------- data
  const guidedTourStops = useMemo(() => {
    const ordered: NationalMapLocation[] = []
    const seen = new Set<string>()
    for (const stop of tourStops) {
      const match = findNationalMapLocation(stop.slug)
      if (match && match.kind === 'recreation' && !seen.has(match.id)) {
        seen.add(match.id)
        ordered.push(match)
      }
    }
    for (const loc of NATIONAL_MAP_LOCATIONS) {
      if (loc.kind === 'recreation' && !seen.has(loc.id)) {
        seen.add(loc.id)
        ordered.push(loc)
      }
    }
    return ordered
  }, [])

  const restAreaCount = useMemo(() => NATIONAL_MAP_LOCATIONS.filter((l) => l.kind === 'dot').length, [])
  const recreationCount = useMemo(() => NATIONAL_MAP_LOCATIONS.filter((l) => l.kind === 'recreation').length, [])

  const originLabel = driveOrigin ? formatShortOrigin(driveOrigin.formattedAddress) : null
  const filterQuery = driveOrigin && inputText === originLabel ? '' : inputText.trim()

  const matchesBase = useCallback(
    (loc: NationalMapLocation, q: string) => {
      if (loc.kind === 'dot' && !showRestAreas) return false
      if (!matchesNationalMapCategory(loc, category)) return false
      if (q && !locationHaystack(loc).includes(q.toLowerCase())) return false
      return true
    },
    [category, showRestAreas],
  )

  const shownLocations = useMemo(() => {
    const matches = NATIONAL_MAP_LOCATIONS.filter(
      (loc) => matchesBase(loc, filterQuery) && (selectedState === 'ALL' || loc.stateCode === selectedState),
    )
    if (driveOrigin && Object.keys(driveTimesById).length > 0) {
      return [...matches].sort((a, b) => {
        const da = driveTimesById[a.id]?.durationMinutes ?? Number.POSITIVE_INFINITY
        const db = driveTimesById[b.id]?.durationMinutes ?? Number.POSITIVE_INFINITY
        if (da !== db) return da - db
        return a.name.localeCompare(b.name)
      })
    }
    return matches
  }, [matchesBase, filterQuery, selectedState, driveOrigin, driveTimesById])

  const stateOptions = useMemo(() => {
    const counts = new Map<string, { code: string; name: string; count: number }>()
    for (const loc of NATIONAL_MAP_LOCATIONS) {
      if (!matchesBase(loc, filterQuery)) continue
      const e = counts.get(loc.stateCode)
      if (e) e.count += 1
      else counts.set(loc.stateCode, { code: loc.stateCode, name: loc.stateName, count: 1 })
    }
    return Array.from(counts.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [matchesBase, filterQuery])

  const allInBase = useMemo(
    () => NATIONAL_MAP_LOCATIONS.filter((loc) => matchesBase(loc, filterQuery)).length,
    [matchesBase, filterQuery],
  )

  const shownIdsKey = useMemo(() => shownLocations.map((l) => l.id).sort().join(','), [shownLocations])
  const shownStateCount = useMemo(() => new Set(shownLocations.map((l) => l.stateCode)).size, [shownLocations])
  const selectedLocation = useMemo(
    () => (selectedId ? NATIONAL_MAP_LOCATIONS.find((l) => l.id === selectedId) ?? null : null),
    [selectedId],
  )
  const selectedStateName = stateOptions.find((s) => s.code === selectedState)?.name
    ?? NATIONAL_MAP_LOCATIONS.find((l) => l.stateCode === selectedState)?.stateName
    ?? selectedState

  const countHeading = useMemo(() => {
    const n = shownLocations.length
    const noun = n === 1 ? 'place' : 'places'
    if (filterQuery) return `${n} ${noun} match “${filterQuery}”`
    if (selectedState !== 'ALL') return `${n} ${noun} in ${selectedStateName}`
    return `${n} ${noun} in ${shownStateCount} ${shownStateCount === 1 ? 'state' : 'states'}`
  }, [shownLocations.length, filterQuery, selectedState, selectedStateName, shownStateCount])

  const pinInputs = useMemo<PinInput[]>(
    () =>
      shownLocations.map((loc) => ({
        id: loc.id,
        lat: loc.lat,
        lng: loc.lng,
        label: loc.shortName,
        name: `${loc.name}, ${loc.where}`,
      })),
    [shownLocations],
  )

  const nodes = useMemo(
    () => layoutPins(pinInputs, zoom, metrics),
    // fontsTick re-measures labels once the webfont is in
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pinInputs, zoom, metrics, fontsTick],
  )

  // ---------------------------------------------------------------- map setup
  useEffect(() => {
    let cancelled = false
    fetchGoogleMapsConfig()
      .then((cfg) => {
        if (cancelled) return null
        if (!cfg.browserKey) throw new Error('Google Maps key unavailable')
        return loadGoogleMapsApi(cfg.browserKey)
      })
      .then((api) => {
        if (cancelled || !api) return
        setMapsApi(api)
      })
      .catch(() => {
        if (cancelled) return
        setMapLoadError('Interactive map fallback active.')
        onFallback?.()
      })
    return () => {
      cancelled = true
    }
  }, [onFallback])

  useEffect(() => {
    if (!mapsApi || !mapContainerRef.current) return
    const options: GoogleMapOptions & { cameraControl?: boolean; isFractionalZoomEnabled?: boolean } = {
      center: { lat: 39.2, lng: -88.0 },
      zoom: 4,
      minZoom: 3,
      maxZoom: 17,
      mapTypeId: 'roadmap',
      styles: EXPLORER_MAP_STYLE,
      gestureHandling: 'cooperative',
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      scaleControl: false,
      streetViewControl: false,
      rotateControl: false,
      fullscreenControl: false,
      cameraControl: false,
      isFractionalZoomEnabled: true,
      clickableIcons: false,
      keyboardShortcuts: false,
      backgroundColor: '#f3f2ee',
    }
    const m = new mapsApi.Map(mapContainerRef.current, options)
    const zl = m.addListener('zoom_changed', () => {
      const z = m.getZoom()
      if (typeof z === 'number' && Number.isFinite(z)) setZoom(Math.round(z * 4) / 4)
    })
    const il = m.addListener('idle', () => {
      const f = fittedRef.current
      const z = m.getZoom()
      const c = m.getCenter()
      if (!f || typeof z !== 'number' || !c) return
      if (Math.abs(z - f.zoom) > 0.01) {
        setMoved(true)
        return
      }
      const w = projectWorld(c.lat(), c.lng(), f.zoom)
      setMoved(Math.hypot(w.x - f.x, w.y - f.y) > 3)
    })
    setMap(m)
    return () => {
      zl.remove()
      il.remove()
      for (const line of routeLinesRef.current) line.setMap(null)
      routeLinesRef.current = []
      setMap(null)
    }
  }, [mapsApi])

  // Track the map's size.
  useEffect(() => {
    const el = mapBoxRef.current
    if (!el) return
    const read = () => {
      const r = el.getBoundingClientRect()
      setView((v) => (Math.round(r.width) === v.w && Math.round(r.height) === v.h ? v : { w: Math.round(r.width), h: Math.round(r.height) }))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!map || !mapsApi || view.w === 0) return
    mapsApi.event.trigger(map, 'resize')
  }, [map, mapsApi, view.w, view.h])

  // Map layer
  useEffect(() => {
    if (!map) return
    if (layerMode === 'satellite') map.setOptions({ mapTypeId: 'hybrid', styles: EXPLORER_PLAIN_STYLE })
    else if (layerMode === 'road') map.setOptions({ mapTypeId: 'roadmap', styles: EXPLORER_PLAIN_STYLE })
    else map.setOptions({ mapTypeId: 'roadmap', styles: EXPLORER_MAP_STYLE })
  }, [layerMode, map])

  // ---------------------------------------------------------------- fit
  const tourBarH = touch ? 60 : 52
  const fitPadding = useMemo<FitPadding>(() => {
    const bottomBase = 28 + (guidedTourIndex !== null ? tourBarH + 10 : 0)
    return {
      top: (assistantTourMode ? 64 : 0) + 16,
      right: (touch ? 44 : 40) + 24,
      bottom: bottomBase,
      left: 16,
    }
  }, [touch, guidedTourIndex, assistantTourMode, tourBarH])

  const applyCamera = useCallback(
    (z: number, center: { lat: number; lng: number }) => {
      if (!map) return
      const w = projectWorld(center.lat, center.lng, z)
      fittedRef.current = { zoom: z, x: w.x, y: w.y }
      setMoved(false)
      map.setOptions({ center, zoom: z })
      setZoom(z)
    },
    [map],
  )

  const fitTo = useCallback(
    (items: PinInput[], extra: Array<{ lat: number; lng: number }> = []) => {
      if (!map || view.w === 0 || view.h === 0) return
      const fit = computeFit(items, view, fitPadding, metrics, {
        minZoom: 3,
        maxZoom: MAX_FIT_ZOOM,
        extraPoints: extra,
      })
      if (fit) applyCamera(fit.zoom, fit.center)
    },
    [map, view, fitPadding, metrics, applyCamera],
  )

  const fitShown = useCallback(() => {
    if (driveOrigin && Object.keys(driveTimesById).length > 0 && pinInputs.length > 0) {
      const nearest = pinInputs.slice(0, Math.min(3, pinInputs.length))
      fitTo(nearest, [{ lat: driveOrigin.lat, lng: driveOrigin.lng }])
      return
    }
    if (pinInputs.length > 0) fitTo(pinInputs)
  }, [driveOrigin, driveTimesById, pinInputs, fitTo])

  const fitShownRef = useRef(fitShown)
  fitShownRef.current = fitShown

  // Fit on load, after every filter change and when the map is resized (unless the visitor moved it).
  const lastFitKeyRef = useRef('')
  useEffect(() => {
    if (!map || view.w === 0) return
    const key = `${shownIdsKey}|${driveOrigin?.lat ?? ''}|${Object.keys(driveTimesById).length > 0}|${assistantTourMode}|${guidedTourIndex !== null}|${touch}|${fontsTick}`
    const sizeKey = `${view.w}x${view.h}`
    const prev = lastFitKeyRef.current
    const [prevKey, prevSize] = prev.split('#')
    lastFitKeyRef.current = `${key}#${sizeKey}`
    if (guidedTourIndex !== null) return
    if (prevKey === key && prevSize !== sizeKey && moved) return
    if (prevKey === key && prevSize === sizeKey) return
    const t = window.setTimeout(() => fitShownRef.current(), filterQuery ? 220 : 0)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, view.w, view.h, shownIdsKey, driveOrigin, driveTimesById, assistantTourMode, guidedTourIndex, touch, fontsTick])

  // ---------------------------------------------------------------- camera follow for the pin card
  const onCameraMove = useCallback(() => {
    if (panel !== 'card') return
    if (cameraRafRef.current !== null) return
    cameraRafRef.current = window.requestAnimationFrame(() => {
      cameraRafRef.current = null
      setCameraTick((t) => t + 1)
    })
  }, [panel])

  // ---------------------------------------------------------------- routes
  const clearRoutePolylines = useCallback(() => {
    for (const line of routeLinesRef.current) line.setMap(null)
    routeLinesRef.current = []
  }, [])

  useEffect(() => {
    clearRoutePolylines()
    if (!map || !mapsApi || !activeRoute?.encodedPolyline) return
    const path = decodeGooglePolyline(activeRoute.encodedPolyline)
    if (path.length < 2) return
    const casing = new mapsApi.Polyline({ map, path, strokeColor: '#163822', strokeOpacity: 0.9, strokeWeight: 6, zIndex: 60, clickable: false })
    const line = new mapsApi.Polyline({ map, path, strokeColor: '#c9a227', strokeOpacity: 1, strokeWeight: 3, zIndex: 65, clickable: false })
    routeLinesRef.current = [casing, line]
    return () => clearRoutePolylines()
  }, [activeRoute, map, mapsApi, clearRoutePolylines])

  const fetchRouteForDestination = useCallback(async (origin: DriveOrigin, loc: NationalMapLocation) => {
    const reqId = ++routeReqSeqRef.current
    setRouteLoading(true)
    try {
      const res = await fetch('/api/google-maps/drive-times', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          originLat: origin.lat,
          originLng: origin.lng,
          originText: origin.formattedAddress,
          targetId: loc.id,
          includeRestAreas: true,
        }),
      })
      if (!res.ok) return
      const data = (await res.json()) as DriveTimesPayload
      if (reqId !== routeReqSeqRef.current) return
      if (data.byId && Object.keys(data.byId).length > 0) setDriveTimesById((prev) => ({ ...prev, ...data.byId }))
      setActiveRoute(data.route ?? null)
    } catch {
      // drive time stays from the matrix
    } finally {
      if (reqId === routeReqSeqRef.current) setRouteLoading(false)
    }
  }, [])

  const showRouteOnMap = useCallback(() => {
    if (!map || !activeRoute?.viewport) return
    const p = fitPadding
    map.fitBounds(activeRoute.viewport, { top: p.top + 24, right: p.right + 12, bottom: p.bottom + 24, left: p.left + 24 })
  }, [map, activeRoute, fitPadding])

  // ---------------------------------------------------------------- selection
  const panToIfHidden = useCallback(
    (loc: NationalMapLocation) => {
      if (!map || view.w === 0) return
      const c = map.getCenter()
      if (!c) return
      const cw = projectWorld(c.lat(), c.lng(), zoom)
      const pw = projectWorld(loc.lat, loc.lng, zoom)
      const sx = view.w / 2 + (pw.x - cw.x)
      const sy = view.h / 2 + (pw.y - cw.y)
      const inset = 60
      if (sx < inset || sx > view.w - inset || sy < inset || sy > view.h - inset) {
        map.panTo({ lat: loc.lat, lng: loc.lng })
      }
    },
    [map, view, zoom],
  )

  const closePanel = useCallback(() => {
    setPanel(null)
    setSelectedId(null)
    setStreetViewOpen(false)
    setActiveRoute(null)
  }, [])

  const openCard = useCallback(
    (loc: NationalMapLocation) => {
      setCardPhoto(0)
      setSelectedId(loc.id)
      setPanel('card')
      setStreetViewOpen(false)
      if (driveOrigin) void fetchRouteForDestination(driveOrigin, loc)
    },
    [driveOrigin, fetchRouteForDestination],
  )

  const openDetail = useCallback(
    (loc: NationalMapLocation, opts: { scroll?: boolean } = {}) => {
      setSelectedId(loc.id)
      setPanel('detail')
      setStreetViewOpen(false)
      if (shownLocations.findIndex((l) => l.id === loc.id) >= PREVIEW_ROWS) setShowAll(true)
      panToIfHidden(loc)
      if (driveOrigin) void fetchRouteForDestination(driveOrigin, loc)
      window.requestAnimationFrame(() => {
        const top = listTopRef.current
        if (top && opts.scroll !== false) {
          const r = top.getBoundingClientRect()
          const limit = headerH + 8
          if (r.top < limit || r.top > window.innerHeight * 0.6) {
            window.scrollTo({ top: window.scrollY + r.top - headerH - (isDesktop ? 16 : 0), behavior: 'smooth' })
          }
        }
        detailHeadingRef.current?.focus({ preventScroll: true })
      })
    },
    [driveOrigin, fetchRouteForDestination, panToIfHidden, headerH, shownLocations, isDesktop],
  )

  const backToResults = useCallback(() => {
    const id = selectedId
    closePanel()
    window.requestAnimationFrame(() => {
      const row = id ? document.querySelector<HTMLElement>(`[data-ba-explorer-row="${id}"] [data-row-open]`) : null
      if (row) {
        row.focus({ preventScroll: true })
        const r = row.getBoundingClientRect()
        if (r.top < headerH + 8 || r.bottom > window.innerHeight) {
          window.scrollTo({ top: window.scrollY + r.top - headerH - 80, behavior: 'smooth' })
        }
      }
    })
  }, [selectedId, closePanel, headerH])

  const handlePin = useCallback(
    (id: string, el: HTMLButtonElement) => {
      const loc = NATIONAL_MAP_LOCATIONS.find((l) => l.id === id)
      if (!loc) return
      lastPinElRef.current = el
      if (panel === 'detail') {
        openDetail(loc, { scroll: false })
        return
      }
      openCard(loc)
      window.requestAnimationFrame(() => cardHeadingRef.current?.focus({ preventScroll: true }))
    },
    [panel, openCard, openDetail],
  )

  const lastTourFrameRef = useRef<string>('')

  const getControlObstacles = useCallback(
    (includeResetView: boolean, phoneCardTop?: number): ScreenRect[] => {
      if (view.w <= 0 || view.h <= 0) return []
      const topOffset = assistantTourMode ? 76 : 12
      const list: ScreenRect[] = [{ left: 0, top: view.h - 28, right: view.w, bottom: view.h }]
      if (isDesktop) {
        list.push({ left: view.w - 60, top: Math.max(0, topOffset - 8), right: view.w, bottom: topOffset + 138 })
        if (includeResetView) {
          list.push({ left: 0, top: Math.max(0, topOffset - 8), right: 152, bottom: topOffset + 50 })
        }
        if (guidedTourIndex !== null) {
          list.push({ left: 0, top: view.h - 30 - tourBarH - 8, right: view.w, bottom: view.h })
        }
      } else {
        list.push({ left: view.w - 64, top: Math.max(0, topOffset - 8), right: view.w, bottom: topOffset + 106 })
        if (typeof phoneCardTop === 'number') {
          list.push({ left: 0, top: Math.max(0, phoneCardTop - 6), right: view.w, bottom: view.h })
        } else if (guidedTourIndex !== null) {
          list.push({ left: 0, top: view.h - 30 - tourBarH - 8, right: view.w, bottom: view.h })
        }
      }
      return list
    },
    [view.w, view.h, assistantTourMode, isDesktop, guidedTourIndex, tourBarH],
  )

  const handleCluster = useCallback(
    (node: PinNodeCluster) => {
      if (!map) return
      if (view.w > 40 && view.h > 40) {
        const obstacles = getControlObstacles(isDesktop)
        const pad: FitPadding = {
          top: (assistantTourMode ? 64 : 0) + (isDesktop ? 62 : 16),
          right: (touch ? 44 : 40) + 24,
          bottom: 32 + (guidedTourIndex !== null ? tourBarH + 10 : 0),
          left: 16,
        }
        const clean = findCleanCamera(pinInputs, node.items, view, pad, metrics, {
          minZoom: Math.min(16, zoom + 0.25),
          maxZoom: 16,
          requireSplit: true,
          obstacles,
        })
        if (clean) {
          map.setOptions({ center: clean.center, zoom: clean.zoom })
          setZoom(clean.zoom)
          return
        }
      }
      const z = zoomToSplit(node, zoom, metrics, 16)
      map.setOptions({ center: { lat: node.lat, lng: node.lng }, zoom: z })
    },
    [map, view, isDesktop, assistantTourMode, touch, guidedTourIndex, tourBarH, pinInputs, metrics, zoom, getControlObstacles],
  )

  // Close the selection when it is filtered out.
  useEffect(() => {
    if (selectedId && !shownLocations.some((l) => l.id === selectedId) && guidedTourIndex === null) {
      closePanel()
    }
  }, [shownLocations, selectedId, guidedTourIndex, closePanel])

  // Live weather, elevation and Street View metadata for the open place.
  useEffect(() => {
    if (!selectedLocation || !panel) {
      setParkIntel(null)
      setIntelLoading(false)
      return
    }
    const cacheKey = `${selectedLocation.lat.toFixed(3)},${selectedLocation.lng.toFixed(3)}`
    const hit = intelCacheRef.current.get(cacheKey)
    if (hit) {
      setParkIntel(hit)
      setIntelLoading(false)
      return
    }
    let cancelled = false
    setParkIntel(null)
    setIntelLoading(true)
    fetch(
      `/api/google-maps/park-intel?lat=${encodeURIComponent(String(selectedLocation.lat))}&lng=${encodeURIComponent(String(selectedLocation.lng))}`,
      { headers: { Accept: 'application/json' } },
    )
      .then(async (res) => (res.ok ? ((await res.json()) as ParkIntelPayload) : null))
      .then((data) => {
        if (cancelled) return
        if (data) {
          intelCacheRef.current.set(cacheKey, data)
          setParkIntel(data)
        }
        setIntelLoading(false)
      })
      .catch(() => {
        if (!cancelled) setIntelLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedLocation, panel])

  // ---------------------------------------------------------------- drive times
  const submitDriveOrigin = useCallback(
    async (params: { originText?: string; originLat?: number; originLng?: number }) => {
      const text = (params.originText || '').trim()
      const hasCoords =
        typeof params.originLat === 'number' && Number.isFinite(params.originLat) &&
        typeof params.originLng === 'number' && Number.isFinite(params.originLng)
      if (!hasCoords && text.length < 2) {
        setDriveError('Type a city, state or ZIP code to see drive times.')
        return
      }
      const reqId = ++driveReqSeqRef.current
      setDriveLoading(true)
      setDriveError(null)
      setSuggestOpen(false)
      try {
        const res = await fetch('/api/google-maps/drive-times', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            ...(text ? { originText: text } : {}),
            ...(hasCoords ? { originLat: params.originLat, originLng: params.originLng } : {}),
            ...(selectedLocation ? { targetId: selectedLocation.id } : {}),
            includeRestAreas: true,
          }),
        })
        const data = (await res.json()) as DriveTimesPayload
        if (reqId !== driveReqSeqRef.current) return
        if (!res.ok || !data.origin) {
          setDriveError(data.error || `We could not find “${text}”. Try a city and state, or a ZIP code.`)
          return
        }
        const origin = hasCoords && text === 'Your location'
          ? { ...data.origin, formattedAddress: 'Your location' }
          : data.origin
        setDriveOrigin(origin)
        setInputText(formatShortOrigin(origin.formattedAddress))
        setDriveTimesById(data.byId || {})
        setActiveRoute(selectedLocation ? data.route ?? null : null)
        setShowAll(false)
      } catch {
        if (reqId === driveReqSeqRef.current) setDriveError('Drive times are not available right now. Please try again.')
      } finally {
        if (reqId === driveReqSeqRef.current) setDriveLoading(false)
      }
    },
    [selectedLocation],
  )

  const handleNearMe = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setDriveError('Location is not available in this browser. Type a city or ZIP instead.')
      return
    }
    setGeoLoading(true)
    setDriveError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false)
        void submitDriveOrigin({ originLat: pos.coords.latitude, originLng: pos.coords.longitude, originText: 'Your location' })
      },
      () => {
        setGeoLoading(false)
        setDriveError('Location permission was declined. Type a city or ZIP instead.')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }, [submitDriveOrigin])

  const clearDriveOrigin = useCallback(() => {
    driveReqSeqRef.current += 1
    routeReqSeqRef.current += 1
    setDriveOrigin(null)
    setDriveTimesById({})
    setActiveRoute(null)
    setDriveError(null)
    setDriveLoading(false)
    setRouteLoading(false)
  }, [])

  const clearSearch = useCallback(() => {
    setInputText('')
    setPredictions([])
    setSuggestOpen(false)
    setDriveError(null)
    if (driveOrigin) clearDriveOrigin()
  }, [driveOrigin, clearDriveOrigin])

  // Google place predictions for "Drive times from …"
  useEffect(() => {
    const q = filterQuery
    if (!mapsApi || q.length < 3 || !suggestOpen) {
      setPredictions([])
      return
    }
    const Ctor = (mapsApi as unknown as { places?: { AutocompleteService?: AutocompleteServiceCtor } }).places?.AutocompleteService
    if (!Ctor) return
    let alive = true
    const t = window.setTimeout(() => {
      try {
        new Ctor().getPlacePredictions(
          { input: q, types: ['(regions)'], componentRestrictions: { country: 'us' } },
          (preds, status) => {
            if (!alive) return
            setPredictions(status === 'OK' && preds ? preds.slice(0, 3) : [])
          },
        )
      } catch {
        setPredictions([])
      }
    }, 220)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [mapsApi, filterQuery, suggestOpen])

  const suggestions = useMemo<Suggestion[]>(() => {
    const q = filterQuery.toLowerCase()
    if (q.length < 1) return []
    const places = NATIONAL_MAP_LOCATIONS.filter((loc) => (loc.kind === 'recreation' || showRestAreas) && locationHaystack(loc).includes(q))
      .slice(0, 5)
      .map<Suggestion>((loc) => ({ kind: 'place', key: `p-${loc.id}`, loc }))
    const drives: Suggestion[] = []
    if (filterQuery.length >= 2) {
      if (predictions.length > 0) {
        for (const p of predictions) {
          drives.push({ kind: 'drive', key: `g-${p.place_id}`, text: p.description, label: formatShortOrigin(p.description) })
        }
      } else {
        drives.push({ kind: 'drive', key: 'typed', text: filterQuery, label: filterQuery })
      }
    }
    return [...places, ...drives]
  }, [filterQuery, predictions, showRestAreas])

  const pickSuggestion = useCallback(
    (s: Suggestion) => {
      setSuggestOpen(false)
      setActiveSuggest(-1)
      if (s.kind === 'place') {
        setInputText('')
        if (driveOrigin) setInputText(formatShortOrigin(driveOrigin.formattedAddress))
        openDetail(s.loc)
      } else {
        void submitDriveOrigin({ originText: s.text })
      }
    },
    [driveOrigin, openDetail, submitDriveOrigin],
  )

  // ---------------------------------------------------------------- filters
  const handleCategory = useCallback(
    (next: ChipCategory) => {
      setCategory(next)
      setShowAll(false)
      if (selectedState !== 'ALL') {
        const has = NATIONAL_MAP_LOCATIONS.some(
          (loc) => loc.stateCode === selectedState && (loc.kind === 'recreation' || showRestAreas) && matchesNationalMapCategory(loc, next),
        )
        if (!has) setSelectedState('ALL')
      }
    },
    [selectedState, showRestAreas],
  )

  const handleState = useCallback((code: string) => {
    setSelectedState(code)
    setStateMenuOpen(false)
    setShowAll(false)
  }, [])

  const handleRestAreas = useCallback(
    (on: boolean) => {
      setShowRestAreas(on)
      setShowAll(false)
      if (!on && selectedState !== 'ALL') {
        const has = NATIONAL_MAP_LOCATIONS.some((l) => l.stateCode === selectedState && l.kind === 'recreation')
        if (!has) setSelectedState('ALL')
      }
    },
    [selectedState],
  )

  const clearAll = useCallback(() => {
    setCategory('all')
    setSelectedState('ALL')
    setShowRestAreas(false)
    setShowAll(false)
    setGuidedTourIndex(null)
    closePanel()
    clearSearch()
  }, [closePanel, clearSearch])

  // ---------------------------------------------------------------- guided tour
  const frameTourStop = useCallback(
    (idx: number, measuredCardH?: number) => {
      const stop = guidedTourStops[idx]
      if (!stop || !map) return
      const stopPin: PinInput = { id: stop.id, lat: stop.lat, lng: stop.lng, label: stop.shortName, name: stop.name }
      const inputs = pinInputs.some((p) => p.id === stop.id) ? pinInputs : [...pinInputs, stopPin]

      if (view.w > 40 && view.h > 40) {
        const bottomReserve = tourBarH + 30 + 10
        if (!isDesktop) {
          const domH = cardRef.current?.getBoundingClientRect().height
          const cardH =
            typeof measuredCardH === 'number' && measuredCardH > 60
              ? measuredCardH
              : domH && domH > 60
                ? Math.round(domH)
                : 184
          const cardTop = Math.max(88, view.h - bottomReserve - cardH)
          const pad: FitPadding = {
            top: 8,
            right: (touch ? 44 : 40) + 24,
            bottom: Math.max(bottomReserve + 8, view.h - cardTop + 8),
            left: 8,
          }
          const obstacles: ScreenRect[] = [
            { left: view.w - 64, top: 0, right: view.w, bottom: 118 },
            { left: 0, top: Math.max(0, cardTop - 6), right: view.w, bottom: view.h },
          ]
          const clean = findCleanCamera(inputs, [stopPin], view, pad, metrics, {
            minZoom: 8,
            maxZoom: 13.5,
            preferredZoom: 8,
            requireSingleId: stop.id,
            obstacles,
            edgeMargin: 4,
          })
          if (clean) {
            lastTourFrameRef.current = `${idx}|${cardH}|${view.w}x${view.h}`
            applyCamera(clean.zoom, clean.center)
            return
          }
        } else {
          const pad: FitPadding = {
            top: 20,
            right: (touch ? 44 : 40) + 24,
            bottom: bottomReserve + 16,
            left: 20,
          }
          const obstacles: ScreenRect[] = [
            { left: view.w - 60, top: 0, right: view.w, bottom: 150 },
            { left: 0, top: view.h - 30 - tourBarH - 8, right: view.w, bottom: view.h },
          ]
          const clean = findCleanCamera(inputs, [stopPin], view, pad, metrics, {
            minZoom: 8,
            maxZoom: 13.5,
            preferredZoom: 8,
            requireSingleId: stop.id,
            obstacles,
            edgeMargin: 4,
          })
          if (clean) {
            lastTourFrameRef.current = `${idx}|d|${view.w}x${view.h}`
            applyCamera(clean.zoom, clean.center)
            return
          }
        }
      }

      // Fallback before map dimensions arrive
      let z = 8
      for (let zz = 8; zz <= 12; zz += 1) {
        z = zz
        if (layoutPins(inputs, zz, metrics).some((n) => n.type === 'single' && n.id === stop.id)) break
      }
      applyCamera(z, { lat: stop.lat, lng: stop.lng })
    },
    [guidedTourStops, map, pinInputs, view, isDesktop, touch, tourBarH, metrics, applyCamera],
  )

  const goTourStop = useCallback(
    (idx: number) => {
      const stop = guidedTourStops[idx]
      if (!stop || !map) return
      lastTourFrameRef.current = ''
      setGuidedTourIndex(idx)
      setSelectedId(stop.id)
      setPanel('card')
      setStreetViewOpen(false)
      frameTourStop(idx)
    },
    [guidedTourStops, map, frameTourStop],
  )

  const startGuidedTour = useCallback(() => {
    setFiltersOpen(false)
    setCategory('all')
    setSelectedState('ALL')
    setInputText(driveOrigin ? formatShortOrigin(driveOrigin.formattedAddress) : '')
    window.setTimeout(() => goTourStop(0), 0)
    window.requestAnimationFrame(() => {
      const box = mapBoxRef.current
      if (!box) return
      const r = box.getBoundingClientRect()
      if (r.top < headerH || r.bottom > window.innerHeight) {
        window.scrollTo({ top: window.scrollY + r.top - headerH - 12, behavior: 'smooth' })
      }
    })
  }, [driveOrigin, goTourStop, headerH])

  const stepGuidedTour = useCallback(
    (delta: number) => {
      if (guidedTourIndex === null) return
      const n = guidedTourStops.length
      goTourStop((guidedTourIndex + delta + n) % n)
    },
    [guidedTourIndex, guidedTourStops.length, goTourStop],
  )

  const stopGuidedTour = useCallback(() => {
    setGuidedTourIndex(null)
    closePanel()
  }, [closePanel])

  // ---------------------------------------------------------------- AI assistant tour (AssistantPanel events)
  useEffect(() => {
    const clearTimers = () => {
      for (const t of tourTimersRef.current) window.clearTimeout(t)
      tourTimersRef.current = []
    }
    const onStart = () => {
      clearTimers()
      setAssistantTourMode(true)
      setGuidedTourIndex(null)
      setStreetViewOpen(false)
    }
    const onEnd = () => {
      clearTimers()
      setAssistantTourMode(false)
      setPanel(null)
      setSelectedId(null)
    }
    const onFocus = (event: Event) => {
      const detail = (event as CustomEvent<{ lat?: number; lng?: number; slug?: string; changingState?: boolean }>).detail
      if (!detail || !map) return
      clearTimers()
      setStreetViewOpen(false)
      const matched =
        (detail.slug ? findNationalMapLocation(detail.slug) : undefined) ||
        (typeof detail.lat === 'number' && typeof detail.lng === 'number'
          ? NATIONAL_MAP_LOCATIONS.reduce<NationalMapLocation | null>((best, cand) => {
              const d = Math.hypot(cand.lat - detail.lat!, cand.lng - detail.lng!)
              if (!best) return cand
              const bd = Math.hypot(best.lat - detail.lat!, best.lng - detail.lng!)
              return d < bd ? cand : best
            }, null)
          : undefined)
      const lat = detail.lat ?? matched?.lat
      const lng = detail.lng ?? matched?.lng
      if (typeof lat !== 'number' || typeof lng !== 'number') return
      const go = () => {
        map.setOptions({ center: { lat, lng }, zoom: 10 })
        if (matched) {
          setSelectedId(matched.id)
          setPanel('card')
        }
      }
      if (detail.changingState) {
        map.setOptions({ center: { lat: 39.2, lng: -94.0 }, zoom: 5 })
        tourTimersRef.current.push(window.setTimeout(go, 900))
      } else {
        go()
      }
    }
    window.addEventListener('assistant-tour-start', onStart)
    window.addEventListener('assistant-tour-end', onEnd)
    window.addEventListener('assistant-tour-focus', onFocus)
    return () => {
      clearTimers()
      window.removeEventListener('assistant-tour-start', onStart)
      window.removeEventListener('assistant-tour-end', onEnd)
      window.removeEventListener('assistant-tour-focus', onFocus)
    }
  }, [map])

  // ---------------------------------------------------------------- dismissers
  useEffect(() => {
    if (!filtersOpen && !stateMenuOpen && !layersOpen && !suggestOpen && panel !== 'card') return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (stateMenuOpen && !stateWrapRef.current?.contains(t) && !stateBtnRef.current?.contains(t)) setStateMenuOpen(false)
      if (layersOpen && layersWrapRef.current && !layersWrapRef.current.contains(t)) setLayersOpen(false)
      if (suggestOpen && searchWrapRef.current && !searchWrapRef.current.contains(t)) setSuggestOpen(false)
      if (filtersOpen && isDesktop && filtersWrapRef.current && !filtersWrapRef.current.contains(t)) setFiltersOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (filtersOpen) setFiltersOpen(false)
      else if (stateMenuOpen) setStateMenuOpen(false)
      else if (layersOpen) setLayersOpen(false)
      else if (suggestOpen) setSuggestOpen(false)
      else if (panel === 'card') {
        closePanel()
        lastPinElRef.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [filtersOpen, stateMenuOpen, layersOpen, suggestOpen, panel, isDesktop, closePanel])

  // Phone filter sheet locks page scroll while open.
  useEffect(() => {
    if (!filtersOpen || isDesktop) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [filtersOpen, isDesktop])

  // ---------------------------------------------------------------- pin card geometry
  useLayoutEffect(() => {
    const el = cardRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (Math.abs(r.width - cardSize.w) > 1 || Math.abs(r.height - cardSize.h) > 1) {
      setCardSize({ w: Math.round(r.width), h: Math.round(r.height) })
    }
  })

  // Phones: the card docks at the bottom of the map; keep its pin visible above it.
  // During the Guided Tour, re-frame cleanly with the measured card height so every
  // visible pin stays clear of controls, the card and map edges.
  useEffect(() => {
    if (panel !== 'card' || isDesktop || !map || !selectedLocation || view.h === 0) return
    if (guidedTourIndex !== null) {
      const key = `${guidedTourIndex}|${cardSize.h}|${view.w}x${view.h}`
      if (lastTourFrameRef.current === key) return
      const t = window.setTimeout(() => {
        frameTourStop(guidedTourIndex, cardSize.h)
      }, 60)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => {
      const c = map.getCenter()
      const z = map.getZoom()
      if (!c || typeof z !== 'number') return
      const cw = projectWorld(c.lat(), c.lng(), z)
      const pw = projectWorld(selectedLocation.lat, selectedLocation.lng, z)
      const py = view.h / 2 + (pw.y - cw.y)
      const bottomReserve = 32
      const cardTop = view.h - bottomReserve - cardSize.h
      const target = Math.max(metrics.pinH + 12, cardTop / 2)
      if (py > cardTop - metrics.pinH || py < metrics.pinH) map.panBy(0, Math.round(py - target))
    }, 80)
    return () => window.clearTimeout(t)
  }, [panel, isDesktop, map, selectedLocation, view.w, view.h, cardSize.h, guidedTourIndex, frameTourStop, metrics.pinH])

  const cardStyle = useMemo(() => {
    if (panel !== 'card' || !selectedLocation || view.w === 0 || !map) return null
    const bottomReserve = guidedTourIndex !== null ? tourBarH + 30 + 10 : 32
    if (!isDesktop) {
      return { left: 12, right: 12, bottom: bottomReserve } as const
    }
    const c = map.getCenter()
    if (!c) return null
    const cw = projectWorld(c.lat(), c.lng(), zoom)
    const pw = projectWorld(selectedLocation.lat, selectedLocation.lng, zoom)
    const px = view.w / 2 + (pw.x - cw.x)
    const py = view.h / 2 + (pw.y - cw.y)
    const w = Math.min(300, view.w - 24)
    const h = cardSize.h
    const maxLeft = Math.max(12, view.w - w - 12 - 52)
    const left = Math.min(Math.max(px - w / 2, 12), maxLeft)
    const gap = metrics.pinH / 2 + 10
    let top = py - gap - h
    if (top < 12) top = py + gap
    const maxTop = view.h - bottomReserve - h
    if (top > maxTop) top = Math.max(12, maxTop)
    return { left, top, width: w } as const
    // cameraTick re-runs this while the map moves
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel, selectedLocation, view, map, zoom, cardSize.h, isDesktop, guidedTourIndex, tourBarH, metrics.pinH, cameraTick])

  // ---------------------------------------------------------------- render helpers
  const nudgeZoom = (delta: number) => {
    if (!map) return
    const z = map.getZoom()
    if (typeof z !== 'number') return
    map.setZoom(Math.max(3, Math.min(17, (delta > 0 ? Math.floor(z + 0.01) : Math.ceil(z - 0.01)) + delta)))
  }

  const ctlClass = touch ? mapControlTouchClass : mapControlClass
  const chipBase =
    `inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border ${roomyBar ? 'px-4' : 'px-3.5'} text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1`
  const chipH = touch ? 'h-11' : 'h-9'
  const chipOff = `${chipBase} ${chipH} border-[#d6dcd8] bg-white text-[#1c2520] hover:border-[#1c2520]`
  const chipOn = `${chipBase} ${chipH} border-[#163822] bg-[#163822] text-white`
  const plainBtn =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-[#cfd6d2] bg-white px-4 text-[14px] font-semibold text-[#1c2520] transition-colors hover:border-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1'
  const primaryBtn =
    'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[4px] bg-[#163822] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#0f2918] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-2'

  const visibleRows = showAll ? shownLocations : shownLocations.slice(0, PREVIEW_ROWS)
  const listId = `ba-explorer-suggest-${uid}`
  const activeSuggestion = activeSuggest >= 0 ? suggestions[activeSuggest] : undefined
  const placeSuggestions = suggestions.filter((s) => s.kind === 'place')
  const driveSuggestions = suggestions.filter((s) => s.kind === 'drive')
  const filtersActiveCount = (showRestAreas ? 1 : 0) + (category !== 'all' ? 1 : 0) + (selectedState !== 'ALL' ? 1 : 0)

  const renderSearch = () => (
    <div ref={searchWrapRef} className={`relative min-w-0 flex-1 ${isDesktop ? 'max-w-[680px]' : ''}`}>
      <div
        className={`flex items-center rounded-full border bg-white pl-4 pr-1 transition-[border-color,box-shadow] focus-within:border-[#1c2520] focus-within:shadow-[0_0_0_1px_#1c2520] ${
          suggestOpen ? 'border-[#1c2520]' : 'border-[#cfd6d2] hover:border-[#9aa49e]'
        } ${touch ? 'h-[52px]' : 'h-12'}`}
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-[#1c2520]" />
        <input
          ref={searchInputRef}
          type="text"
          role="combobox"
          aria-expanded={suggestOpen && suggestions.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeSuggestion ? `${listId}-${activeSuggestion.key}` : undefined}
          aria-label="Search a park, lake, city or ZIP"
          placeholder={roomyBar ? 'Search a park, lake, city or ZIP' : 'Park, lake, city or ZIP'}
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value)
            setSuggestOpen(true)
            setActiveSuggest(-1)
            setDriveError(null)
            setShowAll(false)
          }}
          onFocus={() => {
            if (filterQuery) setSuggestOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setSuggestOpen(true)
              setActiveSuggest((i) => Math.min(suggestions.length - 1, i + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveSuggest((i) => Math.max(-1, i - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              if (activeSuggestion) pickSuggestion(activeSuggestion)
              else if (filterQuery && shownLocations.length === 0) void submitDriveOrigin({ originText: filterQuery })
              else setSuggestOpen(false)
            }
          }}
          style={{ outline: 'none' }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] text-[#1c2520] placeholder:text-[#6b746f] focus:outline-none"
        />
        {inputText ? (
          <button
            type="button"
            onClick={() => {
              clearSearch()
              searchInputRef.current?.focus()
            }}
            aria-label={driveOrigin ? 'Clear drive times' : 'Clear search'}
            className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[#1c2520] hover:bg-[#f1f3f2] ${touch ? 'h-11 w-11' : 'h-10 w-10'}`}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleNearMe}
          disabled={geoLoading || driveLoading}
          aria-label="Use my location for drive times"
          title="Use my location for drive times"
          className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[#163822] hover:bg-[#eef3ef] disabled:opacity-50 ${touch ? 'h-11 w-11' : 'h-10 w-10'}`}
        >
          {geoLoading || driveLoading ? (
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#163822]/25 border-t-[#163822]" />
          ) : (
            <LocateIcon />
          )}
        </button>
      </div>

      {suggestOpen && suggestions.length > 0 ? (
        <div
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[60] overflow-hidden rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.12)]"
        >
          {placeSuggestions.length > 0 ? (
            <div role="group" aria-label="Our places">
              <p className="px-4 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Our places</p>
              {placeSuggestions.map((s) => {
                if (s.kind !== 'place') return null
                const idx = suggestions.indexOf(s)
                return (
                  <div
                    key={s.key}
                    id={`${listId}-${s.key}`}
                    role="option"
                    aria-selected={idx === activeSuggest}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pickSuggestion(s)}
                    onMouseEnter={() => setActiveSuggest(idx)}
                    className={`flex min-h-[44px] cursor-pointer flex-col justify-center px-4 py-1.5 ${idx === activeSuggest ? 'bg-[#f1f4f2]' : ''}`}
                  >
                    <span className="text-[14px] font-semibold text-[#1c2520]">{s.loc.name}</span>
                    <span className="text-[12.5px] text-[#5b6660]">{s.loc.where}</span>
                  </div>
                )
              })}
            </div>
          ) : null}
          {driveSuggestions.length > 0 ? (
            <div role="group" aria-label="Drive times" className={placeSuggestions.length > 0 ? 'mt-1 border-t border-[#eceeed] pt-1' : ''}>
              <p className="px-4 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Drive times</p>
              {driveSuggestions.map((s) => {
                if (s.kind !== 'drive') return null
                const idx = suggestions.indexOf(s)
                return (
                  <div
                    key={s.key}
                    id={`${listId}-${s.key}`}
                    role="option"
                    aria-selected={idx === activeSuggest}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pickSuggestion(s)}
                    onMouseEnter={() => setActiveSuggest(idx)}
                    className={`flex min-h-[44px] cursor-pointer items-center px-4 py-1.5 text-[14px] text-[#1c2520] ${idx === activeSuggest ? 'bg-[#f1f4f2]' : ''}`}
                  >
                    Drive times from <strong className="ml-1 font-semibold">{s.label}</strong>
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )

  const renderStateMenu = (position: string) => (
    <div
      role="menu"
      aria-label="Choose a state"
      className={`${position} z-[60] w-[240px] max-w-[calc(100vw-32px)] rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.12)]`}
    >
      <button
        type="button"
        role="menuitemradio"
        aria-checked={selectedState === 'ALL'}
        onClick={() => handleState('ALL')}
        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 text-left text-[14px] hover:bg-[#f1f4f2] ${selectedState === 'ALL' ? 'font-semibold text-[#163822]' : 'text-[#1c2520]'}`}
      >
        <span>All states</span>
        <span className="tabular-nums text-[#6b746f]">{allInBase}</span>
      </button>
      {stateOptions.map((st) => (
        <button
          key={st.code}
          type="button"
          role="menuitemradio"
          aria-checked={selectedState === st.code}
          onClick={() => handleState(st.code)}
          className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 text-left text-[14px] hover:bg-[#f1f4f2] ${selectedState === st.code ? 'font-semibold text-[#163822]' : 'text-[#1c2520]'}`}
        >
          <span>{st.name}</span>
          <span className="tabular-nums text-[#6b746f]">{st.count}</span>
        </button>
      ))}
    </div>
  )

  const restAreaSwitch = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p id={`${uid}-ra`} className="text-[14.5px] font-semibold text-[#1c2520]">
          Highway rest areas <span className="font-normal text-[#6b746f]">({restAreaCount})</span>
        </p>
        <p className="mt-0.5 text-[13px] leading-snug text-[#5b6660]">The rest areas we run for the Utah and Iowa DOT.</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={showRestAreas}
        aria-labelledby={`${uid}-ra`}
        onClick={() => handleRestAreas(!showRestAreas)}
        className="relative inline-flex h-11 w-[52px] shrink-0 cursor-pointer items-center focus-visible:outline-none"
      >
        <span className={`block h-7 w-[48px] rounded-full transition-colors ${showRestAreas ? 'bg-[#163822]' : 'bg-[#cfd6d2]'}`} />
        <span
          className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform ${
            showRestAreas ? 'translate-x-[24px]' : 'translate-x-[2px]'
          }`}
        />
      </button>
    </div>
  )

  const tourBlock = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-[14.5px] font-semibold text-[#1c2520]">Guided tour</p>
        <p className="mt-0.5 text-[13px] leading-snug text-[#5b6660]">Visit our {recreationCount} recreation areas one at a time on the map.</p>
      </div>
      {guidedTourIndex === null ? (
        <button type="button" data-ba-guided-tour-btn="1" onClick={startGuidedTour} className={`${plainBtn} h-11 shrink-0`}>
          Start tour
        </button>
      ) : (
        <button type="button" onClick={() => { stopGuidedTour(); setFiltersOpen(false) }} className={`${plainBtn} h-11 shrink-0`}>
          End tour
        </button>
      )}
    </div>
  )

  const renderPhoneSheet = () => (
    <div data-ba-explorer-sheet="" className="fixed inset-0 z-[10070] flex flex-col bg-white font-[Montserrat,Inter,system-ui,sans-serif] text-[#1c2520]" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#e5e8e6] px-4">
        <h2 className="text-[17px] font-semibold text-[#1c2520]">Filters</h2>
        <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] text-[#1c2520] hover:bg-[#f1f3f2]">
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
        <section className="border-b border-[#eceeed] py-5">
          <h3 className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Drive times</h3>
          <p className="mb-3 text-[14px] text-[#3d4a42]">
            {driveOrigin ? <>Sorted by drive time from <strong className="font-semibold">{originLabel}</strong>.</> : 'Type a city or ZIP in the search box, or use your location.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { handleNearMe(); setFiltersOpen(false) }} className={`${plainBtn} h-11`}>
              <LocateIcon className="h-4 w-4" /> Use my location
            </button>
            {driveOrigin ? (
              <button type="button" onClick={clearSearch} className={`${plainBtn} h-11`}>Clear drive times</button>
            ) : null}
          </div>
        </section>
        <section className="border-b border-[#eceeed] py-5">
          <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Type of place</h3>
          <div role="radiogroup" aria-label="Type of place">
            {CHIPS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={category === c.id}
                onClick={() => handleCategory(c.id)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[15px] text-[#1c2520]"
              >
                <span>{c.label}</span>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${category === c.id ? 'border-[#163822]' : 'border-[#b7bfba]'}`}>
                  {category === c.id ? <span className="h-2.5 w-2.5 rounded-full bg-[#163822]" /> : null}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className="border-b border-[#eceeed] py-5">
          <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">State</h3>
          <div role="radiogroup" aria-label="State">
            {[{ code: 'ALL', name: 'All states', count: allInBase }, ...stateOptions].map((st) => (
              <button
                key={st.code}
                type="button"
                role="radio"
                aria-checked={selectedState === st.code}
                onClick={() => handleState(st.code)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[15px] text-[#1c2520]"
              >
                <span>
                  {st.name} <span className="tabular-nums text-[#6b746f]">({st.count})</span>
                </span>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedState === st.code ? 'border-[#163822]' : 'border-[#b7bfba]'}`}>
                  {selectedState === st.code ? <span className="h-2.5 w-2.5 rounded-full bg-[#163822]" /> : null}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className="border-b border-[#eceeed] py-5">{restAreaSwitch}</section>
        <section className="py-5">{tourBlock}</section>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e5e8e6] px-4 py-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <button type="button" onClick={clearAll} className="inline-flex h-11 cursor-pointer items-center px-1 text-[15px] font-semibold text-[#1c2520] underline underline-offset-4">
          Clear all
        </button>
        <button type="button" onClick={() => setFiltersOpen(false)} className={`${primaryBtn} h-12 px-6`}>
          Show {shownLocations.length} {shownLocations.length === 1 ? 'place' : 'places'}
        </button>
      </div>
    </div>
  )

  const renderDesktopFilters = () => (
    <div
      role="dialog"
      aria-label="Filters"
      className="absolute left-0 top-[calc(100%+8px)] z-[60] w-[380px] rounded-[4px] border border-[#d6dcd8] bg-white shadow-[0_8px_24px_rgba(16,24,20,0.12)]"
    >
      <div className="space-y-5 px-5 py-5">
        {restAreaSwitch}
        <div className="border-t border-[#eceeed] pt-5">{tourBlock}</div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#eceeed] px-5 py-3">
        <button type="button" onClick={clearAll} className="inline-flex h-10 cursor-pointer items-center text-[14px] font-semibold text-[#1c2520] underline underline-offset-4">
          Clear all
        </button>
        <button type="button" onClick={() => setFiltersOpen(false)} className={`${primaryBtn} h-10`}>
          Show {shownLocations.length} {shownLocations.length === 1 ? 'place' : 'places'}
        </button>
      </div>
    </div>
  )

  const renderRow = (loc: NationalMapLocation) => {
    const dt = driveLabel(driveTimesById[loc.id])
    const hovered = hoveredId === loc.id
    const sideBook = !touch && wideRows
    const book = loc.bookingUrl ? (
      <a
        href={loc.bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-ba-explorer-book-btn="1"
        className={`${primaryBtn} relative z-[1] h-11 min-w-[88px] shrink-0`}
      >
        <ModalBookingLabel href={loc.bookingUrl} fallback="Book" variant="book" />
        <ActionSymbol href={loc.bookingUrl} className="h-3.5 w-3.5 shrink-0" />
      </a>
    ) : null
    return (
      <li
        key={loc.id}
        data-ba-explorer-row={loc.id}
        onMouseEnter={() => setHoveredId(loc.id)}
        onMouseLeave={() => setHoveredId((p) => (p === loc.id ? null : p))}
        className={`relative grid items-center gap-4 border-b border-[#e8ebe9] py-4 transition-colors ${
          touch ? 'grid-cols-[96px_minmax(0,1fr)]' : sideBook ? 'grid-cols-[128px_minmax(0,1fr)_auto]' : 'grid-cols-[120px_minmax(0,1fr)]'
        } ${hovered ? 'bg-[#f6f8f7]' : ''}`}
      >
        <div className={`self-start overflow-hidden rounded-[4px] bg-[#f4f1ea] ${touch ? 'h-[76px]' : 'h-[96px]'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mapPhotoUrl(loc.image, 384)}
            alt=""
            loading="lazy"
            onError={(e) => fallbackRawPhoto(e, loc.image)}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-col">
          <h3 className="text-[15.5px] font-semibold leading-[21px] text-[#1c2520]">
            <button
              type="button"
              data-row-open=""
              onClick={() => openDetail(loc)}
              onFocus={() => setHoveredId(loc.id)}
              onBlur={() => setHoveredId((p) => (p === loc.id ? null : p))}
              className="-my-3 inline-block cursor-pointer py-3 text-left after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:underline"
            >
              {loc.name}
            </button>
          </h3>
          <p className="mt-0.5 text-[13px] leading-[19px] text-[#5b6660]">{loc.where}</p>
          <FactsLine facts={placeFacts(loc)} className="mt-1" />
          {sideBook ? (
            dt ? <p className="mt-1 text-[13px] font-semibold text-[#163822]">{dt}</p> : null
          ) : (
            <div className="mt-2 flex min-h-[44px] items-center justify-between gap-3">
              <span className="text-[13px] font-semibold text-[#163822]">{dt ?? ''}</span>
              {book}
            </div>
          )}
        </div>
        {sideBook ? book : null}
      </li>
    )
  }

  const renderDetail = (loc: NationalMapLocation) => {
    const isRec = loc.kind === 'recreation'
    const directionsOrigin = driveOrigin
      ? driveOrigin.formattedAddress === 'Your location'
        ? `${driveOrigin.lat},${driveOrigin.lng}`
        : driveOrigin.formattedAddress
      : undefined
    const directionsUrl = getGoogleDirectionsUrl(loc.lat, loc.lng, loc.name, directionsOrigin)
    const dt = driveTimesById[loc.id]
    return (
      <div data-ba-explorer-detail={loc.id} className="pb-2">
        <button type="button" onClick={backToResults} className={`${plainBtn} h-11 pl-3`}>
          <BackIcon /> Back to results
        </button>
        <div className="mt-4">
          {isRec ? (
            <ModalPhotoSlideshow
              slides={loc.gallery}
              title={loc.name}
              aspectClassName="aspect-[16/10]"
              roundedClassName="rounded-[4px]"
              showThumbnails={loc.gallery.length > 1}
            />
          ) : (
            <div className="rounded-[4px] border border-[#dfe4e1] bg-[#f7f8f7] p-4">
              <p className="text-[14px] font-semibold text-[#1c2520]">{loc.dotMeta?.location || loc.dotMeta?.route}</p>
              <p className="mt-1 text-[13.5px] text-[#5b6660]">
                {loc.dotMeta?.route}
                {loc.dotMeta?.direction ? ` ${loc.dotMeta.direction}` : ''} · {loc.dotMeta?.city}, {loc.stateCode}
                {loc.dotMeta?.region ? ` · Region ${loc.dotMeta.region}` : ''}
              </p>
            </div>
          )}
        </div>
        <p className="mt-5 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#5b6660]">{loc.where}</p>
        <h3 ref={detailHeadingRef} tabIndex={-1} className="mt-1 text-[24px] font-semibold leading-[30px] text-[#1c2520] focus:outline-none">
          {loc.name}
        </h3>

        <div className="mt-3 space-y-1 text-[14px] text-[#3d4a42]" aria-live="polite">
          {intelLoading ? (
            <p className="text-[#6b746f]">Loading today’s weather…</p>
          ) : parkIntel && (parkIntel.weather || typeof parkIntel.elevationFt === 'number') ? (
            <p data-ba-park-intel-strip="1" className="tabular-nums">
              {parkIntel.weather ? (
                <>
                  Now <strong className="font-semibold text-[#1c2520]">{Math.round(parkIntel.weather.tempF)}°F</strong>, {parkIntel.weather.condition.toLowerCase()}
                  {typeof parkIntel.weather.windMph === 'number' ? `, wind ${Math.round(parkIntel.weather.windMph)} mph` : ''}
                </>
              ) : null}
              {parkIntel.weather && typeof parkIntel.elevationFt === 'number' ? ' · ' : ''}
              {typeof parkIntel.elevationFt === 'number' ? `${parkIntel.elevationFt.toLocaleString()} ft elevation` : ''}
            </p>
          ) : null}
          {driveOrigin && (dt || routeLoading) ? (
            <p data-ba-drive-time-badge="1" className="flex flex-wrap items-center gap-x-3">
              <span>
                {dt ? (
                  <>
                    <strong className="font-semibold text-[#163822]">{dt.estimated ? 'About ' : ''}{dt.durationText}</strong> ({dt.distanceText}) from {originLabel}
                  </>
                ) : (
                  'Working out the drive…'
                )}
              </span>
              {activeRoute?.viewport && activeRoute.targetId === loc.id ? (
                <button type="button" onClick={showRouteOnMap} className="inline-flex h-11 cursor-pointer items-center text-[14px] font-semibold text-[#163822] underline underline-offset-4">
                  Show route on map
                </button>
              ) : null}
            </p>
          ) : null}
        </div>

        <p className="mt-4 text-[15px] leading-[24px] text-[#2f3a33]">{loc.excerpt}</p>
        {loc.highlights.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Highlights">
            {loc.highlights.map((h) => (
              <li key={h} className="rounded-[3px] border border-[#dfe4e1] px-2.5 py-1 text-[13px] text-[#2f3a33]">
                {h}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {loc.bookingUrl ? (
            <a href={loc.bookingUrl} target="_blank" rel="noopener noreferrer" data-ba-explorer-book-btn="1" className={`${primaryBtn} h-12 px-6`}>
              <ModalBookingLabel href={loc.bookingUrl} fallback="Book Now" variant="book-now" />
              <ActionSymbol href={loc.bookingUrl} className="h-4 w-4 shrink-0" />
            </a>
          ) : null}
          <Link href={loc.href} className={`${plainBtn} h-12`}>
            {isRec ? 'Explore' : 'View contract'}
            <ActionSymbol href={loc.href} className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={`${plainBtn} h-12`}>
            Directions
            <ActionSymbol href={directionsUrl} directExternal className="h-3.5 w-3.5 shrink-0" />
          </a>
          {parkIntel?.streetView?.available && mapsApi ? (
            <button
              type="button"
              data-ba-street-view-btn="1"
              onClick={() => {
                setStreetViewOpen(true)
                const box = mapBoxRef.current
                if (box && !isDesktop) {
                  const r = box.getBoundingClientRect()
                  window.scrollTo({ top: window.scrollY + r.top - headerH - 12, behavior: 'smooth' })
                }
              }}
              className={`${plainBtn} h-12`}
            >
              Street View
            </button>
          ) : null}
        </div>
      </div>
    )
  }

  const renderCardPhoto = (loc: NationalMapLocation, className: string) => {
    const slides: Array<{ src: string; caption?: string }> = loc.kind === 'recreation' && loc.gallery.length > 0 ? loc.gallery : [{ src: loc.image }]
    const idx = Math.min(cardPhoto, slides.length - 1)
    const slide = slides[idx]
    const arrow = 'absolute top-1/2 z-[2] inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center focus-visible:outline-none'
    const dot = 'flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1c2520] shadow-[0_1px_3px_rgba(0,0,0,0.25)]'
    return (
      <div className={`relative overflow-hidden bg-[#f4f1ea] ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mapPhotoUrl(slide.src, 1080)}
          alt={slide.caption || ''}
          onError={(e) => fallbackRawPhoto(e, slide.src)}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {slides.length > 1 ? (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => setCardPhoto((idx - 1 + slides.length) % slides.length)} className={`${arrow} left-0.5`}>
              <span className={dot}><BackIcon /></span>
            </button>
            <button type="button" aria-label="Next photo" onClick={() => setCardPhoto((idx + 1) % slides.length)} className={`${arrow} right-0.5`}>
              <span className={dot}><BackIcon className="h-4 w-4 rotate-180" /></span>
            </button>
            <span className="pointer-events-none absolute bottom-2 left-1/2 z-[2] -translate-x-1/2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
              {idx + 1}/{slides.length}
            </span>
          </>
        ) : null}
      </div>
    )
  }

  const renderCard = (loc: NationalMapLocation) => {
    const close = () => {
      closePanel()
      if (guidedTourIndex !== null) setGuidedTourIndex(null)
      lastPinElRef.current?.focus({ preventScroll: true })
    }
    const details = mapOnly ? (
      <Link href={loc.href} className={`${plainBtn} h-11 px-3.5 ${loc.bookingUrl ? '' : 'flex-1'}`}>
        Details
      </Link>
    ) : (
      <button type="button" onClick={() => openDetail(loc)} className={`${plainBtn} h-11 px-3.5 ${loc.bookingUrl ? '' : 'flex-1'}`}>
        Details
      </button>
    )
    const book = loc.bookingUrl ? (
      <a href={loc.bookingUrl} target="_blank" rel="noopener noreferrer" data-ba-explorer-book-btn="1" className={`${primaryBtn} h-11 flex-1 px-3`}>
        <ModalBookingLabel href={loc.bookingUrl} fallback="Book Now" variant="book-now" />
        <ActionSymbol href={loc.bookingUrl} className="h-3.5 w-3.5 shrink-0" />
      </a>
    ) : null
    const dt = driveTimesById[loc.id]
    const compact = !isDesktop
    return (
      <div
        ref={cardRef}
        data-ba-explorer-card={loc.id}
        role="dialog"
        aria-labelledby={`${uid}-card-title`}
        className={`absolute z-[30] overflow-hidden rounded-[6px] bg-white shadow-[0_6px_24px_rgba(16,24,20,0.2)] ${compact ? 'grid grid-cols-[112px_minmax(0,1fr)]' : ''}`}
        style={cardStyle ?? undefined}
      >
        {renderCardPhoto(loc, compact ? 'h-full min-h-[168px]' : 'aspect-[16/9]')}
        <div className={compact ? 'min-w-0 py-2.5 pl-3 pr-2' : 'px-4 pb-4 pt-3'}>
          <div className="flex items-start gap-1">
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] leading-[17px] text-[#5b6660]">{loc.where}</p>
              <h3 id={`${uid}-card-title`} ref={cardHeadingRef} tabIndex={-1} className="mt-0.5 text-[16px] font-semibold leading-[21px] text-[#1c2520] focus:outline-none">
                {loc.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className={`-mr-1 -mt-1 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#1c2520] hover:bg-[#f1f3f2] ${touch ? 'h-11 w-11' : 'h-8 w-8'}`}
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <FactsLine facts={placeFacts(loc)} className="mt-1" />
          {dt ? <p className="mt-0.5 text-[13px] font-semibold text-[#163822]">{driveLabel(dt)}</p> : null}
          <div className={`flex gap-2 ${compact ? 'mt-2' : 'mt-3'}`}>
            {book}
            {details}
          </div>
        </div>
      </div>
    )
  }

  const tourStop = guidedTourIndex !== null ? guidedTourStops[guidedTourIndex] : null

  // ---------------------------------------------------------------- render
  return (
    <div
      ref={rootRef}
      data-ba-national-explorer="1"
      data-ba-explorer-v="3"
      className={`relative w-full bg-white text-[#1c2520] ${assistantTourMode ? 'flex h-screen flex-col' : embedded ? 'flex h-full min-h-[320px] flex-col' : ''}`}
    >
      <style
        // Phone: Reader Assist and chat launcher step aside while the map module is on screen,
        // so they never cover a map control or a list title.
        dangerouslySetInnerHTML={{
          __html: `@media (max-width: 1023px){html[data-ba-explorer-onscreen="1"] .psw-trigger-wrap:not(:has([aria-expanded="true"])),html[data-ba-explorer-onscreen="1"] [data-assistant-dock]:not(:has([aria-expanded="true"])){opacity:0!important;pointer-events:none!important;transform:translateY(16px);transition:opacity .2s ease,transform .2s ease}}html[data-ba-explorer-onscreen="1"] [data-ba-trip-popup]{opacity:0!important;pointer-events:none!important;visibility:hidden!important}@media (max-width: 1023px),(pointer: coarse){[data-ba-explorer-detail] [data-ba-slideshow] button.h-8{width:44px;height:44px}[data-ba-explorer-detail] [data-ba-slideshow] button.rounded-full.top-2\\.5{min-height:44px;padding-left:12px;padding-right:12px}[data-ba-explorer-detail] [data-ba-slideshow] .overflow-x-auto{overflow:visible;flex-wrap:wrap}[data-ba-explorer-detail] [data-ba-slideshow] .overflow-x-auto>button{height:44px;min-width:44px}}`,
        }}
      />

      {/* Bar */}
      {!mapOnly ? (
        <div className={`${isDesktop ? 'px-6 pt-6' : 'px-4 pt-4'}`}>
          <div className="flex items-center gap-2">
            {renderSearch()}
            {!isDesktop ? (
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                aria-label={`Filters${filtersActiveCount ? `, ${filtersActiveCount} on` : ''}`}
                aria-haspopup="dialog"
                aria-expanded={filtersOpen}
                className="relative inline-flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-[#cfd6d2] bg-white text-[#1c2520]"
              >
                <FiltersIcon className="h-5 w-5" />
                {filtersActiveCount ? (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#163822] px-1 text-[11px] font-semibold text-white">
                    {filtersActiveCount}
                  </span>
                ) : null}
              </button>
            ) : null}
          </div>

          <div className="relative mt-3">
            <div
              className={`flex flex-wrap items-center ${roomyBar ? 'gap-2' : 'gap-1.5'}`}
              aria-label="Filter places"
              role="toolbar"
            >
              {isDesktop ? (
                <div ref={filtersWrapRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setFiltersOpen((v) => !v)
                      setStateMenuOpen(false)
                    }}
                    aria-haspopup="dialog"
                    aria-expanded={filtersOpen}
                    className={`${plainBtn} h-9 px-3.5 text-[13.5px]`}
                  >
                    <FiltersIcon /> Filters
                    {showRestAreas || guidedTourIndex !== null ? (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#163822] px-1 text-[11px] font-semibold text-white">
                        {(showRestAreas ? 1 : 0) + (guidedTourIndex !== null ? 1 : 0)}
                      </span>
                    ) : null}
                  </button>
                  {filtersOpen ? renderDesktopFilters() : null}
                </div>
              ) : null}
              {isDesktop ? <span aria-hidden="true" className="mx-1 h-6 w-px bg-[#dfe4e1]" /> : null}
              {CHIPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={category === c.id}
                  onClick={() => handleCategory(c.id)}
                  className={category === c.id ? chipOn : chipOff}
                >
                  {isDesktop ? c.label : c.short}
                </button>
              ))}
              {roomyBar ? (
              <div ref={isDesktop ? stateWrapRef : undefined} className={isDesktop ? 'relative' : ''}>
                <button
                  ref={stateBtnRef}
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={stateMenuOpen}
                  onClick={() => {
                    setStateMenuOpen((v) => !v)
                    setFiltersOpen(false)
                  }}
                  className={selectedState !== 'ALL' ? chipOn : chipOff}
                >
                  {selectedState !== 'ALL' ? selectedStateName : 'State'}
                  <ChevronDownIcon />
                </button>
                {isDesktop && stateMenuOpen ? renderStateMenu('absolute left-0 top-[calc(100%+6px)]') : null}
              </div>
              ) : null}
            </div>
            {!isDesktop && stateMenuOpen ? (
              <div ref={stateWrapRef} className="absolute right-0 top-[calc(100%+4px)] z-[60]">
                {renderStateMenu('relative')}
              </div>
            ) : null}
          </div>

          {driveError ? (
            <p role="alert" className="mt-3 text-[14px] font-medium text-[#9b2c2c]">
              {driveError}
            </p>
          ) : null}
        </div>
      ) : null}

      {filtersOpen && !isDesktop && typeof document !== 'undefined' ? createPortal(renderPhoneSheet(), document.body) : null}

      {/* List + map */}
      <div
        className={
          mapOnly
            ? 'relative min-h-0 flex-1'
            : isDesktop
              ? 'grid grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] items-start gap-6 px-6 pb-6 pt-5'
              : 'flex flex-col pt-4'
        }
      >
        {/* List column */}
        {!mapOnly ? (
          <div ref={listTopRef} className={`${isDesktop ? 'order-1 min-w-0' : 'order-2 px-4 pb-4 pt-5'}`} style={{ scrollMarginTop: headerH + 12 }}>
            {panel === 'detail' && selectedLocation ? (
              renderDetail(selectedLocation)
            ) : (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-[18px] font-semibold text-[#1c2520]" aria-live="polite">
                    {countHeading}
                  </h3>
                  {driveOrigin ? (
                    <p className="text-[13.5px] text-[#5b6660]">
                      Nearest first from <strong className="font-semibold text-[#1c2520]">{originLabel}</strong>
                    </p>
                  ) : null}
                </div>
                {shownLocations.length === 0 ? (
                  <div className="mt-6 border-t border-[#e8ebe9] pt-6">
                    <p className="text-[15px] text-[#3d4a42]">
                      {filterQuery ? <>None of our places match “{filterQuery}”.</> : 'No places match these filters.'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button type="button" onClick={clearAll} className={`${primaryBtn} h-11`}>
                        Show all places
                      </button>
                      {filterQuery.length >= 2 ? (
                        <button type="button" onClick={() => void submitDriveOrigin({ originText: filterQuery })} className={`${plainBtn} h-11`}>
                          Drive times from “{filterQuery}”
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <>
                    <ul className="mt-2 border-t border-[#e8ebe9]">{visibleRows.map(renderRow)}</ul>
                    {shownLocations.length > PREVIEW_ROWS ? (
                      <button type="button" onClick={() => setShowAll((v) => !v)} className={`${plainBtn} mt-4 h-11 w-full`}>
                        {showAll ? 'Show fewer places' : `Show all ${shownLocations.length} places`}
                      </button>
                    ) : null}
                  </>
                )}
              </>
            )}
          </div>
        ) : null}

        {/* Map column */}
        <div
          className={mapOnly ? 'absolute inset-0' : isDesktop ? 'sticky order-2' : 'order-1'}
          style={
            mapOnly
              ? undefined
              : isDesktop
                ? { top: headerH + 16, height: `clamp(520px, calc(100vh - ${headerH + 32}px), 780px)` }
                : { height: 'max(440px, 62svh)' }
          }
        >
          <div
            ref={mapBoxRef}
            data-ba-explorer-map=""
            className={`relative h-full w-full overflow-hidden bg-[#f3f2ee] ${isDesktop && !mapOnly ? 'rounded-[6px]' : ''}`}
          >
            <div ref={mapContainerRef} data-ba-gmaps-canvas="1" className="absolute inset-0" />

            <PinLayer
              map={map}
              mapsApi={mapsApi}
              zoom={zoom}
              view={view}
              nodes={map ? nodes : []}
              metrics={metrics}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onPin={handlePin}
              onCluster={handleCluster}
              onHover={setHoveredId}
              onCameraMove={onCameraMove}
              origin={driveOrigin ? { lat: driveOrigin.lat, lng: driveOrigin.lng, label: originLabel || '' } : null}
            />

            {!map && !mapLoadError ? (
              <div aria-live="polite" className="absolute inset-0 z-10 flex items-center justify-center bg-[#f3f2ee] text-[14px] text-[#5b6660]">
                Loading map…
              </div>
            ) : null}
            {mapLoadError ? (
              <div className="absolute inset-x-3 top-3 z-10 rounded-[4px] bg-white px-3 py-2 text-[13px] text-[#1c2520] shadow-sm">{mapLoadError}</div>
            ) : null}

            {/* Controls */}
            {map && !streetViewOpen ? (
              <>
                {isDesktop && moved ? (
                  <button
                    type="button"
                    onClick={() => fitShownRef.current()}
                    className="absolute left-3 z-[20] inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-[#d9dedb] bg-white px-3 text-[13.5px] font-semibold text-[#1c2520] shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:bg-[#f4f6f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
                    style={{ top: assistantTourMode ? 76 : 12 }}
                  >
                    <RecentreIcon className="h-4 w-4" /> Reset view
                  </button>
                ) : null}
                <div className="absolute right-3 z-[20] flex flex-col items-end gap-2" style={{ top: assistantTourMode ? 76 : 12 }}>
                  <div ref={layersWrapRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setLayersOpen((v) => !v)}
                      aria-haspopup="menu"
                      aria-expanded={layersOpen}
                      aria-label="Map layers"
                      title="Map layers"
                      className={ctlClass}
                    >
                      <LayersIcon />
                    </button>
                    {layersOpen ? (
                      <div role="menu" aria-label="Map layers" className="absolute right-0 top-[calc(100%+6px)] z-[40] w-[172px] rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.14)]">
                        {(
                          [
                            { id: 'terrain', label: 'Park map' },
                            { id: 'satellite', label: 'Satellite' },
                            { id: 'road', label: 'Road map' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={layerMode === opt.id}
                            onClick={() => {
                              setLayerMode(opt.id)
                              setLayersOpen(false)
                            }}
                            className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 text-left text-[14px] hover:bg-[#f1f4f2] ${layerMode === opt.id ? 'font-semibold text-[#163822]' : 'text-[#1c2520]'}`}
                          >
                            {opt.label}
                            {layerMode === opt.id ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#163822]" /> : null}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {isDesktop ? (
                    <div className="flex flex-col overflow-hidden rounded-[4px] border border-[#d9dedb] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
                      <button type="button" onClick={() => nudgeZoom(1)} aria-label="Zoom in" className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#1c2520] hover:bg-[#f4f6f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163822]">
                        <PlusIcon />
                      </button>
                      <span aria-hidden="true" className="h-px bg-[#e5e8e6]" />
                      <button type="button" onClick={() => nudgeZoom(-1)} aria-label="Zoom out" className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#1c2520] hover:bg-[#f4f6f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163822]">
                        <MinusIcon />
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fitShownRef.current()} aria-label="Recentre map on the places shown" title="Recentre" className={ctlClass}>
                      <RecentreIcon />
                    </button>
                  )}
                </div>
              </>
            ) : null}

            {/* Pin card */}
            {panel === 'card' && selectedLocation && cardStyle && !streetViewOpen ? renderCard(selectedLocation) : null}

            {/* Guided tour, docked along the bottom of the map */}
            {tourStop && guidedTourIndex !== null && !streetViewOpen ? (
              <div
                data-ba-guided-tour-bar="1"
                className="absolute inset-x-3 z-[25] flex items-center gap-2 rounded-[6px] border border-[#d9dedb] bg-white px-2 shadow-[0_2px_10px_rgba(0,0,0,0.12)]"
                style={{ bottom: 30, height: tourBarH }}
              >
                <button type="button" onClick={() => stepGuidedTour(-1)} aria-label="Previous stop" className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#1c2520] hover:bg-[#f1f3f2] ${touch ? 'h-11 w-11' : 'h-10 w-10'}`}>
                  <BackIcon />
                </button>
                <p className="min-w-0 flex-1 truncate text-center text-[14px] text-[#1c2520]" aria-live="polite">
                  <span className="tabular-nums text-[#5b6660]">
                    {guidedTourIndex + 1} of {guidedTourStops.length}
                  </span>
                  <span className="px-1.5 text-[#9aa49e]">·</span>
                  <strong className="font-semibold">{tourStop.shortName}</strong>
                </p>
                <button type="button" onClick={() => stepGuidedTour(1)} className={`${primaryBtn} shrink-0 ${touch ? 'h-11' : 'h-10'}`}>
                  Next
                </button>
                <button type="button" onClick={stopGuidedTour} aria-label="End tour" className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#1c2520] hover:bg-[#f1f3f2] ${touch ? 'h-11 w-11' : 'h-10 w-10'}`}>
                  <CloseIcon />
                </button>
              </div>
            ) : null}

            {streetViewOpen && selectedLocation && mapsApi ? (
              <div className="absolute inset-0 z-[35] h-full w-full">
                <GoogleStreetViewPanel
                  googleMaps={mapsApi}
                  lat={parkIntel?.streetView?.lat ?? selectedLocation.lat}
                  lng={parkIntel?.streetView?.lng ?? selectedLocation.lng}
                  panoId={parkIntel?.streetView?.panoId}
                  title={selectedLocation.name}
                  subtitle={selectedLocation.where}
                  onClose={() => setStreetViewOpen(false)}
                  className="h-full w-full"
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
