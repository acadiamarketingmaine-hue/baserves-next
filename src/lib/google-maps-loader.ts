/**
 * Lightweight Google Maps Platform JS API loader, ambient TypeScript types,
 * BA Park Terrain map style, encoded polyline decoder, and zoom-aware
 * marker clustering engine.
 *
 * Zero external npm dependencies (no @types/google.maps required).
 */

export interface LatLngLiteral {
  lat: number
  lng: number
}

export interface GoogleLatLng {
  lat(): number
  lng(): number
  toJSON?(): LatLngLiteral
}

export type LatLngLike = LatLngLiteral | GoogleLatLng

export interface GoogleLatLngBoundsLiteral {
  north: number
  south: number
  east: number
  west: number
}

export interface GoogleSize {
  width: number
  height: number
  equals?(other: GoogleSize): boolean
}

export interface GooglePoint {
  x: number
  y: number
  equals?(other: GooglePoint): boolean
}

export interface GoogleLatLngBounds {
  extend(point: LatLngLike): GoogleLatLngBounds
  getCenter(): GoogleLatLng
  getNorthEast(): GoogleLatLng
  getSouthWest(): GoogleLatLng
  isEmpty(): boolean
  toJSON?(): GoogleLatLngBoundsLiteral
  union?(other: GoogleLatLngBounds | GoogleLatLngBoundsLiteral): GoogleLatLngBounds
}

export interface GoogleMapTypeStyle {
  featureType?: string
  elementType?: string
  stylers: Array<Record<string, string | number | boolean>>
}

export interface GoogleMapsEventListener {
  remove(): void
}

export interface GoogleMapsEventNamespace {
  addListener(
    instance: object,
    eventName: string,
    handler: (...args: any[]) => void
  ): GoogleMapsEventListener
  addListenerOnce(
    instance: object,
    eventName: string,
    handler: (...args: any[]) => void
  ): GoogleMapsEventListener
  removeListener(listener: GoogleMapsEventListener): void
  clearInstanceListeners(instance: object): void
  trigger(instance: object, eventName: string, ...args: any[]): void
}

export interface GoogleMapOptions {
  center?: LatLngLike
  zoom?: number
  minZoom?: number
  maxZoom?: number
  mapTypeId?: string
  styles?: GoogleMapTypeStyle[] | null
  gestureHandling?: 'cooperative' | 'greedy' | 'none' | 'auto'
  disableDefaultUI?: boolean
  zoomControl?: boolean
  zoomControlOptions?: { position?: number }
  mapTypeControl?: boolean
  scaleControl?: boolean
  streetViewControl?: boolean
  rotateControl?: boolean
  fullscreenControl?: boolean
  clickableIcons?: boolean
  backgroundColor?: string
  keyboardShortcuts?: boolean
  draggable?: boolean
  scrollwheel?: boolean
  disableDoubleClickZoom?: boolean
  restriction?: {
    latLngBounds: GoogleLatLngBoundsLiteral | GoogleLatLngBounds
    strictBounds?: boolean
  }
}

export interface GoogleMap {
  setCenter(latlng: LatLngLike): void
  getCenter(): GoogleLatLng | undefined
  setZoom(zoom: number): void
  getZoom(): number | undefined
  panTo(latlng: LatLngLike): void
  panBy(x: number, y: number): void
  fitBounds(
    bounds: GoogleLatLngBounds | GoogleLatLngBoundsLiteral,
    padding?: number | { top?: number; right?: number; bottom?: number; left?: number }
  ): void
  getBounds(): GoogleLatLngBounds | undefined
  setMapTypeId(mapTypeId: string): void
  getMapTypeId(): string | undefined
  setOptions(options: GoogleMapOptions): void
  getDiv(): HTMLElement
  addListener(eventName: string, handler: (...args: any[]) => void): GoogleMapsEventListener
  getStreetView?(): GoogleStreetViewPanorama
  setStreetView?(panorama: GoogleStreetViewPanorama | null): void
}

export interface GoogleIcon {
  url: string
  scaledSize?: GoogleSize
  size?: GoogleSize
  anchor?: GooglePoint
  origin?: GooglePoint
  labelOrigin?: GooglePoint
}

export interface GoogleSymbol {
  path: string | number
  fillColor?: string
  fillOpacity?: number
  scale?: number
  strokeColor?: string
  strokeOpacity?: number
  strokeWeight?: number
  rotation?: number
  anchor?: GooglePoint
}

export interface GoogleMarkerOptions {
  position?: LatLngLike | null
  map?: GoogleMap | GoogleStreetViewPanorama | null
  title?: string
  icon?: string | GoogleIcon | GoogleSymbol | null
  zIndex?: number
  optimized?: boolean
  clickable?: boolean
  draggable?: boolean
  visible?: boolean
  opacity?: number
  animation?: number | null
  label?:
    | string
    | {
        text: string
        color?: string
        fontFamily?: string
        fontSize?: string
        fontWeight?: string
        className?: string
      }
  cursor?: string
}

export interface GoogleMarker {
  setMap(map: GoogleMap | GoogleStreetViewPanorama | null): void
  getMap(): GoogleMap | GoogleStreetViewPanorama | null | undefined
  setPosition(latlng: LatLngLike | null): void
  getPosition(): GoogleLatLng | null | undefined
  setIcon(icon: string | GoogleIcon | GoogleSymbol | null): void
  setTitle(title: string | null): void
  setZIndex(zIndex: number | null | undefined): void
  setVisible(visible: boolean): void
  setOpacity(opacity: number | null): void
  setAnimation(animation: number | null): void
  addListener(eventName: string, handler: (...args: any[]) => void): GoogleMapsEventListener
}

export interface GooglePolylineOptions {
  path?: LatLngLike[]
  map?: GoogleMap | null
  strokeColor?: string
  strokeOpacity?: number
  strokeWeight?: number
  geodesic?: boolean
  icons?: Array<{
    icon: GoogleSymbol
    offset?: string
    repeat?: string
  }>
  zIndex?: number
  clickable?: boolean
  visible?: boolean
}

export interface GooglePolyline {
  setMap(map: GoogleMap | null): void
  getMap(): GoogleMap | null | undefined
  setPath(path: LatLngLike[]): void
  getPath(): { getArray(): GoogleLatLng[] }
  setOptions(options: GooglePolylineOptions): void
  setVisible(visible: boolean): void
  addListener(eventName: string, handler: (...args: any[]) => void): GoogleMapsEventListener
}

export interface GoogleStreetViewPov {
  heading: number
  pitch: number
}

export interface GoogleStreetViewPanoramaOptions {
  pano?: string
  position?: LatLngLike | null
  pov?: GoogleStreetViewPov
  zoom?: number
  visible?: boolean
  addressControl?: boolean
  addressControlOptions?: { position?: number }
  fullscreenControl?: boolean
  fullscreenControlOptions?: { position?: number }
  motionTracking?: boolean
  motionTrackingControl?: boolean
  enableCloseButton?: boolean
  linksControl?: boolean
  panControl?: boolean
  zoomControl?: boolean
  showRoadLabels?: boolean
  clickToGo?: boolean
  scrollwheel?: boolean
}

export interface GoogleStreetViewPanorama {
  setPano(pano: string): void
  getPano(): string
  setPosition(latlng: LatLngLike | null): void
  getPosition(): GoogleLatLng | null | undefined
  setPov(pov: GoogleStreetViewPov): void
  getPov(): GoogleStreetViewPov
  setZoom(zoom: number): void
  getZoom(): number
  setVisible(visible: boolean): void
  getVisible(): boolean
  getStatus?(): string
  setOptions(options: GoogleStreetViewPanoramaOptions): void
  addListener(eventName: string, handler: (...args: any[]) => void): GoogleMapsEventListener
}

export interface GoogleStreetViewLocationRequest {
  location: LatLngLike
  radius?: number
  preference?: string
  source?: string
}

export interface GoogleStreetViewPanoramaData {
  location?: {
    pano?: string
    description?: string
    shortDescription?: string
    latLng?: GoogleLatLng
  }
  copyright?: string
  tiles?: {
    centerHeading?: number
  }
}

export interface GoogleStreetViewService {
  getPanorama(
    request: GoogleStreetViewLocationRequest,
    callback?: (data: GoogleStreetViewPanoramaData | null, status: string) => void
  ): Promise<{ data: GoogleStreetViewPanoramaData }>
}

export interface GooglePlacesAutocompleteOptions {
  types?: string[]
  fields?: string[]
  componentRestrictions?: { country: string | string[] }
  bounds?: GoogleLatLngBounds | GoogleLatLngBoundsLiteral
  strictBounds?: boolean
}

export interface GooglePlaceResult {
  formatted_address?: string
  name?: string
  place_id?: string
  geometry?: {
    location?: GoogleLatLng
    viewport?: GoogleLatLngBounds
  }
  address_components?: Array<{
    long_name: string
    short_name: string
    types: string[]
  }>
}

export interface GooglePlacesAutocomplete {
  addListener(eventName: string, handler: () => void): GoogleMapsEventListener
  getPlace(): GooglePlaceResult
  setBounds(bounds: GoogleLatLngBounds | GoogleLatLngBoundsLiteral | undefined): void
  setFields(fields: string[]): void
  setTypes(types: string[]): void
}

export interface GoogleSymbolPath {
  CIRCLE: number
  FORWARD_CLOSED_ARROW: number
  FORWARD_OPEN_ARROW: number
  BACKWARD_CLOSED_ARROW: number
  BACKWARD_OPEN_ARROW: number
}

export interface GoogleMapsApi {
  Map: new (container: HTMLElement, options?: GoogleMapOptions) => GoogleMap
  Marker: new (options?: GoogleMarkerOptions) => GoogleMarker
  Polyline: new (options?: GooglePolylineOptions) => GooglePolyline
  LatLng: new (lat: number, lng: number, noWrap?: boolean) => GoogleLatLng
  LatLngBounds: new (
    sw?: LatLngLike | null,
    ne?: LatLngLike | null
  ) => GoogleLatLngBounds
  StreetViewPanorama: new (
    container: HTMLElement,
    options?: GoogleStreetViewPanoramaOptions
  ) => GoogleStreetViewPanorama
  StreetViewService: new () => GoogleStreetViewService
  StreetViewSource?: {
    DEFAULT?: string
    OUTDOOR?: string
  }
  StreetViewPreference?: {
    NEAREST?: string
    BEST?: string
  }
  StreetViewStatus?: {
    OK: string
    UNKNOWN_ERROR: string
    ZERO_RESULTS: string
  }
  MapTypeId?: {
    ROADMAP: string
    SATELLITE: string
    HYBRID: string
    TERRAIN: string
  }
  Animation?: {
    BOUNCE: number
    DROP: number
  }
  ControlPosition?: Record<string, number>
  SymbolPath: GoogleSymbolPath
  Size: new (
    width: number,
    height: number,
    widthUnit?: string,
    heightUnit?: string
  ) => GoogleSize
  Point: new (x: number, y: number) => GooglePoint
  event: GoogleMapsEventNamespace
  importLibrary?: (libraryName: string) => Promise<Record<string, any>>
  places?: {
    Autocomplete: new (
      inputField: HTMLInputElement,
      options?: GooglePlacesAutocompleteOptions
    ) => GooglePlacesAutocomplete
    PlacesServiceStatus?: Record<string, string>
  }
  geometry?: {
    encoding?: {
      decodePath(encodedPath: string): GoogleLatLng[]
    }
    spherical?: {
      computeDistanceBetween(from: GoogleLatLng, to: GoogleLatLng): number
    }
  }
}

export interface GoogleMapsNamespace {
  maps: GoogleMapsApi
}

interface GoogleMapsWindow extends Window {
  google?: Partial<GoogleMapsNamespace>
  __baInitGmaps?: () => void
}

let cachedLoadPromise: Promise<GoogleMapsApi> | null = null
let cachedKey: string | null = null

const GMAPS_SCRIPT_SELECTOR = 'script[src*="maps.googleapis.com/maps/api/js"]'
const CALLBACK_NAME = '__baInitGmaps'
const LOAD_TIMEOUT_MS = 15000

async function ensureRequiredLibraries(maps: GoogleMapsApi): Promise<GoogleMapsApi> {
  if (typeof maps.importLibrary === 'function') {
    const tasks: Array<Promise<any>> = []
    if (typeof maps.Map !== 'function') {
      tasks.push(maps.importLibrary('maps').catch(() => null))
    }
    if (typeof maps.Marker !== 'function') {
      tasks.push(maps.importLibrary('marker').catch(() => null))
    }
    if (!maps.places?.Autocomplete) {
      tasks.push(maps.importLibrary('places').catch(() => null))
    }
    if (typeof maps.StreetViewPanorama !== 'function' || typeof maps.StreetViewService !== 'function') {
      tasks.push(maps.importLibrary('streetView').catch(() => null))
    }
    if (!maps.geometry) {
      tasks.push(maps.importLibrary('geometry').catch(() => null))
    }
    if (tasks.length > 0) {
      await Promise.all(tasks)
    }
  }

  if (typeof maps.Map !== 'function') {
    throw new Error('Google Maps API loaded without google.maps.Map constructor')
  }
  return maps
}

function waitForExistingMapsApi(timeoutMs: number): Promise<GoogleMapsApi> {
  return new Promise<GoogleMapsApi>((resolve, reject) => {
    const win = window as GoogleMapsWindow
    const start = Date.now()

    const poll = () => {
      const maps = win.google?.maps
      if (maps && (typeof maps.Map === 'function' || typeof maps.importLibrary === 'function')) {
        ensureRequiredLibraries(maps).then(resolve, reject)
        return
      }
      if (Date.now() - start >= timeoutMs) {
        reject(new Error('Timed out waiting for existing Google Maps script to initialize'))
        return
      }
      window.setTimeout(poll, 60)
    }

    poll()
  })
}

/**
 * Idempotent singleton Google Maps JS API loader.
 *
 * Resolves with `window.google.maps` (`GoogleMapsApi`) once `Map`, `Marker`,
 * `Polyline`, `LatLngBounds`, `StreetViewPanorama`, `StreetViewService`, and
 * `places.Autocomplete` are ready. Safe across repeated calls and existing
 * Google Maps script tags on the page.
 */
export function loadGoogleMapsApi(browserKey: string): Promise<GoogleMapsApi> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Maps API can only be loaded in the browser'))
  }

  const trimmedKey = typeof browserKey === 'string' ? browserKey.trim() : ''
  const win = window as GoogleMapsWindow

  if (win.google?.maps && typeof win.google.maps.Map === 'function') {
    return ensureRequiredLibraries(win.google.maps)
  }

  if (cachedLoadPromise && (!trimmedKey || cachedKey === trimmedKey)) {
    return cachedLoadPromise
  }

  if (!trimmedKey) {
    return Promise.reject(new Error('Google Maps browser API key is required'))
  }

  // Avoid injecting a duplicate Google Maps script if another component already added one
  const existingScript = document.querySelector<HTMLScriptElement>(GMAPS_SCRIPT_SELECTOR)
  if (existingScript) {
    cachedKey = trimmedKey
    cachedLoadPromise = waitForExistingMapsApi(LOAD_TIMEOUT_MS).catch((err) => {
      cachedLoadPromise = null
      throw err
    })
    return cachedLoadPromise
  }

  cachedKey = trimmedKey
  cachedLoadPromise = new Promise<GoogleMapsApi>((resolve, reject) => {
    let settled = false

    // Never delete the callback. On a slow connection the 15s timer can fire
    // before Google's script arrives; Google then calls `__baInitGmaps` by
    // name and throws "InvalidValueError: __baInitGmaps is not a function"
    // when it is gone. A later call to this loader finds the script tag and
    // picks the map up through waitForExistingMapsApi, so a no-op is enough.
    const cleanup = () => {
      window.clearTimeout(timer)
      win[CALLBACK_NAME] = () => {}
    }

    const fail = (err: Error) => {
      if (settled) return
      settled = true
      cleanup()
      cachedLoadPromise = null
      reject(err)
    }

    const timer = window.setTimeout(() => {
      fail(new Error('Timed out loading Google Maps JavaScript API'))
    }, LOAD_TIMEOUT_MS)

    win[CALLBACK_NAME] = () => {
      const maps = win.google?.maps
      if (!maps) {
        fail(new Error('Google Maps callback invoked without window.google.maps'))
        return
      }
      ensureRequiredLibraries(maps).then(
        (readyMaps) => {
          if (settled) return
          settled = true
          cleanup()
          resolve(readyMaps)
        },
        (err) => fail(err instanceof Error ? err : new Error(String(err)))
      )
    }

    const script = document.createElement('script')
    script.async = true
    script.defer = true
    script.dataset.baGmapsLoader = '1'
    script.src =
      `https://maps.googleapis.com/maps/api/js` +
      `?key=${encodeURIComponent(trimmedKey)}` +
      `&v=weekly` +
      `&libraries=places,geometry` +
      `&loading=async` +
      `&callback=${CALLBACK_NAME}`

    script.onerror = () => {
      script.remove()
      fail(new Error('Failed to load Google Maps JavaScript API script'))
    }

    document.head.appendChild(script)
  })

  return cachedLoadPromise
}

/**
 * Refined National Park Service / editorial topographic Google Maps style.
 * Warm parchment terrain, sage vegetation, deep forest reserves, crisp slate-teal
 * waterways, clean highway hierarchy, and hidden commercial POI clutter.
 */
export const BA_PARK_TERRAIN_MAP_STYLE: GoogleMapTypeStyle[] = [
  {
    elementType: 'geometry',
    stylers: [{ color: '#f4f2eb' }],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#2a3a30' }],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#f4f2eb' }, { weight: 3 }],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry.fill',
    stylers: [{ color: '#f4f2eb' }],
  },
  {
    featureType: 'landscape.natural.landcover',
    elementType: 'geometry.fill',
    stylers: [{ color: '#dce8dc' }],
  },
  {
    featureType: 'landscape.natural.terrain',
    elementType: 'geometry.fill',
    stylers: [{ color: '#dce8dc' }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.fill',
    stylers: [{ color: '#eeebe1' }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#dfd9ca' }],
  },
  {
    featureType: 'administrative',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#bcc8be' }],
  },
  {
    featureType: 'administrative.country',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#8fa396' }, { weight: 1.4 }],
  },
  {
    featureType: 'administrative.province',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#b4c2b8' }, { weight: 1.1 }],
  },
  {
    featureType: 'administrative.province',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#45594c' }],
  },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#2a3a30' }],
  },
  {
    featureType: 'administrative.neighborhood',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'administrative.land_parcel',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.park',
    stylers: [{ visibility: 'on' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry.fill',
    stylers: [{ color: '#c4dcc7' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#1b472b' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.icon',
    stylers: [{ saturation: -25 }, { lightness: -8 }],
  },
  {
    featureType: 'water',
    elementType: 'geometry.fill',
    stylers: [{ color: '#a9cdd8' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#335f6d' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#e8f3f6' }, { weight: 2.5 }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.fill',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#e8dfc7' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.fill',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#d9caa5' }, { weight: 1.2 }],
  },
  {
    featureType: 'road.highway.controlled_access',
    elementType: 'geometry.fill',
    stylers: [{ color: '#fdfaf1' }],
  },
  {
    featureType: 'road.highway.controlled_access',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#c9b482' }, { weight: 1.4 }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#3b4a40' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry.fill',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#e8dfc7' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#4c5c52' }],
  },
  {
    featureType: 'road.local',
    elementType: 'geometry.fill',
    stylers: [{ color: '#faf8f2' }],
  },
  {
    featureType: 'road.local',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#ebe4d3' }],
  },
  {
    featureType: 'road.local',
    elementType: 'labels',
    stylers: [{ visibility: 'simplified' }],
  },
  {
    featureType: 'transit',
    stylers: [{ visibility: 'off' }],
  },
]

/**
 * Soft pastel "Airbnb" basemap: warm stone land, muted sage parks, powder-blue
 * water, white roads, no business POIs or transit. Kept to <= 15 rules so the
 * Google Maps raster-tile style-string limit is never exceeded (0 console errors).
 */
export const AIRBNB_PARK_MAP_STYLE: GoogleMapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#f3f2ee' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5e615e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f3f2ee' }, { weight: 3 }] },
  { featureType: 'landscape.natural.landcover', elementType: 'geometry.fill', stylers: [{ color: '#dce8d6' }] },
  { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#dce8d6' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#5b735e' }] },
  { featureType: 'water', elementType: 'geometry.fill', stylers: [{ color: '#b9dae6' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#5e8291' }] },
  { featureType: 'administrative.country', elementType: 'geometry.stroke', stylers: [{ color: '#d4d2cc' }] },
  { featureType: 'administrative.province', elementType: 'geometry.stroke', stylers: [{ color: '#d4d2cc' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#dfddd6' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
]

/**
 * Standard Google Encoded Polyline Algorithm decoder (precision 1e5).
 * Safely handles empty or truncated strings with zero external dependencies.
 */
export function decodeGooglePolyline(encoded: string): LatLngLiteral[] {
  if (!encoded || typeof encoded !== 'string') {
    return []
  }

  const points: LatLngLiteral[] = []
  let index = 0
  const len = encoded.length
  let lat = 0
  let lng = 0

  while (index < len) {
    let shift = 0
    let result = 0
    let byte = 0

    do {
      if (index >= len) return points
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    const deltaLat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1
    lat += deltaLat

    shift = 0
    result = 0

    do {
      if (index >= len) return points
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    const deltaLng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1
    lng += deltaLng

    points.push({
      lat: lat / 1e5,
      lng: lng / 1e5,
    })
  }

  return points
}

export interface ClusterablePoint {
  id: string
  lat: number
  lng: number
  kind: 'recreation' | 'dot'
  stateCode: string
  clusterGroup?: string
  label?: string
}

export interface MapClusterBounds {
  north: number
  south: number
  east: number
  west: number
}

export type MapClusterItem<T extends ClusterablePoint> =
  | { type: 'single'; point: T }
  | {
      type: 'cluster'
      id: string
      lat: number
      lng: number
      count: number
      kind: 'recreation' | 'dot' | 'mixed'
      label: string
      points: T[]
      bounds: MapClusterBounds
    }

const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama',
  AR: 'Arkansas',
  IA: 'Iowa',
  IN: 'Indiana',
  ME: 'Maine',
  MI: 'Michigan',
  MO: 'Missouri',
  PA: 'Pennsylvania',
  RI: 'Rhode Island',
  UT: 'Utah',
  WV: 'West Virginia',
}

const CLUSTER_GROUP_LABELS: Record<string, string> = {
  'utah-dot': 'Utah DOT',
  'iowa-dot': 'Iowa DOT',
  'bankhead-nf': 'Bankhead NF',
  'hoosier-nf': 'Hoosier NF',
  'yankee-springs': 'Yankee Springs',
  'monongahela-nf': 'Monongahela NF',
  'ozark-nf': 'Ozark-St. Francis',
  'allegheny-nf': 'Allegheny NF',
  'missouri-parks': 'Missouri Parks',
}

function formatGroupSlug(slug: string): string {
  const known = CLUSTER_GROUP_LABELS[slug.toLowerCase()]
  if (known) return known
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => {
      const upper = part.toUpperCase()
      if (upper === 'DOT' || upper === 'NF' || upper === 'SP' || STATE_NAMES[upper]) {
        return upper
      }
      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join(' ')
}

function deriveClusterKind<T extends ClusterablePoint>(
  members: T[]
): 'recreation' | 'dot' | 'mixed' {
  let hasRec = false
  let hasDot = false
  for (const m of members) {
    if (m.kind === 'recreation') hasRec = true
    else if (m.kind === 'dot') hasDot = true
  }
  if (hasRec && hasDot) return 'mixed'
  return hasDot ? 'dot' : 'recreation'
}

function deriveSharedNamePrefix<T extends ClusterablePoint>(members: T[]): string | null {
  if (members.length < 2 || members.length > 4) return null
  const rawNames = members.map((m) => {
    const candidate = m.label || (m as { name?: string }).name || ''
    return candidate.trim()
  })
  if (rawNames.some((n) => !n)) return null

  const wordLists = rawNames.map((n) => n.split(/\s+/))
  const minWords = Math.min(...wordLists.map((w) => w.length))
  const shared: string[] = []

  for (let i = 0; i < minWords; i++) {
    const token = wordLists[0][i]
    if (wordLists.every((w) => w[i].toLowerCase() === token.toLowerCase())) {
      shared.push(token)
    } else {
      break
    }
  }

  const prefix = shared.join(' ').trim()
  if (prefix.length >= 4 && prefix.length <= 20) {
    return prefix
  }
  return null
}

function deriveClusterLabel<T extends ClusterablePoint>(
  members: T[],
  kind: 'recreation' | 'dot' | 'mixed',
  preferLocalPrefix: boolean
): string {
  if (preferLocalPrefix) {
    const sharedPrefix = deriveSharedNamePrefix(members)
    if (sharedPrefix) return sharedPrefix
  }

  const groups = new Set(members.map((m) => m.clusterGroup).filter(Boolean) as string[])
  if (groups.size === 1) {
    const [onlyGroup] = Array.from(groups)
    return formatGroupSlug(onlyGroup)
  }

  const states = Array.from(new Set(members.map((m) => m.stateCode.toUpperCase()).filter(Boolean)))
  if (states.length === 1) {
    const stateCode = states[0]
    const stateName = STATE_NAMES[stateCode] ?? stateCode
    if (kind === 'dot') return `${stateName} DOT`
    if (kind === 'recreation') return `${stateName} Parks`
    return stateName
  }

  if (states.length === 2) {
    return `${states[0]} & ${states[1]}`
  }

  return kind === 'dot' ? 'DOT Rest Areas' : 'Parks & Areas'
}

function buildClusterItem<T extends ClusterablePoint>(
  members: T[],
  clusterKeySuffix: string,
  preferLocalPrefix = false
): MapClusterItem<T> {
  if (members.length === 1) {
    return { type: 'single', point: members[0] }
  }

  let latSum = 0
  let lngSum = 0
  let north = -90
  let south = 90
  let east = -180
  let west = 180

  for (const p of members) {
    latSum += p.lat
    lngSum += p.lng
    if (p.lat > north) north = p.lat
    if (p.lat < south) south = p.lat
    if (p.lng > east) east = p.lng
    if (p.lng < west) west = p.lng
  }

  // Ensure non-zero bounding box so fitBounds always zooms smoothly
  if (north - south < 0.004) {
    const midLat = (north + south) / 2
    north = midLat + 0.002
    south = midLat - 0.002
  }
  if (east - west < 0.004) {
    const midLng = (east + west) / 2
    east = midLng + 0.002
    west = midLng - 0.002
  }

  const kind = deriveClusterKind(members)
  const label = deriveClusterLabel(members, kind, preferLocalPrefix)

  return {
    type: 'cluster',
    id: `cluster-${kind}-${clusterKeySuffix}-${members.length}`,
    lat: latSum / members.length,
    lng: lngSum / members.length,
    count: members.length,
    kind,
    label,
    points: members,
    bounds: { north, south, east, west },
  }
}

function degreeDistance(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = a.lat - b.lat
  // Compensate longitude lightly for mid-latitude US projection (~39°N -> cos ≈ 0.78)
  const dLng = (a.lng - b.lng) * 0.78
  return Math.hypot(dLat, dLng)
}

function clusterByRadius<T extends ClusterablePoint>(
  pts: T[],
  radiusDeg: number,
  separateByKind: boolean,
  preferLocalPrefix = false
): Array<MapClusterItem<T>> {
  const groups: Array<{
    kind: 'recreation' | 'dot' | 'mixed'
    latSum: number
    lngSum: number
    members: T[]
  }> = []

  for (const pt of pts) {
    let bestIdx = -1
    let bestDist = Infinity

    for (let i = 0; i < groups.length; i++) {
      const g = groups[i]
      if (separateByKind && g.kind !== pt.kind) continue
      const centroid = {
        lat: g.latSum / g.members.length,
        lng: g.lngSum / g.members.length,
      }
      const d = degreeDistance(centroid, pt)
      if (d <= radiusDeg && d < bestDist) {
        bestDist = d
        bestIdx = i
      }
    }

    if (bestIdx >= 0) {
      const g = groups[bestIdx]
      g.members.push(pt)
      g.latSum += pt.lat
      g.lngSum += pt.lng
      if (g.kind !== pt.kind) {
        g.kind = 'mixed'
      }
    } else {
      groups.push({
        kind: pt.kind,
        latSum: pt.lat,
        lngSum: pt.lng,
        members: [pt],
      })
    }
  }

  return groups.map((g, idx) =>
    buildClusterItem(g.members, `${g.members[0].id}-${idx}`, preferLocalPrefix)
  )
}

/**
 * Zoom-aware marker clustering for BA Services' national map.
 *
 * - At `zoom >= 12`: every point renders individually so paired highway rest
 *   areas (EB/WB, NB/SB ~200-350m apart) separate cleanly after clicking a cluster.
 * - At `8 <= zoom < 12`: returns individual points except tightly overlapping
 *   pairs within `0.015 deg`.
 * - At `zoom <= 5.5` (national overview): collapses points sharing `clusterGroup`
 *   (e.g. all 28 `utah-dot` rest areas into one `[ 28 · Utah DOT ]` badge, plus
 *   Bankhead, Hoosier, Yankee Springs, Monongahela) and merges remaining close
 *   points within a zoom-scaled degree radius.
 * - At `5.5 < zoom < 8` (regional / state zoom): uses zoom-scaled spatial
 *   clustering (`4.2 / 2^(zoom - 3)`) so clicking a national cluster like Utah
 *   DOT (`fitBounds` -> zoom 6-7) immediately breaks into clean corridor
 *   sub-clusters rather than staying locked in a single badge.
 */
export function clusterMapPoints<T extends ClusterablePoint>(
  points: T[],
  zoom: number
): Array<MapClusterItem<T>> {
  if (!Array.isArray(points) || points.length === 0) {
    return []
  }

  const safeZoom = Number.isFinite(zoom) ? zoom : 4

  // High zoom: always separate individual locations so clicking any sub-cluster expands fully
  if (safeZoom >= 12) {
    return points.map((point) => ({ type: 'single', point }))
  }

  // Regional-to-local zoom: individual markers except tightly overlapping coordinates (<= 0.015 deg)
  if (safeZoom >= 8) {
    return clusterByRadius(points, 0.015, false, true)
  }

  const radiusDeg = 4.2 / Math.pow(2, Math.max(0, safeZoom - 3))

  // National overview (zoom <= 5.5): group explicit clusterGroups first so Utah's 28 DOT pins
  // and national forest hubs collapse into single crisp badges
  if (safeZoom <= 5.5) {
    const groupedBuckets = new Map<string, T[]>()
    const ungrouped: T[] = []

    for (const pt of points) {
      if (pt.clusterGroup) {
        const key = `${pt.kind}::${pt.clusterGroup}`
        const bucket = groupedBuckets.get(key)
        if (bucket) {
          bucket.push(pt)
        } else {
          groupedBuckets.set(key, [pt])
        }
      } else {
        ungrouped.push(pt)
      }
    }

    const result: Array<MapClusterItem<T>> = []

    groupedBuckets.forEach((members, key) => {
      if (members.length > 1) {
        const slug = key.split('::')[1] || members[0].id
        result.push(buildClusterItem(members, slug, false))
      } else {
        ungrouped.push(members[0])
      }
    })

    const spatial = clusterByRadius(ungrouped, radiusDeg, true, false)
    return [...result, ...spatial]
  }

  // Mid zoom (5.5 < zoom < 8): spatial clustering only so fitBounds on a statewide cluster
  // splits cleanly into regional sub-clusters instead of repeating the same cluster
  return clusterByRadius(points, radiusDeg, true, true)
}
