'use client'

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useRef, useEffect } from 'react'
import 'leaflet/dist/leaflet.css'
import type { RestArea } from '@/data/utah-rest-areas'
import { useBaV2 } from '@/lib/ba-preview'

const regionColors: Record<number, string> = {
  1: '#1565C0', // blue
  2: '#E65100', // orange
  3: '#2E7D32', // green
}

function createPinIcon(region: number) {
  const color = regionColors[region] || '#1565C0'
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
      const bounds = L.latLngBounds(restAreas.map(ra => [ra.lat, ra.lng]))
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [map, restAreas])
  return null
}

interface RestAreaMapProps {
  restAreas: RestArea[]
  center: [number, number]
  zoom: number
  showRegionColors?: boolean
}

export default function RestAreaMap({ restAreas, center, zoom, showRegionColors = false }: RestAreaMapProps) {
  const v2 = useBaV2()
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
        <ScrollZoomHandler />
        <FitBounds restAreas={restAreas} />
        {restAreas.map((ra) => (
          <RestAreaMarker key={`${ra.name}-${ra.direction}`} restArea={ra} showRegionColor={showRegionColors} v2={v2} />
        ))}
      </MapContainer>
      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs text-gray-500 z-[1000] pointer-events-none">
        Ctrl + scroll to zoom
      </div>
    </div>
  )
}

function RestAreaMarker({ restArea, showRegionColor, v2 }: { restArea: RestArea; showRegionColor: boolean; v2: boolean }) {
  const markerRef = useRef<L.Marker>(null)
  const icon = showRegionColor ? createPinIcon(restArea.region) : createPinIcon(1)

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
                {restArea.route}{restArea.direction ? ` ${restArea.direction}` : ''}
              </span>
            </div>
            <h3 style={{ fontWeight: 600, fontSize: 15, color: '#163822', marginBottom: 6, lineHeight: 1.3 }}>
              {restArea.name}
            </h3>
            <div style={{ fontSize: 12.5, color: '#323234', lineHeight: 1.55, marginBottom: 12 }}>
              <p style={{ margin: '0 0 2px' }}><span style={{ fontWeight: 600, color: '#1c2520' }}>Route:</span> {restArea.route}{restArea.direction ? ` ${restArea.direction}` : ''}</p>
              <p style={{ margin: '0 0 2px' }}><span style={{ fontWeight: 600, color: '#1c2520' }}>Location:</span> {restArea.location}</p>
              <p style={{ margin: 0 }}><span style={{ fontWeight: 600, color: '#1c2520' }}>City:</span> {restArea.city}</p>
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
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        ) : (
          <div className="min-w-[200px] p-1">
            <h3 className="font-bold text-sm text-gray-900 mb-1">{restArea.name}</h3>
            <div className="space-y-0.5 text-xs text-gray-600">
              <p><span className="font-medium">Route:</span> {restArea.route}{restArea.direction ? ` ${restArea.direction}` : ''}</p>
              <p><span className="font-medium">Location:</span> {restArea.location}</p>
              <p><span className="font-medium">City:</span> {restArea.city}</p>
            </div>
            <a
              href={restArea.googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-blue-600 hover:text-blue-800"
            >
              Get Directions
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        )}
      </Popup>
    </Marker>
  )
}
