'use client'

import { useEffect, useRef, useState } from 'react'

export interface GoogleStreetViewPanelProps {
  googleMaps: any
  lat: number
  lng: number
  panoId?: string | null
  title: string
  subtitle?: string
  onClose: () => void
  className?: string
}

type StreetViewStatus = 'loading' | 'ready' | 'unavailable'

function resolveMapsApi(googleMaps: any): any {
  if (googleMaps?.StreetViewPanorama) return googleMaps
  if (googleMaps?.maps?.StreetViewPanorama) return googleMaps.maps
  if (typeof window !== 'undefined' && (window as any).google?.maps?.StreetViewPanorama) {
    return (window as any).google.maps
  }
  return null
}

export function GoogleStreetViewPanel({
  googleMaps,
  lat,
  lng,
  panoId,
  title,
  subtitle,
  onClose,
  className = '',
}: GoogleStreetViewPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const panoramaRef = useRef<any>(null)
  const [status, setStatus] = useState<StreetViewStatus>('loading')

  // Escape key dismisses Street View back to the map
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // Mount interactive Google StreetViewPanorama or resolve nearest outdoor panorama
  useEffect(() => {
    let cancelled = false
    let readyTimer: number | null = null
    const listeners: Array<{ remove?: () => void }> = []
    const maps = resolveMapsApi(googleMaps)
    const container = containerRef.current

    const cleanupPanorama = () => {
      if (readyTimer !== null) {
        window.clearTimeout(readyTimer)
        readyTimer = null
      }
      for (const listener of listeners) {
        try {
          listener?.remove?.()
        } catch {
          // ignore listener cleanup errors
        }
      }
      listeners.length = 0
      if (panoramaRef.current) {
        try {
          maps?.event?.clearInstanceListeners?.(panoramaRef.current)
          panoramaRef.current.setVisible?.(false)
        } catch {
          // ignore disposal errors
        }
        panoramaRef.current = null
      }
    }

    if (!maps || !container || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setStatus('unavailable')
      return () => cleanupPanorama()
    }

    setStatus('loading')

    const mountPanorama = (
      resolvedPanoId: string | undefined,
      position: any,
      heading = 0
    ) => {
      if (cancelled || !containerRef.current) return
      cleanupPanorama()

      try {
        const panorama = new maps.StreetViewPanorama(containerRef.current, {
          pano: resolvedPanoId || undefined,
          position: position || { lat, lng },
          pov: { heading: Number.isFinite(heading) ? heading : 0, pitch: 2 },
          zoom: 1,
          visible: true,
          addressControl: false,
          fullscreenControl: true,
          motionTracking: false,
          motionTrackingControl: false,
          enableCloseButton: false,
          linksControl: true,
          panControl: true,
          zoomControl: true,
          showRoadLabels: true,
        })

        panoramaRef.current = panorama

        const checkStatus = () => {
          if (cancelled) return
          const svStatus = panorama.getStatus?.()
          if (svStatus === 'OK') {
            setStatus('ready')
          } else if (svStatus === 'ZERO_RESULTS' || svStatus === 'UNKNOWN_ERROR') {
            setStatus('unavailable')
          }
        }

        if (typeof panorama.addListener === 'function') {
          listeners.push(panorama.addListener('status_changed', checkStatus))
          listeners.push(
            panorama.addListener('pano_changed', () => {
              if (!cancelled && panorama.getPano?.()) {
                setStatus('ready')
              }
            })
          )
        }

        checkStatus()

        // Safety fallback so a valid panorama never stays hidden under the loading veil
        readyTimer = window.setTimeout(() => {
          if (cancelled) return
          const svStatus = panorama.getStatus?.()
          if (svStatus === 'ZERO_RESULTS' || svStatus === 'UNKNOWN_ERROR') {
            setStatus('unavailable')
          } else {
            setStatus('ready')
          }
        }, 1600)
      } catch {
        if (!cancelled) setStatus('unavailable')
      }
    }

    const trimmedPanoId = typeof panoId === 'string' ? panoId.trim() : ''
    if (trimmedPanoId) {
      mountPanorama(trimmedPanoId, { lat, lng }, 0)
      return () => {
        cancelled = true
        cleanupPanorama()
      }
    }

    if (typeof maps.StreetViewService !== 'function') {
      mountPanorama(undefined, { lat, lng }, 0)
      return () => {
        cancelled = true
        cleanupPanorama()
      }
    }

    let settled = false
    const finishLookup = (data: any, svStatus: string) => {
      if (settled || cancelled) return
      settled = true
      if (svStatus === 'OK' && data?.location?.pano) {
        const centerHeading =
          typeof data?.tiles?.centerHeading === 'number' ? data.tiles.centerHeading : 0
        mountPanorama(
          data.location.pano,
          data.location.latLng || { lat, lng },
          centerHeading
        )
      } else {
        setStatus('unavailable')
      }
    }

    try {
      const svService = new maps.StreetViewService()
      const request = {
        location: { lat, lng },
        radius: 2500,
        source: maps.StreetViewSource?.OUTDOOR ?? 'outdoor',
      }
      const maybePromise = svService.getPanorama(
        request,
        (data: any, svStatus: string) => finishLookup(data, svStatus)
      )
      // Attach catch/then handler in case weekly API returns a rejecting Promise on ZERO_RESULTS
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise
          .then((res: any) => {
            const data = res?.data ?? res
            if (data?.location?.pano) {
              finishLookup(data, 'OK')
            }
          })
          .catch(() => {
            finishLookup(null, 'ZERO_RESULTS')
          })
      }
    } catch {
      finishLookup(null, 'ZERO_RESULTS')
    }

    return () => {
      cancelled = true
      cleanupPanorama()
    }
  }, [googleMaps, lat, lng, panoId])

  return (
    <div
      data-ba-street-view-panel=""
      data-ba-street-view-status={status}
      role="region"
      aria-label={`360 degree Street View of ${title}`}
      className={`relative flex h-full w-full min-h-[420px] flex-col overflow-hidden bg-[#102618] ${className}`}
    >
      {/* Floating dark-forest header bar */}
      <div
        className="ba-dark-topo relative z-20 flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#c9a227] bg-[#163822]/[0.92] px-3 py-2.5 text-white shadow-[0_6px_20px_rgba(8,20,13,0.38)] backdrop-blur-md sm:px-4"
        style={{ backgroundColor: 'rgba(22, 56, 34, 0.92)' }}
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            data-ba-street-view-close=""
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[5px] bg-white px-3 py-2 text-xs font-semibold tracking-wide text-[#163822] shadow-sm transition-colors hover:bg-[#f5dfa0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a227] focus-visible:ring-offset-2 focus-visible:ring-offset-[#163822] sm:min-h-[36px] sm:px-3.5"
          >
            &larr; Back to Map
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-[#c9a227]/60 bg-[#c9a227]/15 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#f5dfa0]">
                <svg
                  className="h-3.5 w-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <ellipse cx="12" cy="12" rx="9" ry="3.8" />
                  <path d="M12 3a12 12 0 0 1 0 18M12 3a12 12 0 0 0 0 18" />
                </svg>
                360&deg; Street View
              </span>
              <h3 className="truncate text-sm font-semibold text-white sm:text-[15px]">
                {title}
              </h3>
            </div>
            {subtitle ? (
              <p className="mt-0.5 hidden truncate text-xs text-[#dce7df] sm:block">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <span className="hidden shrink-0 text-[11px] font-medium text-[#dce7df]/80 md:inline">
          Press Esc to return
        </span>
      </div>

      {/* Interactive Street View canvas + states */}
      <div className="relative flex-1 min-h-0 w-full">
        <div
          ref={containerRef}
          className={`h-full w-full transition-opacity duration-300 ${
            status === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {status === 'loading' ? (
          <div
            className="ba-dark-topo absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center text-white"
            aria-live="polite"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#c9a227]/35 border-t-[#c9a227] animate-spin motion-reduce:animate-none">
              <span className="sr-only">Loading 360 degree Street View</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">
                Loading 360&deg; Street View&hellip;
              </p>
              <p className="text-xs text-[#dce7df]">{title}</p>
            </div>
          </div>
        ) : null}

        {status === 'unavailable' ? (
          <div
            data-ba-street-view-fallback=""
            className="ba-dark-topo absolute inset-0 z-10 flex items-center justify-center p-6 text-white"
            role="status"
          >
            <div className="w-full max-w-md rounded-[8px] border border-[#c9a227]/45 bg-[#102618]/90 p-6 text-center shadow-[0_18px_44px_rgba(0,0,0,0.42)] backdrop-blur-sm">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#c9a227]/60 bg-[#163822] text-[#f5dfa0]">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2L4 7l8 5 8-5-8-5Z" />
                  <path d="M4 12l8 5 8-5" />
                  <path d="M4 17l8 5 8-5" />
                </svg>
              </div>
              <h4 className="text-base font-semibold text-white">{title}</h4>
              {subtitle ? (
                <p className="mt-1 text-xs text-[#dce7df]/90">{subtitle}</p>
              ) : null}
              <p className="mt-3 text-sm leading-relaxed text-[#e8f0ea]">
                Street View imagery is not available inside this remote forest interior &mdash; view Satellite Aerial mode on the map
              </p>
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[5px] bg-[#c9a227] px-5 py-2.5 text-sm font-semibold text-[#102618] shadow-sm transition-colors hover:bg-[#dbb43b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#102618]"
                >
                  &larr; Return to Map
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default GoogleStreetViewPanel
