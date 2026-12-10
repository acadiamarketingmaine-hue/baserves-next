'use client'

/**
 * Destination picker for the v2 home stay bar (form[data-ba-hero-dock="1"]).
 *
 * Replaces the bar's system <select> with an Airbnb "Where" style panel in the
 * bar's own flat look: a search box, a row of state pills, photo rows for every
 * bookable place and, on desktop, the Airbnb-style Google map with capsule pins.
 * Values are exactly the select's values (all / park:* / ra:* / rec:* / state:*),
 * and a visually hidden native <select> with the same options stays in sync for
 * parity and no-script reading.
 */

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { loadGoogleMapsApi, type GoogleMap, type GoogleMapOptions, type GoogleMapsApi } from '@/lib/google-maps-loader'
import {
  EXPLORER_MAP_STYLE,
  MinusIcon,
  PlusIcon,
  RecentreIcon,
  clearLabelWidthCache,
  findCleanCamera,
  layoutPins,
  makePinMetrics,
  mapControlClass,
  measureLabel,
  projectWorld,
  unprojectWorld,
  zoomToSplit,
  type FitPadding,
  type PinInput,
  type PinNode,
  type PinNodeCluster,
  type ScreenRect,
} from '@/components/maps/explorer-kit'

export interface DestinationSelectOption {
  value: string
  label: string
}

export interface DestinationState {
  name: string
  properties: { name: string; image: string; location?: string }[]
}

interface PlaceMeta {
  name: string
  short: string
  region: string
  stateCode: string
  stateName: string
  book: string
  image: string
  lat?: number
  lng?: number
  extra?: string
}

/** Facts come from the home data (allLocations / statesData) and the map catalog coordinates. */
const PLACE_META: Record<string, PlaceMeta> = {
  'park:long-lake-outdoor-center': {
    name: 'Long Lake Outdoor Center',
    short: 'Long Lake',
    region: 'Middleville',
    stateCode: 'MI',
    stateName: 'Michigan',
    book: '16 cabins, lodge and group camping',
    image: '/images/long-lake/fall-foliage.jpg',
    lat: 42.55,
    lng: -85.4,
    extra: 'yankee springs barry county retreat',
  },
  'park:chief-noonday-outdoor-center': {
    name: 'Chief Noonday Outdoor Center',
    short: 'Chief Noonday',
    region: 'Yankee Springs, Middleville',
    stateCode: 'MI',
    stateName: 'Michigan',
    book: 'Lodge cabins and group camping',
    image: '/images/chief-noonday/deer-lodge.jpg',
    lat: 42.62,
    lng: -85.32,
    extra: 'barry county retreat',
  },
  'ra:252711': {
    name: 'Burlingame State Park',
    short: 'Burlingame',
    region: 'Charlestown',
    stateCode: 'RI',
    stateName: 'Rhode Island',
    book: '755 campsites and 20 rustic cabins',
    image: '/images/Burlingame2-1536x1152.jpg',
    lat: 41.38,
    lng: -71.72,
  },
  'park:meramecpark': {
    name: 'Meramec State Park',
    short: 'Meramec',
    region: 'Sullivan',
    stateCode: 'MO',
    stateName: 'Missouri',
    book: 'Cabins, float trips and cave tours',
    image: '/images/meramec-state-park/cabin-2.jpg',
    lat: 38.22,
    lng: -91.08,
    extra: 'ozarks meramec river',
  },
  'park:washingtonstateparkmo': {
    name: 'Washington State Park',
    short: 'Washington SP',
    region: 'De Soto',
    stateCode: 'MO',
    stateName: 'Missouri',
    book: 'Cabins, camping and watercraft',
    image: '/images/washington-state-park/cabin-10-exterior.jpg',
    lat: 38.09,
    lng: -90.68,
    extra: 'petroglyphs ozarks',
  },
  'park:canalbridgeme': {
    name: 'Canal Bridge Campground',
    short: 'Canal Bridge',
    region: 'Fryeburg',
    stateCode: 'ME',
    stateName: 'Maine',
    book: '36 campsites on the Saco River',
    image: '/images/canal-bridge/beach-1.jpg',
    lat: 44.02,
    lng: -70.97,
  },
  'rec:231990': {
    name: 'Clear Creek Recreation Area',
    short: 'Clear Creek',
    region: 'Bankhead National Forest',
    stateCode: 'AL',
    stateName: 'Alabama',
    book: '102 campsites on Lewis Smith Lake',
    image: '/images/clear-creek-swimming.jpg',
    lat: 34.27,
    lng: -87.33,
    extra: 'bankhead nf',
  },
  'rec:231991': {
    name: 'Corinth Recreation Area',
    short: 'Corinth',
    region: 'Bankhead National Forest',
    stateCode: 'AL',
    stateName: 'Alabama',
    book: 'Full-hookup campsites, beach and pavilion',
    image: '/images/corinth-boat-ramp.jpg',
    lat: 34.15,
    lng: -87.15,
    extra: 'bankhead nf lewis smith lake',
  },
  'rec:232018': {
    name: 'Hardin Ridge Recreation Area',
    short: 'Hardin Ridge',
    region: 'Hoosier National Forest',
    stateCode: 'IN',
    stateName: 'Indiana',
    book: '195 campsites on Monroe Lake',
    image: '/images/hardin-ridge/beach.jpg',
    lat: 39.07,
    lng: -86.47,
    extra: 'hoosier nf bloomington',
  },
  'rec:232056': {
    name: 'Indian-Celina Lakes Recreation Area',
    short: 'Indian-Celina',
    region: 'Hoosier National Forest',
    stateCode: 'IN',
    stateName: 'Indiana',
    book: '59 campsites on two lakes',
    image: '/images/indian-celina/lake-view.jpg',
    lat: 38.35,
    lng: -86.6,
    extra: 'hoosier nf perry county indian celina',
  },
  'rec:232098': {
    name: 'Tipsaw Lake Recreation Area',
    short: 'Tipsaw Lake',
    region: 'Hoosier National Forest',
    stateCode: 'IN',
    stateName: 'Indiana',
    book: '49 campsites on Tipsaw Lake',
    image: '/images/tipsaw-lake/beach-swimming.jpg',
    lat: 38.23,
    lng: -86.62,
    extra: 'hoosier nf perry county',
  },
  'park:day-use-passes': {
    name: '2027 Annual Day-Use Passes',
    short: 'Day-Use Passes',
    region: 'Allegheny and Bankhead National Forests',
    stateCode: 'PA & AL',
    stateName: 'Pennsylvania & Alabama',
    book: 'Annual passes for Allegheny and Bankhead',
    image: '/images/allegheny/allegheny-2027-day-use-pass.jpg',
    extra: 'pass allegheny bankhead pennsylvania alabama pa al',
  },
}

const STATE_CODES: Record<string, string> = {
  Alabama: 'AL',
  Indiana: 'IN',
  Maine: 'ME',
  Michigan: 'MI',
  Missouri: 'MO',
  'Rhode Island': 'RI',
  'West Virginia': 'WV',
  Pennsylvania: 'PA',
}

type RowKind = 'all' | 'place' | 'pass' | 'state'

interface Row {
  value: string
  kind: RowKind
  title: string
  meta: string
  book: string
  image: string
  /** States this row belongs to, for the state pills. */
  states: string[]
  keywords: string
  lat?: number
  lng?: number
  short: string
  display: string
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function matches(row: Row, query: string): boolean {
  const q = norm(query)
  if (!q) return true
  const words = row.keywords.split(' ')
  return q.split(' ').every((tok) => words.some((w) => w.startsWith(tok)))
}

export function destinationDisplay(value: string, options: readonly DestinationSelectOption[]): string {
  if (value === 'all') return 'All Locations'
  if (value.startsWith('state:')) return value.slice(6)
  const meta = PLACE_META[value]
  if (meta) return meta.stateCode.includes('&') ? meta.short : `${meta.short} · ${meta.stateCode}`
  return options.find((o) => o.value === value)?.label ?? 'Where to?'
}

function buildRows(options: readonly DestinationSelectOption[], states: readonly DestinationState[]) {
  const all: Row = {
    value: 'all',
    kind: 'all',
    title: 'All Locations',
    meta: `${options.length - 1} bookable parks and lodges`,
    book: 'Browse every stay BA Services books',
    image: '/videos/hero-poster.jpg',
    states: [],
    keywords: norm('all locations everywhere any anywhere'),
    short: 'All Locations',
    display: 'All Locations',
  }
  const places: Row[] = options.map((o) => {
    const meta = PLACE_META[o.value]
    const isPass = o.value === 'park:day-use-passes'
    if (!meta) {
      return {
        value: o.value,
        kind: isPass ? 'pass' : 'place',
        title: o.label,
        meta: '',
        book: '',
        image: '/videos/hero-poster.jpg',
        states: [],
        keywords: norm(o.label),
        short: o.label,
        display: o.label,
      }
    }
    const stateNames = meta.stateName.split(' & ')
    return {
      value: o.value,
      kind: isPass ? 'pass' : 'place',
      title: meta.name,
      meta: `${meta.region} · ${meta.stateName}`,
      book: meta.book,
      image: meta.image,
      states: stateNames,
      keywords: norm(
        [o.label, meta.name, meta.region, meta.stateName, meta.stateCode, meta.book, meta.extra ?? ''].join(' ')
      ),
      lat: meta.lat,
      lng: meta.lng,
      short: meta.short,
      display: destinationDisplay(o.value, options),
    }
  })
  const stateRows: Row[] = states.map((st) => {
    const code = STATE_CODES[st.name] ?? ''
    const n = st.properties.length
    return {
      value: `state:${st.name}`,
      kind: 'state',
      title: `See all in ${st.name}`,
      meta: `${n} ${n === 1 ? 'park' : 'parks and campgrounds'} · ${st.name}`,
      book: 'Show them in the Plan Your Stay finder',
      image: st.properties[0]?.image ?? '/videos/hero-poster.jpg',
      states: [st.name],
      keywords: norm([st.name, code, ...st.properties.map((p) => p.name)].join(' ')),
      short: st.name,
      display: st.name,
    }
  })
  return { all, places, stateRows }
}

type Mode = 'phone' | 'tablet' | 'desktop'

const PANEL_FONT = "'Montserrat', 'Inter', system-ui, sans-serif"

function currentMode(): Mode {
  if (typeof window === 'undefined') return 'desktop'
  const w = window.innerWidth
  return w < 768 ? 'phone' : w < 1024 ? 'tablet' : 'desktop'
}

function headerBottom(): number {
  const h = document.querySelector('[data-ba-parent-header]')
  return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0
}

/* --------------------------------- map ---------------------------------- */

let mapsConfigPromise: Promise<string | null> | null = null
function fetchBrowserKey(): Promise<string | null> {
  if (!mapsConfigPromise) {
    mapsConfigPromise = fetch('/api/google-maps/config', { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!res.ok) return null
        const data = (await res.json()) as { browserKey?: unknown }
        return typeof data.browserKey === 'string' && data.browserKey.trim() ? data.browserKey.trim() : null
      })
      .catch(() => null)
  }
  return mapsConfigPromise
}

interface PickerMapProps {
  rows: Row[]
  visible: Set<string>
  hovered: string | null
  selected: string
  onHover: (value: string | null) => void
  onPick: (value: string) => void
  onFail: () => void
}

function rectsOverlap(a: ScreenRect, b: ScreenRect, pad = 0): boolean {
  return a.left < b.right + pad && b.left - pad < a.right && a.top < b.bottom + pad && b.top - pad < a.bottom
}

function singleStateOf(cluster: PinNodeCluster, rowByValue: ReadonlyMap<string, Row>): string | null {
  let state: string | null = null
  for (const it of cluster.items) {
    const st = rowByValue.get(it.id)?.states[0]
    if (!st) return null
    if (state === null) state = st
    else if (state !== st) return null
  }
  return state
}

/**
 * Cluster pins within each state first so an unmerged single-pin label width
 * in one state (e.g. "Indian-Celina") does not absorb an adjacent state's
 * already-clustered circle (Missouri) at overview zooms such as 1024px.
 * Different states still merge if their post-cluster markers overlap.
 */
function layoutPickerPins(
  items: readonly PinInput[],
  rowByValue: ReadonlyMap<string, Row>,
  zoom: number,
  metrics: ReturnType<typeof makePinMetrics>,
): PinNode[] {
  const byState = new Map<string, PinInput[]>()
  for (const it of items) {
    const st = rowByValue.get(it.id)?.states[0] ?? it.id
    const bucket = byState.get(st)
    if (bucket) bucket.push(it)
    else byState.set(st, [it])
  }

  const work: PinNode[] = []
  for (const group of Array.from(byState.values())) {
    work.push(...layoutPins(group, zoom, metrics))
  }

  const rectOf = (n: PinNode): ScreenRect => ({
    left: n.x - n.w / 2,
    top: n.y - n.h / 2,
    right: n.x + n.w / 2,
    bottom: n.y + n.h / 2,
  })

  let merged = true
  let guard = 0
  while (merged && guard < 100) {
    merged = false
    guard += 1
    outer: for (let i = 0; i < work.length; i += 1) {
      const ri = rectOf(work[i])
      for (let j = i + 1; j < work.length; j += 1) {
        if (!rectsOverlap(ri, rectOf(work[j]), metrics.gap / 2)) continue
        const nodeA = work[i]
        const nodeB = work[j]
        const itemsA = nodeA.type === 'cluster' ? nodeA.items : [nodeA.item]
        const itemsB = nodeB.type === 'cluster' ? nodeB.items : [nodeB.item]
        const members = [...itemsA, ...itemsB]
        let sx = 0
        let sy = 0
        for (const it of members) {
          const p = projectWorld(it.lat, it.lng, zoom)
          sx += p.x
          sy += p.y
        }
        const cx = sx / members.length
        const cy = sy / members.length
        const size = metrics.clusterSize(members.length)
        const ids = members.map((it) => it.id).sort()
        const center = unprojectWorld(cx, cy, zoom)
        const combined: PinNodeCluster = {
          type: 'cluster',
          key: `c:${ids.join('|')}`,
          ids,
          x: cx,
          y: cy,
          w: size,
          h: size,
          lat: center.lat,
          lng: center.lng,
          items: members,
        }
        work.splice(j, 1)
        work.splice(i, 1, combined)
        merged = true
        break outer
      }
    }
  }
  return work
}

function computePickerFit(
  items: readonly PinInput[],
  rowByValue: ReadonlyMap<string, Row>,
  view: { w: number; h: number },
  pad: FitPadding,
  metrics: ReturnType<typeof makePinMetrics>,
  opts: { minZoom?: number; maxZoom?: number; step?: number } = {},
): { zoom: number; center: { lat: number; lng: number } } | null {
  if (items.length === 0) return null
  const minZoom = opts.minZoom ?? 3.5
  const maxZoom = opts.maxZoom ?? 11.5
  const step = opts.step ?? 0.25
  const availW = Math.max(40, view.w - pad.left - pad.right)
  const availH = Math.max(40, view.h - pad.top - pad.bottom)

  let chosen = minZoom
  let box: ScreenRect | null = null
  for (let z = maxZoom; z >= minZoom - 1e-9; z -= step) {
    const nodes = layoutPickerPins(items, rowByValue, z, metrics)
    const b: ScreenRect = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
    for (const n of nodes) {
      let hw = n.w / 2
      let hh = n.h / 2
      if (n.type === 'cluster') {
        const stateName = singleStateOf(n, rowByValue)
        if (stateName) {
          hw = (measureLabel(stateName, 12.5) + measureLabel(String(n.items.length), 11) + 34) / 2
          hh = 15
        }
      }
      b.left = Math.min(b.left, n.x - hw)
      b.top = Math.min(b.top, n.y - hh)
      b.right = Math.max(b.right, n.x + hw)
      b.bottom = Math.max(b.bottom, n.y + hh)
    }
    chosen = z
    box = b
    if (b.right - b.left <= availW && b.bottom - b.top <= availH) break
  }
  if (!box) return null
  const cx = (box.left + box.right) / 2 - (pad.left - pad.right) / 2
  const cy = (box.top + box.bottom) / 2 - (pad.top - pad.bottom) / 2
  return { zoom: chosen, center: unprojectWorld(cx, cy, chosen) }
}

function PickerMap({ rows, visible, hovered, selected, onHover, onPick, onFail }: PickerMapProps) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [mapsApi, setMapsApi] = useState<GoogleMapsApi | null>(null)
  const [map, setMap] = useState<GoogleMap | null>(null)
  const [zoom, setZoom] = useState(5)
  const [view, setView] = useState({ w: 0, h: 0 })
  const [moved, setMoved] = useState(false)
  const [fontsTick, setFontsTick] = useState(0)
  const [cameraTick, setCameraTick] = useState(0)
  const fittedRef = useRef<{ zoom: number; x: number; y: number } | null>(null)
  const cameraRafRef = useRef<number | null>(null)
  const handlers = useRef({ onHover, onPick, onFail })
  handlers.current = { onHover, onPick, onFail }

  const pinned = useMemo(() => rows.filter((r) => typeof r.lat === 'number' && typeof r.lng === 'number'), [rows])
  const rowByValue = useMemo(() => new Map(pinned.map((r) => [r.value, r])), [pinned])

  const framed = useMemo(() => {
    const shown = pinned.filter((r) => visible.has(r.value))
    return shown.length ? shown : pinned
  }, [pinned, visible])

  const framedKey = useMemo(() => framed.map((r) => r.value).join(','), [framed])

  const metrics = useMemo(() => makePinMetrics(false), [])

  const pinInputs = useMemo<PinInput[]>(
    () =>
      framed.map((r) => ({
        id: r.value,
        lat: r.lat as number,
        lng: r.lng as number,
        label: r.short,
        name: r.title,
      })),
    [framed],
  )

  const nodes = useMemo(
    () => layoutPickerPins(pinInputs, rowByValue, zoom, metrics),
    // fontsTick re-measures label widths once webfont loads
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pinInputs, rowByValue, zoom, metrics, fontsTick],
  )

  // Re-measure pin labels once Montserrat finishes loading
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

  // Load Google Maps API and initialize clean pastel park map matching Find Us Across America
  useEffect(() => {
    let cancelled = false
    fetchBrowserKey()
      .then((key) => {
        if (!key) throw new Error('no key')
        return loadGoogleMapsApi(key)
      })
      .then((api) => {
        if (cancelled) return
        setMapsApi(api)
      })
      .catch(() => {
        if (!cancelled) handlers.current.onFail()
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!mapsApi || !canvasRef.current) return
    const mapOptions: GoogleMapOptions & { isFractionalZoomEnabled?: boolean } = {
      center: { lat: 39.5, lng: -82.0 },
      zoom: 5,
      minZoom: 3,
      maxZoom: 15,
      mapTypeId: 'roadmap',
      styles: EXPLORER_MAP_STYLE,
      disableDefaultUI: true,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      clickableIcons: false,
      gestureHandling: 'greedy',
      keyboardShortcuts: false,
      backgroundColor: '#f3f2ee',
      isFractionalZoomEnabled: true,
    }
    const m = new mapsApi.Map(canvasRef.current, mapOptions)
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
      setMap(null)
    }
  }, [mapsApi])

  // Track picker map size (handles panel open, close -> 0x0, reopen, window resize)
  useEffect(() => {
    const el = boxRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const read = () => {
      const r = el.getBoundingClientRect()
      const w = Math.round(r.width)
      const h = Math.round(r.height)
      setView((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (map && mapsApi && view.w > 0 && view.h > 0) {
      mapsApi.event.trigger(map, 'resize')
    }
  }, [map, mapsApi, view.w, view.h])

  const fitPadding = useMemo<FitPadding>(
    () => ({ top: 28, right: 64, bottom: 34, left: 20 }),
    [],
  )

  const applyCamera = useCallback(
    (z: number, center: { lat: number; lng: number }, isFitted = true) => {
      if (!map) return
      if (isFitted) {
        const w = projectWorld(center.lat, center.lng, z)
        fittedRef.current = { zoom: z, x: w.x, y: w.y }
        setMoved(false)
      }
      map.setOptions({ center, zoom: z })
      setZoom(z)
      setCameraTick((t) => t + 1)
    },
    [map],
  )

  const fitFramed = useCallback(() => {
    if (!map || view.w < 40 || view.h < 40 || pinInputs.length === 0) return
    if (pinInputs.length === 1) {
      applyCamera(9, { lat: pinInputs[0].lat, lng: pinInputs[0].lng }, true)
      return
    }
    const fit = computePickerFit(pinInputs, rowByValue, view, fitPadding, metrics, { minZoom: 3.5, maxZoom: 11.5, step: 0.25 })
    if (fit) applyCamera(fit.zoom, fit.center, true)
  }, [map, view, pinInputs, rowByValue, fitPadding, metrics, applyCamera])

  // Fit whenever the filtered places or map dimensions change (including reopen)
  useEffect(() => {
    if (!map || !mapsApi || view.w < 40 || view.h < 40) return
    fitFramed()
    const once = mapsApi.event.addListenerOnce(map, 'idle', () => {
      setCameraTick((t) => t + 1)
    })
    return () => once.remove()
  }, [map, mapsApi, view.w, view.h, framedKey, fontsTick, fitFramed])

  // Keep pin overlay translated smoothly with map pan/zoom
  const refOrigin = useMemo(() => {
    if (nodes.length === 0) return { x: 0, y: 0 }
    let sx = 0
    let sy = 0
    for (const n of nodes) {
      sx += n.x
      sy += n.y
    }
    return { x: Math.round(sx / nodes.length), y: Math.round(sy / nodes.length) }
  }, [nodes])

  const syncLayer = useRef<() => void>(() => {})
  syncLayer.current = () => {
    const el = wrapRef.current
    const c = map?.getCenter()
    if (!el || !c || view.w === 0) return
    const cw = projectWorld(c.lat(), c.lng(), zoom)
    const tx = view.w / 2 - (cw.x - refOrigin.x)
    const ty = view.h / 2 - (cw.y - refOrigin.y)
    el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
  }

  useLayoutEffect(() => {
    syncLayer.current()
  })

  useEffect(() => {
    if (!map) return
    const bump = () => {
      syncLayer.current()
      if (cameraRafRef.current === null) {
        cameraRafRef.current = window.requestAnimationFrame(() => {
          cameraRafRef.current = null
          setCameraTick((t) => t + 1)
        })
      }
    }
    const l1 = map.addListener('bounds_changed', bump)
    const l2 = map.addListener('center_changed', bump)
    return () => {
      l1.remove()
      l2.remove()
      if (cameraRafRef.current !== null) {
        window.cancelAnimationFrame(cameraRafRef.current)
        cameraRafRef.current = null
      }
    }
  }, [map])

  // Render every single-state cluster pill with the full spelled-out state name
  // (never 2-letter abbreviations like "IN" or "AL"). If centered placement
  // would collide with a neighbor or clip the map edge, search the smallest
  // anchor offset (dx, dy) that clears all pills and controls cleanly.
  const clusterMeta = useMemo(() => {
    const out = new Map<string, { label: string | null; w: number; h: number; dx: number; dy: number }>()
    const c = map?.getCenter()
    if (!c || view.w < 40 || view.h < 40) return out
    const cw = projectWorld(c.lat(), c.lng(), zoom)
    const obstacles: ScreenRect[] = [
      { left: view.w - 58, top: 0, right: view.w, bottom: 108 },
      { left: 0, top: view.h - 26, right: view.w, bottom: view.h },
    ]
    if (moved) obstacles.push({ left: 0, top: 0, right: 148, bottom: 58 })

    const rectFor = (n: PinNode, w: number, h: number, dx = 0, dy = 0): ScreenRect => {
      const left = view.w / 2 + (n.x + dx - cw.x) - w / 2
      const top = view.h / 2 + (n.y + dy - cw.y) - h / 2
      return { left, top, right: left + w, bottom: top + h }
    }

    // Seed fixed single pins first; place state cluster pills west-to-east so
    // an unplaced neighbor's raw circle never forces a western pill off-state.
    const chosenRects = new Map<string, ScreenRect>()
    for (const n of nodes) {
      if (n.type === 'single') chosenRects.set(n.key, rectFor(n, n.w, n.h))
    }

    const clusters = nodes
      .filter((n): n is PinNodeCluster => n.type === 'cluster')
      .sort((a, b) => a.x - b.x || a.y - b.y)

    const GAP = 8
    for (const n of clusters) {
      const stateName = singleStateOf(n, rowByValue)
      if (!stateName) {
        chosenRects.set(n.key, rectFor(n, n.w, n.h))
        continue
      }
      const countStr = String(n.items.length)
      const pillW = measureLabel(stateName, 12.5) + measureLabel(countStr, 11) + 34
      const pillH = 30
      const base = rectFor(n, pillW, pillH)

      // Leave offscreen clusters at their geographic anchor instead of pulling them on-screen.
      if (base.right < -10 || base.left > view.w + 10 || base.bottom < -10 || base.top > view.h + 10) {
        out.set(n.key, { label: stateName, w: pillW, h: pillH, dx: 0, dy: 0 })
        chosenRects.set(n.key, base)
        continue
      }

      const candMap = new Map<string, { dx: number; dy: number; d: number }>()
      const addCand = (dx: number, dy: number) => {
        const rdx = Math.round(dx)
        const rdy = Math.round(dy)
        if (Math.abs(rdx) > 84 || Math.abs(rdy) > 56) return
        const k = `${rdx},${rdy}`
        if (!candMap.has(k)) candMap.set(k, { dx: rdx, dy: rdy, d: Math.hypot(rdx, rdy) })
      }

      addCand(0, 0)
      const edgeDx =
        base.left < 8 ? Math.ceil(8 - base.left) : base.right > view.w - 8 ? Math.floor(view.w - 8 - base.right) : 0
      const edgeDy =
        base.top < 8 ? Math.ceil(8 - base.top) : base.bottom > view.h - 26 ? Math.floor(view.h - 26 - base.bottom) : 0
      addCand(edgeDx, edgeDy)

      for (const [k, other] of Array.from(chosenRects.entries())) {
        if (k === n.key) continue
        const clearRight = Math.ceil(other.right + GAP - base.left)
        const clearLeft = Math.floor(other.left - GAP - base.right)
        const clearAbove = Math.floor(other.top - GAP - base.bottom)
        const clearBelow = Math.ceil(other.bottom + GAP - base.top)
        addCand(clearRight, edgeDy)
        addCand(clearLeft, edgeDy)
        addCand(edgeDx, clearAbove)
        addCand(edgeDx, clearBelow)
        addCand(clearRight, clearAbove)
        addCand(clearLeft, clearAbove)
      }

      for (let dy = -44; dy <= 44; dy += 6) {
        for (let dx = -48; dx <= 72; dx += 6) addCand(dx, dy)
      }

      const candidates = Array.from(candMap.values()).sort(
        (a, b) => a.d - b.d || Math.abs(a.dy) - Math.abs(b.dy) || b.dx - a.dx,
      )

      let placed = false
      for (const candOffset of candidates) {
        const cand = rectFor(n, pillW, pillH, candOffset.dx, candOffset.dy)
        const inFrame = cand.left >= 8 && cand.right <= view.w - 8 && cand.top >= 8 && cand.bottom <= view.h - 26
        if (!inFrame) continue
        if (obstacles.some((o) => rectsOverlap(cand, o, 4))) continue
        let hitsOther = false
        for (const [k, other] of Array.from(chosenRects.entries())) {
          if (k === n.key) continue
          if (rectsOverlap(cand, other, GAP)) {
            hitsOther = true
            break
          }
        }
        if (!hitsOther) {
          out.set(n.key, { label: stateName, w: pillW, h: pillH, dx: candOffset.dx, dy: candOffset.dy })
          chosenRects.set(n.key, cand)
          placed = true
          break
        }
      }
      if (!placed) {
        chosenRects.set(n.key, rectFor(n, n.w, n.h))
      }
    }
    return out
    // cameraTick updates screen-space clearance after pan/zoom
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, map, view.w, view.h, zoom, moved, rowByValue, cameraTick])

  // When a hovered/selected park is inside a cluster, float its crisp dark-forest name badge
  // right above its cluster so hovering any left-list item immediately shows its place name.
  const clusterCallout = useMemo(() => {
    const focusId = hovered || (selected !== 'all' && !selected.startsWith('state:') ? selected : null)
    if (!focusId || !map || view.w < 40 || view.h < 40) return null
    const parentCluster = nodes.find((n): n is PinNodeCluster => n.type === 'cluster' && n.ids.includes(focusId))
    if (!parentCluster) return null
    const row = rowByValue.get(focusId)
    if (!row) return null
    const c = map.getCenter()
    if (!c) return null
    const cw = projectWorld(c.lat(), c.lng(), zoom)
    const meta = clusterMeta.get(parentCluster.key)
    const px = view.w / 2 + (parentCluster.x + (meta?.dx ?? 0) - cw.x)
    const py = view.h / 2 + (parentCluster.y + (meta?.dy ?? 0) - cw.y)
    const ch = meta ? meta.h : parentCluster.h
    const pillW = measureLabel(row.short, 12.5) + 26
    const pillH = 28
    const left = Math.min(Math.max(px - pillW / 2, 10), Math.max(10, view.w - pillW - 60))
    let top = py - ch / 2 - pillH - 8
    if (top < 10) top = py + ch / 2 + 8
    return { row, left, top }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovered, selected, nodes, rowByValue, map, view.w, view.h, zoom, clusterMeta, cameraTick])

  const handleClusterClick = useCallback(
    (cluster: PinNodeCluster) => {
      if (!map) return
      if (view.w > 40 && view.h > 40) {
        const obstacles: ScreenRect[] = [
          { left: 0, top: 0, right: 148, bottom: 58 },
          { left: view.w - 58, top: 0, right: view.w, bottom: 108 },
          { left: 0, top: view.h - 26, right: view.w, bottom: view.h },
        ]
        const pad: FitPadding = { top: 60, right: 62, bottom: 34, left: 20 }
        const clean = findCleanCamera(pinInputs, cluster.items, view, pad, metrics, {
          minZoom: Math.min(14, zoom + 0.5),
          maxZoom: 14,
          requireSplit: true,
          obstacles,
          edgeMargin: 6,
        })
        if (clean) {
          applyCamera(clean.zoom, clean.center, false)
          return
        }
      }
      const nextZ = zoomToSplit(cluster, zoom, metrics, 14)
      applyCamera(nextZ, { lat: cluster.lat, lng: cluster.lng }, false)
    },
    [map, view, pinInputs, metrics, zoom, applyCamera],
  )

  const nudgeZoom = (delta: number) => {
    if (!map) return
    const z = map.getZoom()
    if (typeof z !== 'number') return
    map.setZoom(Math.max(3, Math.min(15, (delta > 0 ? Math.floor(z + 0.01) : Math.ceil(z - 0.01)) + delta)))
  }

  return (
    <div ref={boxRef} className="relative h-full w-full overflow-hidden rounded-[4px] bg-[#f3f2ee]" data-ba-dest-map="">
      <div ref={canvasRef} className="absolute inset-0" />

      {/* Crisp DOM pin capsules matching Find Us Across America */}
      {map && nodes.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          <div ref={wrapRef} className="absolute left-0 top-0 will-change-transform">
            {nodes.map((n) => {
              if (n.type === 'cluster') {
                const marked = (hovered && n.ids.includes(hovered)) || (selected && n.ids.includes(selected))
                const meta = clusterMeta.get(n.key)
                const w = meta ? meta.w : n.w
                const h = meta ? meta.h : n.h
                const left = n.x + (meta?.dx ?? 0) - refOrigin.x - w / 2
                const top = n.y + (meta?.dy ?? 0) - refOrigin.y - h / 2
                const names = n.items.map((it) => it.label).join(', ')
                return (
                  <button
                    key={n.key}
                    type="button"
                    data-ba-dest-pin=""
                    data-kind="cluster"
                    aria-label={`${n.items.length} parks: ${names}. Zoom in`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleClusterClick(n)}
                    onMouseEnter={() => handlers.current.onHover(null)}
                    className="pointer-events-auto absolute flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a227] focus-visible:ring-offset-2"
                    style={{ left, top, width: w, height: h, zIndex: marked ? 35 : 15 }}
                  >
                    {meta?.label ? (
                      <span
                        className={`inline-flex h-full w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] px-2.5 text-[12.5px] font-semibold leading-none text-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-colors ${
                          marked ? 'border-[#c9a227] bg-[#0f2918]' : 'border-white bg-[#163822] hover:bg-[#0f2918]'
                        }`}
                      >
                        <span>{meta.label}</span>
                        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white/20 px-1 text-[11px] font-bold tabular-nums text-white">
                          {n.items.length}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`flex h-full w-full items-center justify-center rounded-full border-2 text-[13.5px] font-semibold tabular-nums text-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-colors ${
                          marked ? 'border-[#c9a227] bg-[#0f2918]' : 'border-white bg-[#163822] hover:bg-[#0f2918]'
                        }`}
                      >
                        {n.items.length}
                      </span>
                    )}
                  </button>
                )
              }

              const isHover = hovered === n.id
              const isSel = selected === n.id
              const active = isHover || isSel
              const left = n.x - refOrigin.x - n.w / 2
              const top = n.y - refOrigin.y - n.h / 2
              const base: CSSProperties = {
                left,
                top,
                width: n.w,
                height: n.h,
                zIndex: isHover ? 45 : isSel ? 40 : 20,
              }
              return (
                <button
                  key={n.key}
                  type="button"
                  data-ba-dest-pin=""
                  data-kind="pin"
                  data-id={n.id}
                  aria-label={`Select ${n.item.name}`}
                  aria-pressed={isSel}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handlers.current.onPick(n.id)}
                  onMouseEnter={() => handlers.current.onHover(n.id)}
                  onMouseLeave={() => handlers.current.onHover(null)}
                  onFocus={() => handlers.current.onHover(n.id)}
                  onBlur={() => handlers.current.onHover(null)}
                  className="group pointer-events-auto absolute flex cursor-pointer items-center justify-center focus-visible:outline-none"
                  style={base}
                >
                  <span
                    className={`flex items-center justify-center whitespace-nowrap rounded-full text-[13px] font-semibold leading-none shadow-[0_1px_3px_rgba(0,0,0,0.2),0_0_0_1px_rgba(0,0,0,0.06)] transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#c9a227] group-focus-visible:ring-offset-1 ${
                      active ? 'bg-[#163822] text-white' : 'bg-white text-[#1c2520] hover:bg-[#163822] hover:text-white'
                    }`}
                    style={{ width: n.capsuleW, height: metrics.capsuleH }}
                  >
                    {n.item.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Floating dark-forest park pill when hovering/selecting a park inside a cluster */}
      {clusterCallout && (
        <div
          aria-hidden="true"
          data-ba-dest-callout=""
          className="pointer-events-none absolute z-[30] inline-flex h-[28px] items-center whitespace-nowrap rounded-full border border-[#c9a227] bg-[#163822] px-3 text-[12.5px] font-semibold leading-none text-white shadow-[0_3px_10px_rgba(16,24,19,0.28)]"
          style={{ left: clusterCallout.left, top: clusterCallout.top }}
        >
          {clusterCallout.row.short}
        </div>
      )}

      {/* Map controls matching Find Us Across America */}
      {map && (
        <>
          {moved && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={fitFramed}
              className="absolute left-3 top-3 z-[20] inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#d9dedb] bg-white px-2.5 text-[13px] font-semibold text-[#1c2520] shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:bg-[#f4f6f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
            >
              <RecentreIcon className="h-3.5 w-3.5" /> Reset view
            </button>
          )}
          <div className="absolute right-3 top-3 z-[20] flex flex-col overflow-hidden rounded-[4px] border border-[#d9dedb] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => nudgeZoom(1)}
              aria-label="Zoom in"
              className={`${mapControlClass} rounded-none border-0 shadow-none`}
            >
              <PlusIcon />
            </button>
            <span aria-hidden="true" className="h-px bg-[#e5e8e6]" />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => nudgeZoom(-1)}
              aria-label="Zoom out"
              className={`${mapControlClass} rounded-none border-0 shadow-none`}
            >
              <MinusIcon />
            </button>
          </div>
        </>
      )}

      {!map && (
        <p className="absolute inset-0 flex items-center justify-center text-[13px] font-medium text-[#5b6660]" aria-hidden="true">
          Loading map
        </p>
      )}
    </div>
  )
}

/* ------------------------------- picker --------------------------------- */

export interface DestinationPickerProps {
  /** Same id the old select had, kept on the hidden native select. */
  selectId: string
  value: string
  onChange: (value: string) => void
  options: readonly DestinationSelectOption[]
  states: readonly DestinationState[]
  /** Element id of the check-in trigger to open after a place is picked. */
  openAfterPickId?: string
  /** Element to focus after a state or pass is picked (dates do not apply). */
  focusAfterStateSelector?: string
  label?: string
}

export default function DestinationPicker({
  selectId,
  value,
  onChange,
  options,
  states,
  openAfterPickId,
  focusAfterStateSelector,
  label = 'Location',
}: DestinationPickerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const triggerId = `${selectId}-where`
  const panelId = `${uid}-panel`
  const listId = `${uid}-list`
  const inputId = `${uid}-search`

  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  const [open, setOpen] = useState(false)
  const [everOpened, setEverOpened] = useState(false)
  const [mode, setMode] = useState<Mode>('desktop')
  const [query, setQuery] = useState('')
  const [chip, setChip] = useState<string>('all')
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState<string | null>(null)
  const [mapFailed, setMapFailed] = useState(false)
  const [chosen, setChosen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  const [shown, setShown] = useState(false)
  const keyboardNav = useRef(false)

  const { all, places, stateRows } = useMemo(() => buildRows(options, states), [options, states])
  const pinRows = useMemo(() => places.filter((r) => r.kind === 'place'), [places])

  const visibleRows = useMemo(() => {
    const q = query.trim()
    const inChip = (r: Row) => chip === 'all' || r.states.includes(chip)
    const placeHits = places.filter((r) => inChip(r) && matches(r, q))
    const rows: Row[] = []
    if (chip === 'all' && (!q || matches(all, q))) rows.push(all)
    if (chip !== 'all') {
      // A state pill puts "See all in <State>" first, then its places.
      rows.push(...stateRows.filter((r) => r.states.includes(chip) && matches(r, q)))
      rows.push(...placeHits.filter((r) => r.kind === 'place'))
      rows.push(...placeHits.filter((r) => r.kind === 'pass'))
      return rows
    }
    if (!q) {
      rows.push(...placeHits.filter((r) => r.kind === 'place'))
      rows.push(...placeHits.filter((r) => r.kind === 'pass'))
      return rows
    }
    // Typing: a state named directly ("mo", "missouri") leads; places next;
    // states found only through one of their parks follow the places.
    const direct = stateRows.filter((r) => matches({ ...r, keywords: norm(`${r.short} ${STATE_CODES[r.short] ?? ''}`) }, q))
    const indirect = stateRows.filter((r) => !direct.includes(r) && matches(r, q))
    rows.push(...direct)
    rows.push(...placeHits.filter((r) => r.kind === 'place'))
    rows.push(...placeHits.filter((r) => r.kind === 'pass'))
    rows.push(...indirect)
    return rows
  }, [query, chip, places, stateRows, all])

  const visibleSet = useMemo(() => new Set(visibleRows.map((r) => r.value)), [visibleRows])

  useEffect(() => {
    setActive(0)
  }, [query, chip])

  const activeRow = visibleRows[Math.min(active, Math.max(0, visibleRows.length - 1))]
  const activeId = activeRow ? `${uid}-opt-${activeRow.value.replace(/[^a-zA-Z0-9]/g, '-')}` : undefined

  const display = value === 'all' && !chosen ? 'Where to?' : destinationDisplay(value, options)

  /* --- position: attached under the bar, the width of its content column --- */
  const place = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const m = currentMode()
    setMode(m)
    if (m === 'phone') {
      setPos(null)
      return
    }
    const form = trigger.closest('form')
    const column = (form?.firstElementChild as HTMLElement | null) ?? form
    if (!form || !column) return
    const cs = getComputedStyle(column)
    const colRect = column.getBoundingClientRect()
    const left = colRect.left + parseFloat(cs.paddingLeft || '0')
    const width = colRect.width - parseFloat(cs.paddingLeft || '0') - parseFloat(cs.paddingRight || '0')
    const anchorBottom = m === 'desktop' ? form.getBoundingClientRect().bottom : trigger.getBoundingClientRect().bottom + 6
    const vh = window.innerHeight
    const height = Math.max(260, Math.min(m === 'desktop' ? 620 : 640, vh - anchorBottom - 16))
    setPos({ top: anchorBottom, left, width, height })
  }, [])

  const openPanel = useCallback(() => {
    const m = currentMode()
    setMode(m)
    setQuery('')
    setChip(value.startsWith('state:') ? value.slice(6) : 'all')
    setEverOpened(true)
    if (m !== 'phone') {
      // Bring the bar up under the header so the panel has room below it.
      const trigger = triggerRef.current
      const form = trigger?.closest('form')
      if (trigger && form) {
        const ref = m === 'desktop' ? form.getBoundingClientRect().top : trigger.getBoundingClientRect().top - 12
        const delta = ref - headerBottom()
        if (Math.abs(delta) > 2) {
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          window.scrollTo({ top: window.scrollY + delta, behavior: reduce ? 'auto' : 'smooth' })
        }
      }
    }
    place()
    setOpen(true)
  }, [place, value])

  const closePanel = useCallback((refocus: boolean) => {
    setOpen(false)
    setHovered(null)
    if (refocus) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  const pick = useCallback(
    (row: Row) => {
      onChange(row.value)
      setChosen(true)
      setOpen(false)
      setHovered(null)
      const toDates = row.kind === 'place' || row.kind === 'all'
      window.setTimeout(() => {
        if (toDates && openAfterPickId) {
          const el = document.getElementById(openAfterPickId) as HTMLButtonElement | null
          if (el) {
            // Leave room for the calendar to open below the field, under the header.
            const r = el.getBoundingClientRect()
            const top = headerBottom()
            if (r.top < top || r.bottom + 384 > window.innerHeight) {
              // Where the bar stacks (phones), keep the chosen place in view above the dates.
              const where = triggerRef.current?.getBoundingClientRect()
              const lead = where && where.bottom <= r.top ? r.top - where.top : 0
              window.scrollTo({ top: Math.max(0, window.scrollY + r.top - lead - top - 12), behavior: 'auto' })
            }
            el.focus({ preventScroll: true })
            if (el.getAttribute('aria-expanded') !== 'true') el.click()
            return
          }
        }
        const next = focusAfterStateSelector
          ? (triggerRef.current?.closest('form')?.querySelector(focusAfterStateSelector) as HTMLElement | null)
          : null
        ;(next ?? triggerRef.current)?.focus({ preventScroll: true })
      }, 30)
    },
    [onChange, openAfterPickId, focusAfterStateSelector]
  )

  /* --- open effects: slide-in, focus, outside click, scroll tracking, widgets --- */
  useEffect(() => {
    if (!open) {
      setShown(false)
      return
    }
    const root = document.documentElement
    root.setAttribute('data-ba-dest-open', '1')
    let raf2 = 0
    const raf = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setShown(true))
      inputRef.current?.focus({ preventScroll: true })
    })
    const phone = currentMode() === 'phone'
    const prevOverflow = document.body.style.overflow
    if (phone) document.body.style.overflow = 'hidden'

    const onScroll = () => {
      if (currentMode() === 'phone') return
      const form = triggerRef.current?.closest('form')
      if (form) {
        const r = form.getBoundingClientRect()
        if (r.bottom < headerBottom() - 4 || r.top > window.innerHeight) {
          closePanel(false)
          return
        }
      }
      place()
    }
    const onResize = () => place()
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node | null
      if (!t) return
      if (panelRef.current?.contains(t) || triggerRef.current?.contains(t)) return
      closePanel(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('pointerdown', onDown, true)
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(raf2)
      root.removeAttribute('data-ba-dest-open')
      if (phone) document.body.style.overflow = prevOverflow
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('pointerdown', onDown, true)
    }
  }, [open, place, closePanel])

  // Keep the active row in view while moving with the arrow keys.
  useEffect(() => {
    if (!open || !activeId || !keyboardNav.current) return
    const el = document.getElementById(activeId)
    el?.scrollIntoView({ block: 'nearest' })
  }, [open, activeId])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      closePanel(true)
      return
    }
    if (e.key === 'Tab') {
      // Phone sheet is modal: keep focus inside it.
      if (mode !== 'phone') return
      const items = panelRef.current?.querySelectorAll<HTMLElement>('input, button:not([disabled])')
      if (!items || !items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
      return
    }
    if (e.target !== inputRef.current) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      keyboardNav.current = true
      setActive((i) => Math.min(visibleRows.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      keyboardNav.current = true
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Home' && e.ctrlKey) {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End' && e.ctrlKey) {
      e.preventDefault()
      setActive(visibleRows.length - 1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeRow) pick(activeRow)
    }
  }

  // Desktop/tablet: leaving the panel with Tab closes it.
  const onBlurCapture = (e: React.FocusEvent) => {
    if (mode === 'phone') return
    const next = e.relatedTarget as Node | null
    if (!next) return
    if (panelRef.current?.contains(next) || triggerRef.current?.contains(next)) return
    closePanel(false)
  }

  const onTriggerKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      openPanel()
    }
  }

  const showMap = mode === 'desktop' && !mapFailed
  const hoverForMap = hovered ?? (keyboardNav.current ? activeRow?.value ?? null : null)

  const chipClass = (on: boolean) =>
    on
      ? 'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border-[1.5px] border-[#222222] bg-[#f7f7f7] px-3.5 text-[13px] font-semibold text-[#222222]'
      : 'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-[#dddddd] bg-white px-3.5 text-[13px] font-medium text-[#222222] transition-colors hover:border-[#222222]'

  const groupLabel = (row: Row, prev: Row | undefined): string | null => {
    const g = (r: Row) => (r.kind === 'place' ? 'place' : r.kind === 'pass' ? 'pass' : r.kind === 'state' ? 'state' : 'all')
    if (prev && g(prev) === g(row)) return null
    if (row.kind === 'place') return 'Bookable parks & lodging'
    if (row.kind === 'pass') return 'Passes'
    if (row.kind === 'state') return 'By state'
    return null
  }

  const panel = (
    <div
      ref={panelRef}
      id={panelId}
      role="dialog"
      aria-modal={mode === 'phone' ? true : undefined}
      aria-label="Choose where to stay"
      data-ba-dest-panel={mode}
      onKeyDown={onKeyDown}
      onBlurCapture={onBlurCapture}
      className={
        mode === 'phone'
          ? `fixed inset-0 z-[10070] ${open ? 'flex' : 'hidden'} flex-col bg-white transition-transform duration-[260ms] ease-out motion-reduce:transition-none ${
              shown ? 'translate-y-0' : 'translate-y-full'
            }`
          : `fixed z-[10050] ${open ? 'flex' : 'hidden'} flex-col overflow-hidden rounded-[4px] border border-[#dfe2dd] bg-white shadow-[0_18px_44px_rgba(16,24,19,0.18)] transition-opacity duration-150 motion-reduce:transition-none ${
              shown ? 'opacity-100' : 'opacity-0'
            }`
      }
      style={
        mode === 'phone' || !pos
          ? { fontFamily: PANEL_FONT }
          : { fontFamily: PANEL_FONT, top: pos.top, left: pos.left, width: pos.width, height: pos.height }
      }
    >
      {mode === 'phone' && (
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#eceeea] pl-4 pr-1.5" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
          <p className="text-[17px] font-semibold text-[#1c2520]">Where to?</p>
          <button
            type="button"
            onClick={() => closePanel(true)}
            className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] px-3 text-[14px] font-semibold text-[#163822] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
          >
            <span aria-hidden="true" className="text-[22px] font-light leading-none">
              ×
            </span>
            Close
          </button>
        </div>
      )}

      <div className={`shrink-0 ${mode === 'phone' ? 'px-4 pt-3' : 'px-5 pt-4'}`}>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="#4b564f"
              strokeWidth={1.8}
              strokeLinecap="round"
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2"
            >
              <circle cx="8.75" cy="8.75" r="5.75" />
              <path d="M13.2 13.2L17 17" />
            </svg>
            <label htmlFor={inputId} className="sr-only">
              Search parks, forests or states
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeId}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder="Search parks, forests or states"
              value={query}
              onChange={(e) => {
                keyboardNav.current = false
                setQuery(e.target.value)
              }}
              data-ba-dest-search=""
              className="h-12 w-full rounded-[4px] border border-[#cfd4cf] bg-white pl-11 pr-10 text-[16px] font-medium text-[#1c2520] placeholder:font-normal placeholder:text-[#6b746e] lg:text-[15px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[4px] text-[20px] font-light leading-none text-[#4b564f] hover:text-[#1c2520] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
                aria-label="Clear search"
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
          {mode !== 'phone' && (
            <button
              type="button"
              onClick={() => closePanel(true)}
              className="inline-flex h-12 items-center rounded-[4px] px-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#163822] hover:text-[#0d2416] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
            >
              Close
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by state"
          className={`ba-dest-chips -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-3 ${mode === 'phone' ? '' : 'flex-wrap'}`}
        >
          <button type="button" aria-pressed={chip === 'all'} onClick={() => setChip('all')} className={chipClass(chip === 'all')}>
            All
          </button>
          {states.map((st) => (
            <button
              key={st.name}
              type="button"
              aria-pressed={chip === st.name}
              onClick={() => setChip(chip === st.name ? 'all' : st.name)}
              className={chipClass(chip === st.name)}
            >
              {st.name}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid min-h-0 flex-1 border-t border-[#eceeea] ${
          showMap ? 'grid-cols-[420px_minmax(0,1fr)] xl:grid-cols-[540px_minmax(0,1fr)]' : 'grid-cols-1'
        }`}
      >
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Destinations"
          className={`min-h-0 overflow-y-auto overscroll-contain ${mode === 'phone' ? 'px-2 pb-[max(16px,env(safe-area-inset-bottom))]' : 'px-2.5 py-2'}`}
        >
          {visibleRows.length === 0 && (
            <div className="px-3 py-8 text-[14px] text-[#3d4a42]" role="presentation">
              <p>No parks match &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setChip('all')
                  inputRef.current?.focus()
                }}
                className="mt-2 font-semibold text-[#163822] underline underline-offset-4"
              >
                Clear search
              </button>
            </div>
          )}
          {visibleRows.map((row, i) => {
            const gl = groupLabel(row, visibleRows[i - 1])
            const isActive = i === active
            const isCurrent = row.value === value && (chosen || value !== 'all')
            const optId = `${uid}-opt-${row.value.replace(/[^a-zA-Z0-9]/g, '-')}`
            return (
              <div key={row.value} role="presentation">
                {gl && (
                  <p
                    role="presentation"
                    className="px-2.5 pb-1.5 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b746e]"
                  >
                    {gl}
                  </p>
                )}
                <div
                  id={optId}
                  role="option"
                  aria-selected={isActive}
                  data-ba-dest-value={row.value}
                  data-active={isActive ? 'true' : undefined}
                  onMouseMove={() => {
                    // Only a real pointer move, not the page scrolling under a still pointer.
                    if (i === active && (row.kind !== 'place' || hovered === row.value)) return
                    keyboardNav.current = false
                    setActive(i)
                    setHovered(row.kind === 'place' ? row.value : null)
                  }}
                  onMouseLeave={() => setHovered((h) => (h === row.value ? null : h))}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(row)}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-[4px] px-2.5 ${
                    mode === 'phone' ? 'min-h-[64px] py-2' : 'min-h-[88px] py-2'
                  } ${isActive ? 'bg-[#f2f4f1]' : 'bg-white'}`}
                >
                  <span
                    className={`relative shrink-0 overflow-hidden rounded-[4px] bg-[#e7ebe6] ${
                      mode === 'phone' ? 'h-14 w-14' : 'h-[72px] w-[72px]'
                    }`}
                  >
                    <Image
                      src={row.image}
                      alt=""
                      fill
                      sizes="72px"
                      className={row.kind === 'pass' ? 'object-contain bg-[#f4f1e8]' : 'object-cover'}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold leading-[20px] text-[#1c2520]">{row.title}</span>
                    {row.meta && (
                      <span className="mt-0.5 block truncate text-[13px] leading-[18px] text-[#5b6660]">{row.meta}</span>
                    )}
                    {row.book && (
                      <span className="mt-0.5 block truncate text-[13px] leading-[18px] text-[#2f3b33]">{row.book}</span>
                    )}
                  </span>
                  {isCurrent && (
                    <span className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#163822]">
                      Selected
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {showMap && everOpened && (
          <div className="min-h-0 border-l border-[#eceeea] p-2.5">
            <PickerMap
              rows={pinRows}
              visible={visibleSet}
              hovered={hoverForMap}
              selected={value}
              onHover={(v) => {
                setHovered(v)
                if (v) {
                  const idx = visibleRows.findIndex((r) => r.value === v)
                  if (idx >= 0) setActive(idx)
                }
              }}
              onPick={(v) => {
                const row = pinRows.find((r) => r.value === v)
                if (row) pick(row)
              }}
              onFail={() => setMapFailed(true)}
            />
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="relative">
      <label htmlFor={triggerId} className="sr-only">
        {label}
      </label>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        data-ba-dest-trigger=""
        data-ba-dest-placeholder={display === 'Where to?' ? 'true' : undefined}
        onClick={() => (open ? closePanel(false) : openPanel())}
        onKeyDown={onTriggerKey}
        className="ba-hero-dock-where flex h-[48px] w-full cursor-pointer items-center justify-between gap-2 rounded-[2px] border border-white bg-white pl-3.5 pr-3.5 text-left text-[16px] font-bold uppercase tracking-[0.04em] text-[#1a1f1c] transition-colors hover:bg-[#fafbfa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] sm:text-[13px] lg:h-[50px]"
      >
        <span className={`truncate ${display === 'Where to?' ? 'text-[#4b564f]' : ''}`}>{display}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="#c9a227"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M5 7.5L10 12.5L15 7.5" />
        </svg>
      </button>

      {/* Same options and values as the old control, kept in sync, never shown. */}
      <select
        id={selectId}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setChosen(true)
        }}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      >
        <option value="all">All Locations</option>
        <optgroup label="Bookable Parks & Lodging">
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Filter Campsites by State">
          {states.map((st) => (
            <option key={st.name} value={`state:${st.name}`}>
              {st.name}
            </option>
          ))}
        </optgroup>
      </select>

      {everOpened && typeof document !== 'undefined' && createPortal(panel, document.body)}
    </div>
  )
}
