'use client'

/**
 * Shared pieces for the v2 Google map modules (home National Explorer and the
 * DOT rest-area maps): one pin style, collision-free clustering in screen
 * pixels, and a fit that keeps every pin inside the map, clear of the map's
 * own controls.
 *
 * Pins are real <button>s in a layer we own (not Google markers), so they have
 * accessible names, are reachable by keyboard and can be measured.
 */

import { useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import type { GoogleMap, GoogleMapTypeStyle, GoogleMapsApi } from '@/lib/google-maps-loader'

/** Pastel park basemap with Google's own place icons, businesses and transit turned off. */
export const EXPLORER_MAP_STYLE: GoogleMapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#f3f2ee' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5e615e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f3f2ee' }, { weight: 3 }] },
  { featureType: 'landscape.natural.landcover', elementType: 'geometry.fill', stylers: [{ color: '#dce8d6' }] },
  { featureType: 'poi', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#dce8d6' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#5b735e' }] },
  { featureType: 'water', elementType: 'geometry.fill', stylers: [{ color: '#b9dae6' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#5e8291' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#d4d2cc' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#dfddd6' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
]

/** Satellite / road layers keep icons off too. */
export const EXPLORER_PLAIN_STYLE: GoogleMapTypeStyle[] = [
  { featureType: 'poi', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
]

const TILE = 256

export function projectWorld(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const scale = TILE * 2 ** zoom
  const s = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999)
  return {
    x: scale * (0.5 + lng / 360),
    y: scale * (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)),
  }
}

export function unprojectWorld(x: number, y: number, zoom: number): { lat: number; lng: number } {
  const scale = TILE * 2 ** zoom
  const lng = (x / scale - 0.5) * 360
  const n = Math.PI * (1 - (2 * y) / scale)
  const lat = (180 / Math.PI) * Math.atan(Math.sinh(n))
  return { lat, lng }
}

export interface PinInput {
  id: string
  lat: number
  lng: number
  /** Short label shown in the capsule (16 characters or fewer). */
  label: string
  /** Full name for the accessible label. */
  name: string
  /** Optional legend colour shown as a dot before the label (e.g. Utah DOT regions). */
  color?: string
}

export interface PinMetrics {
  touch: boolean
  /** Hit box height of a single pin. */
  pinH: number
  /** Visible capsule height inside the hit box. */
  capsuleH: number
  fontPx: number
  padX: number
  /** Minimum clear space between two pins. */
  gap: number
  clusterSize: (count: number) => number
}

export function makePinMetrics(touch: boolean): PinMetrics {
  return touch
    ? {
        touch,
        pinH: 44,
        capsuleH: 32,
        fontPx: 13,
        padX: 12,
        gap: 4,
        clusterSize: (n) => (n >= 10 ? 52 : n >= 5 ? 48 : 44),
      }
    : {
        touch,
        pinH: 30,
        capsuleH: 30,
        fontPx: 13,
        padX: 12,
        gap: 6,
        clusterSize: (n) => (n >= 10 ? 42 : n >= 5 ? 38 : 34),
      }
}

const FONT_STACK = "Montserrat, 'Inter', system-ui, sans-serif"
let measureCtx: CanvasRenderingContext2D | null = null
const widthCache = new Map<string, number>()

export function measureLabel(text: string, fontPx: number): number {
  const key = `${fontPx}|${text}`
  const hit = widthCache.get(key)
  if (hit !== undefined) return hit
  let w = text.length * fontPx * 0.62
  if (typeof document !== 'undefined') {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
    if (measureCtx) {
      measureCtx.font = `600 ${fontPx}px ${FONT_STACK}`
      w = measureCtx.measureText(text).width
    }
  }
  // Ceil plus a small allowance so a late-loading webfont never clips the text.
  const out = Math.ceil(w) + 3
  widthCache.set(key, out)
  return out
}

export function clearLabelWidthCache() {
  widthCache.clear()
}

export function singlePinSize(label: string, m: PinMetrics, withDot = false): { w: number; h: number; capsuleW: number } {
  const capsuleW = measureLabel(label, m.fontPx) + m.padX * 2 + (withDot ? 14 : 0)
  const w = Math.max(m.touch ? 44 : 0, capsuleW + (m.touch ? 4 : 0))
  return { w, h: m.pinH, capsuleW }
}

interface Rect {
  left: number
  top: number
  right: number
  bottom: number
}

export interface PinNodeSingle {
  type: 'single'
  key: string
  id: string
  ids: string[]
  x: number
  y: number
  w: number
  h: number
  capsuleW: number
  item: PinInput
}

export interface PinNodeCluster {
  type: 'cluster'
  key: string
  ids: string[]
  x: number
  y: number
  w: number
  h: number
  lat: number
  lng: number
  items: PinInput[]
}

export type PinNode = PinNodeSingle | PinNodeCluster

function nodeRect(n: { x: number; y: number; w: number; h: number }, pad = 0): Rect {
  return {
    left: n.x - n.w / 2 - pad,
    top: n.y - n.h / 2 - pad,
    right: n.x + n.w / 2 + pad,
    bottom: n.y + n.h / 2 + pad,
  }
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

/**
 * Lay pins out at an integer zoom. Any two pins whose boxes (plus the gap)
 * touch are merged into one cluster at their centroid, repeated until nothing
 * touches. Coordinates are Google "world pixels" at that zoom.
 */
export function layoutPins(items: readonly PinInput[], zoom: number, m: PinMetrics): PinNode[] {
  type Work = { items: PinInput[]; x: number; y: number; w: number; h: number; capsuleW: number }
  const work: Work[] = items.map((it) => {
    const p = projectWorld(it.lat, it.lng, zoom)
    const size = singlePinSize(it.label, m, Boolean(it.color))
    return { items: [it], x: p.x, y: p.y, w: size.w, h: size.h, capsuleW: size.capsuleW }
  })

  let merged = true
  let guard = 0
  while (merged && guard < 400) {
    merged = false
    guard += 1
    outer: for (let i = 0; i < work.length; i += 1) {
      const ri = nodeRect(work[i], m.gap / 2)
      for (let j = i + 1; j < work.length; j += 1) {
        if (!overlaps(ri, nodeRect(work[j], m.gap / 2))) continue
        const members = [...work[i].items, ...work[j].items]
        let sx = 0
        let sy = 0
        for (const it of members) {
          const p = projectWorld(it.lat, it.lng, zoom)
          sx += p.x
          sy += p.y
        }
        const size = m.clusterSize(members.length)
        const next: Work = {
          items: members,
          x: sx / members.length,
          y: sy / members.length,
          w: size,
          h: size,
          capsuleW: size,
        }
        work.splice(j, 1)
        work.splice(i, 1, next)
        merged = true
        break outer
      }
    }
  }

  return work.map((w) => {
    const ids = w.items.map((it) => it.id).sort()
    if (w.items.length === 1) {
      const it = w.items[0]
      return {
        type: 'single',
        key: `p:${it.id}`,
        id: it.id,
        ids,
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        capsuleW: w.capsuleW,
        item: it,
      } satisfies PinNodeSingle
    }
    const c = unprojectWorld(w.x, w.y, zoom)
    return {
      type: 'cluster',
      key: `c:${ids.join('|')}`,
      ids,
      x: w.x,
      y: w.y,
      w: w.w,
      h: w.h,
      lat: c.lat,
      lng: c.lng,
      items: w.items,
    } satisfies PinNodeCluster
  })
}

export interface FitPadding {
  top: number
  right: number
  bottom: number
  left: number
}

export interface ScreenRect {
  left: number
  top: number
  right: number
  bottom: number
}

export interface CleanCameraOptions {
  minZoom?: number
  maxZoom?: number
  step?: number
  preferredZoom?: number
  /** When set (and distinct coordinates exist), keep this pin as a single node. */
  requireSingleId?: string
  /** When true (and focus items have >1 distinct coord), ensure they split into 2+ nodes. */
  requireSplit?: boolean
  /** Control/overlay rects in map-local px that no visible pin may overlap. */
  obstacles?: readonly ScreenRect[]
  /** Extra px inside map edges so no visible pin clips the frame. */
  edgeMargin?: number
}

function rectsTouch(a: ScreenRect, b: ScreenRect, pad = 0): boolean {
  return a.left < b.right + pad && b.left - pad < a.right && a.top < b.bottom + pad && b.top - pad < a.bottom
}

/**
 * Choose a (zoom, center) camera that keeps `focusItems` cleanly inside `pad`
 * AND keeps EVERY pin in `allItems` either completely inside the map frame
 * (clear of `obstacles`) or completely outside the map frame — zero edge-cut
 * pins and zero pins trapped under controls.
 */
export function findCleanCamera(
  allItems: readonly PinInput[],
  focusItems: readonly PinInput[],
  view: { w: number; h: number },
  pad: FitPadding,
  m: PinMetrics,
  opts: CleanCameraOptions = {},
): { zoom: number; center: { lat: number; lng: number } } | null {
  if (view.w < 40 || view.h < 40 || focusItems.length === 0) return null
  const step = opts.step ?? 0.25
  const minZoom = opts.minZoom ?? 3
  const maxZoom = opts.maxZoom ?? 16
  const edgeMargin = opts.edgeMargin ?? 4
  const obstacles = opts.obstacles ?? []
  const focusIds = new Set(focusItems.map((it) => it.id))

  const snap = (z: number) => Math.round(z / step) * step

  // Check whether focus items actually span >1 coordinate so we know if split is physically possible.
  const focusHasSpread =
    focusItems.length > 1 &&
    focusItems.some((a) => focusItems.some((b) => Math.abs(a.lat - b.lat) > 1e-5 || Math.abs(a.lng - b.lng) > 1e-5))

  let effectiveMinZoom = snap(minZoom)
  if (opts.requireSplit && focusHasSpread) {
    let splitZ = maxZoom
    for (let z = effectiveMinZoom; z <= maxZoom + 1e-9; z = snap(z + step)) {
      if (layoutPins(focusItems, z, m).length > 1) {
        splitZ = z
        break
      }
    }
    effectiveMinZoom = Math.max(effectiveMinZoom, splitZ)
  }

  let canRequireSingle = false
  if (opts.requireSingleId) {
    const target = allItems.find((it) => it.id === opts.requireSingleId)
    if (target) {
      const hasCoincident = allItems.some(
        (it) => it.id !== target.id && Math.abs(it.lat - target.lat) < 1e-5 && Math.abs(it.lng - target.lng) < 1e-5,
      )
      if (!hasCoincident) {
        canRequireSingle = true
        let singleZ = maxZoom
        for (let z = effectiveMinZoom; z <= maxZoom + 1e-9; z = snap(z + step)) {
          if (layoutPins(allItems, z, m).some((n) => n.type === 'single' && n.id === opts.requireSingleId)) {
            singleZ = z
            break
          }
        }
        effectiveMinZoom = Math.max(effectiveMinZoom, singleZ)
      }
    }
  }
  effectiveMinZoom = Math.min(effectiveMinZoom, maxZoom)

  let baseZ: number
  if (typeof opts.preferredZoom === 'number' && Number.isFinite(opts.preferredZoom)) {
    baseZ = Math.min(maxZoom, Math.max(effectiveMinZoom, snap(opts.preferredZoom)))
  } else {
    const fit = computeFit(focusItems, view, pad, m, { minZoom: effectiveMinZoom, maxZoom, step })
    baseZ = fit ? Math.min(maxZoom, Math.max(effectiveMinZoom, snap(fit.zoom))) : effectiveMinZoom
  }

  // Candidate zooms ordered outward from baseZ in `step` increments.
  const zooms: number[] = []
  const seenZ = new Set<number>()
  const pushZ = (z: number) => {
    const s = snap(z)
    if (s < effectiveMinZoom - 1e-9 || s > maxZoom + 1e-9 || seenZ.has(s)) return
    seenZ.add(s)
    zooms.push(s)
  }
  pushZ(baseZ)
  const maxSteps = Math.ceil((maxZoom - effectiveMinZoom) / step) + 1
  for (let k = 1; k <= maxSteps; k += 1) {
    pushZ(baseZ + k * step)
    pushZ(baseZ - k * step)
  }

  const score = (nodes: readonly PinNode[], cx: number, cy: number) => {
    let focusOut = 0
    let underCtrl = 0
    let edgeCuts = 0
    for (const n of nodes) {
      const left = view.w / 2 + (n.x - cx) - n.w / 2
      const top = view.h / 2 + (n.y - cy) - n.h / 2
      const right = left + n.w
      const bottom = top + n.h
      const isFocus = n.ids.some((id) => focusIds.has(id))
      if (isFocus) {
        if (
          left < pad.left - 0.5 ||
          right > view.w - pad.right + 0.5 ||
          top < pad.top - 0.5 ||
          bottom > view.h - pad.bottom + 0.5
        ) {
          focusOut += 1
        }
      }
      const inside =
        left >= edgeMargin &&
        right <= view.w - edgeMargin &&
        top >= edgeMargin &&
        bottom <= view.h - edgeMargin
      const outside = right <= -3 || left >= view.w + 3 || bottom <= -3 || top >= view.h + 3
      if (!inside && !outside) edgeCuts += 1
      if (!outside) {
        const r: ScreenRect = { left, top, right, bottom }
        for (const obs of obstacles) {
          if (rectsTouch(r, obs, 2)) {
            underCtrl += 1
            break
          }
        }
      }
    }
    return { focusOut, underCtrl, edgeCuts, penalty: focusOut * 100 + underCtrl * 12 + edgeCuts * 10 }
  }

  type BestCamera = { zoom: number; cx: number; cy: number; penalty: number; zoomDiff: number; shiftDist: number }
  const bestRef: { current: BestCamera | null } = { current: null }

  for (const z of zooms) {
    const nodes = layoutPins(allItems, z, m)
    if (canRequireSingle && !nodes.some((n) => n.type === 'single' && n.id === opts.requireSingleId)) continue

    const focusNodes = nodes.filter((n) => n.ids.some((id) => focusIds.has(id)))
    if (focusNodes.length === 0) continue
    if (opts.requireSplit && focusHasSpread && focusNodes.length < 2) continue

    const fb: Rect = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
    for (const n of focusNodes) {
      const r = nodeRect(n)
      fb.left = Math.min(fb.left, r.left)
      fb.top = Math.min(fb.top, r.top)
      fb.right = Math.max(fb.right, r.right)
      fb.bottom = Math.max(fb.bottom, r.bottom)
    }

    const cxMin = fb.right - view.w / 2 + pad.right
    const cxMax = fb.left + view.w / 2 - pad.left
    const cyMin = fb.bottom - view.h / 2 + pad.bottom
    const cyMax = fb.top + view.h / 2 - pad.top
    const cx0 = (cxMin + cxMax) / 2
    const cy0 = (cyMin + cyMax) / 2
    const zDiff = Math.abs(z - baseZ)

    const consider = (cx: number, cy: number) => {
      const s = score(nodes, cx, cy)
      const dist = Math.hypot(cx - cx0, cy - cy0)
      const prev = bestRef.current
      if (
        prev === null ||
        s.penalty < prev.penalty ||
        (s.penalty === prev.penalty && (zDiff < prev.zoomDiff - 1e-6 || (Math.abs(zDiff - prev.zoomDiff) <= 1e-6 && dist < prev.shiftDist)))
      ) {
        bestRef.current = { zoom: z, cx, cy, penalty: s.penalty, zoomDiff: zDiff, shiftDist: dist }
      }
      return s.penalty === 0
    }

    if (consider(cx0, cy0)) {
      return { zoom: z, center: unprojectWorld(cx0, cy0, z) }
    }

    const xLo = cxMin <= cxMax ? cxMin : cx0
    const xHi = cxMin <= cxMax ? cxMax : cx0
    const yLo = cyMin <= cyMax ? cyMin : cy0
    const yHi = cyMin <= cyMax ? cyMax : cy0

    if (xLo < xHi || yLo < yHi) {
      const xs = new Set<number>([cx0, xLo, xHi])
      const ys = new Set<number>([cy0, yLo, yHi])
      const steps = 6
      for (let i = 1; i < steps; i += 1) {
        if (xLo < xHi) xs.add(xLo + ((xHi - xLo) * i) / steps)
        if (yLo < yHi) ys.add(yLo + ((yHi - yLo) * i) / steps)
      }
      const addX = (v: number) => {
        if (xLo < xHi && v >= xLo - 0.5 && v <= xHi + 0.5) xs.add(Math.min(xHi, Math.max(xLo, v)))
      }
      const addY = (v: number) => {
        if (yLo < yHi && v >= yLo - 0.5 && v <= yHi + 0.5) ys.add(Math.min(yHi, Math.max(yLo, v)))
      }
      // Exact shifts that push/pull any near-viewport node cleanly clear of edges or obstacles.
      const clearance = edgeMargin + 3
      for (const n of nodes) {
        const hw = n.w / 2
        const hh = n.h / 2
        addX(n.x - hw + view.w / 2 - clearance)
        addX(n.x + hw - view.w / 2 + clearance)
        addX(n.x + hw + view.w / 2 + 5)
        addX(n.x - hw - view.w / 2 - 5)
        addY(n.y - hh + view.h / 2 - clearance)
        addY(n.y + hh - view.h / 2 + clearance)
        addY(n.y + hh + view.h / 2 + 5)
        addY(n.y - hh - view.h / 2 - 5)
        for (const obs of obstacles) {
          addX(n.x + hw + view.w / 2 - obs.left + 4)
          addX(n.x - hw + view.w / 2 - obs.right - 4)
          addY(n.y + hh + view.h / 2 - obs.top + 4)
          addY(n.y - hh + view.h / 2 - obs.bottom - 4)
        }
      }

      const xList = Array.from(xs)
      const yList = Array.from(ys)
      const candidates: Array<{ cx: number; cy: number; d: number }> = []
      for (const cx of xList) {
        for (const cy of yList) {
          candidates.push({ cx, cy, d: Math.hypot(cx - cx0, cy - cy0) })
        }
      }
      candidates.sort((a, b) => a.d - b.d)
      for (const c of candidates) {
        if (consider(c.cx, c.cy)) {
          return { zoom: z, center: unprojectWorld(c.cx, c.cy, z) }
        }
      }
    }
  }

  return bestRef.current
    ? { zoom: bestRef.current.zoom, center: unprojectWorld(bestRef.current.cx, bestRef.current.cy, bestRef.current.zoom) }
    : null
}

/**
 * Highest zoom (<= maxZoom) at which every pin box fits inside the map minus
 * the padding, and the centre that puts the pins in the middle of that area.
 */
export function computeFit(
  items: readonly PinInput[],
  view: { w: number; h: number },
  pad: FitPadding,
  m: PinMetrics,
  opts: { minZoom?: number; maxZoom?: number; step?: number; extraPoints?: Array<{ lat: number; lng: number }> } = {},
): { zoom: number; center: { lat: number; lng: number } } | null {
  const minZoom = opts.minZoom ?? 3
  const maxZoom = opts.maxZoom ?? 11
  const extra = opts.extraPoints ?? []
  if (items.length === 0 && extra.length === 0) return null
  const availW = Math.max(40, view.w - pad.left - pad.right)
  const availH = Math.max(40, view.h - pad.top - pad.bottom)

  const step = opts.step ?? 0.25
  let chosen = minZoom
  let box: Rect | null = null
  for (let z = maxZoom; z >= minZoom - 1e-9; z -= step) {
    const nodes = layoutPins(items, z, m)
    const b: Rect = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
    for (const n of nodes) {
      const r = nodeRect(n)
      b.left = Math.min(b.left, r.left)
      b.top = Math.min(b.top, r.top)
      b.right = Math.max(b.right, r.right)
      b.bottom = Math.max(b.bottom, r.bottom)
    }
    for (const p of extra) {
      const w = projectWorld(p.lat, p.lng, z)
      b.left = Math.min(b.left, w.x - 10)
      b.top = Math.min(b.top, w.y - 10)
      b.right = Math.max(b.right, w.x + 10)
      b.bottom = Math.max(b.bottom, w.y + 10)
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

/** Lowest zoom above `fromZoom` at which the cluster's members stop being one cluster. */
export function zoomToSplit(cluster: PinNodeCluster, fromZoom: number, m: PinMetrics, maxZoom = 16): number {
  for (let z = Math.floor(fromZoom) + 1; z <= maxZoom; z += 1) {
    const nodes = layoutPins(cluster.items, z, m)
    if (nodes.length > 1) return z
  }
  return Math.min(maxZoom, Math.floor(fromZoom) + 1)
}

/** Screen position (relative to the map div) of a world-pixel point. */
export function worldToScreen(
  map: GoogleMap | null,
  view: { w: number; h: number },
  zoom: number,
  wx: number,
  wy: number,
): { x: number; y: number } | null {
  const c = map?.getCenter()
  if (!c) return null
  const cw = projectWorld(c.lat(), c.lng(), zoom)
  return { x: view.w / 2 + (wx - cw.x), y: view.h / 2 + (wy - cw.y) }
}

export interface PinLayerProps {
  map: GoogleMap | null
  mapsApi: GoogleMapsApi | null
  zoom: number
  view: { w: number; h: number }
  nodes: PinNode[]
  metrics: PinMetrics
  selectedId: string | null
  hoveredId: string | null
  onPin: (id: string, el: HTMLButtonElement) => void
  onCluster: (node: PinNodeCluster) => void
  onHover: (id: string | null) => void
  /** Called on every camera move so overlays (pin card) can follow. */
  onCameraMove?: () => void
  origin?: { lat: number; lng: number; label: string } | null
  pinDataAttr?: string
}

/**
 * Pin buttons positioned in world pixels inside one translated wrapper; the
 * wrapper transform follows the camera on every bounds change (no React work
 * while dragging).
 */
export function PinLayer({
  map,
  zoom,
  view,
  nodes,
  metrics,
  selectedId,
  hoveredId,
  onPin,
  onCluster,
  onHover,
  onCameraMove,
  origin,
  pinDataAttr = 'data-ba-map-pin',
}: PinLayerProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const cameraCbRef = useRef(onCameraMove)
  cameraCbRef.current = onCameraMove

  // Reference origin keeps CSS offsets small at high zoom.
  const ref = useMemo(() => {
    if (nodes.length === 0) return { x: 0, y: 0 }
    let sx = 0
    let sy = 0
    for (const n of nodes) {
      sx += n.x
      sy += n.y
    }
    return { x: Math.round(sx / nodes.length), y: Math.round(sy / nodes.length) }
  }, [nodes])

  const sync = useRef<() => void>(() => {})
  sync.current = () => {
    const el = wrapRef.current
    const c = map?.getCenter()
    if (!el || !c) return
    const cw = projectWorld(c.lat(), c.lng(), zoom)
    const tx = view.w / 2 - (cw.x - ref.x)
    const ty = view.h / 2 - (cw.y - ref.y)
    el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
  }

  useLayoutEffect(() => {
    sync.current()
  })

  useEffect(() => {
    if (!map) return
    const l1 = map.addListener('bounds_changed', () => {
      sync.current()
      cameraCbRef.current?.()
    })
    const l2 = map.addListener('center_changed', () => {
      sync.current()
      cameraCbRef.current?.()
    })
    return () => {
      l1.remove()
      l2.remove()
    }
  }, [map])

  const originPos = origin ? projectWorld(origin.lat, origin.lng, zoom) : null
  const dataAttr = { [pinDataAttr]: '' } as Record<string, string>

  return (
    <div aria-hidden={nodes.length === 0 ? true : undefined} className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      <div ref={wrapRef} className="absolute left-0 top-0 will-change-transform">
        {originPos ? (
          <span
            aria-hidden="true"
            data-ba-map-origin=""
            className="absolute block h-4 w-4 rounded-full border-[3px] border-white bg-[#c9a227] shadow-[0_1px_3px_rgba(0,0,0,0.3)]"
            style={{ left: originPos.x - ref.x - 8, top: originPos.y - ref.y - 8 }}
          />
        ) : null}
        {nodes.map((n) => {
          const left = n.x - ref.x - n.w / 2
          const top = n.y - ref.y - n.h / 2
          const base: CSSProperties = { left, top, width: n.w, height: n.h }
          if (n.type === 'cluster') {
            const marked = (hoveredId && n.ids.includes(hoveredId)) || (selectedId && n.ids.includes(selectedId))
            const names = n.items.map((it) => it.label).join(', ')
            return (
              <button
                key={n.key}
                type="button"
                {...dataAttr}
                data-kind="cluster"
                aria-label={`${n.items.length} places: ${names}. Zoom in`}
                onClick={() => onCluster(n)}
                onMouseEnter={() => onHover(null)}
                className="pointer-events-auto absolute flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a227] focus-visible:ring-offset-2"
                style={{ ...base, zIndex: marked ? 30 : 10 }}
              >
                <span
                  className={`flex h-full w-full items-center justify-center rounded-full border-2 text-[14px] font-semibold tabular-nums text-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-colors ${
                    marked ? 'border-[#c9a227] bg-[#0f2918]' : 'border-white bg-[#163822] hover:bg-[#0f2918]'
                  }`}
                >
                  {n.items.length}
                </span>
              </button>
            )
          }
          const active = selectedId === n.id || hoveredId === n.id
          return (
            <button
              key={n.key}
              type="button"
              {...dataAttr}
              data-kind="pin"
              data-id={n.id}
              aria-label={n.item.name}
              aria-pressed={selectedId === n.id}
              onClick={(e) => onPin(n.id, e.currentTarget)}
              onMouseEnter={() => onHover(n.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(n.id)}
              onBlur={() => onHover(null)}
              className="group pointer-events-auto absolute flex cursor-pointer items-center justify-center focus-visible:outline-none"
              style={{ ...base, zIndex: selectedId === n.id ? 40 : active ? 35 : 20 }}
            >
              <span
                className={`flex items-center justify-center whitespace-nowrap rounded-full text-[13px] font-semibold leading-none shadow-[0_1px_3px_rgba(0,0,0,0.2),0_0_0_1px_rgba(0,0,0,0.06)] transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#c9a227] group-focus-visible:ring-offset-1 ${
                  active ? 'bg-[#163822] text-white' : 'bg-white text-[#1c2520]'
                }`}
                style={{ width: n.capsuleW, height: metrics.capsuleH }}
              >
                {n.item.color ? (
                  <span aria-hidden="true" className="mr-1.5 inline-block h-2 w-2 shrink-0 rounded-full ring-1 ring-white" style={{ backgroundColor: n.item.color }} />
                ) : null}
                {n.item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Plain square map control (white, hairline border, 4px radius). */
export const mapControlClass =
  'inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border border-[#d9dedb] bg-white text-[#1c2520] shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#f4f6f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]'
export const mapControlTouchClass =
  'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-[#d9dedb] bg-white text-[#1c2520] shadow-[0_1px_3px_rgba(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]'

export function LayersIcon({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinejoin="round" d="M12 3 2.5 8 12 13l9.5-5L12 3Z" />
      <path strokeLinejoin="round" d="m2.5 12.5 9.5 5 9.5-5M2.5 16.5l9.5 5 9.5-5" />
    </svg>
  )
}

export function RecentreIcon({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  )
}

export function PlusIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function MinusIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" d="M5 12h14" />
    </svg>
  )
}

export function CloseIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function SearchIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
    </svg>
  )
}

export function LocateIcon({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <path strokeLinecap="round" d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  )
}

export function FiltersIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  )
}

export function ChevronDownIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function BackIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 6l-6 6 6 6" />
    </svg>
  )
}
