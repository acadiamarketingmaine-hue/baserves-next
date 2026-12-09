'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ExternalLinkIcon } from '@/components/ActionSymbol'
import CalendarDateField from '@/components/ui/CalendarDateField'
import ModalPhotoSlideshow from '@/components/ui/ModalPhotoSlideshow'
import { BURLINGAME_FACILITY } from '@/lib/reserve-america'
import { getRecGovFacilityGallery, mergeGallerySlides } from '@/lib/park-galleries'
import {
  RECGOV_CAMPGROUNDS,
  RECGOV_CAMPGROUND_ORDER,
  buildRecreationGovCampsiteUrl,
  buildRecreationGovPrefillUrl,
  enumerateStayNights,
  formatRecGovDateParam,
  formatSiteDisplayName,
  formatSiteHeading,
  getDefaultRecGovDates,
  matchesRecGovEquipment,
  type RecGovAvailabilityResponse,
  type RecGovCampgroundResponse,
  type RecGovCampsite,
  type RecGovEquipmentFilter,
} from '@/lib/recreation-gov'
import {
  UNIFIED_PARKS,
  UNIFIED_PARK_ORDER,
  formatMoney,
  type UnifiedParkId,
} from '@/lib/unified-booking'

/* --------------------------------------------------------------------------
   Module-level caches so revisiting or idle-prefetching a campground is 0ms.
   -------------------------------------------------------------------------- */
const campgroundCache = new Map<string, RecGovCampgroundResponse>()
const campgroundInflight = new Map<string, Promise<RecGovCampgroundResponse | null>>()
const availabilityCache = new Map<string, RecGovAvailabilityResponse>()
const availabilityInflight = new Map<string, Promise<RecGovAvailabilityResponse | null>>()

export async function prefetchRecGovCampground(
  facilityId: string,
): Promise<RecGovCampgroundResponse | null> {
  if (campgroundCache.has(facilityId)) {
    return campgroundCache.get(facilityId) ?? null
  }
  const existing = campgroundInflight.get(facilityId)
  if (existing) return existing

  const promise = fetch(
    `/api/recreation-gov?action=campground&facilityId=${encodeURIComponent(facilityId)}`,
  )
    .then((res) => (res.ok ? (res.json() as Promise<RecGovCampgroundResponse>) : null))
    .then((data) => {
      if (data?.id) {
        campgroundCache.set(facilityId, data)
        // Warm hero photo in browser cache
        if (typeof window !== 'undefined' && data.heroPhoto) {
          const img = new window.Image()
          img.decoding = 'async'
          img.src = data.heroPhoto
        }
      }
      return data
    })
    .catch(() => null)
    .finally(() => {
      campgroundInflight.delete(facilityId)
    })

  campgroundInflight.set(facilityId, promise)
  return promise
}

async function fetchRecGovAvailability(
  facilityId: string,
  startMonth: string,
  endMonth: string,
): Promise<RecGovAvailabilityResponse | null> {
  const key = `${facilityId}:${startMonth}:${endMonth}`
  if (availabilityCache.has(key)) {
    return availabilityCache.get(key) ?? null
  }
  const existing = availabilityInflight.get(key)
  if (existing) return existing

  const qs = new URLSearchParams({
    action: 'availability',
    facilityId,
    startMonth,
    endMonth,
  })
  const promise = fetch(`/api/recreation-gov?${qs.toString()}`)
    .then((res) => (res.ok ? (res.json() as Promise<RecGovAvailabilityResponse>) : null))
    .then((data) => {
      if (data?.availableByCampsiteId) {
        availabilityCache.set(key, data)
      }
      return data
    })
    .catch(() => null)
    .finally(() => {
      availabilityInflight.delete(key)
    })

  availabilityInflight.set(key, promise)
  return promise
}

function addDaysIso(iso: string, delta: number): string {
  const ms = Date.parse(`${iso}T12:00:00Z`)
  if (!Number.isFinite(ms)) return iso
  return new Date(ms + delta * 86_400_000).toISOString().slice(0, 10)
}

function formatReadableShortDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return iso
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12))
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const EQUIPMENT_OPTIONS: Array<{ id: RecGovEquipmentFilter; label: string }> = [
  { id: 'all', label: 'Any' },
  { id: 'rv', label: 'RV / Trailer' },
  { id: 'tent', label: 'Tent' },
  { id: 'electric', label: 'Electric Hookup' },
  { id: 'group', label: 'Group Site' },
]

export interface RecreationGovModalViewProps {
  facilityId: string
  initialCheckIn?: string
  initialCheckOut?: string
  initialGuests?: number
  sourceUrl?: string | null
  onClose: () => void
  onSwitchToDirectPark: (parkId: UnifiedParkId, category?: string) => void
  onSwitchToRecFacility: (facilityId: string) => void
  onSwitchToRaFacility?: (facilityId: string) => void
}

export default function RecreationGovModalView({
  facilityId,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  sourceUrl,
  onClose,
  onSwitchToDirectPark,
  onSwitchToRecFacility,
  onSwitchToRaFacility,
}: RecreationGovModalViewProps) {
  const knownMeta = RECGOV_CAMPGROUNDS[facilityId]
  const defaultDates = useMemo(() => getDefaultRecGovDates(), [])

  const [step, setStep] = useState<1 | 2>(1)
  const [campground, setCampground] = useState<RecGovCampgroundResponse | null>(
    () => campgroundCache.get(facilityId) ?? null,
  )
  const [loadingCampground, setLoadingCampground] = useState<boolean>(
    () => !campgroundCache.has(facilityId),
  )

  const [checkIn, setCheckIn] = useState<string>(() =>
    initialCheckIn && initialCheckIn >= '2027-01-01' ? initialCheckIn : defaultDates.checkIn,
  )
  const [checkOut, setCheckOut] = useState<string>(() => {
    const start =
      initialCheckIn && initialCheckIn >= '2027-01-01' ? initialCheckIn : defaultDates.checkIn
    if (initialCheckOut && initialCheckOut > start) return initialCheckOut
    return addDaysIso(start, 3)
  })
  const [guests, setGuests] = useState<number>(() =>
    initialGuests && initialGuests >= 1 ? Math.min(50, initialGuests) : 2,
  )
  const [equipment, setEquipment] = useState<RecGovEquipmentFilter>('all')
  const [selectedLoop, setSelectedLoop] = useState<string>('all')

  // Top bar popovers
  const [parkMenuOpen, setParkMenuOpen] = useState(false)
  const [loopMenuOpen, setLoopMenuOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  // Step 2 live availability & selected campsite
  const [availability, setAvailability] = useState<RecGovAvailabilityResponse | null>(null)
  const [loadingAvail, setLoadingAvail] = useState(false)
  const [availError, setAvailError] = useState(false)
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null)
  const [showAllSites, setShowAllSites] = useState(false)
  const [photoErrorUrl, setPhotoErrorUrl] = useState<string | null>(null)
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null)
  const [lightboxReq, setLightboxReq] = useState<{ index: number; nonce: number } | null>(null)

  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Sync state whenever facilityId changes (e.g. switching campground in ≡ menu)
  useEffect(() => {
    let cancelled = false
    setStep(1)
    setSelectedLoop('all')
    setEquipment('all')
    setSelectedSiteId(null)
    setShowAllSites(false)
    setAvailability(null)
    setAvailError(false)
    setCopiedNotice(null)
    setParkMenuOpen(false)
    setLoopMenuOpen(false)
    setHelpOpen(false)
    setCartOpen(false)

    const cached = campgroundCache.get(facilityId)
    if (cached) {
      setCampground(cached)
      setLoadingCampground(false)
      return
    }

    setCampground(null)
    setLoadingCampground(true)
    void prefetchRecGovCampground(facilityId).then((loaded) => {
      if (cancelled) return
      setCampground(loaded)
      setLoadingCampground(false)
    })

    return () => {
      cancelled = true
    }
  }, [facilityId])

  // Reset scroll top when switching between Step 1 and Step 2
  useEffect(() => {
    scrollAreaRef.current?.scrollTo({ top: 0 })
  }, [step, facilityId])

  // Close popovers on Escape before parent modal closes
  useEffect(() => {
    if (!parkMenuOpen && !loopMenuOpen && !helpOpen && !cartOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setParkMenuOpen(false)
        setLoopMenuOpen(false)
        setHelpOpen(false)
        setCartOpen(false)
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [parkMenuOpen, loopMenuOpen, helpOpen, cartOpen])

  const nightsList = useMemo(() => enumerateStayNights(checkIn, checkOut), [checkIn, checkOut])
  const nightsCount = nightsList.length
  const datesValid = nightsCount > 0

  const startMonth = checkIn.slice(0, 7)
  const lastNight = nightsList[nightsList.length - 1] ?? checkIn
  const endMonth = lastNight.slice(0, 7)

  // Load live monthly availability whenever Step 2 is active or dates change in Step 2
  const loadAvailability = useCallback(async () => {
    if (!datesValid) return
    setLoadingAvail(true)
    setAvailError(false)
    const data = await fetchRecGovAvailability(facilityId, startMonth, endMonth)
    if (!data) {
      setAvailError(true)
      setAvailability(null)
    } else {
      setAvailability(data)
    }
    setLoadingAvail(false)
  }, [facilityId, startMonth, endMonth, datesValid])

  useEffect(() => {
    if (step !== 2 || !datesValid) return
    let cancelled = false
    const key = `${facilityId}:${startMonth}:${endMonth}`
    const cached = availabilityCache.get(key)
    if (cached) {
      setAvailability(cached)
      setLoadingAvail(false)
      setAvailError(false)
      return
    }
    setLoadingAvail(true)
    setAvailError(false)
    void fetchRecGovAvailability(facilityId, startMonth, endMonth).then((data) => {
      if (cancelled) return
      if (!data) {
        setAvailError(true)
        setAvailability(null)
      } else {
        setAvailability(data)
      }
      setLoadingAvail(false)
    })
    return () => {
      cancelled = true
    }
  }, [step, facilityId, startMonth, endMonth, datesValid])

  // Warm availability for selected dates while the user is finishing Step 1
  useEffect(() => {
    if (step !== 1 || !datesValid) return
    const timer = window.setTimeout(() => {
      void fetchRecGovAvailability(facilityId, startMonth, endMonth)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [step, facilityId, startMonth, endMonth, datesValid])

  const allCampsites = useMemo(() => campground?.campsites ?? [], [campground])

  const overnightCatalogCount = useMemo(
    () =>
      allCampsites.filter(
        (s) => s.typeOfUse.toLowerCase() !== 'day' && !s.type.toUpperCase().includes('PICNIC'),
      ).length,
    [allCampsites],
  )

  const maxCampgroundPeople = useMemo(() => {
    const maxVal = allCampsites.reduce((acc, s) => Math.max(acc, s.maxPeople ?? 0), 0)
    return maxVal > 0 ? Math.min(100, maxVal) : 25
  }, [allCampsites])

  const catalogStats = useMemo(() => {
    let hasElectric = false
    let hasWater = false
    let hasSewer = false
    let maxRv = 0
    for (const s of allCampsites) {
      if (s.electricAmps) hasElectric = true
      if (s.waterHookup) hasWater = true
      if (s.sewerHookup) hasSewer = true
      if (s.maxVehicleLength && s.maxVehicleLength > maxRv) maxRv = s.maxVehicleLength
    }
    return { hasElectric, hasWater, hasSewer, maxRv }
  }, [allCampsites])

  // Step 1 preview count of catalog sites matching current loop + equipment + guests
  const step1MatchingCount = useMemo(() => {
    return allCampsites.filter((site) => {
      if (selectedLoop !== 'all' && site.loopLabel !== selectedLoop) return false
      if (!matchesRecGovEquipment(site, equipment)) return false
      if (site.maxPeople !== null && site.maxPeople > 0 && site.maxPeople < guests) return false
      return true
    }).length
  }, [allCampsites, selectedLoop, equipment, guests])

  // All campsites open across EVERY selected night (before loop/equipment/guest filters)
  const openAcrossAllNights = useMemo(() => {
    if (!availability || nightsList.length === 0) return []
    const availMap = availability.availableByCampsiteId
    return allCampsites.filter((site) => {
      const openDates = availMap[site.campsiteId]
      if (!openDates || openDates.length < nightsList.length) return false
      const set = new Set(openDates)
      return nightsList.every((n) => set.has(n))
    })
  }, [allCampsites, availability, nightsList])

  // Filtered available campsites matching loop + equipment + guests
  const filteredAvailableSites = useMemo(() => {
    return openAcrossAllNights.filter((site) => {
      if (selectedLoop !== 'all' && site.loopLabel !== selectedLoop) return false
      if (!matchesRecGovEquipment(site, equipment)) return false
      if (site.maxPeople !== null && site.maxPeople > 0 && site.maxPeople < guests) return false
      return true
    })
  }, [openAcrossAllNights, selectedLoop, equipment, guests])

  // Keep selectedSiteId synced to a visible available site in Step 2
  useEffect(() => {
    if (step !== 2) return
    if (filteredAvailableSites.length === 0) {
      setSelectedSiteId(null)
      return
    }
    if (!selectedSiteId || !filteredAvailableSites.some((s) => s.campsiteId === selectedSiteId)) {
      setSelectedSiteId(filteredAvailableSites[0].campsiteId)
    }
  }, [step, filteredAvailableSites, selectedSiteId])

  const selectedSite: RecGovCampsite | null = useMemo(() => {
    if (step !== 2 || !selectedSiteId) return null
    return filteredAvailableSites.find((s) => s.campsiteId === selectedSiteId) ?? null
  }, [step, filteredAvailableSites, selectedSiteId])

  // Pre-warm the first 6 visible site photos when entering Step 2 so clicking sites swaps images instantly
  useEffect(() => {
    if (step !== 2 || typeof window === 'undefined') return
    for (const s of filteredAvailableSites.slice(0, 6)) {
      if (s.photo) {
        const img = new window.Image()
        img.decoding = 'async'
        img.src = s.photo
      }
    }
  }, [step, filteredAvailableSites])

  // Loop site counts for the All Loops ▾ popover
  const loopCounts = useMemo(() => {
    const source = step === 2 && availability ? openAcrossAllNights : allCampsites
    const map = new Map<string, number>()
    for (const s of source) {
      if (s.typeOfUse.toLowerCase() === 'day' || s.type.toUpperCase().includes('PICNIC')) continue
      map.set(s.loopLabel, (map.get(s.loopLabel) ?? 0) + 1)
    }
    return map
  }, [step, availability, openAcrossAllNights, allCampsites])

  const displayName = campground?.name || knownMeta?.name || `Recreation.gov Campground #${facilityId}`
  const searchName = campground?.searchName || knownMeta?.searchName || displayName
  const locationLabel = campground?.location || knownMeta?.location || 'U.S. Forest Service · Recreation.gov'
  const parkPath = campground?.parkPath ?? knownMeta?.parkPath ?? null
  const directFacilityUrl =
    campground?.directUrl ||
    sourceUrl ||
    `https://www.recreation.gov/camping/campgrounds/${facilityId}`

  const prefillUrl = useMemo(
    () =>
      buildRecreationGovPrefillUrl({
        facilityId,
        facilityName: searchName,
        checkIn: datesValid ? checkIn : undefined,
        checkOut: datesValid ? checkOut : undefined,
      }),
    [facilityId, searchName, checkIn, checkOut, datesValid],
  )

  const fallbackHeroPhoto =
    campground?.heroPhoto || knownMeta?.fallbackPhoto || '/images/clear-creek-swimming.jpg'
  const candidatePhoto =
    selectedSite?.photo && selectedSite.photo !== photoErrorUrl
      ? selectedSite.photo
      : fallbackHeroPhoto
  const displayPhoto = candidatePhoto !== photoErrorUrl ? candidatePhoto : '/images/clear-creek-swimming.jpg'

  const loops = campground?.loops ?? []
  const inlineLoops = loops.slice(0, 4)

  const visibleSites = showAllSites
    ? filteredAvailableSites
    : filteredAvailableSites.slice(0, 24)

  const handleCopyStaySummary = (site: RecGovCampsite) => {
    const ci = formatRecGovDateParam(checkIn) ?? checkIn
    const co = formatRecGovDateParam(checkOut) ?? checkOut
    const summary = `${displayName} — Site ${site.site} (${site.loopLabel}) · Check-in ${ci}, Check-out ${co} (${nightsCount} ${nightsCount === 1 ? 'night' : 'nights'}) · ${guests} ${guests === 1 ? 'guest' : 'guests'}`
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(summary).catch(() => {})
    }
    setCopiedNotice(
      `Copied your dates (${ci} – ${co}) for quick entry on Site ${site.site}.`,
    )
  }

  // Structured badges for Left Column
  const leftColumnBadges = useMemo(() => {
    if (selectedSite) {
      const b: string[] = [selectedSite.loopLabel]
      if (selectedSite.electricAmps) b.push(`${selectedSite.electricAmps}A Electric`)
      else if (selectedSite.type.toUpperCase().includes('ELECTRIC') && !selectedSite.type.toUpperCase().includes('NONELECTRIC')) {
        b.push('Electric Hookup')
      } else {
        b.push('Non-Electric')
      }
      if (selectedSite.waterHookup) b.push('Water Hookup')
      if (selectedSite.sewerHookup) b.push('Sewer Hookup')
      if (selectedSite.maxPeople) b.push(`Up to ${selectedSite.maxPeople} Guests`)
      if (selectedSite.maxVehicleLength) b.push(`Max RV / Pad ${selectedSite.maxVehicleLength} ft`)
      if (selectedSite.drivewayEntry) b.push(selectedSite.drivewayEntry)
      if (selectedSite.petsAllowed === true) b.push('Pets Allowed')
      if (selectedSite.adaAccessible) b.push('ADA Accessible')
      return b
    }

    const b: string[] = []
    if (overnightCatalogCount > 0) b.push(`${overnightCatalogCount} Reservable Sites`)
    if (loops.length > 0) b.push(`${loops.length} ${loops.length === 1 ? 'Loop' : 'Loops'}`)
    if (catalogStats.hasElectric) b.push('Electric Hookups')
    if (catalogStats.hasWater) b.push('Water Hookups')
    if (catalogStats.hasSewer) b.push('Sewer Hookups')
    if (catalogStats.maxRv > 0) b.push(`Pads up to ${catalogStats.maxRv} ft`)
    return b
  }, [selectedSite, overnightCatalogCount, loops.length, catalogStats])

  const gallerySlides = useMemo(() => {
    const selectedLead = selectedSite?.photo
      ? [{ src: selectedSite.photo, caption: formatSiteHeading(selectedSite) }]
      : []
    const localGallery = getRecGovFacilityGallery(facilityId)
    const fallbackLead =
      campground?.heroPhoto || knownMeta?.fallbackPhoto
        ? [{ src: campground?.heroPhoto || knownMeta?.fallbackPhoto || '/images/clear-creek-swimming.jpg', caption: displayName }]
        : []
    const liveSiteSlides = (campground?.campsites ?? [])
      .filter((s) => Boolean(s.photo))
      .slice(0, 10)
      .map((s) => ({ src: s.photo!, caption: `${formatSiteHeading(s)} · ${displayName}` }))
    return mergeGallerySlides([selectedLead, localGallery, fallbackLead, liveSiteSlides], 14)
  }, [selectedSite, facilityId, campground, knownMeta, displayName])

  return (
    <>
      {/* TOP BAR: ≡ All-Parks Switcher + Loop & Site-Type Pill Tabs + Utility Icons */}
      <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 md:gap-2">
          {/* All-Properties ≡ switcher */}
          <button
            type="button"
            aria-label="Switch park or destination"
            aria-expanded={parkMenuOpen}
            onClick={() => {
              setParkMenuOpen((v) => !v)
              setLoopMenuOpen(false)
              setHelpOpen(false)
              setCartOpen(false)
            }}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] ${
              parkMenuOpen ? 'bg-[#e4e7e5] text-[#163822]' : 'hover:bg-[#f3f4f6]'
            }`}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          {/* Horizontal Loop & Site-Type Pill Tabs (Whitewater soft-pill style) */}
          <div
            data-ubm-tabs=""
            role="tablist"
            aria-label="Campground loops and site filters"
            className="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 md:gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedLoop === 'all'}
              aria-expanded={loopMenuOpen}
              onClick={() => {
                if (loops.length > 0) {
                  setLoopMenuOpen((v) => !v)
                  setParkMenuOpen(false)
                  setHelpOpen(false)
                  setCartOpen(false)
                }
                setSelectedLoop('all')
              }}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[8px] px-2.5 py-2 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] md:gap-1.5 md:px-3.5 md:text-[14px] ${
                selectedLoop === 'all'
                  ? 'bg-[#e4e7e5] font-semibold text-[#163822]'
                  : 'bg-transparent font-medium text-[#1c2520] hover:bg-[#f3f5f4] hover:text-[#163822]'
              }`}
            >
              <span>All Loops</span>
              <svg
                className={`h-3.5 w-3.5 opacity-75 transition-transform ${loopMenuOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {inlineLoops.map((loopName) => {
              const active = selectedLoop === loopName
              return (
                <button
                  key={loopName}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedLoop(active ? 'all' : loopName)
                    setLoopMenuOpen(false)
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-[8px] px-2.5 py-2 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] md:px-3.5 md:text-[14px] ${
                    active
                      ? 'bg-[#e4e7e5] font-semibold text-[#163822]'
                      : 'bg-transparent font-medium text-[#1c2520] hover:bg-[#f3f5f4] hover:text-[#163822]'
                  }`}
                >
                  {loopName}
                </button>
              )
            })}

            {/* Divider separating loop pills from site-type quick filters */}
            <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-[#e5e7eb]" />

            {(
              [
                { id: 'electric', label: 'RV Electric' },
                { id: 'tent', label: 'Tent' },
                { id: 'group', label: 'Group' },
              ] as const
            ).map((pill) => {
              const active = equipment === pill.id
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setEquipment((cur) => (cur === pill.id ? 'all' : pill.id))
                    setLoopMenuOpen(false)
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-[8px] px-2.5 py-2 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] md:px-3 md:text-[13.5px] ${
                    active
                      ? 'bg-[#163822] font-semibold text-white'
                      : 'bg-[#f4f6f5] font-medium text-[#1c2520] hover:bg-[#e4e7e5] hover:text-[#163822]'
                  }`}
                >
                  {pill.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right utility icons: Recreation.gov Account, Help, Trip Summary (+ mobile close) */}
        <div className="flex shrink-0 items-center gap-1">
          <a
            href="https://www.recreation.gov/myaccount"
            target="_blank"
            rel="noopener noreferrer"
            data-booking-direct="true"
            data-fh-direct="true"
            aria-label="Manage Recreation.gov reservations"
            title="My Recreation.gov Reservations"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-[#1c2520] transition-colors hover:bg-[#f3f4f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] sm:inline-flex"
          >
            <svg className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </a>

          <button
            type="button"
            aria-label="Campground hours and details"
            aria-expanded={helpOpen}
            onClick={() => {
              setHelpOpen((v) => !v)
              setParkMenuOpen(false)
              setLoopMenuOpen(false)
              setCartOpen(false)
            }}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] ${
              helpOpen ? 'bg-[#e4e7e5] text-[#163822]' : 'hover:bg-[#f3f4f6]'
            }`}
          >
            <svg className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="View trip summary"
            aria-expanded={cartOpen}
            onClick={() => {
              setCartOpen((v) => !v)
              setParkMenuOpen(false)
              setLoopMenuOpen(false)
              setHelpOpen(false)
            }}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] ${
              cartOpen ? 'bg-[#e4e7e5] text-[#163822]' : 'hover:bg-[#f3f4f6]'
            }`}
          >
            <svg className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
            {datesValid && (
              <span
                data-ubm-dot=""
                className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#163822] px-1 text-[10px] font-bold leading-none text-white"
              >
                {nightsCount}
              </span>
            )}
          </button>

          {/* Mobile close button tucked cleanly inside the top bar */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            data-ubm-close=""
            className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1c2520] text-white md:hidden"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* All-Properties ≡ Switcher Dropdown */}
        {parkMenuOpen && (
          <div
            data-ubm-scroll=""
            className="absolute left-4 top-[calc(100%+6px)] z-30 max-h-[68vh] w-[min(360px,calc(100vw-32px))] overflow-y-auto rounded-[12px] border border-[#e5e7eb] bg-white p-2 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:left-6"
          >
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
              National Forest Campgrounds (Recreation.gov)
            </p>
            {RECGOV_CAMPGROUND_ORDER.map((id) => {
              const cg = RECGOV_CAMPGROUNDS[id]
              const active = id === facilityId
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setParkMenuOpen(false)
                    if (id !== facilityId) onSwitchToRecFacility(id)
                  }}
                  className={`flex w-full flex-col rounded-[8px] px-3 py-2 text-left transition-colors ${
                    active
                      ? 'bg-[#eef3f0] text-[#163822]'
                      : 'text-[#1c2520] hover:bg-[#f5f6f5]'
                  }`}
                >
                  <span className="text-[13.5px] font-semibold leading-snug">{cg.name}</span>
                  <span className="text-[11.5px] text-[#6b7280]">{cg.location}</span>
                </button>
              )
            })}

            {onSwitchToRaFacility && (
              <>
                <div className="my-2 border-t border-[#e5e7eb]" />
                <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  Rhode Island State Parks (ReserveAmerica)
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setParkMenuOpen(false)
                    onSwitchToRaFacility(BURLINGAME_FACILITY.id)
                  }}
                  className="flex w-full flex-col rounded-[8px] px-3 py-2 text-left text-[#1c2520] transition-colors hover:bg-[#f5f6f5]"
                >
                  <span className="text-[13.5px] font-semibold leading-snug">{BURLINGAME_FACILITY.name}</span>
                  <span className="text-[11.5px] text-[#6b7280]">{BURLINGAME_FACILITY.location}</span>
                </button>
              </>
            )}

            <div className="my-2 border-t border-[#e5e7eb]" />
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
              Direct BA Services Booking
            </p>
            {UNIFIED_PARK_ORDER.map((id) => {
              const p = UNIFIED_PARKS[id]
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setParkMenuOpen(false)
                    onSwitchToDirectPark(id, p.categories[0]?.id)
                  }}
                  className="flex w-full flex-col rounded-[8px] px-3 py-2 text-left text-[#1c2520] transition-colors hover:bg-[#f5f6f5]"
                >
                  <span className="text-[13.5px] font-semibold leading-snug">{p.name}</span>
                  <span className="text-[11.5px] text-[#6b7280]">{p.location}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* All Loops ▾ Popover */}
        {loopMenuOpen && loops.length > 0 && (
          <div
            data-ubm-scroll=""
            className="absolute left-14 top-[calc(100%+6px)] z-30 max-h-[55vh] w-[min(280px,calc(100vw-48px))] overflow-y-auto rounded-[12px] border border-[#e5e7eb] bg-white p-2 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:left-16"
          >
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
              Filter by Camping Loop
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedLoop('all')
                setLoopMenuOpen(false)
              }}
              className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13.5px] transition-colors ${
                selectedLoop === 'all'
                  ? 'bg-[#eef3f0] font-semibold text-[#163822]'
                  : 'text-[#1c2520] hover:bg-[#f5f6f5]'
              }`}
            >
              <span>All Loops</span>
              <span className="text-[12px] text-[#6b7280]">
                {step === 2 && availability ? openAcrossAllNights.length : overnightCatalogCount}
              </span>
            </button>
            {loops.map((loopName) => {
              const active = selectedLoop === loopName
              const count = loopCounts.get(loopName) ?? 0
              return (
                <button
                  key={loopName}
                  type="button"
                  onClick={() => {
                    setSelectedLoop(loopName)
                    setLoopMenuOpen(false)
                  }}
                  className={`flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13.5px] transition-colors ${
                    active
                      ? 'bg-[#eef3f0] font-semibold text-[#163822]'
                      : 'text-[#1c2520] hover:bg-[#f5f6f5]'
                  }`}
                >
                  <span className="truncate pr-2">{loopName}</span>
                  <span className="shrink-0 text-[12px] text-[#6b7280]">{count}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* ? Help Popover (Verified local campground info ONLY — never BA corporate phone) */}
        {helpOpen && (
          <div className="absolute right-4 top-[calc(100%+6px)] z-30 w-[min(320px,calc(100vw-32px))] rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:right-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#163822]">
              Campground Information
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#1c2520]">{displayName}</p>
            <p className="mt-0.5 text-[12.5px] text-[#6b7280]">{locationLabel}</p>
            {campground?.notices && campground.notices.length > 0 && (
              <p className="mt-2 text-[13px] leading-relaxed text-[#4b5563]">
                {campground.notices.join(' · ')}
              </p>
            )}
            <div className="mt-3 flex flex-col gap-2 border-t border-[#f3f4f6] pt-3 text-[13.5px]">
              {campground?.phone && campground?.phoneHref && (
                <a
                  href={campground.phoneHref}
                  className="font-semibold text-[#163822] underline decoration-[#163822]/40 underline-offset-4 hover:decoration-[#163822]"
                >
                  Call {campground.phone}
                </a>
              )}
              {parkPath && (
                <Link
                  href={parkPath}
                  onClick={onClose}
                  className="text-[#374151] underline decoration-[#d1d5db] underline-offset-4 hover:text-[#163822]"
                >
                  View full campground guide
                </Link>
              )}
              <a
                href={directFacilityUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-booking-direct="true"
                data-fh-direct="true"
                className="inline-flex items-center gap-1.5 text-[#374151] underline decoration-[#d1d5db] underline-offset-4 hover:text-[#163822]"
              >
                <span>Open directly on Recreation.gov</span>
                <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
              </a>
              <a
                href="https://www.recreation.gov/myaccount"
                target="_blank"
                rel="noopener noreferrer"
                data-booking-direct="true"
                data-fh-direct="true"
                className="inline-flex items-center gap-1.5 text-[#374151] underline decoration-[#d1d5db] underline-offset-4 hover:text-[#163822] sm:hidden"
              >
                <span>My Recreation.gov Reservations</span>
                <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>
        )}

        {/* Trip Summary Popover */}
        {cartOpen && (
          <div className="absolute right-4 top-[calc(100%+6px)] z-30 w-[min(330px,calc(100vw-32px))] rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:right-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#163822]">
              Current Camping Selection
            </p>
            <div className="mt-2 space-y-1.5 text-[13.5px] text-[#374151]">
              <p className="font-semibold text-[#1c2520]">{displayName}</p>
              <p>
                Dates:{' '}
                <strong className="text-[#1c2520]">
                  {formatReadableShortDate(checkIn)} – {formatReadableShortDate(checkOut)} ({nightsCount}{' '}
                  {nightsCount === 1 ? 'night' : 'nights'})
                </strong>
              </p>
              <p>
                Party:{' '}
                <strong className="text-[#1c2520]">
                  {guests} {guests === 1 ? 'guest' : 'guests'}
                </strong>
              </p>
              {selectedSite && (
                <p className="border-t border-[#f3f4f6] pt-2">
                  Selected Site:{' '}
                  <strong className="text-[#163822]">
                    {formatSiteHeading(selectedSite)}
                  </strong>
                  {selectedSite.minFee !== null && (
                    <span className="block text-[13px] font-semibold text-[#163822]">
                      {formatMoney(selectedSite.minFee)} / {selectedSite.feeUnit}
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* BODY: Exact Whitewater 2-column split (Left lg:col-span-5, Right lg:col-span-7) */}
      <div
        ref={scrollAreaRef}
        data-ubm-scroll=""
        data-recgov-modal=""
        data-recgov-facility={facilityId}
        className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:p-7 lg:grid-cols-12 lg:gap-10 lg:p-8"
      >
        {/* Mobile Step 2 compact summary header so live sites + CTA appear immediately on phone */}
        {step === 2 && (
          <div className="flex items-center gap-3 rounded-[10px] border border-[#e5e7eb] bg-[#f8faf9] p-3 lg:hidden">
            <button
              type="button"
              onClick={() => setLightboxReq({ index: 0, nonce: Date.now() })}
              aria-label={`Open photos for ${selectedSite ? formatSiteHeading(selectedSite) : displayName}`}
              className="h-12 w-16 shrink-0 cursor-zoom-in overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-[#eef1ef]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayPhoto}
                alt={selectedSite ? `Site ${selectedSite.site} at ${displayName}` : displayName}
                onError={() => setPhotoErrorUrl(displayPhoto)}
                className="h-full w-full object-cover"
              />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-[#1c2520]">
                {selectedSite
                  ? formatSiteHeading(selectedSite)
                  : displayName}
              </p>
              <p className="truncate text-[12.5px] font-medium text-[#163822]">
                {formatReadableShortDate(checkIn)} – {formatReadableShortDate(checkOut)} · {nightsCount}{' '}
                {nightsCount === 1 ? 'night' : 'nights'}
              </p>
            </div>
          </div>
        )}

        {/* LEFT COLUMN (lg:col-span-5): Interactive slideshow + full-screen lightbox + title + specs */}
        <div className={`${step === 2 ? 'hidden lg:flex' : 'flex'} flex-col lg:col-span-5`}>
          <ModalPhotoSlideshow
            slides={gallerySlides}
            title={selectedSite ? formatSiteHeading(selectedSite) : displayName}
            aspectClassName="aspect-[16/10] max-h-[210px] lg:max-h-none"
            roundedClassName="rounded-[12px]"
            externalLightboxRequest={lightboxReq}
            overlayBottomLeft={
              selectedSite ? (
                <span className="inline-block rounded-[6px] bg-[#163822]/90 px-2.5 py-1 text-[11.5px] font-semibold text-white backdrop-blur-sm">
                  {formatSiteHeading(selectedSite)}
                </span>
              ) : undefined
            }
          />

          {selectedSite ? (
            <>
              <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#163822]">
                {displayName}
              </p>
              <h2 className="mt-0.5 text-[19px] font-semibold leading-snug text-[#1c2520] md:text-[20px]">
                {formatSiteHeading(selectedSite)}
              </h2>
            </>
          ) : (
            <>
              <h2 className="mt-5 text-[19px] font-semibold leading-snug text-[#1c2520] md:text-[20px]">
                {displayName}
              </h2>
              <p className="mt-0.5 text-[13px] font-medium text-[#6b7280]">{locationLabel}</p>
            </>
          )}

          {leftColumnBadges.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {leftColumnBadges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center rounded-[6px] bg-[#eef3f0] px-2.5 py-1 text-[11.5px] font-medium text-[#163822]"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}

          {/* Description & check-in/out details */}
          <div className="mt-3 space-y-2 text-[13.5px] leading-[1.58] text-[#4b5563] lg:mt-3.5 lg:text-[14px]">
            {selectedSite ? (
              <>
                <p>
                  {selectedSite.type
                    .toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase())}{' '}
                  in {selectedSite.loopLabel}
                  {selectedSite.permittedEquipment.length > 0
                    ? ` — permitted equipment: ${selectedSite.permittedEquipment.join(', ')}.`
                    : '.'}
                </p>
                {(selectedSite.checkInTime || selectedSite.checkOutTime || selectedSite.minFee !== null) && (
                  <p className="text-[13px] text-[#6b7280]">
                    {selectedSite.minFee !== null
                      ? `Published rate from ${formatMoney(selectedSite.minFee)} / ${selectedSite.feeUnit}. `
                      : ''}
                    {selectedSite.checkInTime && selectedSite.checkOutTime
                      ? `Check-in ${selectedSite.checkInTime} · Check-out ${selectedSite.checkOutTime}.`
                      : ''}
                  </p>
                )}
              </>
            ) : (
              (campground?.descriptionParagraphs ?? [
                `Explore live campsites, loops, and hookup details for ${displayName}, then complete your booking on Recreation.gov with your dates pre-filled.`,
              ]).map((p, idx) => (
                <p key={idx} className={idx > 0 ? 'hidden lg:block' : undefined}>
                  {p}
                </p>
              ))
            )}
          </div>

          {campground?.notices && campground.notices.length > 0 && (
            <div className="mt-3 hidden rounded-[10px] border border-[#e5e7eb] bg-[#f8faf9] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#374151] lg:block">
              {campground.notices.join(' · ')}
            </div>
          )}

          {/* Underlined helper links matching Whitewater's left-column links */}
          <div className="mt-4 hidden space-y-1.5 text-[13.5px] text-[#374151] lg:block">
            {parkPath && (
              <p>
                View{' '}
                <Link
                  href={parkPath}
                  onClick={onClose}
                  className="font-medium text-[#163822] underline decoration-[#163822]/55 underline-offset-4 hover:decoration-[#163822]"
                >
                  park details &amp; policies
                </Link>{' '}
                for {displayName}.
              </p>
            )}
            <p>
              Or{' '}
              <a
                href={directFacilityUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-booking-direct="true"
                data-fh-direct="true"
                className="inline-flex items-center gap-1 font-medium text-[#163822] underline decoration-[#163822]/55 underline-offset-4 hover:decoration-[#163822]"
              >
                <span>Open directly on Recreation.gov</span>
                <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
              </a>
              .
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN (lg:col-span-7): 95% In-House BA UI — Step 1 Options -> Step 2 Live Sites + Pre-Filled Handoff */}
        <div className="flex flex-col lg:col-span-7">
          {step === 1 ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[18px] font-semibold text-[#1c2520]">
                  Choose Your Dates, Party &amp; Equipment
                </h3>
                <span className="text-[12.5px] font-medium text-[#6b7280]">
                  Step 1 of 2 · {displayName}
                </span>
              </div>

              {selectedLoop !== 'all' && (
                <div className="mb-3 flex items-center justify-between rounded-[8px] border border-[#163822]/20 bg-[#eef3f0] px-3.5 py-2 text-[13px] text-[#163822]">
                  <span>
                    Filtering to <strong>{selectedLoop}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedLoop('all')}
                    className="font-semibold underline underline-offset-4 hover:text-[#0f2918]"
                  >
                    Show all loops
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {/* Option Row 1: Check-In & Check-Out Dates */}
                <div className="rounded-[12px] border border-[#e5e7eb] bg-white px-5 py-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-[15px] font-medium text-[#1c2520]">Stay Dates</p>
                    {datesValid ? (
                      <span className="rounded-full bg-[#eef3f0] px-2.5 py-0.5 text-[12px] font-semibold text-[#163822]">
                        {nightsCount} {nightsCount === 1 ? 'night' : 'nights'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#b91c1c]">
                        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Check-out must be after check-in
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                      <label htmlFor="recgov-checkin-btn" className="cursor-pointer">
                        Check-In
                      </label>
                      <CalendarDateField
                        id="recgov-checkin-btn"
                        dataAttr="data-recgov-checkin"
                        ariaLabel="Check-In date"
                        min="2027-01-01"
                        value={checkIn}
                        rangeStart={checkIn}
                        rangeEnd={datesValid ? checkOut : undefined}
                        onChange={(v) => {
                          if (!v) return
                          setCheckIn(v)
                          if (checkOut <= v) {
                            setCheckOut(addDaysIso(v, 3))
                          }
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                      <label htmlFor="recgov-checkout-btn" className="cursor-pointer">
                        Check-Out
                      </label>
                      <CalendarDateField
                        id="recgov-checkout-btn"
                        dataAttr="data-recgov-checkout"
                        ariaLabel="Check-Out date"
                        min={addDaysIso(checkIn, 1)}
                        value={checkOut}
                        rangeStart={checkIn}
                        rangeEnd={datesValid ? checkOut : undefined}
                        isRangeEnd
                        invalid={!datesValid}
                        onChange={(v) => {
                          if (v) setCheckOut(v)
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Option Row 2: Guests Pill Stepper (Whitewater exact row layout) */}
                <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#e5e7eb] bg-white px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-[#1c2520]">Campers &amp; Guests</p>
                    <p className="mt-0.5 text-[12.5px] text-[#6b7280]">
                      Filters to sites sized for your party (up to {maxCampgroundPeople} max)
                    </p>
                  </div>
                  <div
                    data-ubm-stepper=""
                    aria-label="Number of guests"
                    className="inline-flex h-[40px] shrink-0 items-center overflow-hidden rounded-full border border-[#d1d5db] bg-white"
                  >
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      disabled={guests <= 1}
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="inline-flex h-[40px] w-[40px] items-center justify-center text-[17px] font-medium text-[#1c2520] transition-colors hover:bg-[#f3f4f6] disabled:opacity-35"
                    >
                      −
                    </button>
                    <span
                      data-recgov-guests=""
                      className="min-w-[30px] text-center text-[14px] font-semibold tabular-nums text-[#1c2520]"
                    >
                      {guests}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      disabled={guests >= maxCampgroundPeople}
                      onClick={() => setGuests((g) => Math.min(maxCampgroundPeople, g + 1))}
                      className="inline-flex h-[40px] w-[40px] items-center justify-center text-[17px] font-medium text-[#1c2520] transition-colors hover:bg-[#f3f4f6] disabled:opacity-35"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Option Row 3: Equipment Selector */}
                <div className="rounded-[12px] border border-[#e5e7eb] bg-white px-5 py-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[15px] font-medium text-[#1c2520]">Equipment &amp; Site Type</p>
                    <span className="text-[12.5px] font-medium text-[#163822]">
                      {loadingCampground
                        ? 'Loading campground sites...'
                        : `${step1MatchingCount} ${step1MatchingCount === 1 ? 'site' : 'sites'} match`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Equipment type">
                    {EQUIPMENT_OPTIONS.map((opt) => {
                      const active = equipment === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setEquipment(opt.id)}
                          className={`inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] ${
                            active
                              ? 'border-[#163822] bg-[#163822] text-white'
                              : 'border-[#d1d5db] bg-white text-[#1c2520] hover:border-[#163822] hover:text-[#163822]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Whitewater-style Bottom-Right Back / Next — Check Live Sites */}
              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#f3f4f6] pt-5">
                <button
                  type="button"
                  data-ubm-back=""
                  onClick={onClose}
                  className="inline-flex h-[44px] items-center justify-center rounded-[8px] border border-[#1c2520] bg-white px-6 text-[14px] font-semibold text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
                >
                  Back
                </button>
                <button
                  type="button"
                  data-ubm-next=""
                  data-recgov-next=""
                  disabled={!datesValid}
                  onClick={() => {
                    setCopiedNotice(null)
                    setShowAllSites(false)
                    setStep(2)
                  }}
                  className="inline-flex h-[44px] items-center justify-center rounded-[8px] bg-[#163822] px-7 text-[14px] font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next — Check Live Sites
                </button>
              </div>
            </>
          ) : (
            /* STEP 2: Live Night-by-Night Available Campsites + Pre-Filled Recreation.gov Handoff */
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[18px] font-semibold text-[#1c2520]">
                  Available Campsites for Your Dates
                </h3>
                <span className="text-[12.5px] font-medium text-[#163822]">
                  {loadingAvail || loadingCampground
                    ? 'Checking live inventory...'
                    : `${filteredAvailableSites.length} available · ${nightsCount} ${nightsCount === 1 ? 'night' : 'nights'}`}
                </span>
              </div>

              {/* Compact Selected Stay Bar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#e5e7eb] bg-[#f8faf9] px-3.5 py-2.5 text-[13px] text-[#374151]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className="font-semibold text-[#1c2520]">
                    {formatReadableShortDate(checkIn)} – {formatReadableShortDate(checkOut)}
                  </strong>
                  <span aria-hidden="true" className="text-[#9ca3af]">·</span>
                  <span>
                    {guests} {guests === 1 ? 'guest' : 'guests'}
                  </span>
                  {selectedLoop !== 'all' && (
                    <>
                      <span aria-hidden="true" className="text-[#9ca3af]">·</span>
                      <span className="font-medium text-[#163822]">{selectedLoop}</span>
                    </>
                  )}
                  {equipment !== 'all' && (
                    <>
                      <span aria-hidden="true" className="text-[#9ca3af]">·</span>
                      <span className="font-medium text-[#163822]">
                        {EQUIPMENT_OPTIONS.find((e) => e.id === equipment)?.label}
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[12.5px] font-semibold text-[#163822] underline decoration-[#163822]/45 underline-offset-4 hover:decoration-[#163822]"
                >
                  Change dates
                </button>
              </div>

              {/* Live Available Campsite Cards */}
              <div
                data-ubm-scroll=""
                data-recgov-sites-list=""
                className="space-y-2.5 overflow-y-auto pr-0.5 max-h-[300px] lg:max-h-[330px]"
              >
                {loadingAvail || loadingCampground ? (
                  <div className="space-y-2.5">
                    <p className="text-[13px] font-medium text-[#4b5563]">
                      Checking live night-by-night availability on Recreation.gov...
                    </p>
                    {[0, 1, 2].map((idx) => (
                      <div
                        key={idx}
                        className="h-[86px] animate-pulse rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9]"
                      />
                    ))}
                  </div>
                ) : availError ? (
                  <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9fafb] p-5 text-[13.5px] text-[#4b5563]">
                    <p className="font-semibold text-[#1c2520]">
                      Live Recreation.gov inventory took too long to respond.
                    </p>
                    <p className="mt-1">
                      You can retry checking sites here or continue straight to Recreation.gov below with your dates already pre-filled.
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadAvailability()}
                      className="mt-3 inline-flex h-9 items-center rounded-[8px] border border-[#163822] px-3.5 text-[13px] font-semibold text-[#163822] hover:bg-[#163822] hover:text-white"
                    >
                      Retry live check
                    </button>
                  </div>
                ) : filteredAvailableSites.length === 0 ? (
                  <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9fafb] p-5 text-[13.5px] text-[#4b5563]">
                    {openAcrossAllNights.length > 0 ? (
                      <>
                        <p className="font-semibold text-[#1c2520]">
                          No sites matched your current loop or equipment filters for these dates.
                        </p>
                        <p className="mt-1">
                          {openAcrossAllNights.length} other{' '}
                          {openAcrossAllNights.length === 1 ? 'campsite is' : 'campsites are'} open across all{' '}
                          {nightsCount} {nightsCount === 1 ? 'night' : 'nights'} at {displayName}.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLoop('all')
                            setEquipment('all')
                            setGuests(2)
                          }}
                          className="mt-3 inline-flex h-9 items-center rounded-[8px] bg-[#163822] px-4 text-[13px] font-semibold text-white hover:bg-[#0f2918]"
                        >
                          Show all {openAcrossAllNights.length} open sites
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold text-[#1c2520]">
                          No campsites are open for all {nightsCount}{' '}
                          {nightsCount === 1 ? 'night' : 'nights'} right now.
                        </p>
                        <p className="mt-1">
                          Those dates may be outside the campground&apos;s open season or booked on Recreation.gov. Adjust your dates or continue to Recreation.gov below with your dates pre-filled to inspect nearby openings.
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    {visibleSites.map((site) => {
                      const isSelected = selectedSite?.campsiteId === site.campsiteId
                      const metaParts: string[] = []
                      if (site.electricAmps) metaParts.push(`${site.electricAmps}A Electric`)
                      else if (
                        site.type.toUpperCase().includes('ELECTRIC') &&
                        !site.type.toUpperCase().includes('NONELECTRIC')
                      ) {
                        metaParts.push('Electric')
                      } else {
                        metaParts.push('Non-Electric')
                      }
                      if (site.waterHookup) metaParts.push('Water')
                      if (site.sewerHookup) metaParts.push('Sewer')
                      if (site.maxVehicleLength) metaParts.push(`RV/Pad ${site.maxVehicleLength} ft`)
                      if (site.maxPeople) metaParts.push(`Up to ${site.maxPeople}`)
                      if (site.petsAllowed === true) metaParts.push('Pets OK')

                      return (
                        <div
                          key={site.campsiteId}
                          data-ubm-card=""
                          data-recgov-site-card={site.campsiteId}
                          onClick={() => {
                            setSelectedSiteId(site.campsiteId)
                            setCopiedNotice(null)
                          }}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border px-4 py-3.5 transition-colors sm:px-5 ${
                            isSelected
                              ? 'border-[#163822] bg-[#f7faf8] ring-1 ring-[#163822]/15'
                              : 'border-[#e5e7eb] bg-white'
                          }`}
                        >
                          {site.photo && (
                            <button
                              type="button"
                              aria-label={`View photo of ${formatSiteHeading(site)}`}
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedSiteId(site.campsiteId)
                                setCopiedNotice(null)
                                setLightboxReq({ index: 0, nonce: Date.now() })
                              }}
                              className="group/thumb relative h-14 w-[72px] shrink-0 cursor-zoom-in overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-[#132218]"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={site.photo}
                                alt={formatSiteHeading(site)}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-200 group-hover/thumb:scale-105"
                              />
                            </button>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold leading-snug text-[#1c2520]">
                                {formatSiteHeading(site)}
                              </p>
                              <span className="inline-flex items-center rounded-full bg-[#e6f4ea] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#14532d]">
                                Available all {nightsCount} {nightsCount === 1 ? 'night' : 'nights'}
                              </span>
                            </div>
                            {metaParts.length > 0 && (
                              <p className="mt-1 text-[12.5px] leading-snug text-[#4b5563]">
                                {metaParts.join(' · ')}
                              </p>
                            )}
                            <p className="mt-1 text-[13.5px] font-semibold text-[#163822]">
                              {site.minFee !== null
                                ? `${formatMoney(site.minFee)} / ${site.feeUnit}`
                                : 'Live rate on Recreation.gov'}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedSiteId(site.campsiteId)
                              setCopiedNotice(null)
                            }}
                            className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
                              isSelected
                                ? 'border-[#163822] bg-[#163822] text-white'
                                : 'border-[#d1d5db] bg-white text-[#1c2520] hover:border-[#163822] hover:text-[#163822]'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <span>Selected</span>
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                              </>
                            ) : (
                              <span>Select</span>
                            )}
                          </button>
                        </div>
                      )
                    })}

                    {!showAllSites && filteredAvailableSites.length > 24 && (
                      <button
                        type="button"
                        onClick={() => setShowAllSites(true)}
                        className="w-full rounded-[10px] border border-[#d1d5db] bg-[#f8faf9] py-2.5 text-[13px] font-semibold text-[#163822] transition-colors hover:border-[#163822] hover:bg-[#eef3f0]"
                      >
                        Show all {filteredAvailableSites.length} available sites
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* STEP 3 / FINAL ACTION: Pre-Filled Recreation.gov Handoff */}
              <div className="mt-4 space-y-2.5 border-t border-[#e5e7eb] pt-4">
                <a
                  href={prefillUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-booking-direct="true"
                  data-fh-direct="true"
                  data-recgov-handoff-primary=""
                  data-ubm-next=""
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#163822] px-5 py-2.5 text-center text-[14px] font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822]"
                >
                  <span>Complete Reservation on Recreation.gov (Dates Pre-Filled)</span>
                  <ExternalLinkIcon className="h-4 w-4 shrink-0" />
                </a>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    data-ubm-back=""
                    onClick={() => setStep(1)}
                    className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-[8px] border border-[#1c2520] bg-white px-5 text-[13.5px] font-semibold text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
                  >
                    Back
                  </button>

                  {selectedSite && (
                    <a
                      href={buildRecreationGovCampsiteUrl(selectedSite.campsiteId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-booking-direct="true"
                      data-fh-direct="true"
                      data-recgov-handoff-site=""
                      onClick={() => handleCopyStaySummary(selectedSite)}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-[8px] border border-[#163822] bg-[#f7faf8] px-4 py-2 text-center text-[13.5px] font-semibold text-[#163822] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] sm:flex-initial"
                    >
                      <span>Jump Straight to {formatSiteDisplayName(selectedSite.site)} on Recreation.gov</span>
                      <ExternalLinkIcon className="h-4 w-4 shrink-0" />
                    </a>
                  )}
                </div>

                {copiedNotice ? (
                  <p
                    role="status"
                    aria-live="polite"
                    className="text-[12.5px] font-medium text-[#14532d]"
                  >
                    {copiedNotice}
                  </p>
                ) : (
                  <p className="text-[12px] text-[#6b7280]">
                    Pre-fills Check-In {formatRecGovDateParam(checkIn)} – Check-Out{' '}
                    {formatRecGovDateParam(checkOut)} directly on Recreation.gov.
                    {selectedSite
                      ? ` Direct site links also copy your stay dates to clipboard.`
                      : ''}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
