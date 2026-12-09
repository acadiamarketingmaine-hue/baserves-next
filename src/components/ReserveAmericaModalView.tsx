'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ExternalLinkIcon } from '@/components/ActionSymbol'
import CalendarDateField from '@/components/ui/CalendarDateField'
import ModalPhotoSlideshow from '@/components/ui/ModalPhotoSlideshow'
import { BURLINGAME_GALLERY, mergeGallerySlides } from '@/lib/park-galleries'
import {
  BURLINGAME_FACILITY,
  buildReserveAmericaSearchUrl,
  buildReserveAmericaSiteUrl,
  getDefaultReserveAmericaDates,
  nightsBetweenRa,
  type ReserveAmericaSearchResponse,
  type ReserveAmericaSite,
  type ReserveAmericaUnitCategory,
} from '@/lib/reserve-america'
import {
  RECGOV_CAMPGROUNDS,
  RECGOV_CAMPGROUND_ORDER,
} from '@/lib/recreation-gov'
import {
  UNIFIED_PARKS,
  UNIFIED_PARK_ORDER,
  type UnifiedParkId,
} from '@/lib/unified-booking'

const raClientCache = new Map<string, ReserveAmericaSearchResponse>()
const raClientInflight = new Map<string, Promise<ReserveAmericaSearchResponse | null>>()

export function prefetchReserveAmerica(checkIn?: string, checkOut?: string): Promise<ReserveAmericaSearchResponse | null> {
  const def = getDefaultReserveAmericaDates()
  const ci = checkIn || def.checkIn
  const co = checkOut && checkOut > ci ? checkOut : def.checkOut
  const key = `${ci}:${co}`
  if (raClientCache.has(key)) return Promise.resolve(raClientCache.get(key) ?? null)
  const existing = raClientInflight.get(key)
  if (existing) return existing

  const qs = new URLSearchParams({ action: 'search', facilityId: BURLINGAME_FACILITY.id, checkIn: ci, checkOut: co })
  const promise = fetch(`/api/reserve-america?${qs.toString()}`)
    .then((r) => (r.ok ? (r.json() as Promise<ReserveAmericaSearchResponse>) : null))
    .then((data) => {
      if (data) raClientCache.set(key, data)
      return data
    })
    .catch(() => null)
    .finally(() => {
      raClientInflight.delete(key)
    })

  raClientInflight.set(key, promise)
  return promise
}

function addDaysIso(iso: string, delta: number): string {
  const ms = Date.parse(`${iso}T12:00:00Z`)
  if (!Number.isFinite(ms)) return iso
  return new Date(ms + delta * 86_400_000).toISOString().slice(0, 10)
}

function formatReadable(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return iso
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`
}

export interface ReserveAmericaModalViewProps {
  facilityId: string
  initialCheckIn?: string
  initialCheckOut?: string
  sourceUrl: string | null
  onClose: () => void
  onSwitchToDirectPark: (parkId: UnifiedParkId, category?: string) => void
  onSwitchToRecFacility: (facilityId: string) => void
}

export default function ReserveAmericaModalView({
  initialCheckIn,
  initialCheckOut,
  onClose,
  onSwitchToDirectPark,
  onSwitchToRecFacility,
}: ReserveAmericaModalViewProps) {
  const defaults = useMemo(() => getDefaultReserveAmericaDates(), [])
  const [checkIn, setCheckIn] = useState<string>(
    initialCheckIn && /^\d{4}-\d{2}-\d{2}$/.test(initialCheckIn) ? initialCheckIn : defaults.checkIn,
  )
  const [checkOut, setCheckOut] = useState<string>(() => {
    const start =
      initialCheckIn && /^\d{4}-\d{2}-\d{2}$/.test(initialCheckIn) ? initialCheckIn : defaults.checkIn
    if (initialCheckOut && /^\d{4}-\d{2}-\d{2}$/.test(initialCheckOut) && initialCheckOut > start) {
      return initialCheckOut
    }
    return addDaysIso(start, 2)
  })

  const [parkMenuOpen, setParkMenuOpen] = useState(false)
  const [category, setCategory] = useState<ReserveAmericaUnitCategory>('all')
  const [selectedLoop, setSelectedLoop] = useState<string>('ALL')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [selectedSite, setSelectedSite] = useState<ReserveAmericaSite | null>(null)
  const [lightboxReq, setLightboxReq] = useState<{ index: number; nonce: number } | null>(null)
  const [data, setData] = useState<ReserveAmericaSearchResponse | null>(() => {
    return raClientCache.get(`${checkIn}:${checkOut}`) ?? null
  })
  const [loading, setLoading] = useState<boolean>(!data)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const datesValid = Boolean(checkIn && checkOut && checkOut > checkIn)
  const nights = useMemo(() => (datesValid ? nightsBetweenRa(checkIn, checkOut) : 0), [checkIn, checkOut, datesValid])

  const loadData = useCallback(async (ci: string, co: string) => {
    setLoading(true)
    const res = await prefetchReserveAmerica(ci, co)
    if (res) {
      setData(res)
      if (res.counts.available > 0) {
        setAvailableOnly(true)
      } else {
        setAvailableOnly(false)
      }
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!datesValid) return
    void loadData(checkIn, checkOut)
  }, [checkIn, checkOut, datesValid, loadData])

  const filteredSites = useMemo(() => {
    const list = data?.sites ?? []
    return list.filter((s) => {
      if (availableOnly && !s.available) return false
      if (category !== 'all' && s.category !== category) return false
      if (selectedLoop !== 'ALL' && s.loop !== selectedLoop) return false
      return true
    })
  }, [data, availableOnly, category, selectedLoop])

  const visibleSites = showAll ? filteredSites : filteredSites.slice(0, 24)
  const prefillSearchUrl = useMemo(
    () => buildReserveAmericaSearchUrl({ checkIn, checkOut: datesValid ? checkOut : addDaysIso(checkIn, 2) }),
    [checkIn, checkOut, datesValid],
  )
  const selectedSiteUrl = useMemo(() => {
    if (!selectedSite) return null
    return buildReserveAmericaSiteUrl({
      siteId: selectedSite.siteId,
      checkIn,
      checkOut: datesValid ? checkOut : addDaysIso(checkIn, 2),
    })
  }, [selectedSite, checkIn, checkOut, datesValid])

  const burlingameSlides = useMemo(() => {
    const selectedLead = selectedSite?.photoUrl
      ? [
          {
            src: selectedSite.photoUrl,
            caption: `${/^\d/.test(selectedSite.name) ? `Site ${selectedSite.name}` : selectedSite.name} · ${selectedSite.loop}`,
          },
        ]
      : []
    return mergeGallerySlides([selectedLead, BURLINGAME_GALLERY], 12)
  }, [selectedSite])

  return (
    <div data-ra-modal-view="" className="flex h-full min-h-0 flex-1 flex-col bg-white">
      {/* Top Bar: Park Switcher + Title + Mobile Close */}
      <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            aria-label="Switch park or destination"
            aria-expanded={parkMenuOpen}
            onClick={() => setParkMenuOpen((v) => !v)}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] text-[#1c2520] transition-colors ${
              parkMenuOpen ? 'bg-[#e4e7e5] text-[#163822]' : 'hover:bg-[#f3f4f6]'
            }`}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold uppercase tracking-[0.13em] text-[#163822]">
              Rhode Island State Parks &middot; ReserveAmerica
            </p>
            <h2 className="truncate text-[16px] font-bold leading-tight text-[#1c2520] md:text-[18px]">
              {BURLINGAME_FACILITY.name}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={BURLINGAME_FACILITY.phoneHref}
            className="hidden items-center gap-1.5 rounded-[8px] border border-[#e5e7eb] px-3 py-1.5 text-[12.5px] font-semibold text-[#163822] transition-colors hover:border-[#163822] sm:inline-flex"
          >
            <span>Park Office: {BURLINGAME_FACILITY.phone}</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[#1c2520] hover:bg-[#f3f4f6] md:hidden"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {parkMenuOpen && (
          <div
            data-ubm-scroll=""
            className="absolute left-4 top-[calc(100%+6px)] z-30 max-h-[68vh] w-[min(360px,calc(100vw-32px))] overflow-y-auto rounded-[12px] border border-[#e5e7eb] bg-white p-2 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:left-6"
          >
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
              Rhode Island State Parks (ReserveAmerica)
            </p>
            <button
              type="button"
              onClick={() => setParkMenuOpen(false)}
              className="flex w-full flex-col rounded-[8px] bg-[#eef3f0] px-3 py-2 text-left text-[#163822]"
            >
              <span className="text-[13.5px] font-semibold leading-snug">{BURLINGAME_FACILITY.name}</span>
              <span className="text-[11.5px] text-[#4b564f]">{BURLINGAME_FACILITY.location}</span>
            </button>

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

            <div className="my-2 border-t border-[#e5e7eb]" />
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
              National Forest Campgrounds (Recreation.gov)
            </p>
            {RECGOV_CAMPGROUND_ORDER.map((fid) => {
              const cg = RECGOV_CAMPGROUNDS[fid]
              return (
                <button
                  key={fid}
                  type="button"
                  onClick={() => {
                    setParkMenuOpen(false)
                    onSwitchToRecFacility(fid)
                  }}
                  className="flex w-full flex-col rounded-[8px] px-3 py-2 text-left text-[#1c2520] transition-colors hover:bg-[#f5f6f5]"
                >
                  <span className="text-[13.5px] font-semibold leading-snug">{cg.name}</span>
                  <span className="text-[11.5px] text-[#6b7280]">{cg.location}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Main Scrollable Two-Column Whitewater Body */}
      <div
        ref={scrollAreaRef}
        data-ubm-scroll=""
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f8faf9]"
      >
        <div className="grid grid-cols-1 gap-5 p-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6 md:p-6">
          {/* Left Column: Park Hero Slideshow + Lightbox, Details & ReserveAmerica Info */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-[12px] border border-[#e5e7eb] bg-white p-3.5 shadow-sm">
              <ModalPhotoSlideshow
                slides={burlingameSlides}
                title={BURLINGAME_FACILITY.name}
                aspectClassName="aspect-[16/10]"
                roundedClassName="rounded-[10px]"
                externalLightboxRequest={lightboxReq}
                overlayBottomLeft={
                  <div className="text-white">
                    <span className="inline-block rounded-[4px] bg-[#c9a227] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#132218]">
                      {data?.counts.total ?? 709} Units &middot; {data?.counts.cabins ?? 20} Rustic Cabins
                    </span>
                    <p className="mt-1 text-[12.5px] font-medium text-white/95">
                      {BURLINGAME_FACILITY.location}
                    </p>
                  </div>
                }
              />
              <div className="mt-3.5 space-y-3 px-0.5">
                <p className="text-[13.5px] leading-[1.6] text-[#374151]">
                  Explore all {data?.counts.total ?? 709} campsites and {data?.counts.cabins ?? 20} rustic cabins across
                  Burlingame&apos;s {data?.loops.length ?? 10} camping areas, pick your stay dates, and complete your
                  reservation on <strong>ReserveAmerica</strong> with your dates pre-filled.
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-[8px] border border-[#e5eae7] bg-[#f8faf9] p-3 text-[12.5px]">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#5a625b]">
                      Check-In / Out
                    </span>
                    <span className="mt-0.5 block font-semibold text-[#163822]">
                      {data?.checkInTime ?? '1:00 PM'} / {data?.checkOutTime ?? '11:00 AM'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#5a625b]">
                      Rates From
                    </span>
                    <span className="mt-0.5 block font-semibold text-[#163822]">$18/nt sites &middot; $60/nt cabins</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0f3f1] pt-3 text-[12.5px]">
                  <Link
                    href={BURLINGAME_FACILITY.parkPath}
                    onClick={onClose}
                    className="font-semibold text-[#163822] underline decoration-[#163822]/40 underline-offset-4 hover:decoration-[#163822]"
                  >
                    Park Guide &amp; Map
                  </Link>
                  <a
                    href={BURLINGAME_FACILITY.directOverviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-booking-direct="true"
                    data-fh-direct="true"
                    className="inline-flex items-center gap-1 font-semibold text-[#4b564f] hover:text-[#163822]"
                  >
                    <span>Open on ReserveAmerica</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dates, Filters & Unit Explorer */}
          <div className="flex flex-col space-y-4">
            {/* Dates Picker Card */}
            <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14px] font-bold text-[#1c2520]">Select Stay Dates</p>
                {datesValid ? (
                  <span className="rounded-full bg-[#eef3f0] px-2.5 py-0.5 text-[12px] font-semibold text-[#163822]">
                    {nights} {nights === 1 ? 'night' : 'nights'}
                  </span>
                ) : (
                  <span className="text-[12px] font-semibold text-[#b91c1c]">
                    Check-out must be after check-in
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                  <label htmlFor="ra-checkin-btn" className="cursor-pointer">
                    Check-In
                  </label>
                  <CalendarDateField
                    id="ra-checkin-btn"
                    dataAttr="data-ra-checkin"
                    ariaLabel="Burlingame Check-In date"
                    min="2026-12-10"
                    value={checkIn}
                    rangeStart={checkIn}
                    rangeEnd={datesValid ? checkOut : undefined}
                    onChange={(v) => {
                      if (!v) return
                      setCheckIn(v)
                      if (checkOut <= v) setCheckOut(addDaysIso(v, 2))
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                  <label htmlFor="ra-checkout-btn" className="cursor-pointer">
                    Check-Out
                  </label>
                  <CalendarDateField
                    id="ra-checkout-btn"
                    dataAttr="data-ra-checkout"
                    ariaLabel="Burlingame Check-Out date"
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

            {/* Filter Controls */}
            <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All (${data?.counts.total ?? 709})` },
                    { id: 'cabin', label: `Cabins (${data?.counts.cabins ?? 20})` },
                    { id: 'standard', label: `RV & Standard (${data?.counts.standard ?? 598})` },
                    { id: 'tent', label: `Tent Only (${data?.counts.tent ?? 90})` },
                    { id: 'shelter', label: `Shelter (${data?.counts.shelter ?? 1})` },
                  ] as const
                ).map((pill) => {
                  const active = category === pill.id
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        setCategory(pill.id)
                        setShowAll(false)
                      }}
                      className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                        active
                          ? 'border-[#163822] bg-[#163822] text-white'
                          : 'border-[#d6dfd9] bg-white text-[#1c2520] hover:border-[#163822] hover:text-[#163822]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  )
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="flex flex-1 items-center gap-2 text-[12.5px] font-semibold text-[#374151]">
                  <span className="shrink-0">Camp Area:</span>
                  <select
                    value={selectedLoop}
                    onChange={(e) => {
                      setSelectedLoop(e.target.value)
                      setShowAll(false)
                    }}
                    className="h-9 min-w-0 flex-1 rounded-[6px] border border-[#d1d5db] bg-white px-2.5 text-[13px] font-medium text-[#1c2520] outline-none focus:border-[#163822]"
                  >
                    <option value="ALL">All {data?.loops.length ?? 10} Camping Areas</option>
                    {(data?.loops ?? []).map((loop) => (
                      <option key={loop} value={loop}>
                        {loop}
                      </option>
                    ))}
                  </select>
                </label>

                {data && data.counts.available > 0 && (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-[#163822]">
                    <input
                      type="checkbox"
                      checked={availableOnly}
                      onChange={(e) => setAvailableOnly(e.target.checked)}
                      className="h-4 w-4 accent-[#163822]"
                    />
                    <span>Available Only ({data.counts.available})</span>
                  </label>
                )}
              </div>

              {data && data.counts.available === 0 && (
                <p className="mt-3 rounded-[8px] border border-[#e5d9a8] bg-[#fdfaf0] px-3 py-2 text-[12.5px] leading-relaxed text-[#4f4212]">
                  Rhode Island State Parks opens seasonal inventory on <strong>ReserveAmerica</strong> on a rolling
                  schedule. Browse any of Burlingame&apos;s {data.counts.total} campsites &amp; {data.counts.cabins}{' '}
                  cabins below, then click to open ReserveAmerica with {formatReadable(checkIn)} &ndash;{' '}
                  {formatReadable(checkOut)} pre-filled.
                </p>
              )}
            </div>

            {/* Sites / Cabins List */}
            <div className="space-y-2.5">
              {loading ? (
                <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-6 text-center text-[13.5px] text-[#4b564f]">
                  Loading live Burlingame campsites &amp; cabins from ReserveAmerica...
                </div>
              ) : visibleSites.length === 0 ? (
                <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-6 text-center text-[13.5px] text-[#4b564f]">
                  No units match that filter. Clear the camp area filter or open ReserveAmerica directly below.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {visibleSites.map((site) => {
                      const active = selectedSite?.siteId === site.siteId
                      const displayName =
                        /^\d/.test(site.name) ? `Site ${site.name}` : site.name
                      return (
                        <button
                          key={site.siteId}
                          type="button"
                          onClick={() => setSelectedSite(active ? null : site)}
                          className={`flex items-center gap-3 rounded-[10px] border p-2.5 text-left transition-all ${
                            active
                              ? 'border-[#163822] bg-[#f2f7f4] ring-1 ring-[#163822]'
                              : 'border-[#e5e7eb] bg-white hover:border-[#163822]/55'
                          }`}
                        >
                          <div
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedSite(site)
                              setLightboxReq({ index: 0, nonce: Date.now() })
                            }}
                            title={`Zoom ${displayName} photo`}
                            className="relative h-16 w-20 shrink-0 cursor-zoom-in overflow-hidden rounded-[6px] bg-[#132218]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={site.photoUrl || BURLINGAME_FACILITY.fallbackPhoto}
                              alt={displayName}
                              loading="eager"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <p className="truncate text-[13.5px] font-bold text-[#1c2520]">
                                {displayName}
                              </p>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase ${
                                  site.available
                                    ? 'bg-[#dcfce7] text-[#14532d]'
                                    : 'bg-[#f3f4f6] text-[#4b5563]'
                                }`}
                              >
                                {site.available ? 'Open' : site.siteType}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#163822]">
                              {site.loop}
                            </p>
                            <p className="mt-0.5 truncate text-[11.5px] text-[#5a625b]">
                              {[
                                site.minRate ? `From ${site.minRate}/nt` : null,
                                site.maxVehicleLength ? `Max ${site.maxVehicleLength}ft` : null,
                                site.drivewayEntry,
                                site.adaAccessible ? 'ADA' : null,
                              ]
                                .filter(Boolean)
                                .join(' · ') || 'Watchaug Pond Campground'}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {!showAll && filteredSites.length > 24 && (
                    <button
                      type="button"
                      onClick={() => setShowAll(true)}
                      className="w-full rounded-[8px] border border-[#d1d5db] bg-white py-2.5 text-[13px] font-semibold text-[#163822] transition-colors hover:border-[#163822] hover:bg-[#eef3f0]"
                    >
                      Show all {filteredSites.length} matching units
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Handoff Footer */}
      <div className="shrink-0 border-t border-[#e5e7eb] bg-white px-4 py-3.5 md:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <a
            href={prefillSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-booking-direct="true"
            data-fh-direct="true"
            data-ra-handoff-primary=""
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#163822] px-5 py-2.5 text-center text-[13.5px] font-bold uppercase tracking-[0.06em] text-white transition-colors hover:bg-[#1f4e30]"
          >
            <span>Complete Reservation on ReserveAmerica (Dates Pre-Filled)</span>
            <ExternalLinkIcon className="h-4 w-4 shrink-0" />
          </a>

          {selectedSite && selectedSiteUrl && (
            <a
              href={selectedSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-booking-direct="true"
              data-fh-direct="true"
              data-ra-handoff-site=""
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-[6px] border border-[#163822] bg-[#f4f8f5] px-4 py-2 text-center text-[13px] font-bold text-[#163822] transition-colors hover:bg-[#e5f0e9]"
            >
              <span>
                Jump to {/^\d/.test(selectedSite.name) ? `Site ${selectedSite.name}` : selectedSite.name} on ReserveAmerica
              </span>
              <ExternalLinkIcon className="h-4 w-4 shrink-0" />
            </a>
          )}
        </div>
        <p className="mt-2 text-[12px] text-[#5a625b]">
          Pre-fills {formatReadable(checkIn)} &ndash; {formatReadable(datesValid ? checkOut : addDaysIso(checkIn, 2))} (
          {nights || 2} {(nights || 2) === 1 ? 'night' : 'nights'}) directly on ReserveAmerica.
        </p>
      </div>
    </div>
  )
}
