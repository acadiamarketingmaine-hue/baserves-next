'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  NATIONAL_MAP_LOCATIONS,
  findNationalMapLocation,
  getGoogleDirectionsUrl,
  getNationalMapStates,
  matchesNationalMapCategory,
  type NationalMapCategory,
  type NationalMapLocation,
} from '@/lib/national-map-catalog'
import {
  AIRBNB_PARK_MAP_STYLE,
  clusterMapPoints,
  decodeGooglePolyline,
  loadGoogleMapsApi,
  type GoogleMap,
  type GoogleMapsApi,
  type GoogleMapsEventListener,
  type GoogleMarker,
  type GooglePolyline,
  type MapClusterItem,
} from '@/lib/google-maps-loader'
import {
  buildClusterBadgeSvg,
  buildDotPinSvg,
  buildOriginPinSvg,
  buildRecreationPinSvg,
  toGoogleMapsIcon,
} from '@/components/maps/map-pins'
import { GoogleStreetViewPanel } from '@/components/maps/GoogleStreetViewPanel'
import ModalPhotoSlideshow from '@/components/ui/ModalPhotoSlideshow'
import ActionSymbol, { ModalBookingLabel } from '@/components/ActionSymbol'
import { tourStops } from '@/data/property-tour'

type MapLayerMode = 'terrain' | 'satellite' | 'road'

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

const USA_DEFAULT_BOUNDS = {
  north: 44.6,
  south: 33.6,
  east: -70.8,
  west: -113.9,
}

const COMPACT_USA_BOUNDS = {
  north: 47.0,
  south: 27.5,
  east: -67.5,
  west: -116.5,
}

const UTAH_REGION_COLORS: Record<number, string> = {
  1: '#1565C0',
  2: '#D95319',
  3: '#2E7D32',
}

const CATEGORY_TABS: ReadonlyArray<{ id: NationalMapCategory; label: string; shortLabel: string }> = [
  { id: 'all', label: 'All', shortLabel: 'All' },
  { id: 'recreation', label: 'Parks & Campgrounds', shortLabel: 'Parks' },
  { id: 'cabins', label: 'Cabins', shortLabel: 'Cabins' },
  { id: 'rv', label: 'RV Hookups', shortLabel: 'RV' },
  { id: 'water', label: 'Lakes & Boating', shortLabel: 'Lakes' },
  { id: 'dot', label: 'DOT Rest Areas', shortLabel: 'DOT' },
]

// Soft pastel Airbnb basemap (<=15 rules, so Google Maps' raster tile URL
// style-string length limit is never exceeded: 0 console errors).
const ACTIVE_PARK_TERRAIN_STYLE = AIRBNB_PARK_MAP_STYLE

const SHORT_NAME_STRIP_RE =
  /\s+(State Park|State Recreation Area|State Forest|Recreation Area|Campground|Campgrounds|Rest Area|Park)$/i

function getShortPillName(name: string): string {
  const stripped = name.replace(SHORT_NAME_STRIP_RE, '').trim()
  return stripped || name
}

function getCardTag(loc: NationalMapLocation): string {
  if (loc.kind === 'dot') return 'Rest Area'
  if (loc.facets.includes('cabins')) return 'Cabins'
  if (loc.facets.includes('water')) return 'Lakeside'
  if (loc.facets.includes('rv')) return 'RV hookups'
  return 'Park'
}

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
  return `${cleaned.slice(0, 27)}...`
}

function getDotPinColor(loc: NationalMapLocation): string {
  if (loc.stateCode === 'UT' && loc.dotMeta?.region) {
    return UTAH_REGION_COLORS[loc.dotMeta.region] || '#1b4d7e'
  }
  return '#1b4d7e'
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
          styles: ACTIVE_PARK_TERRAIN_STYLE,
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

export default function NationalExplorerMap({ onFallback }: NationalExplorerMapProps = {}) {
  const [mapsApi, setMapsApi] = useState<GoogleMapsApi | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [mapLoadError, setMapLoadError] = useState<string | null>(null)

  // Filter & search state
  const [category, setCategory] = useState<NationalMapCategory>('all')
  const [selectedState, setSelectedState] = useState<string>('ALL')
  const [filterQuery, setFilterQuery] = useState('')
  const [layerMode, setLayerMode] = useState<MapLayerMode>('terrain')
  const [currentZoom, setCurrentZoom] = useState<number>(4)

  // Selection, hover, inspector & Street View
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [streetViewOpen, setStreetViewOpen] = useState(false)

  // Live Park Intel (weather, elevation, Street View metadata)
  const [parkIntel, setParkIntel] = useState<ParkIntelPayload | null>(null)
  const [intelLoading, setIntelLoading] = useState(false)
  const intelCacheRef = useRef<Map<string, ParkIntelPayload>>(new Map())

  // Drive Time From You & live driving route polyline
  const [originInput, setOriginInput] = useState('')
  const [driveOrigin, setDriveOrigin] = useState<{
    lat: number
    lng: number
    formattedAddress: string
  } | null>(null)
  const [driveTimesById, setDriveTimesById] = useState<Record<string, DriveTimeEstimate>>({})
  const [activeRoute, setActiveRoute] = useState<DrivingRouteResult | null>(null)
  const [driveLoading, setDriveLoading] = useState(false)
  const [routeLoading, setRouteLoading] = useState(false)
  const [driveError, setDriveError] = useState<string | null>(null)
  const [geoLoading, setGeoLoading] = useState(false)

  // Guided Tour + AI Assistant Tour integration
  const [guidedTourIndex, setGuidedTourIndex] = useState<number | null>(null)
  const [assistantTourMode, setAssistantTourMode] = useState(false)
  const [isDesktopViewport, setIsDesktopViewport] = useState(true)

  // UI-only state (Airbnb-style Filters sheet + mobile map/list sheet)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktopViewport(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // DOM & Google Maps imperative refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<GoogleMap | null>(null)
  const markersRef = useRef<Map<string, GoogleMarker>>(new Map())
  const originMarkerRef = useRef<GoogleMarker | null>(null)
  const routeLinesRef = useRef<GooglePolyline[]>([])
  const autocompleteInputRef = useRef<HTMLInputElement | null>(null)
  const sidebarListRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const driveReqSeqRef = useRef(0)
  const routeReqSeqRef = useRef(0)
  const tourTimersRef = useRef<number[]>([])

  const statesList = useMemo(() => getNationalMapStates(NATIONAL_MAP_LOCATIONS), [])

  // Guided Tour stops: order flagship recreation areas matching tourStops + remaining recreation areas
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

  const categoryCounts = useMemo(() => {
    const counts: Record<NationalMapCategory, number> = {
      all: NATIONAL_MAP_LOCATIONS.length,
      recreation: 0,
      cabins: 0,
      rv: 0,
      water: 0,
      dot: 0,
    }
    for (const loc of NATIONAL_MAP_LOCATIONS) {
      if (matchesNationalMapCategory(loc, 'recreation')) counts.recreation += 1
      if (matchesNationalMapCategory(loc, 'cabins')) counts.cabins += 1
      if (matchesNationalMapCategory(loc, 'rv')) counts.rv += 1
      if (matchesNationalMapCategory(loc, 'water')) counts.water += 1
      if (matchesNationalMapCategory(loc, 'dot')) counts.dot += 1
    }
    return counts
  }, [])

  const filteredLocations = useMemo(() => {
    const q = filterQuery.trim().toLowerCase()
    const matches = NATIONAL_MAP_LOCATIONS.filter((loc) => {
      if (!matchesNationalMapCategory(loc, category)) return false
      if (selectedState !== 'ALL' && loc.stateCode !== selectedState) return false
      if (q) {
        const hay = [
          loc.name,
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
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (driveOrigin && Object.keys(driveTimesById).length > 0) {
      return [...matches].sort((a, b) => {
        const da = driveTimesById[a.id]?.durationMinutes ?? Number.POSITIVE_INFINITY
        const db = driveTimesById[b.id]?.durationMinutes ?? Number.POSITIVE_INFINITY
        if (da !== db) return da - db
        return a.name.localeCompare(b.name)
      })
    }

    return matches
  }, [category, selectedState, filterQuery, driveOrigin, driveTimesById])

  const filteredStateCount = useMemo(
    () => new Set(filteredLocations.map((loc) => loc.stateCode)).size,
    [filteredLocations],
  )

  const selectedLocation = useMemo(
    () => (selectedId ? NATIONAL_MAP_LOCATIONS.find((l) => l.id === selectedId) ?? null : null),
    [selectedId],
  )

  const selectedDriveTime = useMemo(() => {
    if (!selectedLocation) return null
    return driveTimesById[selectedLocation.id] ?? null
  }, [selectedLocation, driveTimesById])

  // Clear route polyline helper
  const clearRoutePolylines = useCallback(() => {
    for (const line of routeLinesRef.current) {
      line.setMap(null)
    }
    routeLinesRef.current = []
  }, [])

  // Fit bounds helper for continental US
  const fitContinentalUsa = useCallback((map: GoogleMap | null) => {
    if (!map) return
    map.fitBounds(USA_DEFAULT_BOUNDS, { top: 28, right: 24, bottom: 28, left: 24 })
  }, [])

  // Smoothly scroll ONLY the sidebar container to keep the selected card visible
  const scrollSidebarToCard = useCallback((id: string) => {
    const container = sidebarListRef.current
    const card = cardRefs.current.get(id)
    if (!container || !card) return
    const cRect = container.getBoundingClientRect()
    const elRect = card.getBoundingClientRect()
    if (elRect.top < cRect.top || elRect.bottom > cRect.bottom) {
      const targetTop = container.scrollTop + (elRect.top - cRect.top) - Math.max(12, (cRect.height - elRect.height) / 3)
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' })
    }
  }, [])

  // Fetch route polyline for a specific destination when origin is already active
  const fetchRouteForDestination = useCallback(
    async (
      origin: { lat: number; lng: number; formattedAddress: string },
      loc: NationalMapLocation,
      shouldFitBounds: boolean,
    ) => {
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

        if (data.byId && Object.keys(data.byId).length > 0) {
          setDriveTimesById((prev) => ({ ...prev, ...data.byId }))
        }
        setActiveRoute(data.route ?? null)

        if (shouldFitBounds && data.route?.viewport && mapInstanceRef.current) {
          mapInstanceRef.current.fitBounds(data.route.viewport, {
            top: 64,
            right: 52,
            bottom: 84,
            left: 52,
          })
        }
      } catch {
        // Non-blocking: drive time badge still displays from cached matrix
      } finally {
        if (reqId === routeReqSeqRef.current) {
          setRouteLoading(false)
        }
      }
    },
    [],
  )

  // Select a location from sidebar card, map marker, or guided tour
  const selectLocation = useCallback(
    (
      loc: NationalMapLocation,
      opts: { focusMap?: boolean; zoom?: number; scrollCard?: boolean; fitRoute?: boolean } = {},
    ) => {
      const focusMap = opts.focusMap !== false
      setSelectedId(loc.id)
      setStreetViewOpen(false)

      if (opts.scrollCard) {
        window.requestAnimationFrame(() => scrollSidebarToCard(loc.id))
      }

      if (focusMap && mapInstanceRef.current) {
        const map = mapInstanceRef.current
        const targetZoom = opts.zoom ?? (loc.kind === 'dot' ? 12 : 10)
        map.panTo({ lat: loc.lat, lng: loc.lng })
        const curZ = map.getZoom() ?? 4
        if (curZ < targetZoom) {
          map.setZoom(targetZoom)
        }
      }

      if (driveOrigin) {
        void fetchRouteForDestination(driveOrigin, loc, Boolean(opts.fitRoute))
      }
    },
    [driveOrigin, fetchRouteForDestination, scrollSidebarToCard],
  )

  // Submit Drive Time origin lookup (from text input, Places Autocomplete, or GPS)
  const submitDriveOrigin = useCallback(
    async (params: { originText?: string; originLat?: number; originLng?: number }) => {
      const text = (params.originText || '').trim()
      const hasCoords =
        typeof params.originLat === 'number' &&
        Number.isFinite(params.originLat) &&
        typeof params.originLng === 'number' &&
        Number.isFinite(params.originLng)

      if (!hasCoords && text.length < 2) {
        setDriveError('Enter a city, state, or ZIP code to calculate drive times.')
        return
      }

      const reqId = ++driveReqSeqRef.current
      setDriveLoading(true)
      setDriveError(null)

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
          setDriveError(data.error || 'Could not calculate drive times for that starting point.')
          return
        }

        setDriveOrigin(data.origin)
        setOriginInput(formatShortOrigin(data.origin.formattedAddress))
        setDriveTimesById(data.byId || {})
        setActiveRoute(data.route ?? null)

        const map = mapInstanceRef.current
        if (map && mapsApi) {
          if (data.route?.viewport) {
            map.fitBounds(data.route.viewport, { top: 64, right: 52, bottom: 84, left: 52 })
          } else if (data.destinations?.length > 0) {
            const nearest = NATIONAL_MAP_LOCATIONS.find((l) => l.id === data.destinations[0]?.id)
            if (nearest) {
              const bounds = new mapsApi.LatLngBounds()
              bounds.extend({ lat: data.origin.lat, lng: data.origin.lng })
              bounds.extend({ lat: nearest.lat, lng: nearest.lng })
              // Include second nearest too for balanced overview
              const second = NATIONAL_MAP_LOCATIONS.find((l) => l.id === data.destinations[1]?.id)
              if (second) bounds.extend({ lat: second.lat, lng: second.lng })
              map.fitBounds(bounds, { top: 64, right: 52, bottom: 64, left: 52 })
            }
          }
        }
      } catch {
        if (reqId === driveReqSeqRef.current) {
          setDriveError('Unable to reach drive-time service right now. Please try again.')
        }
      } finally {
        if (reqId === driveReqSeqRef.current) {
          setDriveLoading(false)
        }
      }
    },
    [mapsApi, selectedLocation],
  )

  const handleNearMe = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setDriveError('Location access is not available in this browser. Enter a city or ZIP instead.')
      return
    }
    setGeoLoading(true)
    setDriveError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false)
        void submitDriveOrigin({
          originLat: pos.coords.latitude,
          originLng: pos.coords.longitude,
          originText: 'Your Location',
        })
      },
      () => {
        setGeoLoading(false)
        setDriveError('Location permission declined. Enter any US city or ZIP code instead.')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }, [submitDriveOrigin])

  const clearDriveOrigin = useCallback(() => {
    driveReqSeqRef.current += 1
    routeReqSeqRef.current += 1
    setOriginInput('')
    setDriveOrigin(null)
    setDriveTimesById({})
    setActiveRoute(null)
    setDriveError(null)
    setDriveLoading(false)
    setRouteLoading(false)
    clearRoutePolylines()
    if (originMarkerRef.current) {
      originMarkerRef.current.setMap(null)
      originMarkerRef.current = null
    }
  }, [clearRoutePolylines])

  // Load Google Maps API via /api/google-maps/config
  useEffect(() => {
    let cancelled = false
    fetchGoogleMapsConfig()
      .then((cfg) => {
        if (cancelled) return null
        if (!cfg.browserKey) {
          throw new Error('Google Maps key unavailable')
        }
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

  // Initialize Google Map instance
  useEffect(() => {
    if (!mapsApi || !mapContainerRef.current || mapInstanceRef.current) return

    const map = new mapsApi.Map(mapContainerRef.current, {
      center: { lat: 39.2, lng: -94.0 },
      zoom: 4,
      minZoom: 3,
      maxZoom: 18,
      mapTypeId: 'roadmap',
      styles: ACTIVE_PARK_TERRAIN_STYLE,
      gestureHandling: 'cooperative',
      zoomControl: false,
      mapTypeControl: false,
      scaleControl: false,
      streetViewControl: false,
      rotateControl: false,
      fullscreenControl: false,
      clickableIcons: false,
      backgroundColor: '#f3f2ee',
    })

    mapInstanceRef.current = map
    fitContinentalUsa(map)
    setMapReady(true)

    const zoomListener = map.addListener('zoom_changed', () => {
      const z = map.getZoom()
      if (typeof z === 'number' && Number.isFinite(z)) {
        setCurrentZoom(Math.round(z * 2) / 2)
      }
    })

    const idleListener = map.addListener('idle', () => {
      const z = map.getZoom()
      if (typeof z === 'number' && Number.isFinite(z)) {
        setCurrentZoom(Math.round(z * 2) / 2)
      }
    })

    return () => {
      zoomListener.remove()
      idleListener.remove()
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current.clear()
      if (originMarkerRef.current) {
        originMarkerRef.current.setMap(null)
        originMarkerRef.current = null
      }
      clearRoutePolylines()
      mapInstanceRef.current = null
      setMapReady(false)
    }
  }, [mapsApi, fitContinentalUsa, clearRoutePolylines])

  // Wire Google Places Autocomplete to the "Drive Time From You" input
  const submitDriveOriginRef = useRef(submitDriveOrigin)
  submitDriveOriginRef.current = submitDriveOrigin

  useEffect(() => {
    if (!mapsApi?.places?.Autocomplete || !autocompleteInputRef.current) return
    const input = autocompleteInputRef.current
    const autocomplete = new mapsApi.places.Autocomplete(input, {
      types: ['geocode'],
      componentRestrictions: { country: 'us' },
      fields: ['formatted_address', 'geometry', 'name'],
    })

    const listener: GoogleMapsEventListener = autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace()
      const loc = place?.geometry?.location
      const addr = place?.formatted_address || place?.name || input.value
      if (loc && typeof loc.lat === 'function' && typeof loc.lng === 'function') {
        void submitDriveOriginRef.current({
          originText: addr,
          originLat: loc.lat(),
          originLng: loc.lng(),
        })
      } else if (addr && addr.trim().length >= 2) {
        void submitDriveOriginRef.current({ originText: addr })
      }
    })

    return () => {
      listener.remove()
    }
  }, [mapsApi])

  // Sync map layer mode (Park Terrain / Satellite / Road)
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return
    if (layerMode === 'satellite') {
      map.setOptions({ mapTypeId: 'hybrid', styles: null })
    } else if (layerMode === 'road') {
      map.setOptions({ mapTypeId: 'roadmap', styles: null })
    } else {
      map.setOptions({ mapTypeId: 'roadmap', styles: ACTIVE_PARK_TERRAIN_STYLE })
    }
  }, [layerMode, mapReady])

  // Sync origin gold marker
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !mapsApi) return
    if (!driveOrigin) {
      if (originMarkerRef.current) {
        originMarkerRef.current.setMap(null)
        originMarkerRef.current = null
      }
      return
    }
    const icon = toGoogleMapsIcon(mapsApi, buildOriginPinSvg())
    if (!originMarkerRef.current) {
      originMarkerRef.current = new mapsApi.Marker({
        map,
        position: { lat: driveOrigin.lat, lng: driveOrigin.lng },
        title: `Starting point: ${driveOrigin.formattedAddress}`,
        icon,
        zIndex: 950,
      })
    } else {
      originMarkerRef.current.setPosition({ lat: driveOrigin.lat, lng: driveOrigin.lng })
      originMarkerRef.current.setTitle(`Starting point: ${driveOrigin.formattedAddress}`)
      originMarkerRef.current.setIcon(icon)
      originMarkerRef.current.setMap(map)
    }
  }, [driveOrigin, mapsApi, mapReady])

  // Sync live driving Route Polyline (double-stroke forest outer + gold inner highway line)
  useEffect(() => {
    const map = mapInstanceRef.current
    clearRoutePolylines()
    if (!map || !mapsApi || !activeRoute?.encodedPolyline) return

    const path = decodeGooglePolyline(activeRoute.encodedPolyline)
    if (path.length < 2) return

    const casing = new mapsApi.Polyline({
      map,
      path,
      strokeColor: '#163822',
      strokeOpacity: 0.92,
      strokeWeight: 7,
      zIndex: 60,
      clickable: false,
    })
    const highlight = new mapsApi.Polyline({
      map,
      path,
      strokeColor: '#c9a227',
      strokeOpacity: 1,
      strokeWeight: 3.5,
      zIndex: 65,
      clickable: false,
    })
    routeLinesRef.current = [casing, highlight]

    return () => {
      clearRoutePolylines()
    }
  }, [activeRoute, mapsApi, mapReady, clearRoutePolylines])

  // Compute zoom-aware clusters
  const clusteredItems = useMemo<Array<MapClusterItem<NationalMapLocation>>>(() => {
    return clusterMapPoints(filteredLocations, currentZoom)
  }, [filteredLocations, currentZoom])

  // Keep latest selectLocation ref for imperative Google Maps click listeners
  const selectLocationRef = useRef(selectLocation)
  selectLocationRef.current = selectLocation

  // Render & reconcile clustered markers without flicker
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !mapsApi || !mapReady) return

    const existing = markersRef.current
    const nextKeys = new Set<string>()

    // Detect co-located single markers at zoom >= 12 (e.g. Yankee Springs + Chief Noonday)
    const coordCounts = new Map<string, number>()
    const coordSeen = new Map<string, number>()
    if (currentZoom >= 12) {
      for (const item of clusteredItems) {
        if (item.type === 'single') {
          const ck = `${item.point.lat.toFixed(4)},${item.point.lng.toFixed(4)}`
          coordCounts.set(ck, (coordCounts.get(ck) || 0) + 1)
        }
      }
    }

    for (const item of clusteredItems) {
      if (item.type === 'cluster') {
        const key = `cluster:${item.id}`
        nextKeys.add(key)

        const icon = toGoogleMapsIcon(
          mapsApi,
          buildClusterBadgeSvg({
            count: item.count,
            kind: item.kind,
            label: item.label,
          }),
        )

        let marker = existing.get(key)
        if (!marker) {
          marker = new mapsApi.Marker({
            map,
            position: { lat: item.lat, lng: item.lng },
            title: `${item.label} (${item.count} locations — click to expand)`,
            icon,
            zIndex: item.kind === 'recreation' ? 300 : 250,
          })
          existing.set(key, marker)
        } else {
          marker.setPosition({ lat: item.lat, lng: item.lng })
          marker.setIcon(icon)
          marker.setTitle(`${item.label} (${item.count} locations — click to expand)`)
          marker.setMap(map)
        }

        mapsApi.event.clearInstanceListeners(marker)
        marker.addListener('click', () => {
          const spanLat = Math.abs(item.bounds.north - item.bounds.south)
          const spanLng = Math.abs(item.bounds.east - item.bounds.west)
          if (spanLat < 0.025 && spanLng < 0.025) {
            map.panTo({ lat: item.lat, lng: item.lng })
            const z = map.getZoom() ?? 4
            map.setZoom(Math.max(z + 3, 13))
          } else {
            map.fitBounds(item.bounds, { top: 68, right: 56, bottom: 68, left: 56 })
          }
        })
      } else {
        const loc = item.point
        const key = `single:${loc.id}`
        nextKeys.add(key)

        const isSelected = selectedId === loc.id
        const isHovered = hoveredId === loc.id

        let renderLat = loc.lat
        let renderLng = loc.lng
        if (currentZoom >= 12) {
          const ck = `${loc.lat.toFixed(4)},${loc.lng.toFixed(4)}`
          const totalAtCoord = coordCounts.get(ck) || 1
          if (totalAtCoord > 1) {
            const idx = coordSeen.get(ck) || 0
            coordSeen.set(ck, idx + 1)
            const offset = (idx - (totalAtCoord - 1) / 2) * 0.0045
            renderLng = loc.lng + offset
          }
        }

        const pinDesc =
          loc.kind === 'recreation'
            ? buildRecreationPinSvg({
                selected: isSelected,
                hovered: isHovered,
                hasBookable: Boolean(loc.bookingUrl),
                pillText: driveTimesById[loc.id]
                  ? `${driveTimesById[loc.id].estimated ? '~' : ''}${driveTimesById[loc.id].durationText}`
                  : getShortPillName(loc.name),
              })
            : buildDotPinSvg({
                selected: isSelected,
                hovered: isHovered,
                regionColor: getDotPinColor(loc),
                routeLabel: loc.dotMeta?.route || 'DOT',
              })

        const icon = toGoogleMapsIcon(mapsApi, pinDesc)
        const zIndex = isSelected ? 800 : isHovered ? 700 : loc.kind === 'recreation' ? 180 : 120

        let marker = existing.get(key)
        if (!marker) {
          marker = new mapsApi.Marker({
            map,
            position: { lat: renderLat, lng: renderLng },
            title: `${loc.name} — ${loc.regionLabel}`,
            icon,
            zIndex,
          })
          existing.set(key, marker)
        } else {
          marker.setPosition({ lat: renderLat, lng: renderLng })
          marker.setIcon(icon)
          marker.setZIndex(zIndex)
          marker.setTitle(`${loc.name} — ${loc.regionLabel}`)
          marker.setMap(map)
        }

        mapsApi.event.clearInstanceListeners(marker)
        marker.addListener('click', () => {
          selectLocationRef.current(loc, {
            focusMap: true,
            scrollCard: true,
            fitRoute: Boolean(driveOrigin),
          })
        })
      }
    }

    // Remove markers no longer present in this zoom/filter view
    existing.forEach((marker, key) => {
      if (!nextKeys.has(key)) {
        mapsApi.event.clearInstanceListeners(marker)
        marker.setMap(null)
        existing.delete(key)
      }
    })
  }, [clusteredItems, mapsApi, mapReady, selectedId, hoveredId, currentZoom, driveOrigin, driveTimesById])

  // Keep the always-mounted map canvas correctly sized whenever its height changes
  // (mobile split sheet <-> full map, viewport switch, preview open/close).
  const mapIsShort =
    !isDesktopViewport && (mobileSheetExpanded || Boolean(selectedLocation)) && !streetViewOpen
  useEffect(() => {
    if (!mapsApi || !mapReady) return
    const fire = () => {
      if (mapInstanceRef.current) mapsApi.event.trigger(mapInstanceRef.current, 'resize')
    }
    const t1 = window.setTimeout(fire, 60)
    const t2 = window.setTimeout(fire, 360)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [mapIsShort, isDesktopViewport, mapsApi, mapReady, assistantTourMode, streetViewOpen])

  // Escape closes the Filters sheet
  useEffect(() => {
    if (!filtersOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFiltersOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [filtersOpen])

  // Fetch live Weather, Elevation & Street View metadata for selected destination
  useEffect(() => {
    if (!selectedLocation) {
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
      `/api/google-maps/park-intel?lat=${encodeURIComponent(String(selectedLocation.lat))}&lng=${encodeURIComponent(
        String(selectedLocation.lng),
      )}`,
      { headers: { Accept: 'application/json' } },
    )
      .then(async (res) => {
        if (!res.ok) return null
        return (await res.json()) as ParkIntelPayload
      })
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
  }, [selectedLocation])

  // Guided Tour controls
  const startGuidedTour = useCallback(() => {
    if (guidedTourStops.length === 0) return
    setCategory('all')
    setSelectedState('ALL')
    setFilterQuery('')
    setGuidedTourIndex(0)
    const first = guidedTourStops[0]
    if (first) {
      selectLocation(first, { focusMap: true, zoom: 10, scrollCard: true })
    }
  }, [guidedTourStops, selectLocation])

  const stepGuidedTour = useCallback(
    (delta: number) => {
      if (guidedTourStops.length === 0) return
      setGuidedTourIndex((prev) => {
        const base = prev === null ? 0 : prev
        const nextIdx = (base + delta + guidedTourStops.length) % guidedTourStops.length
        const stop = guidedTourStops[nextIdx]
        if (stop) {
          selectLocation(stop, { focusMap: true, zoom: 10, scrollCard: true })
        }
        return nextIdx
      })
    },
    [guidedTourStops, selectLocation],
  )

  const stopGuidedTour = useCallback(() => {
    setGuidedTourIndex(null)
  }, [])

  // Handle AssistantPanel AI Chat Tour events (assistant-tour-start / focus / end)
  useEffect(() => {
    const clearTourTimers = () => {
      for (const t of tourTimersRef.current) {
        window.clearTimeout(t)
      }
      tourTimersRef.current = []
    }

    const onStart = () => {
      clearTourTimers()
      setAssistantTourMode(true)
      setGuidedTourIndex(null)
      setStreetViewOpen(false)
      const t = window.setTimeout(() => {
        if (mapInstanceRef.current && mapsApi) {
          mapsApi.event.trigger(mapInstanceRef.current, 'resize')
        }
      }, 450)
      tourTimersRef.current.push(t)
    }

    const onEnd = () => {
      clearTourTimers()
      setAssistantTourMode(false)
      const t = window.setTimeout(() => {
        if (mapInstanceRef.current && mapsApi) {
          mapsApi.event.trigger(mapInstanceRef.current, 'resize')
          fitContinentalUsa(mapInstanceRef.current)
        }
      }, 450)
      tourTimersRef.current.push(t)
    }

    const onFocus = (event: Event) => {
      const detail = (event as CustomEvent<{ lat?: number; lng?: number; slug?: string; changingState?: boolean }>)
        .detail
      if (!detail) return
      clearTourTimers()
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

      const map = mapInstanceRef.current
      const targetLat = detail.lat ?? matched?.lat
      const targetLng = detail.lng ?? matched?.lng

      if (map && typeof targetLat === 'number' && typeof targetLng === 'number') {
        if (detail.changingState) {
          map.setZoom(5)
          map.panTo({ lat: 39.2, lng: -94.0 })
          const t1 = window.setTimeout(() => {
            map.panTo({ lat: targetLat, lng: targetLng })
            map.setZoom(10)
            if (matched) setSelectedId(matched.id)
          }, 900)
          tourTimersRef.current.push(t1)
        } else {
          map.panTo({ lat: targetLat, lng: targetLng })
          map.setZoom(10)
          if (matched) setSelectedId(matched.id)
        }
      } else if (matched) {
        setSelectedId(matched.id)
      }
    }

    window.addEventListener('assistant-tour-start', onStart)
    window.addEventListener('assistant-tour-end', onEnd)
    window.addEventListener('assistant-tour-focus', onFocus)

    return () => {
      clearTourTimers()
      window.removeEventListener('assistant-tour-start', onStart)
      window.removeEventListener('assistant-tour-end', onEnd)
      window.removeEventListener('assistant-tour-focus', onFocus)
    }
  }, [mapsApi, fitContinentalUsa])

  // Category switch handler: automatically clear state filter if chosen category has 0 matches in that state,
  // and close the inspector if the selected destination is filtered out.
  const handleCategoryChange = useCallback(
    (nextCat: NationalMapCategory) => {
      setCategory(nextCat)
      if (selectedState !== 'ALL') {
        const hasMatchInState = NATIONAL_MAP_LOCATIONS.some(
          (loc) => loc.stateCode === selectedState && matchesNationalMapCategory(loc, nextCat),
        )
        if (!hasMatchInState) {
          setSelectedState('ALL')
        }
      }
      if (selectedLocation && !matchesNationalMapCategory(selectedLocation, nextCat)) {
        setSelectedId(null)
        setStreetViewOpen(false)
        setActiveRoute(null)
        clearRoutePolylines()
      }
    },
    [selectedState, selectedLocation, clearRoutePolylines],
  )

  const handleStateChange = useCallback(
    (code: string) => {
      setSelectedState(code)
      if (code !== 'ALL' && selectedLocation && selectedLocation.stateCode !== code) {
        setSelectedId(null)
        setStreetViewOpen(false)
        setActiveRoute(null)
        clearRoutePolylines()
      }
      if (!mapInstanceRef.current || !mapsApi) return
      if (code === 'ALL') {
        fitContinentalUsa(mapInstanceRef.current)
        return
      }
      const inState = NATIONAL_MAP_LOCATIONS.filter(
        (loc) => loc.stateCode === code && matchesNationalMapCategory(loc, category),
      )
      const fallbackInState =
        inState.length > 0 ? inState : NATIONAL_MAP_LOCATIONS.filter((loc) => loc.stateCode === code)
      if (inState.length === 0 && fallbackInState.length > 0) {
        setCategory('all')
      }
      if (fallbackInState.length === 1) {
        mapInstanceRef.current.panTo({ lat: fallbackInState[0].lat, lng: fallbackInState[0].lng })
        mapInstanceRef.current.setZoom(10)
      } else if (fallbackInState.length > 1) {
        const bounds = new mapsApi.LatLngBounds()
        for (const loc of fallbackInState) {
          bounds.extend({ lat: loc.lat, lng: loc.lng })
        }
        mapInstanceRef.current.fitBounds(bounds, { top: 64, right: 56, bottom: 64, left: 56 })
      }
    },
    [category, clearRoutePolylines, fitContinentalUsa, mapsApi, selectedLocation],
  )

  const handleResetUsa = useCallback(() => {
    setStreetViewOpen(false)
    setGuidedTourIndex(null)
    setSelectedId(null)
    setCategory('all')
    setSelectedState('ALL')
    setFilterQuery('')
    setActiveRoute(null)
    clearRoutePolylines()
    fitContinentalUsa(mapInstanceRef.current)
  }, [clearRoutePolylines, fitContinentalUsa])

  const renderInspectorContent = (loc: NationalMapLocation) => {
    const isRec = loc.kind === 'recreation'
    const directionsUrl = getGoogleDirectionsUrl(
      loc.lat,
      loc.lng,
      loc.name,
      driveOrigin?.formattedAddress,
    )
    const dotColor = getDotPinColor(loc)

    return (
      <div data-ba-explorer-inspector="1" className="flex min-h-0 flex-1 flex-col">
        {/* Inspector Header (pinned) */}
        <div className="flex shrink-0 items-start justify-between gap-2.5 border-b border-[#e5eae7] bg-white px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-block rounded-[4px] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.07em] ${
                  isRec
                    ? 'bg-[#eef5f0] text-[#163822]'
                    : 'bg-[#edf4fc] text-[#1b4d7e]'
                }`}
              >
                {loc.regionLabel}
              </span>
            </div>
            <h3 className="mt-1 text-[15.5px] font-bold leading-snug text-[#162b1d]">
              {loc.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedId(null)
              setStreetViewOpen(false)
              setActiveRoute(null)
              clearRoutePolylines()
            }}
            aria-label="Close location details"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[#d6dfd9] bg-white text-[#34443a] transition-colors hover:border-[#163822] hover:bg-[#f4f7f5] hover:text-[#163822] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Inspector Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3">
          {/* Interactive Multi-Photo Slideshow (Recreation) or Corridor Photo Card (DOT) */}
          {isRec ? (
            <ModalPhotoSlideshow
              slides={loc.gallery}
              title={loc.name}
              aspectClassName="aspect-[16/8.5]"
              roundedClassName="rounded-[7px]"
              showThumbnails={loc.gallery.length > 1}
            />
          ) : (
            <div className="flex items-center gap-3 rounded-[7px] border border-[#d8e5f3] bg-[#f4f8fc] p-3">
              <div
                style={{ backgroundColor: dotColor }}
                className="flex h-12 w-16 shrink-0 flex-col items-center justify-center rounded-[6px] text-white shadow-sm"
              >
                <span className="text-[12px] font-extrabold leading-none tracking-tight">
                  {loc.dotMeta?.route || 'DOT'}
                </span>
                <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-wider text-white/85">
                  {loc.dotMeta?.direction || loc.stateCode}
                </span>
              </div>
              <div className="min-w-0 text-[12.5px] leading-snug text-[#27394c]">
                <p className="font-semibold text-[#162b1d]">
                  {loc.dotMeta?.location || loc.dotMeta?.route}
                </p>
                <p className="mt-0.5 text-[#4b5f73]">
                  {loc.dotMeta?.city}, {loc.stateCode}
                  {loc.dotMeta?.region ? ` · Region ${loc.dotMeta.region}` : ''}
                </p>
              </div>
            </div>
          )}

          {/* Live Weather & Elevation Strip */}
          {intelLoading ? (
            <div
              aria-live="polite"
              className="flex items-center gap-2 rounded-[6px] border border-[#dce4df] bg-[#f4f7f5] px-3 py-1.5 text-[12px] text-[#4a5a50]"
            >
              <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#163822]/25 border-t-[#163822]" />
              Loading live weather &amp; elevation...
            </div>
          ) : parkIntel && (parkIntel.weather || parkIntel.elevationFt !== null) ? (
            <div
              data-ba-park-intel-strip="1"
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-[6px] border border-[#dce4df] bg-[#f4f7f5] px-3 py-1.5 text-[12px] font-medium text-[#1c2b21]"
            >
              {parkIntel.weather ? (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <svg className="h-4 w-4 shrink-0 text-[#c9a227]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                  <strong className="font-bold text-[#162b1d]">{Math.round(parkIntel.weather.tempF)}&deg;F</strong>
                  <span>&middot; {parkIntel.weather.condition}</span>
                  {typeof parkIntel.weather.windMph === 'number' ? (
                    <span className="text-[#4a5a50]">&middot; Wind {Math.round(parkIntel.weather.windMph)} mph</span>
                  ) : null}
                </span>
              ) : null}
              {typeof parkIntel.elevationFt === 'number' ? (
                <span className="inline-flex items-center gap-1 tabular-nums text-[#304538]">
                  <svg className="h-3.5 w-3.5 shrink-0 text-[#163822]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 19l6.5-11 4.5 7 3-4.5L21 19H3z" />
                  </svg>
                  {parkIntel.elevationFt.toLocaleString()} ft elev.
                </span>
              ) : null}
            </div>
          ) : null}

          {/* Drive Time Badge (when user origin is active) */}
          {driveOrigin && (selectedDriveTime || routeLoading) ? (
            <div
              data-ba-drive-time-badge="1"
              className="flex items-center justify-between gap-2 rounded-[6px] border border-[#c9a227]/60 bg-[#fef9e7] px-3 py-1.5 text-[12px] font-semibold text-[#5c4503]"
            >
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <svg className="h-4 w-4 shrink-0 text-[#9c780d]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1" />
                </svg>
                {selectedDriveTime ? (
                  <>
                    {selectedDriveTime.estimated ? '~' : ''}
                    {selectedDriveTime.durationText} &middot; {selectedDriveTime.distanceText} from{' '}
                    {formatShortOrigin(driveOrigin.formattedAddress)}
                  </>
                ) : (
                  'Calculating live route...'
                )}
              </span>
              {activeRoute?.viewport ? (
                <button
                  type="button"
                  onClick={() => {
                    if (mapInstanceRef.current && activeRoute.viewport) {
                      mapInstanceRef.current.fitBounds(activeRoute.viewport, {
                        top: 64,
                        right: 52,
                        bottom: 84,
                        left: 52,
                      })
                    }
                  }}
                  className="shrink-0 cursor-pointer rounded-[4px] bg-[#163822] px-2 py-0.5 text-[10.5px] font-semibold text-white hover:bg-[#0f2918]"
                >
                  Fit Route
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Description & Highlights */}
          <p className="text-[12.5px] leading-[1.5] text-[#3a4840]">{loc.excerpt}</p>

          {loc.highlights.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {loc.highlights.slice(0, 4).map((h) => (
                <span
                  key={h}
                  className="rounded-[4px] border border-[#dce4df] bg-[#f8faf9] px-2 py-0.5 text-[10.5px] font-semibold text-[#2a3b31]"
                >
                  {h}
                </span>
              ))}
            </div>
          ) : null}

          {/* 360° Street View Trigger (shown when verified available by Google Street View Metadata API) */}
          {parkIntel?.streetView?.available && mapsApi ? (
            <button
              type="button"
              data-ba-street-view-btn="1"
              onClick={() => setStreetViewOpen(true)}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-[#163822]/25 bg-[#eef5f0] px-3 py-1.5 text-[12px] font-bold text-[#163822] transition-colors hover:border-[#163822] hover:bg-[#163822] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
            >
              <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <ellipse cx="12" cy="12" rx="9" ry="3.8" />
                <path d="M12 3a12 12 0 0 1 0 18M12 3a12 12 0 0 0 0 18" />
              </svg>
              Open 360&deg; Street View
            </button>
          ) : null}
        </div>

        {/* Pinned Action Footer (always visible without scrolling!) */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[#e5eae7] bg-[#fbfcfb] px-3.5 py-2.5">
          {loc.bookingUrl ? (
            <a
              href={loc.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-ba-explorer-book-btn="1"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[5px] bg-[#163822] px-3.5 py-2 text-[12.5px] font-bold uppercase tracking-[0.06em] text-white shadow-sm transition-colors hover:bg-[#0f2918] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-2"
            >
              <ModalBookingLabel href={loc.bookingUrl} fallback="Book Now" variant="book-now" />
              <ActionSymbol href={loc.bookingUrl} className="h-4 w-4 shrink-0" />
            </a>
          ) : null}

          <Link
            href={loc.href}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[5px] border px-3 py-2 text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] ${
              loc.bookingUrl
                ? 'border-[#cfd9d2] bg-white text-[#163822] hover:border-[#163822] hover:bg-[#f4f7f5]'
                : 'flex-1 border-[#163822] bg-[#163822] text-white hover:bg-[#0f2918]'
            }`}
          >
            <span>{isRec ? 'Explore' : 'View Contract'}</span>
            <ActionSymbol href={loc.href} className="h-3.5 w-3.5 shrink-0" />
          </Link>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[5px] border border-[#cfd9d2] bg-white px-2.5 py-2 text-[12px] font-semibold text-[#23352a] transition-colors hover:border-[#163822] hover:bg-[#f4f7f5] hover:text-[#163822] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
          >
            <span>Directions</span>
            <ActionSymbol href={directionsUrl} directExternal className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>
      </div>
    )
  }

  const filtersAreActive =
    category !== 'all' ||
    selectedState !== 'ALL' ||
    filterQuery.length > 0 ||
    layerMode !== 'terrain' ||
    Boolean(driveOrigin) ||
    Boolean(selectedId)
  const showPlaceList = isDesktopViewport || (mobileSheetExpanded && !selectedLocation)
  const showMobilePeek = !isDesktopViewport && !mobileSheetExpanded && !selectedLocation
  const showMobileInspector = !isDesktopViewport && Boolean(selectedLocation) && !streetViewOpen
  const mobileMapClass = streetViewOpen ? 'h-[70vh]' : mapIsShort ? 'h-[280px]' : 'h-[460px]'

  const nudgeZoom = (delta: number) => {
    const map = mapInstanceRef.current
    if (!map) return
    const z = map.getZoom()
    if (typeof z !== 'number') return
    map.setZoom(Math.max(3, Math.min(18, z + delta)))
  }

  const pillOff =
    'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-[#dddddd] bg-white px-3.5 text-[13px] font-medium text-[#222222] transition-colors hover:border-[#222222]'
  const pillOn =
    'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border-[1.5px] border-[#222222] bg-[#f7f7f7] px-3.5 text-[13px] font-semibold text-[#222222]'

  return (
    <div
      data-ba-national-explorer="1"
      className={`relative flex w-full flex-col bg-white text-[#222222] ${
        assistantTourMode ? 'h-screen' : ''
      }`}
    >
      <header className="border-b border-[#ebebeb] bg-white px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#222222]"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search parks, lakes, cities..."
              aria-label="Search parks, lakes, and cities"
              className="h-12 w-full rounded-full border border-[#dddddd] bg-white pl-11 pr-10 text-[16px] text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.06)] placeholder:text-[#717171] focus:border-[#222222] focus:outline-none sm:text-[14px]"
            />
            {filterQuery ? (
              <button
                type="button"
                onClick={() => setFilterQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#222222] hover:bg-[#f2f2f2]"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            ) : null}
          </div>

          <div
            role="search"
            aria-label="Calculate driving time from your starting location"
            className="flex min-w-0 flex-1 items-center gap-1 rounded-full border border-[#dddddd] bg-white py-1 pl-4 pr-1 shadow-[0_1px_2px_rgba(0,0,0,0.06)] lg:max-w-[480px]"
          >
            <span className="shrink-0 text-[12px] font-semibold text-[#717171]">Drive time</span>
            <input
              ref={autocompleteInputRef}
              type="text"
              value={originInput}
              onChange={(e) => setOriginInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void submitDriveOrigin({ originText: originInput })
                }
              }}
              placeholder="City or ZIP"
              aria-label="Enter your starting city or ZIP code"
              className="h-10 min-w-0 flex-1 bg-transparent text-[16px] text-[#222222] placeholder:text-[#717171] focus:outline-none sm:text-[14px]"
            />
            <button
              type="button"
              disabled={geoLoading || driveLoading}
              onClick={handleNearMe}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-[12px] font-semibold text-[#222222] hover:bg-[#f2f2f2] disabled:opacity-50"
            >
              {geoLoading ? 'Locating' : 'Near Me'}
            </button>
            <button
              type="button"
              disabled={driveLoading}
              onClick={() => void submitDriveOrigin({ originText: originInput })}
              aria-label="Calculate drive times"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#163822] text-white hover:bg-[#0f2918] disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen(true)}
              className={pillOff}
            >
              <svg className="mr-1.5 h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              Filters
            </button>
            {guidedTourIndex === null ? (
              <button
                type="button"
                data-ba-guided-tour-btn="1"
                onClick={startGuidedTour}
                className={pillOff}
              >
                Guided Tour
              </button>
            ) : (
              <button type="button" onClick={stopGuidedTour} className={pillOn}>
                Stop Tour
              </button>
            )}
            {filtersAreActive ? (
              <button type="button" onClick={handleResetUsa} className={pillOff}>
                Reset
              </button>
            ) : null}
            {driveOrigin ? (
              <button type="button" onClick={clearDriveOrigin} className={pillOff}>
                Clear drive
              </button>
            ) : null}
          </div>
        </div>

        {driveError ? (
          <p role="alert" className="mt-2 text-[13px] font-medium text-[#9b2c2c]">
            {driveError}
          </p>
        ) : driveOrigin ? (
          <p className="mt-2 text-[12.5px] text-[#717171]">
            Sorted nearest to {formatShortOrigin(driveOrigin.formattedAddress)}. Select a place to draw the driving route.
          </p>
        ) : null}

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Location categories and states">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(tab.id)}
                className={active ? pillOn : pillOff}
              >
                {tab.label}
              </button>
            )
          })}
          <button
            type="button"
            aria-pressed={selectedState === 'ALL'}
            onClick={() => handleStateChange('ALL')}
            className={selectedState === 'ALL' ? pillOn : pillOff}
          >
            All states
          </button>
          {statesList.map((st) => {
            const active = selectedState === st.code
            return (
              <button
                key={st.code}
                type="button"
                aria-pressed={active}
                title={st.name}
                onClick={() => handleStateChange(st.code)}
                className={active ? pillOn : pillOff}
              >
                {st.code}
              </button>
            )
          })}
        </div>
      </header>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 sm:items-center" role="presentation">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 cursor-pointer"
            onClick={() => setFiltersOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Filters"
            className="relative z-[1] max-h-[86vh] w-full max-w-[440px] overflow-y-auto rounded-t-[20px] bg-white p-5 shadow-[0_16px_50px_rgba(0,0,0,0.2)] sm:rounded-[20px]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-[#222222]">Filters</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-[#f2f2f2]"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <p className="mb-2 text-[13px] font-semibold text-[#222222]">Category</p>
            <div className="mb-4 space-y-1">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={category === tab.id}
                  onClick={() => handleCategoryChange(tab.id)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2 py-2 text-left text-[14px] text-[#222222] hover:bg-[#f7f7f7]"
                >
                  <span>{tab.label}</span>
                  <span className={`h-4 w-4 rounded-full border ${category === tab.id ? 'border-[#222222] bg-[#222222]' : 'border-[#cccccc]'}`} />
                </button>
              ))}
            </div>
            <p className="mb-2 text-[13px] font-semibold text-[#222222]">State</p>
            <div className="mb-4 max-h-[180px] space-y-1 overflow-y-auto">
              <button
                type="button"
                aria-pressed={selectedState === 'ALL'}
                onClick={() => handleStateChange('ALL')}
                className="flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2 py-2 text-left text-[14px] hover:bg-[#f7f7f7]"
              >
                <span>All states</span>
                <span className={`h-4 w-4 rounded-[4px] border ${selectedState === 'ALL' ? 'border-[#222222] bg-[#222222]' : 'border-[#cccccc]'}`} />
              </button>
              {statesList.map((st) => (
                <button
                  key={st.code}
                  type="button"
                  aria-pressed={selectedState === st.code}
                  onClick={() => handleStateChange(st.code)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2 py-2 text-left text-[14px] hover:bg-[#f7f7f7]"
                >
                  <span>{st.name}</span>
                  <span className={`h-4 w-4 rounded-[4px] border ${selectedState === st.code ? 'border-[#222222] bg-[#222222]' : 'border-[#cccccc]'}`} />
                </button>
              ))}
            </div>
            <p className="mb-2 text-[13px] font-semibold text-[#222222]">Map layer</p>
            <div className="mb-5 space-y-1" role="radiogroup" aria-label="Map layer">
              {(
                [
                  { id: 'terrain', label: 'Map' },
                  { id: 'satellite', label: 'Satellite' },
                  { id: 'road', label: 'Road' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={layerMode === opt.id}
                  onClick={() => setLayerMode(opt.id)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2 py-2 text-left text-[14px] hover:bg-[#f7f7f7]"
                >
                  <span>{opt.label}</span>
                  <span className={`h-4 w-4 rounded-full border ${layerMode === opt.id ? 'border-[#222222] bg-[#222222]' : 'border-[#cccccc]'}`} />
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  handleResetUsa()
                  setLayerMode('terrain')
                  clearDriveOrigin()
                  setFiltersOpen(false)
                }}
                className="cursor-pointer text-[14px] font-semibold text-[#222222] underline"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="inline-flex h-11 cursor-pointer items-center rounded-full bg-[#222222] px-5 text-[14px] font-semibold text-white"
              >
                Show {filteredLocations.length} places
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className={`grid min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] ${
          assistantTourMode ? 'min-h-0 flex-1' : 'lg:h-[720px]'
        }`}
      >
        <aside
          aria-label="Places"
          className="relative z-[22] order-2 flex min-h-0 flex-col bg-white max-lg:-mt-4 max-lg:rounded-t-[24px] max-lg:border-t max-lg:border-black/[0.08] max-lg:shadow-[0_-6px_24px_rgba(0,0,0,0.08)] lg:order-1 lg:border-r lg:border-[#ebebeb]"
        >
          <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[#d0d0d0] lg:hidden" />

          {showMobilePeek ? (
            <button
              type="button"
              onClick={() => setMobileSheetExpanded(true)}
              className="w-full cursor-pointer px-4 py-3 text-center text-[14px] font-semibold text-[#222222] lg:hidden"
            >
              {filteredLocations.length} places within map area · Show list
            </button>
          ) : null}

          {showMobileInspector && selectedLocation ? (
            <div className="max-h-[54vh] overflow-y-auto lg:hidden">{renderInspectorContent(selectedLocation)}</div>
          ) : null}

          {showPlaceList ? (
            <>
              <div className="px-4 pb-1 pt-3 text-[15px] font-semibold text-[#222222] lg:pt-4">
                {filteredLocations.length} {filteredLocations.length === 1 ? 'place' : 'places'} across {filteredStateCount}{' '}
                {filteredStateCount === 1 ? 'state' : 'states'}
              </div>
              <div ref={sidebarListRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 max-lg:max-h-[52vh]">
                {filteredLocations.length === 0 ? (
                  <div className="px-2 py-10 text-center">
                    <p className="text-[14px] font-semibold text-[#222222]">No places match those filters.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory('all')
                        setSelectedState('ALL')
                        setFilterQuery('')
                      }}
                      className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-full bg-[#222222] px-4 text-[13px] font-semibold text-white"
                    >
                      Show all places
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    {filteredLocations.map((loc) => {
                      const isSelected = selectedId === loc.id
                      const dt = driveTimesById[loc.id]
                      const badge = dt
                        ? `${dt.estimated ? '~' : ''}${dt.durationText}`
                        : loc.kind === 'dot'
                          ? loc.dotMeta?.route || 'DOT'
                          : loc.regionLabel
                      return (
                        <div
                          key={loc.id}
                          ref={(el) => {
                            if (el) cardRefs.current.set(loc.id, el)
                            else cardRefs.current.delete(loc.id)
                          }}
                          data-ba-explorer-card={loc.id}
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            selectLocation(loc, {
                              focusMap: true,
                              fitRoute: Boolean(driveOrigin),
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              selectLocation(loc, {
                                focusMap: true,
                                fitRoute: Boolean(driveOrigin),
                              })
                            }
                          }}
                          onMouseEnter={() => setHoveredId(loc.id)}
                          onMouseLeave={() => setHoveredId((prev) => (prev === loc.id ? null : prev))}
                          className={`cursor-pointer text-left ${isSelected ? 'opacity-100' : ''}`}
                        >
                          <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[#f3f2ee]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={loc.image} alt="" className="h-full w-full object-cover" />
                            <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-[#222222] shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
                              {badge}
                            </span>
                          </div>
                          <div className="px-0.5 pt-2">
                            <div className="truncate text-[15px] font-semibold text-[#222222]">{loc.name}</div>
                            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[#717171]">
                              {loc.excerpt || loc.highlights.slice(0, 2).join(' · ')}
                            </p>
                            {loc.bookingUrl ? (
                              <a
                                href={loc.bookingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-ba-explorer-book-btn="1"
                                onClick={(e) => e.stopPropagation()}
                                className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-[#222222] underline"
                              >
                                <ModalBookingLabel href={loc.bookingUrl} fallback="Book" variant="book" />
                              </a>
                            ) : null}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
              {!isDesktopViewport ? (
                <div className="pointer-events-none sticky bottom-3 flex justify-center pb-3 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setMobileSheetExpanded(false)}
                    className="pointer-events-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#222222] px-4 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,0.22)]"
                  >
                    Map
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
        </aside>

        <div className="relative order-1 min-h-[280px] lg:order-2 lg:min-h-0">
          <div className={`relative w-full overflow-hidden bg-[#f3f2ee] lg:absolute lg:inset-3 lg:h-auto lg:rounded-[16px] ${mobileMapClass}`}>
            <div ref={mapContainerRef} data-ba-gmaps-canvas="1" className="absolute inset-0" />

            {!mapReady && !mapLoadError ? (
              <div aria-live="polite" className="absolute inset-0 z-10 flex items-center justify-center bg-[#f3f2ee] text-[13px] font-medium text-[#717171]">
                Loading map…
              </div>
            ) : null}
            {mapLoadError ? (
              <div className="absolute inset-x-3 top-3 z-10 rounded-[12px] bg-white px-3 py-2 text-[13px] text-[#222222] shadow-sm">
                {mapLoadError}
              </div>
            ) : null}

            {guidedTourIndex !== null && guidedTourStops[guidedTourIndex] ? (
              <div
                data-ba-guided-tour-bar="1"
                className="absolute left-3 right-16 top-3 z-[24] flex flex-wrap items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[#222222] shadow-[0_4px_16px_rgba(0,0,0,0.14)]"
              >
                <span className="text-[12px] font-semibold tabular-nums">
                  {guidedTourIndex + 1}/{guidedTourStops.length}
                </span>
                <span className="max-w-[160px] truncate text-[12px]">{guidedTourStops[guidedTourIndex].name}</span>
                <button type="button" onClick={() => stepGuidedTour(-1)} className="cursor-pointer rounded-full px-2 py-1 text-[12px] font-semibold hover:bg-[#f2f2f2]">
                  Prev
                </button>
                <button type="button" onClick={() => stepGuidedTour(1)} className="cursor-pointer rounded-full bg-[#222222] px-2.5 py-1 text-[12px] font-semibold text-white">
                  Next
                </button>
                <button type="button" onClick={stopGuidedTour} className="cursor-pointer rounded-full px-2 py-1 text-[12px] font-semibold hover:bg-[#f2f2f2]">
                  Stop
                </button>
              </div>
            ) : null}

            {!streetViewOpen ? (
              <>
                <div
                  role="group"
                  aria-label="Map style"
                  className={`absolute left-3 z-[20] inline-flex items-center rounded-full bg-white p-1 shadow-[0_2px_8px_rgba(0,0,0,0.14)] ${
                    guidedTourIndex !== null ? 'top-16' : 'top-3'
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={layerMode === 'terrain'}
                    onClick={() => setLayerMode('terrain')}
                    className={`h-8 cursor-pointer rounded-full px-3 text-[12.5px] font-semibold ${
                      layerMode !== 'satellite' ? 'bg-[#222222] text-white' : 'text-[#222222] hover:bg-[#f2f2f2]'
                    }`}
                  >
                    Map
                  </button>
                  <button
                    type="button"
                    aria-pressed={layerMode === 'satellite'}
                    onClick={() => setLayerMode('satellite')}
                    className={`h-8 cursor-pointer rounded-full px-3 text-[12.5px] font-semibold ${
                      layerMode === 'satellite' ? 'bg-[#222222] text-white' : 'text-[#222222] hover:bg-[#f2f2f2]'
                    }`}
                  >
                    Satellite
                  </button>
                </div>
                <div className="absolute right-3 top-3 z-[20] flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={handleResetUsa}
                    aria-label="Reset map"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-[#222222] shadow-[0_2px_8px_rgba(0,0,0,0.14)] hover:bg-[#f7f7f7]"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" />
                    </svg>
                  </button>
                  <div className="flex flex-col divide-y divide-[#ebebeb] overflow-hidden rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.14)]">
                    <button type="button" onClick={() => nudgeZoom(1)} aria-label="Zoom in" className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#222222] hover:bg-[#f7f7f7]">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                      </svg>
                    </button>
                    <button type="button" onClick={() => nudgeZoom(-1)} aria-label="Zoom out" className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#222222] hover:bg-[#f7f7f7]">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" d="M5 12h14" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            ) : null}

            {isDesktopViewport && selectedLocation && !streetViewOpen ? (
              <div className="absolute bottom-8 left-4 z-[25] flex max-h-[calc(100%-120px)] w-[340px] max-w-[calc(100%-32px)] flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
                {renderInspectorContent(selectedLocation)}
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
                  subtitle={selectedLocation.regionLabel}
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
