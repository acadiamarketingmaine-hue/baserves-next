'use client'

/**
 * v2 rest-area map for /services/utah-dot and /services/iowa-dot. Same rules as
 * the home map: one search field, one chip row, fitted map, one pin style, a
 * small pin card inside the map, the full view in the list column, list in the
 * page flow, phone filters in a sheet.
 */

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { RestArea } from '@/data/utah-rest-areas'
import { NATIONAL_MAP_LOCATIONS, getGoogleDirectionsUrl } from '@/lib/national-map-catalog'
import type { GoogleMap, GoogleMapOptions, GoogleMapsApi } from '@/lib/google-maps-loader'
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

const REGIONS: Record<number, { label: string; short: string; color: string }> = {
  1: { label: 'Region 1 · North', short: 'North', color: '#1565C0' },
  2: { label: 'Region 2 · Central', short: 'Central', color: '#E65100' },
  3: { label: 'Region 3 · South', short: 'South', color: '#2E7D32' },
}

const PREVIEW_ROWS = 6
const MAX_FIT_ZOOM = 13

interface Item {
  id: string
  ra: RestArea
  name: string
  shortName: string
  where: string
  dirShort: string
}

interface ParkIntelPayload {
  weather: { tempF: number; condition: string; windMph: number | null } | null
  elevationFt: number | null
  streetView: { available: boolean; panoId: string | null; lat: number | null; lng: number | null }
}

interface DriveTimeEstimate {
  id: string
  durationMinutes: number
  durationText: string
  distanceMiles: number
  distanceText: string
  estimated: boolean
}

interface DriveOrigin {
  lat: number
  lng: number
  formattedAddress: string
}

function dirShort(direction: string): string {
  const d = direction.trim().toLowerCase()
  if (d === 'northbound') return 'NB'
  if (d === 'southbound') return 'SB'
  if (d === 'eastbound') return 'EB'
  if (d === 'westbound') return 'WB'
  if (d === 'both') return 'EB/WB'
  return direction.trim()
}

function shortOf(name: string): string {
  if (name === 'Bear Lake Overlook') return 'Bear Lk Overlook'
  if (name === 'Crescent Junction') return 'Crescent Jct'
  const m = name.match(/^(.*?)\s+(North|South|East|West)bound$/i)
  if (m) {
    const withDir = `${m[1]} ${m[2][0].toUpperCase()}B`
    if (withDir.length <= 16) return withDir
    return m[1].length <= 16 ? m[1] : m[1].split(' ')[0]
  }
  if (name.length <= 16) return name
  let out = ''
  for (const w of name.split(/\s+/)) {
    const next = out ? `${out} ${w}` : w
    if (next.length > 16) break
    out = next
  }
  return out || name.slice(0, 16)
}

function formatShortOrigin(address: string): string {
  const cleaned = address.replace(/,\s*USA$/i, '').trim()
  if (cleaned.length <= 28) return cleaned
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean)
  if (parts.length >= 2 && `${parts[0]}, ${parts[1]}`.length <= 32) return `${parts[0]}, ${parts[1]}`
  return parts[0] || cleaned
}

function routeRank(route: string): [number, number] {
  const u = route.toUpperCase()
  const prefix = u.startsWith('I-') ? 0 : u.startsWith('US-') ? 1 : 2
  const n = parseInt((u.match(/(\d+)/) || ['', '9999'])[1], 10)
  return [prefix, n]
}

export interface RestAreaExplorerProps {
  restAreas: RestArea[]
  showRegionColors: boolean
  googleMaps: GoogleMapsApi
  stateCode?: string
}

export default function RestAreaExplorer({ restAreas, showRegionColors, googleMaps }: RestAreaExplorerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const mapsApi = googleMaps
  const [map, setMap] = useState<GoogleMap | null>(null)
  const [region, setRegion] = useState<number | 'all'>('all')
  const [route, setRoute] = useState<string>('all')
  const [inputText, setInputText] = useState('')
  const [layerMode, setLayerMode] = useState<'terrain' | 'satellite' | 'road'>('terrain')
  const [zoom, setZoom] = useState(6)
  const [view, setView] = useState({ w: 0, h: 0 })
  const [moved, setMoved] = useState(false)
  const [fontsTick, setFontsTick] = useState(0)
  const [cameraTick, setCameraTick] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panel, setPanel] = useState<'card' | 'detail' | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [streetViewOpen, setStreetViewOpen] = useState(false)
  const [intel, setIntel] = useState<ParkIntelPayload | null>(null)
  const [intelLoading, setIntelLoading] = useState(false)
  const intelCache = useRef<Map<string, ParkIntelPayload>>(new Map())
  const [driveOrigin, setDriveOrigin] = useState<DriveOrigin | null>(null)
  const [driveTimes, setDriveTimes] = useState<Record<string, DriveTimeEstimate>>({})
  const [driveLoading, setDriveLoading] = useState(false)
  const [driveError, setDriveError] = useState<string | null>(null)
  const [isDesktop, setIsDesktop] = useState(true)
  const [touch, setTouch] = useState(false)
  const [roomyBar, setRoomyBar] = useState(true)
  const [headerH, setHeaderH] = useState(110)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [routeMenuOpen, setRouteMenuOpen] = useState(false)
  const [layersOpen, setLayersOpen] = useState(false)
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [activeSuggest, setActiveSuggest] = useState(-1)
  const [showAll, setShowAll] = useState(false)
  const [cardSize, setCardSize] = useState({ w: 300, h: 200 })
  const [isFullscreen, setIsFullscreen] = useState(false)

  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapBoxRef = useRef<HTMLDivElement | null>(null)
  const mapColRef = useRef<HTMLDivElement | null>(null)
  const listTopRef = useRef<HTMLDivElement | null>(null)
  const searchWrapRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const routeWrapRef = useRef<HTMLDivElement | null>(null)
  const layersWrapRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const cardHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const detailHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const lastPinElRef = useRef<HTMLElement | null>(null)
  const fittedRef = useRef<{ zoom: number; x: number; y: number } | null>(null)
  const driveSeq = useRef(0)
  const cameraRaf = useRef<number | null>(null)

  const metrics = useMemo(() => makePinMetrics(touch), [touch])

  useEffect(() => {
    const qs = ['(min-width: 1024px)', '(pointer: coarse)', '(max-width: 767px)', '(min-width: 640px)'].map((q) => window.matchMedia(q))
    const sync = () => {
      setIsDesktop(qs[0].matches)
      setTouch(qs[1].matches || qs[2].matches)
      setRoomyBar(qs[3].matches)
    }
    sync()
    for (const q of qs) q.addEventListener('change', sync)
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement) && document.fullscreenElement === mapColRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      for (const q of qs) q.removeEventListener('change', sync)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [])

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

  useEffect(() => {
    if (!document.fonts?.ready) return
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

  // ------------------------------------------------------------ data
  const items = useMemo<Item[]>(
    () =>
      restAreas.map((ra) => {
        const cat = NATIONAL_MAP_LOCATIONS.find((l) => l.kind === 'dot' && Math.abs(l.lat - ra.lat) < 1e-6 && Math.abs(l.lng - ra.lng) < 1e-6)
        const st = cat?.stateCode ?? (showRegionColors ? 'UT' : 'IA')
        return {
          id: cat?.id ?? `${ra.name}-${ra.direction}-${ra.lat}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          ra,
          name: `${ra.name} Rest Area`,
          shortName: cat?.shortName ?? shortOf(ra.name),
          where: `${ra.city}, ${st} · ${ra.route}`,
          dirShort: dirShort(ra.direction),
        }
      }),
    [restAreas, showRegionColors],
  )

  const originLabel = driveOrigin ? formatShortOrigin(driveOrigin.formattedAddress) : null
  const query = driveOrigin && inputText === originLabel ? '' : inputText.trim()
  const hay = (it: Item) => `${it.ra.name} ${it.ra.route} ${it.ra.direction} ${it.dirShort} ${it.ra.city} ${it.ra.location}`.toLowerCase()

  const baseMatch = useCallback(
    (it: Item, q: string) => {
      if (region !== 'all' && it.ra.region !== region) return false
      if (q && !hay(it).includes(q.toLowerCase())) return false
      return true
    },
    [region],
  )

  const shown = useMemo(() => {
    const list = items.filter((it) => baseMatch(it, query) && (route === 'all' || it.ra.route === route))
    if (driveOrigin && Object.keys(driveTimes).length > 0) {
      return [...list].sort((a, b) => (driveTimes[a.id]?.durationMinutes ?? 1e9) - (driveTimes[b.id]?.durationMinutes ?? 1e9))
    }
    return list
  }, [items, baseMatch, query, route, driveOrigin, driveTimes])

  const routeOptions = useMemo(() => {
    const counts = new Map<string, number>()
    for (const it of items) if (baseMatch(it, query)) counts.set(it.ra.route, (counts.get(it.ra.route) || 0) + 1)
    return Array.from(counts.entries())
      .map(([r, count]) => ({ route: r, count }))
      .sort((a, b) => {
        const ra = routeRank(a.route)
        const rb = routeRank(b.route)
        return ra[0] - rb[0] || ra[1] - rb[1] || a.route.localeCompare(b.route)
      })
  }, [items, baseMatch, query])
  const baseCount = useMemo(() => items.filter((it) => baseMatch(it, query)).length, [items, baseMatch, query])

  const shownKey = useMemo(() => shown.map((s) => s.id).sort().join(','), [shown])
  const selected = useMemo(() => items.find((i) => i.id === selectedId) ?? null, [items, selectedId])
  const highwayCount = useMemo(() => new Set(shown.map((s) => s.ra.route)).size, [shown])

  const heading = useMemo(() => {
    const n = shown.length
    const noun = n === 1 ? 'rest area' : 'rest areas'
    if (query) return `${n} ${noun} match “${query}”`
    if (route !== 'all' && region !== 'all') return `${n} ${noun} on ${route} in ${REGIONS[region].label}`
    if (route !== 'all') return `${n} ${noun} on ${route}`
    if (region !== 'all') return `${n} ${noun} in ${REGIONS[region].label}`
    return `${n} ${noun} on ${highwayCount} ${highwayCount === 1 ? 'highway' : 'highways'}`
  }, [shown.length, query, route, region, highwayCount])

  const pinInputs = useMemo<PinInput[]>(
    () =>
      shown.map((it) => ({
        id: it.id,
        lat: it.ra.lat,
        lng: it.ra.lng,
        label: it.shortName,
        name: `${it.name}, ${it.ra.route} ${it.dirShort}, ${it.ra.city}`,
        ...(showRegionColors && REGIONS[it.ra.region] ? { color: REGIONS[it.ra.region].color } : {}),
      })),
    [shown, showRegionColors],
  )

  const nodes = useMemo(
    () => layoutPins(pinInputs, zoom, metrics),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pinInputs, zoom, metrics, fontsTick],
  )

  // ------------------------------------------------------------ map
  useEffect(() => {
    if (!mapContainerRef.current) return
    const options: GoogleMapOptions & { cameraControl?: boolean; isFractionalZoomEnabled?: boolean } = {
      center: { lat: restAreas[0]?.lat ?? 40, lng: restAreas[0]?.lng ?? -100 },
      zoom: 6,
      minZoom: 3,
      maxZoom: 18,
      mapTypeId: 'roadmap',
      styles: EXPLORER_MAP_STYLE,
      gestureHandling: 'cooperative',
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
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
      if (Math.abs(z - f.zoom) > 0.01) return setMoved(true)
      const w = projectWorld(c.lat(), c.lng(), f.zoom)
      setMoved(Math.hypot(w.x - f.x, w.y - f.y) > 3)
    })
    setMap(m)
    return () => {
      zl.remove()
      il.remove()
      setMap(null)
    }
  }, [mapsApi, restAreas])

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
    if (map && view.w) mapsApi.event.trigger(map, 'resize')
  }, [map, mapsApi, view.w, view.h])

  useEffect(() => {
    if (!map) return
    if (layerMode === 'satellite') map.setOptions({ mapTypeId: 'hybrid', styles: EXPLORER_PLAIN_STYLE })
    else if (layerMode === 'road') map.setOptions({ mapTypeId: 'roadmap', styles: EXPLORER_PLAIN_STYLE })
    else map.setOptions({ mapTypeId: 'roadmap', styles: EXPLORER_MAP_STYLE })
  }, [layerMode, map])

  const fitPadding = useMemo<FitPadding>(() => ({ top: 16, right: (touch ? 44 : 40) + 24, bottom: 28, left: 16 }), [touch])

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

  const fitShown = useCallback(() => {
    if (!map || view.w === 0 || pinInputs.length === 0) return
    let inputs = pinInputs
    const extra: Array<{ lat: number; lng: number }> = []
    if (driveOrigin && Object.keys(driveTimes).length > 0) {
      inputs = pinInputs.slice(0, Math.min(3, pinInputs.length))
      extra.push({ lat: driveOrigin.lat, lng: driveOrigin.lng })
    }
    const fit = computeFit(inputs, view, fitPadding, metrics, { minZoom: 3, maxZoom: MAX_FIT_ZOOM, extraPoints: extra })
    if (fit) applyCamera(fit.zoom, fit.center)
  }, [map, view, pinInputs, driveOrigin, driveTimes, fitPadding, metrics, applyCamera])
  const fitRef = useRef(fitShown)
  fitRef.current = fitShown

  const lastFit = useRef('')
  useEffect(() => {
    if (!map || view.w === 0) return
    const key = `${shownKey}|${driveOrigin?.lat ?? ''}|${Object.keys(driveTimes).length > 0}|${touch}|${fontsTick}`
    const size = `${view.w}x${view.h}`
    const [pk, ps] = lastFit.current.split('#')
    lastFit.current = `${key}#${size}`
    if (pk === key && (ps === size || moved)) return
    const t = window.setTimeout(() => fitRef.current(), query ? 220 : 0)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, view.w, view.h, shownKey, driveOrigin, driveTimes, touch, fontsTick])

  const onCameraMove = useCallback(() => {
    if (panel !== 'card' || cameraRaf.current !== null) return
    cameraRaf.current = window.requestAnimationFrame(() => {
      cameraRaf.current = null
      setCameraTick((t) => t + 1)
    })
  }, [panel])

  // ------------------------------------------------------------ selection
  const closePanel = useCallback(() => {
    setPanel(null)
    setSelectedId(null)
    setStreetViewOpen(false)
  }, [])

  const openDetail = useCallback(
    (it: Item) => {
      setSelectedId(it.id)
      setPanel('detail')
      setStreetViewOpen(false)
      if (shown.findIndex((s) => s.id === it.id) >= PREVIEW_ROWS) setShowAll(true)
      if (map && view.w) {
        const c = map.getCenter()
        if (c) {
          const cw = projectWorld(c.lat(), c.lng(), zoom)
          const pw = projectWorld(it.ra.lat, it.ra.lng, zoom)
          const sx = view.w / 2 + (pw.x - cw.x)
          const sy = view.h / 2 + (pw.y - cw.y)
          if (sx < 60 || sx > view.w - 60 || sy < 60 || sy > view.h - 60) map.panTo({ lat: it.ra.lat, lng: it.ra.lng })
        }
      }
      window.requestAnimationFrame(() => {
        const top = listTopRef.current
        if (top) {
          const r = top.getBoundingClientRect()
          if (r.top < headerH + 8 || r.top > window.innerHeight * 0.6) {
            window.scrollTo({ top: window.scrollY + r.top - headerH - (isDesktop ? 16 : 0), behavior: 'smooth' })
          }
        }
        detailHeadingRef.current?.focus({ preventScroll: true })
      })
    },
    [shown, map, view, zoom, headerH, isDesktop],
  )

  const backToResults = useCallback(() => {
    const id = selectedId
    closePanel()
    window.requestAnimationFrame(() => {
      const row = id ? document.querySelector<HTMLElement>(`[data-ba-ra-row="${id}"] [data-row-open]`) : null
      if (!row) return
      row.focus({ preventScroll: true })
      const r = row.getBoundingClientRect()
      if (r.top < headerH + 8 || r.bottom > window.innerHeight) window.scrollTo({ top: window.scrollY + r.top - headerH - 80, behavior: 'smooth' })
    })
  }, [selectedId, closePanel, headerH])

  const handlePin = useCallback(
    (id: string, el: HTMLButtonElement) => {
      const it = items.find((i) => i.id === id)
      if (!it) return
      lastPinElRef.current = el
      if (panel === 'detail') return openDetail(it)
      setSelectedId(id)
      setPanel('card')
      setStreetViewOpen(false)
      window.requestAnimationFrame(() => cardHeadingRef.current?.focus({ preventScroll: true }))
    },
    [items, panel, openDetail],
  )

  const handleCluster = useCallback(
    (node: PinNodeCluster) => {
      if (!map) return
      if (view.w > 40 && view.h > 40) {
        const obstacles: ScreenRect[] = [{ left: 0, top: view.h - 28, right: view.w, bottom: view.h }]
        if (isDesktop) {
          obstacles.push({ left: 0, top: 0, right: 152, bottom: 62 })
          obstacles.push({ left: view.w - 60, top: 0, right: view.w, bottom: 202 })
        } else {
          obstacles.push({ left: view.w - 64, top: 0, right: view.w, bottom: 118 })
        }
        const pad: FitPadding = {
          top: isDesktop ? 64 : 16,
          right: (touch ? 44 : 40) + 24,
          bottom: 32,
          left: 16,
        }
        const clean = findCleanCamera(pinInputs, node.items, view, pad, metrics, {
          minZoom: Math.min(17, zoom + 0.25),
          maxZoom: 17,
          requireSplit: true,
          obstacles,
          edgeMargin: 4,
        })
        if (clean) {
          map.setOptions({ center: clean.center, zoom: clean.zoom })
          setZoom(clean.zoom)
          return
        }
      }
      map.setOptions({ center: { lat: node.lat, lng: node.lng }, zoom: zoomToSplit(node, zoom, metrics, 17) })
    },
    [map, view, isDesktop, touch, pinInputs, metrics, zoom],
  )

  useEffect(() => {
    if (selectedId && !shown.some((s) => s.id === selectedId)) closePanel()
  }, [shown, selectedId, closePanel])

  useEffect(() => {
    if (!selected || !panel) {
      setIntel(null)
      setIntelLoading(false)
      return
    }
    const key = `${selected.ra.lat.toFixed(4)},${selected.ra.lng.toFixed(4)}`
    const hit = intelCache.current.get(key)
    if (hit) {
      setIntel(hit)
      setIntelLoading(false)
      return
    }
    let cancelled = false
    setIntel(null)
    setIntelLoading(true)
    fetch(`/api/google-maps/park-intel?lat=${selected.ra.lat}&lng=${selected.ra.lng}`, { headers: { Accept: 'application/json' } })
      .then(async (r) => (r.ok ? ((await r.json()) as ParkIntelPayload) : null))
      .then((d) => {
        if (cancelled) return
        if (d) {
          intelCache.current.set(key, d)
          setIntel(d)
        }
        setIntelLoading(false)
      })
      .catch(() => !cancelled && setIntelLoading(false))
    return () => {
      cancelled = true
    }
  }, [selected, panel])

  // ------------------------------------------------------------ drive times
  const submitDrive = useCallback(async (params: { text?: string; lat?: number; lng?: number }) => {
    const text = (params.text || '').trim()
    const hasCoords = typeof params.lat === 'number' && typeof params.lng === 'number'
    if (!hasCoords && text.length < 2) return
    const seq = ++driveSeq.current
    setDriveLoading(true)
    setDriveError(null)
    setSuggestOpen(false)
    try {
      const res = await fetch('/api/google-maps/drive-times', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...(text ? { originText: text } : {}), ...(hasCoords ? { originLat: params.lat, originLng: params.lng } : {}), includeRestAreas: true }),
      })
      const data = (await res.json()) as { origin?: DriveOrigin; byId?: Record<string, DriveTimeEstimate>; error?: string }
      if (seq !== driveSeq.current) return
      if (!res.ok || !data.origin) {
        setDriveError(data.error || `We could not find “${text}”. Try a city and state, or a ZIP code.`)
        return
      }
      const origin = hasCoords && text === 'Your location' ? { ...data.origin, formattedAddress: 'Your location' } : data.origin
      setDriveOrigin(origin)
      setInputText(formatShortOrigin(origin.formattedAddress))
      setDriveTimes(data.byId || {})
      setShowAll(false)
    } catch {
      if (seq === driveSeq.current) setDriveError('Drive times are not available right now. Please try again.')
    } finally {
      if (seq === driveSeq.current) setDriveLoading(false)
    }
  }, [])

  const nearMe = useCallback(() => {
    if (!navigator.geolocation) return setDriveError('Location is not available in this browser. Type a city or ZIP instead.')
    setDriveLoading(true)
    navigator.geolocation.getCurrentPosition(
      (p) => void submitDrive({ lat: p.coords.latitude, lng: p.coords.longitude, text: 'Your location' }),
      () => {
        setDriveLoading(false)
        setDriveError('Location permission was declined. Type a city or ZIP instead.')
      },
      { timeout: 8000, maximumAge: 300000 },
    )
  }, [submitDrive])

  const clearSearch = useCallback(() => {
    driveSeq.current += 1
    setInputText('')
    setSuggestOpen(false)
    setDriveError(null)
    setDriveOrigin(null)
    setDriveTimes({})
    setDriveLoading(false)
  }, [])

  const suggestions = useMemo(() => {
    const q = query.toLowerCase()
    if (!q) return [] as Array<{ kind: 'place'; key: string; it: Item } | { kind: 'drive'; key: string; text: string }>
    const places = items.filter((it) => hay(it).includes(q)).slice(0, 5).map((it) => ({ kind: 'place' as const, key: `p-${it.id}`, it }))
    const drives = query.length >= 2 ? [{ kind: 'drive' as const, key: 'drive', text: query }] : []
    return [...places, ...drives]
  }, [items, query])

  const pick = (s: (typeof suggestions)[number]) => {
    setSuggestOpen(false)
    setActiveSuggest(-1)
    if (s.kind === 'place') {
      setInputText(driveOrigin ? formatShortOrigin(driveOrigin.formattedAddress) : '')
      openDetail(s.it)
    } else void submitDrive({ text: s.text })
  }

  // ------------------------------------------------------------ dismissers
  useEffect(() => {
    if (!filtersOpen && !routeMenuOpen && !layersOpen && !suggestOpen && panel !== 'card') return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (routeMenuOpen && !routeWrapRef.current?.contains(t)) setRouteMenuOpen(false)
      if (layersOpen && !layersWrapRef.current?.contains(t)) setLayersOpen(false)
      if (suggestOpen && !searchWrapRef.current?.contains(t)) setSuggestOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (filtersOpen) setFiltersOpen(false)
      else if (routeMenuOpen) setRouteMenuOpen(false)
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
  }, [filtersOpen, routeMenuOpen, layersOpen, suggestOpen, panel, closePanel])

  useEffect(() => {
    if (!filtersOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [filtersOpen])

  // ------------------------------------------------------------ card geometry
  useLayoutEffect(() => {
    const el = cardRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (Math.abs(r.height - cardSize.h) > 1 || Math.abs(r.width - cardSize.w) > 1) setCardSize({ w: Math.round(r.width), h: Math.round(r.height) })
  })

  useEffect(() => {
    if (panel !== 'card' || isDesktop || !map || !selected || view.h === 0) return
    const t = window.setTimeout(() => {
      const c = map.getCenter()
      const z = map.getZoom()
      if (!c || typeof z !== 'number') return
      const py = view.h / 2 + (projectWorld(selected.ra.lat, selected.ra.lng, z).y - projectWorld(c.lat(), c.lng(), z).y)
      const cardTop = view.h - 32 - cardSize.h
      if (py > cardTop - metrics.pinH || py < metrics.pinH) map.panBy(0, Math.round(py - Math.max(metrics.pinH + 12, cardTop / 2)))
    }, 80)
    return () => window.clearTimeout(t)
  }, [panel, isDesktop, map, selected, view.h, cardSize.h, metrics.pinH])

  const cardStyle = useMemo(() => {
    if (panel !== 'card' || !selected || !map || view.w === 0) return null
    if (!isDesktop) return { left: 12, right: 12, bottom: 32 } as const
    const c = map.getCenter()
    if (!c) return null
    const cw = projectWorld(c.lat(), c.lng(), zoom)
    const pw = projectWorld(selected.ra.lat, selected.ra.lng, zoom)
    const px = view.w / 2 + (pw.x - cw.x)
    const py = view.h / 2 + (pw.y - cw.y)
    const w = Math.min(300, view.w - 24)
    const left = Math.min(Math.max(px - w / 2, 12), Math.max(12, view.w - w - 64))
    const gap = metrics.pinH / 2 + 10
    let top = py - gap - cardSize.h
    if (top < 12) top = py + gap
    if (top > view.h - 12 - cardSize.h) top = Math.max(12, view.h - 12 - cardSize.h)
    return { left, top, width: w } as const
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel, selected, map, view, zoom, isDesktop, cardSize.h, metrics.pinH, cameraTick])

  // ------------------------------------------------------------ render
  const ctl = touch ? mapControlTouchClass : mapControlClass
  const chipBase = `inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border ${roomyBar ? 'px-4' : 'px-3.5'} text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1 ${touch ? 'h-11' : 'h-9'}`
  const chipOff = `${chipBase} border-[#d6dcd8] bg-white text-[#1c2520] hover:border-[#1c2520]`
  const chipOn = `${chipBase} border-[#163822] bg-[#163822] text-white`
  const plainBtn =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-[#cfd6d2] bg-white px-4 text-[14px] font-semibold text-[#1c2520] transition-colors hover:border-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1'
  const primaryBtn =
    'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[4px] bg-[#163822] px-4 text-[14px] font-semibold text-white no-underline transition-colors hover:bg-[#0f2918] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-2'
  const listId = `ba-ra-suggest-${uid}`
  const active = activeSuggest >= 0 ? suggestions[activeSuggest] : undefined
  const regionChips = showRegionColors ? ([1, 2, 3] as const) : []
  const sheetCount = (region !== 'all' ? 1 : 0) + (route !== 'all' ? 1 : 0)
  const visible = showAll ? shown : shown.slice(0, PREVIEW_ROWS)

  const facts = (it: Item) =>
    [`${it.ra.route} ${it.dirShort}`.trim(), it.ra.location.replace(new RegExp(`^${it.ra.route}\\s*`), '') || it.ra.location, showRegionColors && REGIONS[it.ra.region] ? REGIONS[it.ra.region].short : '']
      .filter(Boolean)

  const FactsLine = ({ list, className = '' }: { list: string[]; className?: string }) => (
    <p className={`flex h-[20px] flex-wrap items-center overflow-hidden text-[13px] leading-[20px] text-[#3d4a42] ${className}`}>
      {list.map((f, i) => (
        <span key={`${f}-${i}`} className="whitespace-nowrap">
          {i > 0 ? <span aria-hidden="true" className="px-1.5 text-[#9aa49e]">·</span> : null}
          {f}
        </span>
      ))}
    </p>
  )

  const Shield = ({ it, size }: { it: Item; size: 'sm' | 'lg' }) => {
    const color = showRegionColors && REGIONS[it.ra.region] ? REGIONS[it.ra.region].color : '#163822'
    return (
      <div
        aria-hidden="true"
        className={`flex shrink-0 flex-col items-center justify-center rounded-[4px] border border-[#dfe4e1] bg-[#f7f8f6] text-[#163822] ${size === 'sm' ? (touch ? 'h-[64px] w-[64px]' : 'h-[72px] w-[72px]') : 'h-[88px] w-[104px]'}`}
        style={{ boxShadow: `inset 3px 0 0 ${color}` }}
      >
        <span className={`font-semibold leading-none ${size === 'sm' ? 'text-[15px]' : 'text-[19px]'}`}>{it.ra.route}</span>
        {it.dirShort ? <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[#5b6660]">{it.dirShort}</span> : null}
      </div>
    )
  }

  const routeMenu = (position: string) => (
    <div role="menu" aria-label="Choose a highway" className={`${position} z-[60] w-[220px] rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.12)]`}>
      {[{ route: 'all', count: baseCount }, ...routeOptions].map((o) => (
        <button
          key={o.route}
          type="button"
          role="menuitemradio"
          aria-checked={route === o.route}
          onClick={() => {
            setRoute(o.route)
            setRouteMenuOpen(false)
            setShowAll(false)
          }}
          className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 text-left text-[14px] hover:bg-[#f1f4f2] ${route === o.route ? 'font-semibold text-[#163822]' : 'text-[#1c2520]'}`}
        >
          <span>{o.route === 'all' ? 'All highways' : o.route}</span>
          <span className="tabular-nums text-[#6b746f]">{o.count}</span>
        </button>
      ))}
    </div>
  )

  const renderDetail = (it: Item) => {
    const dt = driveTimes[it.id]
    const directions = getGoogleDirectionsUrl(
      it.ra.lat,
      it.ra.lng,
      it.name,
      driveOrigin ? (driveOrigin.formattedAddress === 'Your location' ? `${driveOrigin.lat},${driveOrigin.lng}` : driveOrigin.formattedAddress) : undefined,
    )
    return (
      <div data-ba-ra-detail={it.id} className="pb-2">
        <button type="button" onClick={backToResults} className={`${plainBtn} h-11 pl-3`}>
          <BackIcon /> Back to results
        </button>
        <div className="mt-5 flex items-start gap-4">
          <Shield it={it} size="lg" />
          <div className="min-w-0">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#5b6660]">{it.where}</p>
            <h3 ref={detailHeadingRef} tabIndex={-1} className="mt-1 text-[22px] font-semibold leading-[28px] text-[#1c2520] focus:outline-none">
              {it.name}
            </h3>
            {showRegionColors && REGIONS[it.ra.region] ? (
              <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-[#3d4a42]">
                <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: REGIONS[it.ra.region].color }} />
                {REGIONS[it.ra.region].label}
              </p>
            ) : null}
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[14px]">
          <dt className="text-[#5b6660]">Location</dt>
          <dd className="text-[#1c2520]">{it.ra.location}{it.ra.city ? ` · ${it.ra.city}` : ''}</dd>
          <dt className="text-[#5b6660]">Direction</dt>
          <dd className="text-[#1c2520]">{it.ra.direction || 'Both directions'}</dd>
          <dt className="text-[#5b6660]">Coordinates</dt>
          <dd className="tabular-nums text-[#1c2520]">
            {Math.abs(it.ra.lat).toFixed(4)}° N, {Math.abs(it.ra.lng).toFixed(4)}° W
          </dd>
        </dl>
        <div className="mt-3 space-y-1 text-[14px] text-[#3d4a42]" aria-live="polite">
          {intelLoading ? (
            <p className="text-[#6b746f]">Loading today’s weather…</p>
          ) : intel && (intel.weather || typeof intel.elevationFt === 'number') ? (
            <p className="tabular-nums">
              {intel.weather ? (
                <>
                  Now <strong className="font-semibold text-[#1c2520]">{Math.round(intel.weather.tempF)}°F</strong>, {intel.weather.condition.toLowerCase()}
                  {typeof intel.weather.windMph === 'number' ? `, wind ${Math.round(intel.weather.windMph)} mph` : ''}
                </>
              ) : null}
              {intel.weather && typeof intel.elevationFt === 'number' ? ' · ' : ''}
              {typeof intel.elevationFt === 'number' ? `${intel.elevationFt.toLocaleString()} ft elevation` : ''}
            </p>
          ) : null}
          {dt ? (
            <p>
              <strong className="font-semibold text-[#163822]">{dt.estimated ? 'About ' : ''}{dt.durationText}</strong> ({dt.distanceText}) from {originLabel}
            </p>
          ) : null}
        </div>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <a href={directions} target="_blank" rel="noopener noreferrer" className={`${primaryBtn} h-12 px-6`}>
            Directions
          </a>
          <a href={it.ra.googleMapsLink} target="_blank" rel="noopener noreferrer" className={`${plainBtn} h-12 no-underline`}>
            View on Google Maps
          </a>
          {intel?.streetView?.available ? (
            <button
              type="button"
              onClick={() => {
                setStreetViewOpen(true)
                const box = mapBoxRef.current
                if (box && !isDesktop) window.scrollTo({ top: window.scrollY + box.getBoundingClientRect().top - headerH - 12, behavior: 'smooth' })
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

  const renderRow = (it: Item) => {
    const dt = driveTimes[it.id]
    return (
      <li
        key={it.id}
        data-ba-ra-row={it.id}
        onMouseEnter={() => setHoveredId(it.id)}
        onMouseLeave={() => setHoveredId((p) => (p === it.id ? null : p))}
        className={`relative grid items-center gap-4 border-b border-[#e8ebe9] py-3.5 ${touch ? 'grid-cols-[64px_minmax(0,1fr)]' : 'grid-cols-[72px_minmax(0,1fr)]'} ${hoveredId === it.id ? 'bg-[#f6f8f7]' : ''}`}
      >
        <Shield it={it} size="sm" />
        <div className="min-w-0">
          <h3 className="text-[15.5px] font-semibold leading-[21px] text-[#1c2520]">
            <button
              type="button"
              data-row-open=""
              onClick={() => openDetail(it)}
              onFocus={() => setHoveredId(it.id)}
              onBlur={() => setHoveredId((p) => (p === it.id ? null : p))}
              className="-my-3 inline-block cursor-pointer py-3 text-left after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:underline"
            >
              {it.name}
            </button>
          </h3>
          <p className="mt-0.5 text-[13px] leading-[19px] text-[#5b6660]">{it.where}</p>
          <FactsLine list={facts(it)} className="mt-0.5" />
          {dt ? <p className="mt-0.5 text-[13px] font-semibold text-[#163822]">{dt.estimated ? 'About ' : ''}{dt.durationText} drive</p> : null}
        </div>
      </li>
    )
  }

  const renderCard = (it: Item) => (
    <div
      ref={cardRef}
      data-ba-explorer-card={it.id}
      role="dialog"
      aria-labelledby={`${uid}-card-title`}
      className="absolute z-[30] rounded-[6px] bg-white px-4 pb-4 pt-3 shadow-[0_6px_24px_rgba(16,24,20,0.2)]"
      style={cardStyle ?? undefined}
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] leading-[17px] text-[#5b6660]">{it.where}</p>
          <h3 id={`${uid}-card-title`} ref={cardHeadingRef} tabIndex={-1} className="mt-0.5 text-[16px] font-semibold leading-[21px] text-[#1c2520] focus:outline-none">
            {it.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            closePanel()
            lastPinElRef.current?.focus({ preventScroll: true })
          }}
          aria-label="Close"
          className={`-mr-1 -mt-1 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#1c2520] hover:bg-[#f1f3f2] ${touch ? 'h-11 w-11' : 'h-8 w-8'}`}
        >
          <CloseIcon />
        </button>
      </div>
      <FactsLine list={facts(it)} className="mt-1" />
      <div className="mt-3 flex gap-2">
        <a href={getGoogleDirectionsUrl(it.ra.lat, it.ra.lng, it.name)} target="_blank" rel="noopener noreferrer" className={`${primaryBtn} h-11 flex-1`}>
          Directions
        </a>
        <button type="button" onClick={() => openDetail(it)} className={`${plainBtn} h-11 px-3.5`}>
          Details
        </button>
      </div>
    </div>
  )

  const sheet = (
    <div data-ba-explorer-sheet="" className="fixed inset-0 z-[10070] flex flex-col bg-white font-[Montserrat,Inter,system-ui,sans-serif] text-[#1c2520]" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#e5e8e6] px-4">
        <h2 className="text-[17px] font-semibold">Filters</h2>
        <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] hover:bg-[#f1f3f2]">
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
        <section className="border-b border-[#eceeed] py-5">
          <h3 className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Drive times</h3>
          <button type="button" onClick={() => { nearMe(); setFiltersOpen(false) }} className={`${plainBtn} h-11`}>
            <LocateIcon className="h-4 w-4" /> Use my location
          </button>
        </section>
        {showRegionColors ? (
          <section className="border-b border-[#eceeed] py-5">
            <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Region</h3>
            <div role="radiogroup" aria-label="Region">
              {(['all', 1, 2, 3] as const).map((r) => (
                <button key={r} type="button" role="radio" aria-checked={region === r} onClick={() => { setRegion(r); setShowAll(false) }} className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[15px]">
                  <span>{r === 'all' ? 'All regions' : REGIONS[r].label}</span>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${region === r ? 'border-[#163822]' : 'border-[#b7bfba]'}`}>
                    {region === r ? <span className="h-2.5 w-2.5 rounded-full bg-[#163822]" /> : null}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}
        <section className="py-5">
          <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Highway</h3>
          <div role="radiogroup" aria-label="Highway">
            {[{ route: 'all', count: baseCount }, ...routeOptions].map((o) => (
              <button key={o.route} type="button" role="radio" aria-checked={route === o.route} onClick={() => { setRoute(o.route); setShowAll(false) }} className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[15px]">
                <span>
                  {o.route === 'all' ? 'All highways' : o.route} <span className="tabular-nums text-[#6b746f]">({o.count})</span>
                </span>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${route === o.route ? 'border-[#163822]' : 'border-[#b7bfba]'}`}>
                  {route === o.route ? <span className="h-2.5 w-2.5 rounded-full bg-[#163822]" /> : null}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e5e8e6] px-4 py-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <button type="button" onClick={() => { setRegion('all'); setRoute('all'); clearSearch() }} className="inline-flex h-11 cursor-pointer items-center px-1 text-[15px] font-semibold underline underline-offset-4">
          Clear all
        </button>
        <button type="button" onClick={() => setFiltersOpen(false)} className={`${primaryBtn} h-12 px-6`}>
          Show {shown.length} {shown.length === 1 ? 'rest area' : 'rest areas'}
        </button>
      </div>
    </div>
  )

  return (
    <div data-ba-corridor-explorer="1" data-ba-explorer-v="3" className="-mx-5 bg-white text-[#1c2520] md:-mx-12 lg:mx-0 lg:rounded-[6px] lg:border lg:border-[#dfe4e1]" style={{ fontFamily: "var(--font-dn-sans, 'Montserrat', 'Inter', system-ui, sans-serif)" }}>
      {/* Bar */}
      <div className={isDesktop ? 'px-6 pt-6' : 'px-4 pt-4'}>
        <div className="flex items-center gap-2">
          <div ref={searchWrapRef} className={`relative min-w-0 flex-1 ${isDesktop ? 'max-w-[620px]' : ''}`}>
            <div className={`flex items-center rounded-full border bg-white pl-4 pr-1 focus-within:border-[#1c2520] focus-within:shadow-[0_0_0_1px_#1c2520] ${suggestOpen ? 'border-[#1c2520]' : 'border-[#cfd6d2]'} ${touch ? 'h-[52px]' : 'h-12'}`}>
              <SearchIcon className="h-4 w-4 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                role="combobox"
                aria-expanded={suggestOpen && suggestions.length > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={active ? `${listId}-${active.key}` : undefined}
                aria-label="Search a rest area, highway or town"
                placeholder={roomyBar ? 'Search a rest area, highway or town' : 'Rest area, highway or town'}
                value={inputText}
                style={{ outline: 'none' }}
                onChange={(e) => {
                  setInputText(e.target.value)
                  setSuggestOpen(true)
                  setActiveSuggest(-1)
                  setDriveError(null)
                  setShowAll(false)
                }}
                onFocus={() => query && setSuggestOpen(true)}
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
                    if (active) pick(active)
                    else if (query && shown.length === 0) void submitDrive({ text: query })
                    else setSuggestOpen(false)
                  }
                }}
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] placeholder:text-[#6b746f] focus:outline-none"
              />
              {inputText ? (
                <button type="button" onClick={() => { clearSearch(); searchInputRef.current?.focus() }} aria-label={driveOrigin ? 'Clear drive times' : 'Clear search'} className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-[#f1f3f2] ${touch ? 'h-11 w-11' : 'h-10 w-10'}`}>
                  <CloseIcon />
                </button>
              ) : null}
              <button type="button" onClick={nearMe} disabled={driveLoading} aria-label="Use my location for drive times" title="Use my location for drive times" className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[#163822] hover:bg-[#eef3ef] disabled:opacity-50 ${touch ? 'h-11 w-11' : 'h-10 w-10'}`}>
                {driveLoading ? <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#163822]/25 border-t-[#163822]" /> : <LocateIcon />}
              </button>
            </div>
            {suggestOpen && suggestions.length > 0 ? (
              <div id={listId} role="listbox" aria-label="Suggestions" className="absolute left-0 right-0 top-[calc(100%+6px)] z-[60] rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.12)]">
                {suggestions.some((s) => s.kind === 'place') ? <p className="px-4 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Rest areas</p> : null}
                {suggestions.map((s, idx) =>
                  s.kind === 'place' ? (
                    <div key={s.key} id={`${listId}-${s.key}`} role="option" aria-selected={idx === activeSuggest} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s)} onMouseEnter={() => setActiveSuggest(idx)} className={`flex min-h-[44px] cursor-pointer flex-col justify-center px-4 py-1.5 ${idx === activeSuggest ? 'bg-[#f1f4f2]' : ''}`}>
                      <span className="text-[14px] font-semibold">{s.it.name}</span>
                      <span className="text-[12.5px] text-[#5b6660]">{s.it.where}</span>
                    </div>
                  ) : (
                    <div key={s.key} className="mt-1 border-t border-[#eceeed] pt-1">
                      <p className="px-4 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Drive times</p>
                      <div id={`${listId}-${s.key}`} role="option" aria-selected={idx === activeSuggest} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s)} onMouseEnter={() => setActiveSuggest(idx)} className={`flex min-h-[44px] cursor-pointer items-center px-4 text-[14px] ${idx === activeSuggest ? 'bg-[#f1f4f2]' : ''}`}>
                        Drive times from <strong className="ml-1 font-semibold">{s.text}</strong>
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : null}
          </div>
          {!roomyBar ? (
            <button type="button" onClick={() => setFiltersOpen(true)} aria-label={`Filters${sheetCount ? `, ${sheetCount} on` : ''}`} aria-haspopup="dialog" aria-expanded={filtersOpen} className="relative inline-flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-[#cfd6d2] bg-white">
              <FiltersIcon className="h-5 w-5" />
              {sheetCount ? <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#163822] px-1 text-[11px] font-semibold text-white">{sheetCount}</span> : null}
            </button>
          ) : null}
        </div>
        <div className="relative mt-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Filter rest areas">
          <button type="button" aria-pressed={region === 'all' && (roomyBar || route === 'all')} onClick={() => { setRegion('all'); if (!roomyBar) setRoute('all'); setShowAll(false) }} className={region === 'all' ? chipOn : chipOff}>
            All
          </button>
          {regionChips.map((r) => (
            <button key={r} type="button" aria-pressed={region === r} onClick={() => { setRegion(r); setShowAll(false); if (route !== 'all' && !items.some((i) => i.ra.region === r && i.ra.route === route)) setRoute('all') }} className={region === r ? chipOn : chipOff}>
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full ring-1 ring-white" style={{ backgroundColor: REGIONS[r].color }} />
              {roomyBar ? REGIONS[r].label : REGIONS[r].short}
            </button>
          ))}
          {roomyBar ? (
            <div ref={routeWrapRef} className="relative">
              <button type="button" aria-haspopup="menu" aria-expanded={routeMenuOpen} onClick={() => setRouteMenuOpen((v) => !v)} className={route !== 'all' ? chipOn : chipOff}>
                {route !== 'all' ? route : 'Highway'}
                <ChevronDownIcon />
              </button>
              {routeMenuOpen ? routeMenu('absolute left-0 top-[calc(100%+6px)]') : null}
            </div>
          ) : null}
        </div>
        {driveError ? <p role="alert" className="mt-3 text-[14px] font-medium text-[#9b2c2c]">{driveError}</p> : null}
      </div>

      {filtersOpen && !roomyBar && typeof document !== 'undefined' ? createPortal(sheet, document.body) : null}

      <div className={isDesktop ? 'grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] items-start gap-6 px-6 pb-6 pt-5' : 'flex flex-col pt-4'}>
        <div ref={listTopRef} className={isDesktop ? 'order-1 min-w-0' : 'order-2 px-4 pb-4 pt-5'} style={{ scrollMarginTop: headerH + 12 }}>
          {panel === 'detail' && selected ? (
            renderDetail(selected)
          ) : (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-[18px] font-semibold" aria-live="polite">{heading}</h3>
                {driveOrigin ? <p className="text-[13.5px] text-[#5b6660]">Nearest first from <strong className="font-semibold text-[#1c2520]">{originLabel}</strong></p> : null}
              </div>
              {shown.length === 0 ? (
                <div className="mt-6 border-t border-[#e8ebe9] pt-6">
                  <p className="text-[15px] text-[#3d4a42]">{query ? <>No rest areas match “{query}”.</> : 'No rest areas match these filters.'}</p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button type="button" onClick={() => { setRegion('all'); setRoute('all'); clearSearch() }} className={`${primaryBtn} h-11`}>Show all rest areas</button>
                    {query.length >= 2 ? <button type="button" onClick={() => void submitDrive({ text: query })} className={`${plainBtn} h-11`}>Drive times from “{query}”</button> : null}
                  </div>
                </div>
              ) : (
                <>
                  <ul className="mt-2 border-t border-[#e8ebe9]">{visible.map(renderRow)}</ul>
                  {shown.length > PREVIEW_ROWS ? (
                    <button type="button" onClick={() => setShowAll((v) => !v)} className={`${plainBtn} mt-4 h-11 w-full`}>
                      {showAll ? 'Show fewer rest areas' : `Show all ${shown.length} rest areas`}
                    </button>
                  ) : null}
                </>
              )}
            </>
          )}
        </div>

        <div
          ref={mapColRef}
          className={isDesktop ? 'sticky order-2' : 'order-1'}
          style={isFullscreen ? { height: '100vh' } : isDesktop ? { top: headerH + 16, height: `clamp(480px, calc(100vh - ${headerH + 32}px), 720px)` } : { height: 'max(420px, 62svh)' }}
        >
          <div ref={mapBoxRef} data-ba-explorer-map="" className={`relative h-full w-full overflow-hidden bg-[#f3f2ee] ${isDesktop && !isFullscreen ? 'rounded-[6px]' : ''}`}>
            <div ref={mapContainerRef} className="absolute inset-0" data-ba-gmaps-canvas="1" />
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
            {map && !streetViewOpen ? (
              <>
                {isDesktop && moved ? (
                  <button type="button" onClick={() => fitRef.current()} className="absolute left-3 top-3 z-[20] inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-[#d9dedb] bg-white px-3 text-[13.5px] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:bg-[#f4f6f5]">
                    <RecentreIcon className="h-4 w-4" /> Reset view
                  </button>
                ) : null}
                <div className="absolute right-3 top-3 z-[20] flex flex-col items-end gap-2">
                  <div ref={layersWrapRef} className="relative">
                    <button type="button" onClick={() => setLayersOpen((v) => !v)} aria-haspopup="menu" aria-expanded={layersOpen} aria-label="Map layers" title="Map layers" className={ctl}>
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
                        ).map((o) => (
                          <button key={o.id} type="button" role="menuitemradio" aria-checked={layerMode === o.id} onClick={() => { setLayerMode(o.id); setLayersOpen(false) }} className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 text-left text-[14px] hover:bg-[#f1f4f2] ${layerMode === o.id ? 'font-semibold text-[#163822]' : ''}`}>
                            {o.label}
                            {layerMode === o.id ? <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#163822]" /> : null}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {isDesktop ? (
                    <>
                      <div className="flex flex-col overflow-hidden rounded-[4px] border border-[#d9dedb] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
                        <button type="button" onClick={() => map.setZoom(Math.min(18, Math.floor((map.getZoom() ?? 6) + 0.01) + 1))} aria-label="Zoom in" className="inline-flex h-10 w-10 cursor-pointer items-center justify-center hover:bg-[#f4f6f5]">
                          <PlusIcon />
                        </button>
                        <span aria-hidden="true" className="h-px bg-[#e5e8e6]" />
                        <button type="button" onClick={() => map.setZoom(Math.max(3, Math.ceil((map.getZoom() ?? 6) - 0.01) - 1))} aria-label="Zoom out" className="inline-flex h-10 w-10 cursor-pointer items-center justify-center hover:bg-[#f4f6f5]">
                          <MinusIcon />
                        </button>
                      </div>
                      {typeof document !== 'undefined' && document.fullscreenEnabled ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (document.fullscreenElement) void document.exitFullscreen()
                            else void mapColRef.current?.requestFullscreen()
                          }}
                          aria-label={isFullscreen ? 'Exit full screen map' : 'View map full screen'}
                          title={isFullscreen ? 'Exit full screen' : 'Full screen'}
                          className={ctl}
                        >
                          <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                            {isFullscreen ? <path strokeLinecap="round" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path strokeLinecap="round" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
                          </svg>
                        </button>
                      ) : null}
                    </>
                  ) : (
                    <button type="button" onClick={() => fitRef.current()} aria-label="Recentre map on the rest areas shown" title="Recentre" className={ctl}>
                      <RecentreIcon />
                    </button>
                  )}
                </div>
              </>
            ) : null}
            {panel === 'card' && selected && cardStyle && !streetViewOpen ? renderCard(selected) : null}
            {streetViewOpen && selected ? (
              <div className="absolute inset-0 z-[35]">
                <GoogleStreetViewPanel
                  googleMaps={mapsApi}
                  lat={intel?.streetView?.lat ?? selected.ra.lat}
                  lng={intel?.streetView?.lng ?? selected.ra.lng}
                  panoId={intel?.streetView?.panoId}
                  title={selected.name}
                  subtitle={selected.where}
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
