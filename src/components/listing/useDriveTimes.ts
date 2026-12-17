'use client'

/**
 * Shared drive-time lookup hook calling POST /api/google-maps/drive-times.
 * Used by ListingBar / PlaceListing (and available to map modules).
 */

import { useCallback, useRef, useState } from 'react'
import type { DriveTimeMap } from '@/lib/listing-filter'
import { formatShortOrigin } from './listing-ui'

export interface DriveOriginState {
  lat: number
  lng: number
  formattedAddress: string
  shortLabel: string
}

interface DriveTimesApiResponse {
  origin?: { lat: number; lng: number; formattedAddress: string }
  byId?: DriveTimeMap
  error?: string
}

export interface UseDriveTimesResult {
  origin: DriveOriginState | null
  byId: DriveTimeMap
  loading: boolean
  geoLoading: boolean
  error: string | null
  submitOrigin: (params: { originText?: string; originLat?: number; originLng?: number }) => Promise<boolean>
  locateMe: () => void
  clear: () => void
  clearError: () => void
}

export function useDriveTimes(opts: {
  includeRestAreas?: boolean
  onSuccess?: (origin: DriveOriginState) => void
} = {}): UseDriveTimesResult {
  const { includeRestAreas = false, onSuccess } = opts
  const [origin, setOrigin] = useState<DriveOriginState | null>(null)
  const [byId, setById] = useState<DriveTimeMap>({})
  const [loading, setLoading] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const seqRef = useRef(0)
  const onSuccessRef = useRef(onSuccess)
  onSuccessRef.current = onSuccess

  const clearError = useCallback(() => setError(null), [])

  const clear = useCallback(() => {
    seqRef.current += 1
    setOrigin(null)
    setById({})
    setLoading(false)
    setGeoLoading(false)
    setError(null)
  }, [])

  const submitOrigin = useCallback(
    async (params: { originText?: string; originLat?: number; originLng?: number }): Promise<boolean> => {
      const text = (params.originText ?? '').trim()
      const hasCoords =
        typeof params.originLat === 'number' &&
        Number.isFinite(params.originLat) &&
        typeof params.originLng === 'number' &&
        Number.isFinite(params.originLng)

      if (!hasCoords && text.length < 2) {
        setError('Type a city, state or ZIP code to see drive times.')
        return false
      }

      const reqId = ++seqRef.current
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/google-maps/drive-times', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            ...(text ? { originText: text } : {}),
            ...(hasCoords ? { originLat: params.originLat, originLng: params.originLng } : {}),
            includeRestAreas,
          }),
        })
        const data = (await res.json().catch(() => ({}))) as DriveTimesApiResponse
        if (reqId !== seqRef.current) return false
        if (!res.ok || !data.origin || !data.byId) {
          setError('Drive times are not available right now.')
          return false
        }
        const formatted =
          hasCoords && text === 'Your location' ? 'Your location' : data.origin.formattedAddress
        const nextOrigin: DriveOriginState = {
          lat: data.origin.lat,
          lng: data.origin.lng,
          formattedAddress: formatted,
          shortLabel: formatShortOrigin(formatted),
        }
        setOrigin(nextOrigin)
        setById(data.byId)
        onSuccessRef.current?.(nextOrigin)
        return true
      } catch {
        if (reqId === seqRef.current) {
          setError('Drive times are not available right now.')
        }
        return false
      } finally {
        if (reqId === seqRef.current) setLoading(false)
      }
    },
    [includeRestAreas],
  )

  const locateMe = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Location is not available in this browser. Type a city or ZIP instead.')
      return
    }
    setGeoLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false)
        void submitOrigin({
          originLat: pos.coords.latitude,
          originLng: pos.coords.longitude,
          originText: 'Your location',
        })
      },
      () => {
        setGeoLoading(false)
        setError('Location permission was declined. Type a city or ZIP instead.')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }, [submitOrigin])

  return {
    origin,
    byId,
    loading,
    geoLoading,
    error,
    submitOrigin,
    locateMe,
    clear,
    clearError,
  }
}
