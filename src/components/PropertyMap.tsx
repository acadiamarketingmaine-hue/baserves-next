'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import Link from 'next/link'
import { useRef, useState, useEffect, useCallback } from 'react'
import 'leaflet/dist/leaflet.css'
import { utahRestAreas } from '@/data/utah-rest-areas'
import { iowaRestAreas } from '@/data/iowa-rest-areas'
import { tourStops } from '@/data/property-tour'
import { useBaV2 } from '@/lib/ba-preview'
import NationalExplorerMap, { CompactGoogleOverviewMap } from '@/components/maps/NationalExplorerMap'

const properties = [
  // Alabama
  { name: 'Bankhead National Forest', slug: 'bankhead-national-forest', lat: 34.20, lng: -87.35, image: '/images/bankhead-bicycle-trail.jpg', excerpt: '180,000 acres of canyons, waterfalls, and the Sipsey Wilderness — Alabama\'s birding paradise.' },
  { name: 'Clear Creek Recreation Area', slug: 'experiences/clear-creek-recreation-area', lat: 34.27, lng: -87.33, image: '/images/clear-creek-swimming.jpg', excerpt: '102 campsites on Lewis Smith Lake with swimming beach, boat ramps, and hiking trails.' },
  { name: 'Corinth Recreation Area', slug: 'experiences/corinth-recreation-area', lat: 34.15, lng: -87.15, image: '/images/corinth-boat-ramp.jpg', excerpt: '52 full-hookup sites on Lewis Smith Lake with swimming beach, pavilion, and Bobwhite Trail.' },
  // Rhode Island
  { name: 'Burlingame State Park', slug: 'experiences/burlingame-state-park', lat: 41.38, lng: -71.72, image: '/images/Burlingame2-1536x1152.jpg', excerpt: 'Rhode Island\'s largest campground since 1934 — 755 sites, 20 cabins on Watchaug Pond.' },
  // Maine
  { name: 'Canal Bridge Campground', slug: 'experiences/canal-bridge', lat: 44.02, lng: -70.97, image: '/images/canal-bridge/beach-1.jpg', excerpt: 'Family campground on the Saco River with 36 sites, river access, and White Mountain views.' },
  // Indiana
  { name: 'Tipsaw Lake Recreation Area', slug: 'tipsaw-lake-recreation-area', lat: 38.23, lng: -86.62, image: '/images/tipsaw-lake/beach-swimming.jpg', excerpt: 'Scenic 131-acre lake in Hoosier National Forest with camping, fishing, and 8+ miles of trails.' },
  { name: 'Hardin Ridge Recreation Area', slug: 'hardin-ridge-recreation-area', lat: 39.07, lng: -86.47, image: '/images/hardin-ridge/beach.jpg', excerpt: '195 campsites on Monroe Lake — Indiana\'s largest — with beach, boat ramp, and hiking.' },
  { name: 'Indian-Celina Lakes Recreation Area', slug: 'indian-celina-lakes-recreation-area', lat: 38.35, lng: -86.60, image: '/images/indian-celina/lake-view.jpg', excerpt: 'Twin lakes with accessible fishing pier, camping, boat launch, and hiking in Hoosier National Forest.' },
  // Michigan
  { name: 'Yankee Springs Recreation Area', slug: 'yankee-springs-recreation-area', lat: 42.62, lng: -85.32, image: '/images/yankee-springs/hill-cabins.jpg', excerpt: '5,200 acres with 200+ campsites, 30+ miles of trails, and year-round outdoor adventure.' },
  { name: 'Long Lake Outdoor Center', slug: 'long-lake-outdoor-center', lat: 42.55, lng: -85.40, image: '/images/long-lake/fall-aerial.jpg', excerpt: 'CCC-built retreat center with 16 cabins, a private lake, lodge, and wedding venue.' },
  // West Virginia
  { name: 'Monongahela National Forest', slug: 'monongahela-national-forest', lat: 38.70, lng: -79.80, image: '/images/monongahela/spruce-knob-panorama.jpg', excerpt: '900,000+ acres across the Alleghenies with 800+ miles of trails and 5 wilderness areas.' },
  // Missouri
  { name: 'Meramec State Park', slug: 'experiences/meramec-state-park', lat: 38.22, lng: -91.08, image: '/images/meramec-state-park/cabin-2.jpg', excerpt: '6,896 acres along the Meramec River with 19 cabins, motel, float trips, and Fisher Cave.' },
  { name: 'Washington State Park', slug: 'washington-state-park', lat: 38.09, lng: -90.68, image: '/images/washington-thunderbird-lodge.png', excerpt: 'Ancient petroglyphs, cabins, and 10+ miles of trails along the Big River in the Ozarks.' },
]

const pinIcon = new L.DivIcon({
  className: '',
  html: `<svg width="28" height="40" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#1B5E20"/>
    <circle cx="14" cy="14" r="6" fill="white"/>
  </svg>`,
  iconSize: [28, 40],
  iconAnchor: [14, 40],
  popupAnchor: [0, -40],
})

const dotPinIcon = new L.DivIcon({
  className: '',
  html: `<svg width="20" height="30" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#1565C0"/>
    <circle cx="14" cy="14" r="6" fill="white"/>
  </svg>`,
  iconSize: [20, 30],
  iconAnchor: [10, 30],
  popupAnchor: [0, -30],
})

const compactPinIcon = new L.DivIcon({
  className: '',
  html: `<svg width="14" height="20" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#1B5E20" stroke="white" stroke-width="2.2"/>
    <circle cx="14" cy="14" r="5.5" fill="white"/>
  </svg>`,
  iconSize: [14, 20],
  iconAnchor: [7, 20],
})

const compactDotPinIcon = new L.DivIcon({
  className: '',
  html: `<svg width="11" height="16" viewBox="0 0 28 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#1565C0" stroke="white" stroke-width="2.2"/>
    <circle cx="14" cy="14" r="5.5" fill="white"/>
  </svg>`,
  iconSize: [11, 16],
  iconAnchor: [5.5, 16],
})

const COMPACT_US_BOUNDS: L.LatLngBoundsExpression = [
  [31.5, -116.0],
  [45.5, -69.5],
]

const V2_FONT_STACK = "var(--font-dn-sans, 'Montserrat', 'Inter', system-ui, sans-serif)"

const allRestAreas = [
  ...utahRestAreas.map(ra => ({ ...ra, state: 'Utah' })),
  ...iowaRestAreas.map(ra => ({ ...ra, state: 'Iowa' })),
]

function HoverMarker({ property, v2 }: { property: typeof properties[number]; v2: boolean }) {
  const markerRef = useRef<L.Marker>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pinnedRef = useRef(false)

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    if (pinnedRef.current) return
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      const marker = markerRef.current
      if (!marker || pinnedRef.current) return
      const popupEl = marker.getPopup()?.getElement()
      const markerEl = marker.getElement()
      if ((popupEl && popupEl.matches(':hover')) || (markerEl && markerEl.matches(':hover'))) return
      marker.closePopup()
    }, v2 ? 320 : 0)
  }

  useEffect(() => () => clearCloseTimer(), [])

  return (
    <Marker
      ref={markerRef}
      position={[property.lat, property.lng]}
      icon={pinIcon}
      title={property.name}
      alt={property.name}
      eventHandlers={{
        click: () => {
          pinnedRef.current = true
          clearCloseTimer()
          markerRef.current?.openPopup()
        },
        mouseover: () => {
          clearCloseTimer()
          markerRef.current?.openPopup()
        },
        mouseout: scheduleClose,
        popupclose: () => {
          pinnedRef.current = false
          clearCloseTimer()
        },
      }}
    >
      <Popup
        className="property-card-popup"
        closeButton={v2}
        autoPan={v2}
        autoPanPaddingTopLeft={[16, 16]}
        autoPanPaddingBottomRight={[16, 16]}
        eventHandlers={{
          mouseout: scheduleClose,
        }}
      >
        {v2 ? (
          <div
            data-ba-map-popup=""
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            style={{
              width: 268,
              overflow: 'hidden',
              borderRadius: 0,
              margin: -14,
              marginBottom: -24,
              fontFamily: V2_FONT_STACK,
              backgroundColor: '#ffffff',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={property.image}
              alt={property.name}
              style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: '12px 14px 14px' }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: '#163822', marginBottom: 4, lineHeight: 1.3 }}>
                {property.name}
              </div>
              <div style={{ fontSize: 12.5, color: '#323234', lineHeight: 1.5, marginBottom: 12 }}>
                {property.excerpt}
              </div>
              <Link
                href={`/${property.slug}`}
                data-ba-map-popup-cta=""
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 44,
                  padding: '10px 16px',
                  backgroundColor: '#163822',
                  color: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  borderRadius: 0,
                  textDecoration: 'none',
                }}
              >
                View Property
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ width: 260, overflow: 'hidden', borderRadius: 12, margin: -14, marginBottom: -24 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={property.image}
              alt={property.name}
              style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: '12px 14px 14px' }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#111', marginBottom: 4, lineHeight: 1.3 }}>
                {property.name}
              </div>
              <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5, marginBottom: 10 }}>
                {property.excerpt}
              </div>
              <Link
                href={`/${property.slug}`}
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '8px 16px',
                  backgroundColor: '#1a472a',
                  color: 'white',
                  fontSize: 13,
                  fontWeight: 600,
                  borderRadius: 8,
                  textDecoration: 'none',
                }}
              >
                View Property
              </Link>
            </div>
          </div>
        )}
      </Popup>
    </Marker>
  )
}

function RestAreaMarker({ restArea, v2 }: { restArea: typeof allRestAreas[number]; v2: boolean }) {
  const markerRef = useRef<L.Marker>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pinnedRef = useRef(false)
  const dotPage = restArea.state === 'Iowa' ? '/services/iowa-dot' : '/services/utah-dot'

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    if (pinnedRef.current) return
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      const marker = markerRef.current
      if (!marker || pinnedRef.current) return
      const popupEl = marker.getPopup()?.getElement()
      const markerEl = marker.getElement()
      if ((popupEl && popupEl.matches(':hover')) || (markerEl && markerEl.matches(':hover'))) return
      marker.closePopup()
    }, v2 ? 320 : 0)
  }

  useEffect(() => () => clearCloseTimer(), [])

  return (
    <Marker
      ref={markerRef}
      position={[restArea.lat, restArea.lng]}
      icon={dotPinIcon}
      title={`${restArea.name} rest area${restArea.direction ? ` (${restArea.direction})` : ''}`}
      alt={`${restArea.name} rest area`}
      eventHandlers={{
        click: () => {
          pinnedRef.current = true
          clearCloseTimer()
          markerRef.current?.openPopup()
        },
        mouseover: () => {
          clearCloseTimer()
          markerRef.current?.openPopup()
        },
        mouseout: scheduleClose,
        popupclose: () => {
          pinnedRef.current = false
          clearCloseTimer()
        },
      }}
    >
      <Popup
        className="property-card-popup"
        closeButton={v2}
        autoPan={v2}
        autoPanPaddingTopLeft={[16, 16]}
        autoPanPaddingBottomRight={[16, 16]}
        eventHandlers={{ mouseout: scheduleClose }}
      >
        {v2 ? (
          <div
            data-ba-map-popup=""
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            style={{
              width: 268,
              overflow: 'hidden',
              borderRadius: 0,
              margin: -14,
              marginBottom: -24,
              fontFamily: V2_FONT_STACK,
              backgroundColor: '#ffffff',
            }}
          >
            <div style={{ padding: '14px 16px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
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
                  {restArea.state} DOT
                </span>
              </div>
              <div style={{ fontWeight: 600, fontSize: 14, color: '#163822', marginBottom: 4, lineHeight: 1.3 }}>
                {restArea.name}
              </div>
              <div style={{ fontSize: 12, color: '#323234', lineHeight: 1.5, marginBottom: 12 }}>
                {restArea.route}{restArea.direction ? ` ${restArea.direction}` : ''} &middot; {restArea.city}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <Link
                  href={dotPage}
                  data-ba-map-popup-cta=""
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 44,
                    padding: '8px 8px',
                    backgroundColor: '#163822',
                    color: '#ffffff',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    borderRadius: 0,
                    textDecoration: 'none',
                    textAlign: 'center',
                  }}
                >
                  View Contract
                </Link>
                <a
                  href={restArea.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ba-map-popup-secondary=""
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 44,
                    padding: '8px 8px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #d7ddd9',
                    color: '#163822',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    borderRadius: 0,
                    textDecoration: 'none',
                    textAlign: 'center',
                  }}
                >
                  Directions &rarr;
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ width: 220, overflow: 'hidden', borderRadius: 12, margin: -14, marginBottom: -24 }}>
            <div style={{ padding: '12px 14px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <span style={{ display: 'inline-block', padding: '2px 8px', backgroundColor: '#E3F2FD', color: '#1565C0', fontSize: 10, fontWeight: 700, borderRadius: 12 }}>
                  {restArea.state} DOT
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#111', marginBottom: 4, lineHeight: 1.3 }}>
                {restArea.name}
              </div>
              <div style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.5, marginBottom: 4 }}>
                {restArea.route}{restArea.direction ? ` ${restArea.direction}` : ''} &middot; {restArea.city}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <a href={restArea.googleMapsLink} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11, color: '#1565C0', fontWeight: 600, textDecoration: 'none' }}>
                  Directions &rarr;
                </a>
                <Link href={dotPage}
                  style={{ fontSize: 11, color: '#1a472a', fontWeight: 600, textDecoration: 'none' }}>
                  View Contract &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}
      </Popup>
    </Marker>
  )
}

function TourHandler() {
  const map = useMap()
  const tourPopupRef = useRef<L.Popup | null>(null)
  const slideIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Invalidate map size when tour starts/ends
  useEffect(() => {
    const onStart = () => setTimeout(() => map.invalidateSize(), 800)
    const onEnd = () => {
      setTimeout(() => map.invalidateSize(), 800)
      // Clean up tour popup
      if (tourPopupRef.current) { map.closePopup(tourPopupRef.current); tourPopupRef.current = null }
      if (slideIntervalRef.current) { clearInterval(slideIntervalRef.current); slideIntervalRef.current = null }
    }
    window.addEventListener('assistant-tour-start', onStart)
    window.addEventListener('assistant-tour-end', onEnd)
    return () => {
      window.removeEventListener('assistant-tour-start', onStart)
      window.removeEventListener('assistant-tour-end', onEnd)
    }
  }, [map])

  useEffect(() => {
    const handler = (e: Event) => {
      const { lat, lng, slug, changingState } = (e as CustomEvent).detail
      const stop = tourStops.find(s => s.slug === slug)
      const images = stop?.images || []

      // Clean up previous
      if (tourPopupRef.current) map.closePopup(tourPopupRef.current)
      if (slideIntervalRef.current) clearInterval(slideIntervalRef.current)

      if (changingState) {
        // Zoom out to show ~75% of the country first, then fly to destination
        map.flyTo([39.5, -96], 4, { duration: 1.8 })
        setTimeout(() => {
          map.flyTo([lat, lng], 10, { duration: 2.2 })
        }, 2000)
        // Total fly time: ~4.2s
        const popupDelay = 4400
        setTimeout(() => { showTourPopup(lat, lng, stop, images) }, popupDelay)
      } else {
        // Same state — direct fly
        const currentCenter = map.getCenter()
        const dist = Math.sqrt(Math.pow(lat - currentCenter.lat, 2) + Math.pow(lng - currentCenter.lng, 2))
        const flyDuration = Math.min(Math.max(dist * 0.3, 1.5), 3)
        map.flyTo([lat, lng], 10, { duration: flyDuration })
        const popupDelay = flyDuration * 1000 + 200
        setTimeout(() => { showTourPopup(lat, lng, stop, images) }, popupDelay)
      }
    }

    const showTourPopup = (lat: number, lng: number, stop: typeof tourStops[number] | undefined, images: string[]) => {
      let imgIndex = 0
      const slug = stop?.slug || ''

      const isV2 = document.documentElement.getAttribute('data-ba-v2') === '1'
      const makeContent = (idx: number) => isV2 ? `
        <div data-ba-map-popup="" style="width:280px;overflow:hidden;border-radius:0;margin:-14px -14px -24px;font-family:${V2_FONT_STACK};background:#ffffff;">
          <div style="position:relative;height:160px;overflow:hidden;">
            <img src="${images[idx] || '/images/bankhead-bicycle-trail.jpg'}" alt="${stop?.name || 'Recreation area'}" style="width:100%;height:100%;object-fit:cover;display:block;" />
            ${images.length > 1 ? `<div style="position:absolute;bottom:8px;right:8px;background:rgba(22,56,34,0.9);color:#ffffff;font-size:11px;font-weight:600;letter-spacing:0.06em;padding:3px 8px;border-radius:0;">${idx + 1} / ${images.length}</div>` : ''}
          </div>
          <div style="padding:14px 16px 16px;">
            <div style="font-weight:600;font-size:15px;color:#163822;margin-bottom:10px;line-height:1.3;">${stop?.name || ''}</div>
            <a href="/${slug}" data-ba-map-popup-cta="" style="display:flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;background:#163822;color:#ffffff;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;border-radius:0;text-decoration:none;">View Property</a>
          </div>
        </div>` : `
        <div style="width:280px;overflow:hidden;border-radius:12px;margin:-14px -14px -24px;">
          <div style="position:relative;height:160px;overflow:hidden;">
            <img src="${images[idx] || '/images/bankhead-bicycle-trail.jpg'}" alt="${stop?.name || 'Recreation area'}" style="width:100%;height:100%;object-fit:cover;display:block;" />
            ${images.length > 1 ? `<div style="position:absolute;bottom:6px;right:8px;background:rgba(0,0,0,0.6);color:white;font-size:10px;padding:2px 6px;border-radius:8px;">${idx + 1}/${images.length}</div>` : ''}
          </div>
          <div style="padding:10px 14px 14px;">
            <div style="font-weight:700;font-size:14px;color:#111;margin-bottom:4px;">${stop?.name || ''}</div>
            <a href="/${slug}" style="display:block;text-align:center;padding:7px;background:#1a472a;color:white;font-size:12px;font-weight:600;border-radius:8px;text-decoration:none;margin-top:8px;">View Property</a>
          </div>
        </div>`

      const popup = L.popup({
        closeButton: false,
        autoPan: false,
        className: 'property-card-popup',
        maxWidth: 300,
      })
        .setLatLng([lat, lng])
        .setContent(makeContent(0))
        .openOn(map)

      tourPopupRef.current = popup

      // Stop animations: no auto-rotating photo carousel in the tour popup.
      const reduceMotion = document.documentElement.classList.contains('a11y-reduce-motion')
      if (images.length > 1 && !reduceMotion) {
        slideIntervalRef.current = setInterval(() => {
          imgIndex = (imgIndex + 1) % images.length
          popup.setContent(makeContent(imgIndex))
        }, 3500)
      }
    }

    window.addEventListener('assistant-tour-focus', handler)
    return () => window.removeEventListener('assistant-tour-focus', handler)
  }, [map])

  return null
}

function ScrollZoomHandler({ onScrollAttempt }: { onScrollAttempt: () => void }) {
  const map = useMap()

  useEffect(() => {
    const container = map.getContainer()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) map.scrollWheelZoom.enable()
    }
    const handleKeyUp = () => {
      map.scrollWheelZoom.disable()
    }
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) onScrollAttempt()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    container.addEventListener('wheel', handleWheel, { passive: true })

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      container.removeEventListener('wheel', handleWheel)
    }
  }, [map, onScrollAttempt])

  return null
}

export default function PropertyMap({
  compact = false,
  onEngineChange,
}: {
  compact?: boolean
  onEngineChange?: (engine: 'google' | 'leaflet') => void
} = {}) {
  const v2 = useBaV2()
  const [gmapsFallback, setGmapsFallback] = useState(false)
  const [showScrollMsg, setShowScrollMsg] = useState(false)
  const [tourMode, setTourMode] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.userAgent)

  const activeEngine: 'google' | 'leaflet' = v2 && !gmapsFallback ? 'google' : 'leaflet'

  useEffect(() => {
    onEngineChange?.(activeEngine)
  }, [activeEngine, onEngineChange])

  const handleGmapsFallback = useCallback(() => {
    setGmapsFallback(true)
  }, [])

  const handleScrollAttempt = useCallback(() => {
    setShowScrollMsg(true)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setShowScrollMsg(false), 1500)
  }, [])

  // Listen for tour start/end to expand legacy Leaflet map
  useEffect(() => {
    if (compact || (v2 && !gmapsFallback)) return
    const onStart = () => setTourMode(true)
    const onEnd = () => setTourMode(false)
    window.addEventListener('assistant-tour-start', onStart)
    window.addEventListener('assistant-tour-end', onEnd)
    return () => {
      window.removeEventListener('assistant-tour-start', onStart)
      window.removeEventListener('assistant-tour-end', onEnd)
    }
  }, [compact, v2, gmapsFallback])

  if (v2 && !gmapsFallback) {
    if (compact) {
      return <CompactGoogleOverviewMap onFallback={handleGmapsFallback} />
    }
    return <NationalExplorerMap onFallback={handleGmapsFallback} />
  }

  if (compact) {
    return (
      <div data-ba-property-map="compact" className="relative z-10 h-full min-h-0 w-full">
        <MapContainer
          bounds={COMPACT_US_BOUNDS}
          boundsOptions={{ padding: [6, 6] }}
          zoomSnap={0.25}
          zoomControl={false}
          attributionControl={false}
          scrollWheelZoom={false}
          dragging={false}
          doubleClickZoom={false}
          touchZoom={false}
          boxZoom={false}
          keyboard={false}
          style={{ height: '100%', width: '100%', minHeight: '100%', borderRadius: 0, boxShadow: 'none' }}
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            detectRetina={true}
          />
          {properties.map((property) => (
            <Marker
              key={property.slug}
              position={[property.lat, property.lng]}
              icon={compactPinIcon}
              interactive={false}
              keyboard={false}
              alt={property.name}
            />
          ))}
          {allRestAreas.map((ra) => (
            <Marker
              key={`${ra.name}-${ra.direction}`}
              position={[ra.lat, ra.lng]}
              icon={compactDotPinIcon}
              interactive={false}
              keyboard={false}
              alt={`${ra.name} rest area`}
            />
          ))}
        </MapContainer>
      </div>
    )
  }

  return (
    <div
      data-ba-property-map="full"
      className={`relative z-10 w-full transition-all duration-700 ${tourMode ? 'min-h-[85vh]' : 'h-full min-h-[400px]'}`}
    >
      <MapContainer
        center={[39.5, -96.0]}
        zoom={4}
        scrollWheelZoom={false}
        style={{
          height: '100%',
          width: '100%',
          minHeight: tourMode ? '85vh' : '400px',
          borderRadius: v2 ? 0 : '1rem',
          boxShadow: v2 ? 'none' : '0 10px 15px -3px rgba(0,0,0,0.1)',
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          // CARTO basemaps.cartocdn.com rasters now serve an "API KEY REQUIRED"
          // watermark tile to keyless callers (verified Nov 28 2026: every
          // voyager tile, any host/subdomain/UA, is the same 2049-byte
          // placeholder). OSM standard tiles need no key and are what this
          // site shipped before the retina swap.
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          // Retina without a tile key: Leaflet swaps each tile for four z+1
          // tiles shown at half CSS size, so 2x screens get 1:1 device pixels
          // (plain 256px tiles at 256px rendered width were the blurry flag).
          detectRetina={true}
        />
        {properties.map((property) => (
          <HoverMarker key={property.slug} property={property} v2={v2} />
        ))}
        {allRestAreas.map((ra) => (
          <RestAreaMarker key={`${ra.name}-${ra.direction}`} restArea={ra} v2={v2} />
        ))}
        <TourHandler />
        <ScrollZoomHandler onScrollAttempt={handleScrollAttempt} />
      </MapContainer>
      {/* Legend */}
      <div
        data-ba-map-legend=""
        className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-lg shadow-md px-4 py-3 z-[1000] text-xs space-y-2"
      >
        <div className="flex items-center gap-2">
          <svg width="14" height="20" viewBox="0 0 28 40" fill="none"><path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#1B5E20"/><circle cx="14" cy="14" r="6" fill="white"/></svg>
          <span className="text-gray-700 font-medium">Recreation Areas</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="14" height="20" viewBox="0 0 28 40" fill="none"><path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="#1565C0"/><circle cx="14" cy="14" r="6" fill="white"/></svg>
          <span className="text-gray-700 font-medium">DOT Rest Areas</span>
        </div>
      </div>
      <div
        data-ba-map-scroll-hint=""
        className={`absolute inset-0 flex items-center justify-center rounded-2xl z-[1000] pointer-events-none transition-opacity duration-300 ${
          showScrollMsg ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
      >
        <div className="bg-white/95 backdrop-blur-sm px-6 py-3 rounded-lg shadow-lg text-sm font-medium text-gray-900">
          Use {isMac ? '⌘' : 'Ctrl'} + scroll to zoom the map
        </div>
      </div>
    </div>
  )
}
