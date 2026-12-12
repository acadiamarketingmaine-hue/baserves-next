'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  OPEN_UNIFIED_BOOKING_EVENT,
  UNIFIED_PARKS,
  UNIFIED_PARK_ORDER,
  formatMoney,
  getDefaultSeasonDates,
  parseBookingTargetUrl,
  type BookingModalLaunchDetail,
  type EscapeCatalogResponse,
  type EscapeQuoteResponse,
  type FareHarborCalendarDay,
  type FareHarborCalendarResponse,
  type FareHarborCatalogResponse,
  type FareHarborShortname,
  type FareHarborSlot,
  type FareHarborSlotsResponse,
  type UnifiedCatalogItem,
  type UnifiedParkId,
} from '@/lib/unified-booking'
import {
  RECGOV_CAMPGROUNDS,
  RECGOV_CAMPGROUND_ORDER,
} from '@/lib/recreation-gov'
import { BURLINGAME_FACILITY } from '@/lib/reserve-america'
import { getParkGalleryByPath, mergeGallerySlides } from '@/lib/park-galleries'
import CalendarDateField from '@/components/ui/CalendarDateField'
import ModalPhotoSlideshow from '@/components/ui/ModalPhotoSlideshow'
import RecreationGovModalView, { prefetchRecGovCampground } from './RecreationGovModalView'
import ReserveAmericaModalView, { prefetchReserveAmerica } from './ReserveAmericaModalView'
import './unified-booking.css'

/* --------------------------------------------------------------------------
   Module-level instant catalog cache (shared with FareHarborEmbed.tsx)
   Prefetched on browser idle so opening ANY booking CTA renders instantaneously.
   -------------------------------------------------------------------------- */
const catalogCache = new Map<UnifiedParkId, UnifiedCatalogItem[]>()
const inflightCatalog = new Map<string, Promise<void>>()
const nextDateCache = new Map<string, string | null>()
const calendarCache = new Map<string, FareHarborCalendarDay[]>()
const blockedCache = new Map<string, string[]>()

async function fetchEscapeCatalogOnce(): Promise<void> {
  if (
    catalogCache.has('chief-noonday-outdoor-center') &&
    catalogCache.has('long-lake-outdoor-center') &&
    catalogCache.has('day-use-passes')
  ) {
    return
  }
  const existing = inflightCatalog.get('escape')
  if (existing) return existing

  const p = fetch('/api/escape-booking?action=catalog')
    .then((r) => (r.ok ? (r.json() as Promise<EscapeCatalogResponse>) : null))
    .then((data) => {
      if (!data?.properties) return
      const cn = data.properties['chief-noonday-outdoor-center'] ?? []
      const ll = data.properties['long-lake-outdoor-center'] ?? []
      const passes = data.properties['day-use-passes'] ?? []
      catalogCache.set('chief-noonday-outdoor-center', cn)
      catalogCache.set('long-lake-outdoor-center', ll)
      catalogCache.set('day-use-passes', passes)
      // Pre-warm lead photos in browser cache so opening the modal renders zero grey placeholder
      if (typeof window !== 'undefined') {
        const leadUrls = [cn[0]?.images?.[0], ll[0]?.images?.[0], passes[0]?.images?.[0]].filter(
          (u): u is string => Boolean(u),
        )
        for (const u of leadUrls) {
          const img = new window.Image()
          img.decoding = 'async'
          img.src = u
        }
      }
    })
    .catch(() => {})
    .finally(() => {
      inflightCatalog.delete('escape')
    })

  inflightCatalog.set('escape', p)
  return p
}

async function fetchFareHarborCatalogOnce(shortname: FareHarborShortname): Promise<void> {
  if (catalogCache.has(shortname)) return
  const existing = inflightCatalog.get(shortname)
  if (existing) return existing

  const p = fetch(`/api/fareharbor?shortname=${shortname}&action=catalog`)
    .then((r) => (r.ok ? (r.json() as Promise<FareHarborCatalogResponse>) : null))
    .then((data) => {
      if (!data?.items) return
      catalogCache.set(shortname, data.items)
    })
    .catch(() => {})
    .finally(() => {
      inflightCatalog.delete(shortname)
    })

  inflightCatalog.set(shortname, p)
  return p
}

export async function loadUnifiedParkCatalog(parkId: UnifiedParkId): Promise<UnifiedCatalogItem[]> {
  if (catalogCache.has(parkId)) return catalogCache.get(parkId) ?? []
  if (
    parkId === 'chief-noonday-outdoor-center' ||
    parkId === 'long-lake-outdoor-center' ||
    parkId === 'day-use-passes'
  ) {
    await fetchEscapeCatalogOnce()
  } else {
    await fetchFareHarborCatalogOnce(parkId)
  }
  return catalogCache.get(parkId) ?? []
}

export function getCachedParkCatalog(parkId: UnifiedParkId): UnifiedCatalogItem[] | undefined {
  return catalogCache.get(parkId)
}

function prefetchAllCatalogsOnIdle(): void {
  void fetchEscapeCatalogOnce()
  void fetchFareHarborCatalogOnce('meramecpark')
  void fetchFareHarborCatalogOnce('washingtonstateparkmo')
  void fetchFareHarborCatalogOnce('canalbridgeme')

  // Also pre-warm Recreation.gov campground data for any campground links present on this page
  if (typeof document !== 'undefined') {
    const seen = new Set<string>()
    const links = document.querySelectorAll<HTMLAnchorElement>('a[href*="recreation.gov/camping/campgrounds/"]')
    links.forEach((a) => {
      if (seen.size >= 2) return
      const m = a.href.match(/\/camping\/campgrounds\/(\d{4,12})(?:[/?#]|$)/i)
      if (m && !seen.has(m[1])) {
        seen.add(m[1])
        void prefetchRecGovCampground(m[1])
      }
    })
  }
}

function isDirectBypass(el: HTMLElement): boolean {
  const b = el.getAttribute('data-booking-direct')
  if (b !== null && b !== 'false') return true
  const f = el.getAttribute('data-fh-direct')
  if (f !== null && f !== 'false') return true
  return false
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatReadableDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return iso
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12))
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function addDaysIso(iso: string, delta: number): string {
  const ms = Date.parse(`${iso}T12:00:00Z`)
  if (!Number.isFinite(ms)) return iso
  return new Date(ms + delta * 86400000).toISOString().slice(0, 10)
}

function nightsBetweenIso(checkIn: string, checkOut: string): number {
  const msIn = Date.parse(`${checkIn}T12:00:00Z`)
  const msOut = Date.parse(`${checkOut}T12:00:00Z`)
  if (!Number.isFinite(msIn) || !Number.isFinite(msOut)) return 1
  return Math.max(1, Math.round((msOut - msIn) / 86400000))
}

function buildStaticMonthGrid(year: number, month: number): Array<{ date: string; dayNumber: number; inMonth: boolean }> {
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1, 12))
  const startDow = firstOfMonth.getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month, 0, 12)).getUTCDate()
  const cells: Array<{ date: string; dayNumber: number; inMonth: boolean }> = []

  // Leading days from previous month
  const prevMonthDays = new Date(Date.UTC(year, month - 1, 0, 12)).getUTCDate()
  for (let i = startDow - 1; i >= 0; i--) {
    const d = prevMonthDays - i
    const prevDate = new Date(Date.UTC(year, month - 2, d, 12))
    cells.push({ date: prevDate.toISOString().slice(0, 10), dayNumber: d, inMonth: false })
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const curDate = new Date(Date.UTC(year, month - 1, d, 12))
    cells.push({ date: curDate.toISOString().slice(0, 10), dayNumber: d, inMonth: true })
  }
  // Trailing days to complete 5 or 6 full weeks
  let nextDay = 1
  while (cells.length % 7 !== 0) {
    const nxtDate = new Date(Date.UTC(year, month, nextDay, 12))
    cells.push({ date: nxtDate.toISOString().slice(0, 10), dayNumber: nextDay, inMonth: false })
    nextDay++
  }
  return cells
}

type ModalStep = 1 | 2 | 3

interface TopBarTab {
  key: string
  label: string
  parkId: UnifiedParkId
  category?: string
  hasChevron?: boolean
}

function getTopBarTabs(activeParkId: UnifiedParkId): TopBarTab[] {
  const activePark = UNIFIED_PARKS[activeParkId]
  const tabs: TopBarTab[] = activePark.categories.map((cat) => ({
    key: `${activeParkId}:${cat.id}`,
    label: activePark.categories.length === 1 ? `${activePark.shortName}` : cat.label,
    parkId: activeParkId,
    category: cat.id,
    hasChevron: true,
  }))

  // Fill out the remaining clean top-bar slots with peer BA parks (matching Whitewater's horizontal strip)
  for (const peerId of UNIFIED_PARK_ORDER) {
    if (peerId === activeParkId) continue
    if (tabs.length >= 6) break
    const peer = UNIFIED_PARKS[peerId]
    tabs.push({
      key: `peer:${peerId}`,
      label: peer.shortName,
      parkId: peerId,
      category: peer.categories[0]?.id,
      hasChevron: peer.categories.length > 1,
    })
  }
  return tabs
}

export default function UnifiedBookingModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<ModalStep>(1)
  const [recFacilityId, setRecFacilityId] = useState<string | null>(null)
  const [recLaunchDates, setRecLaunchDates] = useState<{
    checkIn?: string
    checkOut?: string
    guests?: number
  }>({})
  const [raFacilityId, setRaFacilityId] = useState<string | null>(null)
  const [raLaunchDates, setRaLaunchDates] = useState<{
    checkIn?: string
    checkOut?: string
  }>({})
  const [parkId, setParkId] = useState<UnifiedParkId>('chief-noonday-outdoor-center')
  const [category, setCategory] = useState<string>('cabins')
  const [items, setItems] = useState<UnifiedCatalogItem[]>([])
  const [loadingCatalog, setLoadingCatalog] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [photoIdx, setPhotoIdx] = useState(0)
  const [ubmLightboxReq, setUbmLightboxReq] = useState<{ index: number; nonce: number } | null>(null)
  const [filterChip, setFilterChip] = useState<string>('all')

  // Top bar popovers
  const [parkMenuOpen, setParkMenuOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  // Step 2 — Escape dates, guests, blocked dates & quote.
  // Empty until the browser runs, so the server HTML has no season date.
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  useEffect(() => {
    const dates = getDefaultSeasonDates()
    setCheckIn((cur) => cur || dates.checkIn)
    setCheckOut((cur) => cur || dates.checkOut)
  }, [])
  const [guests, setGuests] = useState<number>(2)
  const [passDate, setPassDate] = useState<string>('2027-05-01')
  const [escapeViewYear, setEscapeViewYear] = useState<number>(2027)
  const [escapeViewMonth, setEscapeViewMonth] = useState<number>(6)
  const [blockedDates, setBlockedDates] = useState<Set<string>>(new Set())
  const [quote, setQuote] = useState<EscapeQuoteResponse | null>(null)
  const [loadingQuote, setLoadingQuote] = useState(false)

  // Step 2 — FareHarbor calendar & slots
  const [fhLoadingAvail, setFhLoadingAvail] = useState(false)
  const [fhNextDate, setFhNextDate] = useState<string | null | undefined>(undefined)
  const [fhYear, setFhYear] = useState<number>(2027)
  const [fhMonth, setFhMonth] = useState<number>(5)
  const [fhDays, setFhDays] = useState<FareHarborCalendarDay[]>([])
  const [fhSelectedDate, setFhSelectedDate] = useState<string | null>(null)
  const [fhSlots, setFhSlots] = useState<FareHarborSlot[]>([])
  const [fhLoadingSlots, setFhLoadingSlots] = useState(false)
  const [fhSelectedSlot, setFhSelectedSlot] = useState<FareHarborSlot | null>(null)

  // Step 3 — Checkout iframe state
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [sourceFallbackUrl, setSourceFallbackUrl] = useState<string | null>(null)

  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const fhPreferredDateRef = useRef<string | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Always reset modal body scroll position when changing step, park, or category
  useEffect(() => {
    if (!open) return
    scrollAreaRef.current?.scrollTo({ top: 0 })
  }, [open, step, parkId, category])

  // 1. Background Idle Pre-Loader: warm ALL catalogs shortly after page paint
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(prefetchAllCatalogsOnIdle, { timeout: 1500 })
      return () => win.cancelIdleCallback?.(id)
    }
    const timer = window.setTimeout(prefetchAllCatalogsOnIdle, 800)
    return () => window.clearTimeout(timer)
  }, [])

  const applyParkData = useCallback(
    (
      targetPark: UnifiedParkId,
      targetItems: UnifiedCatalogItem[],
      opts?: {
        category?: string
        itemId?: string
        unitSlug?: string
      },
    ) => {
      const parkMeta = UNIFIED_PARKS[targetPark]
      let matchedItem: UnifiedCatalogItem | undefined
      if (opts?.itemId) {
        matchedItem = targetItems.find(
          (i) => i.id === opts.itemId || i.unitId === opts.itemId || String(i.itemPk ?? '') === opts.itemId,
        )
      }
      if (!matchedItem && opts?.unitSlug) {
        const needle = opts.unitSlug.trim().toLowerCase()
        const slugified = needle.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        matchedItem = targetItems.find(
          (i) =>
            i.unitSlug?.toLowerCase() === needle ||
            i.unitSlug?.toLowerCase() === slugified ||
            i.title.trim().toLowerCase() === needle ||
            i.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === slugified,
        )
      }

      const resolvedCategory =
        matchedItem?.category ||
        (opts?.category && parkMeta.categories.some((c) => c.id === opts.category)
          ? opts.category
          : parkMeta.categories[0]?.id ?? 'cabins')

      setCategory(resolvedCategory)
      setFilterChip('all')

      const catItems = targetItems.filter((i) => i.category === resolvedCategory)
      const activeItem = matchedItem ?? catItems[0] ?? targetItems[0] ?? null

      setSelectedItemId(activeItem?.id ?? null)
      setPhotoIdx(0)

      if (activeItem) {
        if (activeItem.selectionMode === 'quantity') {
          setQuantities((prev) => ({
            ...prev,
            [activeItem.id]: Math.max(1, prev[activeItem.id] ?? 1),
          }))
        }
        setGuests((g) => Math.min(Math.max(1, g), Math.max(1, activeItem.capacity)))
      }
    },
    [],
  )

  const openModalWithTarget = useCallback(
    (detail: BookingModalLaunchDetail) => {
      openerRef.current = document.activeElement as HTMLElement | null
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('ba:unified-booking-opened'))
      }

      // ReserveAmerica in-house Whitewater prefill mode (Burlingame State Park)
      if (detail.raFacilityId) {
        setRecFacilityId(null)
        setRaFacilityId(detail.raFacilityId)
        setRaLaunchDates({
          checkIn: detail.checkIn,
          checkOut: detail.checkOut,
        })
        setStep(1)
        setParkMenuOpen(false)
        setHelpOpen(false)
        setCartOpen(false)
        setIframeLoaded(false)
        setSourceFallbackUrl(detail.sourceUrl ?? null)
        setOpen(true)
        void prefetchReserveAmerica(detail.checkIn, detail.checkOut)
        return
      }

      // Recreation.gov in-house Whitewater prefill mode
      if (detail.recFacilityId) {
        setRaFacilityId(null)
        setRecFacilityId(detail.recFacilityId)
        setRecLaunchDates({
          checkIn: detail.checkIn,
          checkOut: detail.checkOut,
          guests: detail.guests,
        })
        setStep(1)
        setParkMenuOpen(false)
        setHelpOpen(false)
        setCartOpen(false)
        setIframeLoaded(false)
        setSourceFallbackUrl(detail.sourceUrl ?? null)
        setOpen(true)
        void prefetchRecGovCampground(detail.recFacilityId)
        return
      }

      setRaFacilityId(null)
      setRecFacilityId(null)
      const targetPark = detail.parkId ?? 'chief-noonday-outdoor-center'
      const cached = catalogCache.get(targetPark)

      setParkId(targetPark)
      setStep(1)
      setParkMenuOpen(false)
      setHelpOpen(false)
      setCartOpen(false)
      setIframeLoaded(false)
      setSourceFallbackUrl(detail.sourceUrl ?? null)

      // Reset Step 2 FareHarbor state cleanly
      setFhNextDate(undefined)
      setFhDays([])
      setFhSelectedDate(null)
      setFhSlots([])
      setFhSelectedSlot(null)

      // Apply incoming dates/guests when they are valid YYYY-MM-DD dates on/after today.
      // Escape 2027-season parks only honor 2027+ dates (otherwise the default season dates apply).
      const nowLocal = new Date()
      const todayIsoLocal = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, '0')}-${String(nowLocal.getDate()).padStart(2, '0')}`
      const isIsoDate = (v: string | undefined): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v)
      const isEscape2027Park =
        targetPark === 'chief-noonday-outdoor-center' || targetPark === 'long-lake-outdoor-center'
      const incomingCheckInOk =
        isIsoDate(detail.checkIn) &&
        detail.checkIn >= todayIsoLocal &&
        (!isEscape2027Park || detail.checkIn >= '2027-01-01')

      // Pre-navigate the FareHarbor calendar month to the requested check-in (consumed by the FH availability effect).
      fhPreferredDateRef.current = incomingCheckInOk ? (detail.checkIn as string) : null

      if (incomingCheckInOk) {
        const incomingCheckIn = detail.checkIn as string
        setCheckIn(incomingCheckIn)
        const parts = incomingCheckIn.split('-').map(Number)
        setEscapeViewYear(parts[0])
        setEscapeViewMonth(parts[1])
        if (isIsoDate(detail.checkOut) && detail.checkOut > incomingCheckIn) {
          setCheckOut(detail.checkOut)
        } else {
          setCheckOut(addDaysIso(incomingCheckIn, 2))
        }
      } else {
        const def = getDefaultSeasonDates()
        setCheckIn(def.checkIn)
        setCheckOut(def.checkOut)
        setEscapeViewYear(2027)
        setEscapeViewMonth(6)
      }

      if (detail.guests && detail.guests >= 1) {
        setGuests(Math.min(120, detail.guests))
      } else {
        setGuests(2)
      }

      setOpen(true)

      if (cached && cached.length > 0) {
        setItems(cached)
        setLoadingCatalog(false)
        applyParkData(targetPark, cached, {
          category: detail.category,
          itemId: detail.itemId,
          unitSlug: detail.unitSlug,
        })
      } else {
        setItems([])
        setLoadingCatalog(true)
        setCategory(detail.category ?? UNIFIED_PARKS[targetPark].categories[0]?.id ?? 'cabins')
        void loadUnifiedParkCatalog(targetPark).then((loaded) => {
          setItems(loaded)
          setLoadingCatalog(false)
          applyParkData(targetPark, loaded, {
            category: detail.category,
            itemId: detail.itemId,
            unitSlug: detail.unitSlug,
          })
        })
      }
    },
    [applyParkData],
  )

  const closeModal = useCallback(() => {
    setOpen(false)
    setParkMenuOpen(false)
    setHelpOpen(false)
    setCartOpen(false)
    setIframeLoaded(false)
  }, [])

  // 2. Global capture-phase click/submit interceptor + custom event listener
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      const target = event.target as HTMLElement | null

      // Intercept escape.baserves.com/embed/widget.js Book Direct clicks
      // (.baserves-book-btn "Learn More" & .baserves-image-wrapper photo click)
      // in capture phase so widget.js's legacy Airbnb iframe modal never opens in v2;
      // instead open the Whitewater 2-column checkout modal pre-selected to that exact unit.
      const widgetRoot = target?.closest?.('.baserves-widget') as HTMLElement | null
      if (
        widgetRoot &&
        document.documentElement.getAttribute('data-ba-v2') === '1' &&
        !target?.closest?.('.baserves-nav-btn, .baserves-dot') &&
        (target?.closest?.('.baserves-book-btn') || target?.closest?.('.baserves-image-wrapper'))
      ) {
        event.preventDefault()
        event.stopPropagation()
        event.stopImmediatePropagation()
        document.querySelectorAll('.baserves-iframe-overlay').forEach((el) => el.remove())

        const host = widgetRoot.closest('#chief-noonday-widget, #long-lake-widget') as HTMLElement | null
        const hostId = (host?.id || widgetRoot.id || '').toLowerCase()
        const cardText = (widgetRoot.textContent || '').toLowerCase()
        const targetPark: UnifiedParkId =
          hostId.includes('long-lake') || (!hostId.includes('chief-noonday') && cardText.includes('long lake'))
            ? 'long-lake-outdoor-center'
            : 'chief-noonday-outdoor-center'
        const unitTitle = widgetRoot.querySelector('h3')?.textContent?.trim() || undefined

        openModalWithTarget({
          parkId: targetPark,
          unitSlug: unitTitle,
          sourceUrl: `https://escape.baserves.com/${targetPark}`,
        })
        return
      }

      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor || isDirectBypass(anchor)) return

      const rawHref = anchor.getAttribute('href')
      if (!rawHref) return

      // Header "BOOK YOUR ADVENTURE" CTA opens the Whitewater modal directly
      // (context-aware to the current park page, keeping href="/experiences" in DOM for parity/SEO).
      if (
        anchor.getAttribute('aria-label') === 'Book your adventure' &&
        anchor.closest('[data-ba-parent-header]')
      ) {
        event.preventDefault()
        event.stopPropagation()
        const path = window.location.pathname.toLowerCase()
        let contextPark: UnifiedParkId = 'chief-noonday-outdoor-center'
        let contextCategory: string | undefined
        let contextItem: string | undefined
        if (path.includes('long-lake')) {
          contextPark = 'long-lake-outdoor-center'
          contextCategory = path.includes('wedding') ? 'weddings' : 'cabins'
        } else if (path.includes('allegheny')) {
          contextPark = 'day-use-passes'
          contextCategory = 'passes'
          contextItem = 'allegheny-2027-day-use-pass'
        } else if (path.includes('bankhead') || path.includes('clear-creek') || path.includes('corinth')) {
          contextPark = 'day-use-passes'
          contextCategory = 'passes'
          contextItem = 'bankhead-2027-day-use-pass'
        } else if (path.includes('meramec')) {
          contextPark = 'meramecpark'
          contextCategory = 'river-floating'
        } else if (path.includes('washington-state-park')) {
          contextPark = 'washingtonstateparkmo'
          contextCategory = 'cabins'
        } else if (path.includes('canal-bridge')) {
          contextPark = 'canalbridgeme'
          contextCategory = 'campsites'
        }
        openModalWithTarget({
          parkId: contextPark,
          category: contextCategory,
          itemId: contextItem,
        })
        return
      }

      let resolved: URL
      try {
        resolved = new URL(rawHref, window.location.origin)
      } catch {
        return
      }

      const launch = parseBookingTargetUrl(resolved)
      if (!launch) return
      // Keep ?v=1 legacy pages untouched for Recreation.gov & ReserveAmerica links
      if ((launch.recFacilityId || launch.raFacilityId) && document.documentElement.getAttribute('data-ba-v2') !== '1') {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      openModalWithTarget(launch)
    }

    const handleSubmit = (event: SubmitEvent) => {
      if (event.defaultPrevented) return
      const form = event.target as HTMLFormElement | null
      if (!form || form.tagName !== 'FORM' || isDirectBypass(form)) return
      const method = (form.getAttribute('method') || 'get').toLowerCase()
      if (method !== 'get') return

      const rawAction = form.getAttribute('action')
      if (!rawAction) return

      let resolved: URL
      try {
        resolved = new URL(rawAction, window.location.origin)
      } catch {
        return
      }

      const formData = new FormData(form)
      formData.forEach((value, key) => {
        if (typeof value === 'string' && value.trim().length > 0) {
          resolved.searchParams.set(key, value.trim())
        }
      })

      const launch = parseBookingTargetUrl(resolved)
      if (!launch) return
      if ((launch.recFacilityId || launch.raFacilityId) && document.documentElement.getAttribute('data-ba-v2') !== '1') {
        return
      }
      if (typeof form.checkValidity === 'function' && !form.checkValidity()) return

      event.preventDefault()
      event.stopPropagation()
      openModalWithTarget(launch)
    }

    const handleCustomOpen = (event: Event) => {
      const ce = event as CustomEvent<BookingModalLaunchDetail>
      if (!ce.detail?.parkId && !ce.detail?.recFacilityId && !ce.detail?.raFacilityId) return
      openModalWithTarget(ce.detail)
    }

    document.addEventListener('click', handleClick, true)
    document.addEventListener('submit', handleSubmit, true)
    window.addEventListener(OPEN_UNIFIED_BOOKING_EVENT, handleCustomOpen)
    return () => {
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('submit', handleSubmit, true)
      window.removeEventListener(OPEN_UNIFIED_BOOKING_EVENT, handleCustomOpen)
    }
  }, [openModalWithTarget])

  // Lock body scroll & handle Escape while modal is open
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    html.setAttribute('data-ubm-open', 'true')
    html.setAttribute('data-fh-modal-open', 'true')

    const focusTimer = window.setTimeout(() => {
      closeRef.current?.focus({ preventScroll: true })
    }, 30)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (parkMenuOpen || helpOpen || cartOpen) {
          setParkMenuOpen(false)
          setHelpOpen(false)
          setCartOpen(false)
        } else {
          closeModal()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      html.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      html.removeAttribute('data-ubm-open')
      html.removeAttribute('data-fh-modal-open')
      openerRef.current?.focus?.({ preventScroll: true })
    }
  }, [open, closeModal, parkMenuOpen, helpOpen, cartOpen])

  // Switch park or category inside top bar
  const handleSelectParkOrCategory = useCallback(
    (nextPark: UnifiedParkId, nextCategory?: string) => {
      setParkMenuOpen(false)
      setHelpOpen(false)
      setCartOpen(false)
      setStep(1)
      setIframeLoaded(false)
      setFhNextDate(undefined)
      setFhDays([])
      setFhSelectedDate(null)
      setFhSlots([])
      setFhSelectedSlot(null)

      if (nextPark === parkId) {
        const resolved = nextCategory ?? UNIFIED_PARKS[nextPark].categories[0]?.id ?? 'cabins'
        setCategory(resolved)
        setFilterChip('all')
        const catItems = items.filter((i) => i.category === resolved)
        const first = catItems[0] ?? items[0] ?? null
        setSelectedItemId(first?.id ?? null)
        setPhotoIdx(0)
        if (first?.selectionMode === 'quantity') {
          setQuantities((prev) => ({ ...prev, [first.id]: Math.max(1, prev[first.id] ?? 1) }))
        }
        return
      }

      setParkId(nextPark)
      const cached = catalogCache.get(nextPark)
      if (cached && cached.length > 0) {
        setItems(cached)
        setLoadingCatalog(false)
        applyParkData(nextPark, cached, { category: nextCategory })
      } else {
        setItems([])
        setLoadingCatalog(true)
        setCategory(nextCategory ?? UNIFIED_PARKS[nextPark].categories[0]?.id ?? 'cabins')
        void loadUnifiedParkCatalog(nextPark).then((loaded) => {
          setItems(loaded)
          setLoadingCatalog(false)
          applyParkData(nextPark, loaded, { category: nextCategory })
        })
      }
    },
    [parkId, items, applyParkData],
  )

  const parkMeta = UNIFIED_PARKS[parkId]
  const categoryItems = useMemo(
    () => items.filter((i) => i.category === category),
    [items, category],
  )

  // Optional smart quick-filters when a category has > 6 items
  const filterOptions = useMemo(() => {
    if (categoryItems.length <= 6) return []
    if (parkId === 'meramecpark' && category === 'cabins') {
      return [
        { id: 'all', label: `All (${categoryItems.length})` },
        { id: '1br', label: '1 Bedroom' },
        { id: '2br+', label: '2–5 Bedrooms' },
        { id: 'pets', label: 'Pet-Friendly' },
        { id: 'ada', label: 'ADA Accessible' },
      ]
    }
    if (parkId === 'long-lake-outdoor-center' && category === 'cabins') {
      return [
        { id: 'all', label: `All (${categoryItems.length})` },
        { id: 'hill', label: 'Hill Side' },
        { id: 'lake', label: 'Lake Side' },
      ]
    }
    if (parkId === 'meramecpark' && category === 'motel') {
      return [
        { id: 'all', label: `All (${categoryItems.length})` },
        { id: 'loft', label: 'Loft (Sleeps 6)' },
        { id: 'pets', label: 'Pet-Friendly' },
      ]
    }
    if (parkId === 'canalbridgeme' && category === 'campsites') {
      return [
        { id: 'all', label: `All (${categoryItems.length})` },
        { id: '1-12', label: 'Sites 1–12' },
        { id: '13-24', label: 'Sites 13–24' },
        { id: '25-36', label: 'Sites 25–36' },
      ]
    }
    return []
  }, [parkId, category, categoryItems.length])

  const filteredCategoryItems = useMemo(() => {
    if (filterChip === 'all') return categoryItems
    return categoryItems.filter((item) => {
      const hay = `${item.title} ${item.badges.join(' ')}`.toLowerCase()
      if (filterChip === '1br') return item.bedrooms === 1
      if (filterChip === '2br+') return (item.bedrooms ?? 0) >= 2
      if (filterChip === 'pets') return hay.includes('pet-friendly') || hay.includes('dog-friendly')
      if (filterChip === 'ada') return hay.includes('ada')
      if (filterChip === 'hill') return hay.includes('hill side')
      if (filterChip === 'lake') return hay.includes('lake side')
      if (filterChip === 'loft') return hay.includes('loft')
      if (filterChip === '1-12' || filterChip === '13-24' || filterChip === '25-36') {
        const m = item.title.match(/(\d+)/)
        const n = m ? Number(m[1]) : 0
        if (filterChip === '1-12') return n >= 1 && n <= 12
        if (filterChip === '13-24') return n >= 13 && n <= 24
        return n >= 25 && n <= 36
      }
      return true
    })
  }, [categoryItems, filterChip])

  const activeItem = useMemo(
    () =>
      items.find((i) => i.id === selectedItemId) ??
      filteredCategoryItems[0] ??
      categoryItems[0] ??
      items[0] ??
      null,
    [items, selectedItemId, filteredCategoryItems, categoryItems],
  )

  const activeQuantity = activeItem ? quantities[activeItem.id] ?? 0 : 0

  // Step 2: Load FareHarbor next-available date + calendar month when entering Step 2
  const loadFareHarborCalendar = useCallback(
    async (shortname: FareHarborShortname, itemPk: number, year: number, month: number) => {
      const key = `${shortname}:${itemPk}:${year}-${month}`
      const cached = calendarCache.get(key)
      if (cached) {
        setFhDays(cached)
        return cached
      }
      try {
        const res = await fetch(
          `/api/fareharbor?shortname=${shortname}&action=calendar&itemPk=${itemPk}&year=${year}&month=${month}`,
        )
        if (!res.ok) {
          setFhDays([])
          return []
        }
        const data = (await res.json()) as FareHarborCalendarResponse
        const days = data.days ?? []
        calendarCache.set(key, days)
        setFhDays(days)
        return days
      } catch {
        setFhDays([])
        return []
      }
    },
    [],
  )

  const loadFareHarborSlots = useCallback(
    async (shortname: FareHarborShortname, itemPk: number, date: string) => {
      setFhLoadingSlots(true)
      setFhSelectedSlot(null)
      try {
        const res = await fetch(
          `/api/fareharbor?shortname=${shortname}&action=slots&itemPk=${itemPk}&date=${date}`,
        )
        if (!res.ok) {
          setFhSlots([])
          return
        }
        const data = (await res.json()) as FareHarborSlotsResponse
        const slots = data.slots ?? []
        setFhSlots(slots)
        if (slots.length > 0) setFhSelectedSlot(slots[0])
      } catch {
        setFhSlots([])
      } finally {
        setFhLoadingSlots(false)
      }
    },
    [],
  )

  useEffect(() => {
    if (!open || step !== 2 || !activeItem) return
    if (activeItem.engine !== 'fareharbor' || !activeItem.shortname || !activeItem.itemPk) return

    let cancelled = false
    const sn = activeItem.shortname
    const pk = activeItem.itemPk
    const key = `${sn}:${pk}`

    const run = async () => {
      setFhLoadingAvail(true)
      setFhSlots([])
      setFhSelectedSlot(null)

      let nextDate = nextDateCache.get(key)
      if (nextDate === undefined) {
        try {
          const today = new Date().toISOString().slice(0, 10)
          const res = await fetch(
            `/api/fareharbor?shortname=${sn}&action=next&itemPk=${pk}&date=${today}`,
          )
          const data = res.ok ? ((await res.json()) as { nextAvailableDate?: string | null }) : null
          nextDate = data?.nextAvailableDate ?? null
          nextDateCache.set(key, nextDate)
        } catch {
          nextDate = null
        }
      }

      if (cancelled) return
      setFhNextDate(nextDate)

      const preferred = fhPreferredDateRef.current
      if (preferred && /^\d{4}-\d{2}-\d{2}$/.test(preferred)) {
        const [py, pm] = preferred.split('-').map(Number)
        setFhYear(py)
        setFhMonth(pm)
        const prefDays = await loadFareHarborCalendar(sn, pk, py, pm)
        if (cancelled) return
        const prefDay = prefDays.find((d) => d.date === preferred && d.isBookable)
        if (prefDay) {
          setFhSelectedDate(preferred)
          setFhLoadingAvail(false)
          await loadFareHarborSlots(sn, pk, preferred)
          return
        }
        if (prefDays.some((d) => d.inMonth && d.isBookable)) {
          // Requested month has openings: stay on it, let the guest pick a day.
          setFhSelectedDate(null)
          setFhLoadingAvail(false)
          return
        }
        // Requested month is fully unavailable: fall through to the next available date.
      }

      if (nextDate && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
        const [y, m] = nextDate.split('-').map(Number)
        setFhYear(y)
        setFhMonth(m)
        setFhSelectedDate(nextDate)
        await loadFareHarborCalendar(sn, pk, y, m)
        if (cancelled) return
        setFhLoadingAvail(false)
        await loadFareHarborSlots(sn, pk, nextDate)
      } else {
        setFhYear(2027)
        setFhMonth(5)
        setFhDays([])
        setFhSelectedDate(null)
        setFhLoadingAvail(false)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [open, step, activeItem, loadFareHarborCalendar, loadFareHarborSlots])

  // Step 2: Load Escape blocked dates + live price quote
  useEffect(() => {
    if (!open || step !== 2 || !activeItem || activeItem.engine !== 'escape' || !activeItem.unitId) return
    let cancelled = false
    const unitId = activeItem.unitId

    const loadBlocked = async () => {
      const cached = blockedCache.get(unitId)
      if (cached) {
        setBlockedDates(new Set(cached))
        return
      }
      try {
        const res = await fetch(`/api/escape-booking?action=blocked&unitId=${encodeURIComponent(unitId)}`)
        const data = res.ok ? ((await res.json()) as { blockedDates?: string[] }) : null
        const arr = data?.blockedDates ?? []
        blockedCache.set(unitId, arr)
        if (!cancelled) setBlockedDates(new Set(arr))
      } catch {
        if (!cancelled) setBlockedDates(new Set())
      }
    }

    void loadBlocked()
    return () => {
      cancelled = true
    }
  }, [open, step, activeItem])

  useEffect(() => {
    if (!open || step !== 2 || !activeItem || activeItem.engine !== 'escape' || !activeItem.unitId) return
    if (!checkIn || !checkOut || checkOut <= checkIn) return
    let cancelled = false
    setLoadingQuote(true)

    const qs = new URLSearchParams({
      action: 'quote',
      unitId: activeItem.unitId,
      checkIn,
      checkOut,
      guests: String(guests),
      basePrice: String(activeItem.price ?? 0),
    })

    fetch(`/api/escape-booking?${qs.toString()}`)
      .then((r) => (r.ok ? (r.json() as Promise<EscapeQuoteResponse>) : null))
      .then((data) => {
        if (!cancelled && data) setQuote(data)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingQuote(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, step, activeItem, checkIn, checkOut, guests])

  // Step 3 iframe loading safety timer (prevents third-party pixels from holding spinner)
  useEffect(() => {
    if (!open || step !== 3 || iframeLoaded) return
    const timer = window.setTimeout(() => setIframeLoaded(true), 2800)
    return () => window.clearTimeout(timer)
  }, [open, step, iframeLoaded])

  // Compute Step 3 final legal waiver / payment URL
  const checkoutUrl = useMemo(() => {
    if (!activeItem) return sourceFallbackUrl || parkMeta.directUrl
    if (activeItem.engine === 'fareharbor' && activeItem.shortname && activeItem.itemPk) {
      if (fhSelectedSlot) {
        return `https://fareharbor.com/embeds/book/${activeItem.shortname}/items/${activeItem.itemPk}/availability/${fhSelectedSlot.id}/book/?full-items=no`
      }
      return `https://fareharbor.com/embeds/book/${activeItem.shortname}/items/${activeItem.itemPk}/calendar/?full-items=no`
    }
    if (activeItem.engine === 'escape-pass' && activeItem.escapeSlug) {
      const qs = new URLSearchParams({ embed: '1' })
      if (activeItem.activityId) qs.set('pass', activeItem.activityId)
      return `https://escape.baserves.com/${activeItem.escapeSlug}/activities?${qs.toString()}`
    }
    if (activeItem.engine === 'escape' && activeItem.escapeSlug && activeItem.unitId) {
      const qs = new URLSearchParams({
        unitId: activeItem.unitId,
        checkIn,
        checkOut,
        guests: String(guests),
        embed: '1',
      })
      return `https://escape.baserves.com/${activeItem.escapeSlug}?${qs.toString()}`
    }
    return activeItem.directUrl
  }, [activeItem, fhSelectedSlot, checkIn, checkOut, guests, sourceFallbackUrl, parkMeta.directUrl])

  const canAdvanceStep1 = useMemo(() => {
    if (!activeItem) return false
    if (activeItem.selectionMode === 'quantity') {
      // Allow advancing if any item in the current category has quantity > 0
      return categoryItems.some((it) => (quantities[it.id] ?? 0) > 0)
    }
    return Boolean(activeItem)
  }, [activeItem, categoryItems, quantities])

  const canAdvanceStep2 = useMemo(() => {
    if (!activeItem) return false
    if (activeItem.engine === 'escape') {
      return Boolean(checkIn && checkOut && checkOut > checkIn)
    }
    if (activeItem.engine === 'escape-pass') {
      return Boolean(passDate)
    }
    // FareHarbor: if bookable slots exist, require a slot; if off-season (null), allow advancing to calendar fallback
    if (fhLoadingAvail) return false
    if (fhNextDate === null) return true
    return Boolean(fhSelectedSlot)
  }, [activeItem, checkIn, checkOut, passDate, fhLoadingAvail, fhNextDate, fhSelectedSlot])

  const step1Heading = useMemo(() => {
    if (parkId === 'day-use-passes') return 'Choose Your Passes'
    if (category === 'river-floating') return 'Choose Your Float Trip'
    if (category === 'campsites') return 'Choose Your Campsite'
    if (category === 'weddings') return 'Choose Your Event Package'
    return 'Choose Your Stay'
  }, [parkId, category])

  const totalSelectedCount = useMemo(() => {
    if (!activeItem) return 0
    if (activeItem.selectionMode === 'quantity') {
      return categoryItems.reduce((sum, it) => sum + (quantities[it.id] ?? 0), 0)
    }
    return 1
  }, [activeItem, categoryItems, quantities])

  const cartPricePreview = useMemo(() => {
    if (!activeItem) return null
    if (activeItem.engine === 'escape-pass') {
      const qty = Math.max(1, activeQuantity || 1)
      return formatMoney((activeItem.price ?? 65) * qty)
    }
    if (activeItem.engine === 'escape') {
      if (quote) return formatMoney(quote.total)
      if (activeItem.price) {
        const nights = nightsBetweenIso(checkIn, checkOut)
        return formatMoney(activeItem.priceUnit === 'package' ? activeItem.price : activeItem.price * nights)
      }
    }
    return null
  }, [activeItem, activeQuantity, quote, checkIn, checkOut])

  const handleAdjustQuantity = (item: UnifiedCatalogItem, delta: number) => {
    setSelectedItemId(item.id)
    setPhotoIdx(0)
    setQuantities((prev) => {
      const cur = prev[item.id] ?? 0
      const next = Math.max(0, Math.min(item.capacity || 20, cur + delta))
      return { ...prev, [item.id]: next }
    })
  }

  const handleFhMonthShift = (delta: number) => {
    if (!activeItem?.shortname || !activeItem?.itemPk) return
    let y = fhYear
    let m = fhMonth + delta
    if (m < 1) {
      m = 12
      y -= 1
    } else if (m > 12) {
      m = 1
      y += 1
    }
    if (y < 2026 || y > 2029) return
    setFhYear(y)
    setFhMonth(m)
    void loadFareHarborCalendar(activeItem.shortname, activeItem.itemPk, y, m)
  }

  const handleEscapeMonthShift = (delta: number) => {
    let y = escapeViewYear
    let m = escapeViewMonth + delta
    if (m < 1) {
      m = 12
      y -= 1
    } else if (m > 12) {
      m = 1
      y += 1
    }
    if (y < 2027 || y > 2028) return
    setEscapeViewYear(y)
    setEscapeViewMonth(m)
  }

  const escapeMonthCells = useMemo(
    () => buildStaticMonthGrid(escapeViewYear, escapeViewMonth),
    [escapeViewYear, escapeViewMonth],
  )

  const escapeMonthAllBlocked = useMemo(() => {
    const inMonth = escapeMonthCells.filter((c) => c.inMonth)
    return inMonth.length > 0 && inMonth.every((c) => blockedDates.has(c.date))
  }, [escapeMonthCells, blockedDates])

  const handleEscapeDayClick = (iso: string) => {
    if (iso < '2027-01-01') return
    if (!checkIn || (checkIn && checkOut && checkOut > checkIn)) {
      setCheckIn(iso)
      setCheckOut(addDaysIso(iso, 2))
    } else if (iso <= checkIn) {
      setCheckIn(iso)
      setCheckOut(addDaysIso(iso, 2))
    } else {
      setCheckOut(iso)
    }
  }

  if (!open) return null

  const topTabs = getTopBarTabs(parkId)
  const activePhotos = activeItem?.images?.length ? activeItem.images : [parkMeta.defaultPhoto]
  const currentPhoto = activePhotos[photoIdx % activePhotos.length] || parkMeta.defaultPhoto
  const isPassArt = Boolean(activeItem?.isPassArtwork)

  const summaryRibbonText = (() => {
    if (!activeItem) return parkMeta.name
    if (activeItem.engine === 'fareharbor') {
      const parts = [activeItem.title]
      if (fhSelectedDate) parts.push(formatReadableDate(fhSelectedDate))
      if (fhSelectedSlot) parts.push(fhSelectedSlot.timeLabel)
      if (activeItem.selectionMode === 'quantity' && activeQuantity > 0) {
        parts.push(`Qty ${activeQuantity}`)
      }
      return parts.join(' · ')
    }
    if (activeItem.engine === 'escape-pass') {
      const qty = Math.max(1, activeQuantity || 1)
      return `${activeItem.title} · ${qty} ${qty === 1 ? 'pass' : 'passes'} · ${formatMoney((activeItem.price ?? 65) * qty)}`
    }
    const nights = nightsBetweenIso(checkIn, checkOut)
    const parts = [
      activeItem.title,
      `${formatReadableDate(checkIn)} – ${formatReadableDate(checkOut)} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
      `${guests} ${guests === 1 ? 'guest' : 'guests'}`,
    ]
    if (quote) parts.push(formatMoney(quote.total))
    return parts.join(' · ')
  })()

  const dialogLabel = raFacilityId
    ? `${BURLINGAME_FACILITY.name} online reservations`
    : recFacilityId
      ? `${RECGOV_CAMPGROUNDS[recFacilityId]?.name || `Recreation.gov Campground #${recFacilityId}`} online reservations`
      : `${parkMeta.name} online reservations`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      data-ubm-root="open"
      data-fh-modal="open"
      className="fixed inset-0 z-[10020] flex items-stretch justify-center bg-black/55 p-0 backdrop-blur-[2px] md:items-center md:p-6"
      onClick={closeModal}
    >
      {/* Relative wrapper holds the floating desktop circular close button right above top-right corner (Whitewater spec) */}
      <div
        className={`relative flex h-[100dvh] w-full flex-col md:mt-6 md:min-h-[600px] md:w-[94vw] md:max-w-[1140px] ${
          !recFacilityId && !raFacilityId && step === 3 ? 'md:h-[85vh]' : 'md:h-auto md:max-h-[86vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating dark circular close button on desktop (exact Whitewater placement) */}
        <button
          ref={closeRef}
          type="button"
          onClick={closeModal}
          aria-label="Close booking modal"
          data-ubm-close=""
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#1c2520] text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:absolute md:-top-[46px] md:right-0 md:inline-flex"
        >
          <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {/* Crisp white rounded modal card */}
        <div
          data-ubm-shell=""
          className={`relative flex h-full w-full flex-col overflow-hidden bg-white shadow-[0_25px_70px_rgba(0,0,0,0.35)] md:min-h-[600px] md:rounded-[16px] ${
            !recFacilityId && !raFacilityId && step === 3 ? 'md:h-[85vh]' : 'md:max-h-[86vh]'
          }`}
        >
          {raFacilityId ? (
            <ReserveAmericaModalView
              key={raFacilityId}
              facilityId={raFacilityId}
              initialCheckIn={raLaunchDates.checkIn}
              initialCheckOut={raLaunchDates.checkOut}
              sourceUrl={sourceFallbackUrl}
              onClose={closeModal}
              onSwitchToDirectPark={(nextPark, nextCategory) => {
                setRaFacilityId(null)
                handleSelectParkOrCategory(nextPark, nextCategory)
              }}
              onSwitchToRecFacility={(nextFacilityId) => {
                setRaFacilityId(null)
                setRecLaunchDates({})
                setSourceFallbackUrl(`https://www.recreation.gov/camping/campgrounds/${nextFacilityId}`)
                setRecFacilityId(nextFacilityId)
              }}
            />
          ) : recFacilityId ? (
            <RecreationGovModalView
              key={recFacilityId}
              facilityId={recFacilityId}
              initialCheckIn={recLaunchDates.checkIn}
              initialCheckOut={recLaunchDates.checkOut}
              initialGuests={recLaunchDates.guests}
              sourceUrl={sourceFallbackUrl}
              onClose={closeModal}
              onSwitchToDirectPark={(nextPark, nextCategory) => {
                setRecFacilityId(null)
                handleSelectParkOrCategory(nextPark, nextCategory)
              }}
              onSwitchToRecFacility={(nextFacilityId) => {
                setRecLaunchDates({})
                setSourceFallbackUrl(`https://www.recreation.gov/camping/campgrounds/${nextFacilityId}`)
                setRecFacilityId(nextFacilityId)
              }}
              onSwitchToRaFacility={(nextRaId) => {
                setRecFacilityId(null)
                setRaLaunchDates({})
                setSourceFallbackUrl(BURLINGAME_FACILITY.directOverviewUrl)
                setRaFacilityId(nextRaId)
                void prefetchReserveAmerica()
              }}
            />
          ) : (
            <>
          {/* TOP BAR: Park Switcher + Horizontal Pill Category Tabs + Utility Icons (Account, Help, Cart) */}
          <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 md:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 md:gap-2">
              {/* All-Properties ≡ switcher */}
              <button
                type="button"
                aria-label="Switch park or destination"
                aria-expanded={parkMenuOpen}
                onClick={() => {
                  setParkMenuOpen((v) => !v)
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

              {/* Horizontal category / park tabs */}
              <div
                data-ubm-tabs=""
                role="tablist"
                aria-label="Booking categories and parks"
                className="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 md:gap-1.5"
              >
                {topTabs.map((t) => {
                  const isActive =
                    t.parkId === parkId && (!t.category || t.category === category)
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectParkOrCategory(t.parkId, t.category)}
                      className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[8px] px-2.5 py-2 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] md:gap-1.5 md:px-3.5 md:text-[14px] ${
                        isActive
                          ? 'bg-[#e4e7e5] font-semibold text-[#163822]'
                          : 'bg-transparent font-medium text-[#1c2520] hover:bg-[#f3f5f4] hover:text-[#163822]'
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.hasChevron && (
                        <svg
                          className={`h-3.5 w-3.5 opacity-70 transition-transform ${isActive ? 'text-[#163822]' : ''}`}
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
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right utility icons: Account Lookup, Help, Cart Summary (+ mobile close) */}
            <div className="flex shrink-0 items-center gap-1">
              <a
                href="https://escape.baserves.com/lookup"
                target="_blank"
                rel="noopener noreferrer"
                data-booking-direct="true"
                data-fh-direct="true"
                aria-label="Look up or manage your reservation"
                title="My Reservations / Lookup"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1c2520] transition-colors hover:bg-[#f3f4f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
              >
                <svg className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </a>

              <button
                type="button"
                aria-label="Park phone and check-in hours"
                aria-expanded={helpOpen}
                onClick={() => {
                  setHelpOpen((v) => !v)
                  setParkMenuOpen(false)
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
                aria-label="View selection summary"
                aria-expanded={cartOpen}
                onClick={() => {
                  setCartOpen((v) => !v)
                  setParkMenuOpen(false)
                  setHelpOpen(false)
                }}
                className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822] ${
                  cartOpen ? 'bg-[#e4e7e5] text-[#163822]' : 'hover:bg-[#f3f4f6]'
                }`}
              >
                <svg className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                </svg>
                {totalSelectedCount > 0 && (
                  <span
                    data-ubm-dot=""
                    className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#163822] px-1 text-[10px] font-bold leading-none text-white"
                  >
                    {totalSelectedCount}
                  </span>
                )}
              </button>

              {/* Mobile close button tucked cleanly inside the top bar */}
              <button
                type="button"
                onClick={closeModal}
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
                  All BA Services Destinations
                </p>
                {UNIFIED_PARK_ORDER.map((id) => {
                  const p = UNIFIED_PARKS[id]
                  const active = id === parkId
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectParkOrCategory(id, p.categories[0]?.id)}
                      className={`flex w-full flex-col rounded-[8px] px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'bg-[#eef3f0] text-[#163822]'
                          : 'text-[#1c2520] hover:bg-[#f5f6f5]'
                      }`}
                    >
                      <span className="text-[14px] font-semibold leading-snug">{p.name}</span>
                      <span className="text-[12px] text-[#6b7280]">{p.location}</span>
                    </button>
                  )
                })}
                <div className="my-2 border-t border-[#e5e7eb]" />
                <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  Rhode Island State Parks (ReserveAmerica)
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setParkMenuOpen(false)
                    setRaLaunchDates({})
                    setSourceFallbackUrl(BURLINGAME_FACILITY.directOverviewUrl)
                    setRaFacilityId(BURLINGAME_FACILITY.id)
                    void prefetchReserveAmerica()
                  }}
                  className="flex w-full flex-col rounded-[8px] px-3 py-2 text-left text-[#1c2520] transition-colors hover:bg-[#f5f6f5]"
                >
                  <span className="text-[13.5px] font-semibold leading-snug">{BURLINGAME_FACILITY.name}</span>
                  <span className="text-[11.5px] text-[#6b7280]">{BURLINGAME_FACILITY.location}</span>
                </button>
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
                        setRecLaunchDates({})
                        setSourceFallbackUrl(`https://www.recreation.gov/camping/campgrounds/${fid}`)
                        setRecFacilityId(fid)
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

            {/* ? Help Popover */}
            {helpOpen && (
              <div className="absolute right-4 top-[calc(100%+6px)] z-30 w-[min(320px,calc(100vw-32px))] rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:right-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#163822]">
                  Park Information
                </p>
                <p className="mt-1 text-[15px] font-semibold text-[#1c2520]">{parkMeta.name}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#4b5563]">{parkMeta.hours}</p>
                <div className="mt-3 flex flex-col gap-2 border-t border-[#f3f4f6] pt-3 text-[13.5px]">
                  <a
                    href={parkMeta.phoneHref}
                    className="font-semibold text-[#163822] underline decoration-[#163822]/40 underline-offset-4 hover:decoration-[#163822]"
                  >
                    Call {parkMeta.phone}
                  </a>
                  <Link
                    href={parkMeta.parkPath}
                    onClick={closeModal}
                    className="text-[#374151] underline decoration-[#d1d5db] underline-offset-4 hover:text-[#163822]"
                  >
                    View full park guide
                  </Link>
                </div>
              </div>
            )}

            {/* Selection Summary Popover */}
            {cartOpen && (
              <div className="absolute right-4 top-[calc(100%+6px)] z-30 w-[min(330px,calc(100vw-32px))] rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-[0_18px_45px_rgba(0,0,0,0.16)] md:right-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#163822]">
                  Current Selection
                </p>
                {activeItem ? (
                  <div className="mt-2 space-y-2 text-[13.5px] text-[#374151]">
                    <p className="font-semibold text-[#1c2520]">{activeItem.title}</p>
                    <p className="text-[#6b7280]">{parkMeta.name}</p>
                    {activeItem.selectionMode === 'quantity' ? (
                      <p>
                        Quantity: <strong className="text-[#1c2520]">{Math.max(1, activeQuantity || 1)}</strong>
                      </p>
                    ) : (
                      <p>
                        Party: <strong className="text-[#1c2520]">{guests} {guests === 1 ? 'guest' : 'guests'}</strong>
                      </p>
                    )}
                    {activeItem.engine === 'escape' && (
                      <p>
                        Dates:{' '}
                        <strong className="text-[#1c2520]">
                          {formatReadableDate(checkIn)} – {formatReadableDate(checkOut)}
                        </strong>
                      </p>
                    )}
                    {activeItem.engine === 'fareharbor' && fhSelectedDate && (
                      <p>
                        Date:{' '}
                        <strong className="text-[#1c2520]">
                          {formatReadableDate(fhSelectedDate)}
                          {fhSelectedSlot ? ` · ${fhSelectedSlot.timeLabel}` : ''}
                        </strong>
                      </p>
                    )}
                    {cartPricePreview && (
                      <p className="border-t border-[#f3f4f6] pt-2 text-[15px] font-semibold text-[#163822]">
                        Total: {cartPricePreview}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] text-[#6b7280]">Select a stay, pass, or trip to begin.</p>
                )}
              </div>
            )}
          </div>

          {/* BODY: Step 1 & Step 2 use Whitewater's exact 2-column split; Step 3 fires secure checkout iframe */}
          {step === 3 ? (
            <div className="flex min-h-0 flex-1 flex-col bg-white">
              {/* Compact Step 3 Checkout Header Strip */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] bg-[#f8faf9] px-4 py-3 md:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(2)
                      setIframeLoaded(false)
                    }}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[8px] border border-[#d1d5db] bg-white px-3 text-[13px] font-semibold text-[#1c2520] transition-colors hover:border-[#163822] hover:text-[#163822]"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                    <span>Back to Dates</span>
                  </button>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#163822]">
                      Step 3 · Legal Waiver & Secure Payment
                    </p>
                    <p className="truncate text-[13.5px] font-medium text-[#1c2520]" title={summaryRibbonText}>
                      {summaryRibbonText}
                    </p>
                  </div>
                </div>

                <a
                  href={checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-booking-direct="true"
                  data-fh-direct="true"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[8px] border border-[#163822]/25 bg-white px-3.5 text-[12.5px] font-semibold text-[#163822] transition-colors hover:bg-[#163822] hover:text-white"
                >
                  <span>Open in New Tab</span>
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H18m0 0v4.5M18 6l-7.5 7.5M18 13.5V18a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 016 18v-9A1.5 1.5 0 017.5 7.5H12" />
                  </svg>
                </a>
              </div>

              {/* Secure Checkout Iframe */}
              <div className="relative min-h-0 flex-1 bg-white">
                {!iframeLoaded && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white px-6 text-center"
                  >
                    <div
                      data-ubm-spinner=""
                      aria-hidden="true"
                      className="h-9 w-9 animate-spin rounded-full border-2 border-[#163822]/20 border-t-[#163822]"
                    />
                    <p className="text-[15px] font-semibold text-[#1c2520]">
                      Connecting to secure checkout...
                    </p>
                    <p className="max-w-md text-[13.5px] text-[#6b7280]">
                      {activeItem?.engine === 'fareharbor'
                        ? 'Loading FareHarbor legal waiver and encrypted card checkout.'
                        : 'Loading BA Services Authorize.net checkout with your selected stay.'}
                    </p>
                  </div>
                )}

                <iframe
                  key={checkoutUrl}
                  src={checkoutUrl}
                  title={`${parkMeta.name} secure checkout`}
                  allow="payment"
                  onLoad={() => setIframeLoaded(true)}
                  className="absolute inset-0 block h-full w-full border-0 bg-white"
                />
              </div>
            </div>
          ) : (
            <div
              ref={scrollAreaRef}
              data-ubm-scroll=""
              className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:p-7 lg:grid-cols-12 lg:gap-10 lg:p-8"
            >
              {/* Mobile Step 2 compact summary header so calendar & times appear immediately at top on phone */}
              {step === 2 && (
                <div className="flex items-center gap-3 rounded-[10px] border border-[#e5e7eb] bg-[#f8faf9] p-3 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setUbmLightboxReq({ index: 0, nonce: Date.now() })}
                    aria-label={`Open photo gallery for ${activeItem?.title || parkMeta.name}`}
                    className={`h-12 w-16 shrink-0 cursor-zoom-in overflow-hidden rounded-[8px] border border-[#e5e7eb] ${
                      isPassArt ? 'bg-white p-1' : 'bg-[#eef1ef]'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentPhoto}
                      alt={activeItem?.title || parkMeta.name}
                      className={isPassArt ? 'h-full w-full object-contain' : 'h-full w-full object-cover'}
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[#1c2520]">
                      {activeItem ? activeItem.title : parkMeta.name}
                    </p>
                    <p className="truncate text-[12.5px] font-medium text-[#163822]">
                      {activeItem?.priceLabel || parkMeta.name}
                    </p>
                  </div>
                </div>
              )}

              {/* LEFT COLUMN (~42% — 5 of 12 cols): Interactive slideshow + full-screen lightbox + title + copy */}
              <div className={`${step === 2 ? 'hidden lg:flex' : 'flex'} flex-col lg:col-span-5`}>
                <ModalPhotoSlideshow
                  slides={
                    isPassArt
                      ? [{ src: currentPhoto, caption: activeItem?.title || parkMeta.name }]
                      : mergeGallerySlides(
                          [
                            activePhotos.map((src) => ({ src, caption: activeItem?.title || parkMeta.name })),
                            getParkGalleryByPath(parkMeta.parkPath),
                          ],
                          14,
                        )
                  }
                  title={activeItem?.title || parkMeta.name}
                  aspectClassName="aspect-[16/10] max-h-[210px] lg:max-h-none"
                  roundedClassName="rounded-[12px]"
                  fit={isPassArt ? 'contain' : 'cover'}
                  showThumbnails={!isPassArt}
                  externalLightboxRequest={ubmLightboxReq}
                />

                {/* Offering Title directly below photo */}
                <h2 className="mt-5 text-[19px] font-semibold leading-snug text-[#1c2520] md:text-[20px]">
                  {activeItem ? activeItem.title : parkMeta.name}
                </h2>

                {activeItem && activeItem.badges.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {activeItem.badges.map((badge) => (
                      <span
                        key={badge}
                        className="inline-flex items-center rounded-[6px] bg-[#eef3f0] px-2.5 py-1 text-[11.5px] font-medium text-[#163822]"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                )}

                {/* Concise 2-3 paragraph description */}
                <div className="mt-3 space-y-2 text-[13.5px] leading-[1.58] text-[#4b5563] lg:mt-3.5 lg:text-[14px]">
                  {(activeItem?.descriptionParagraphs ?? [parkMeta.summary]).map((p, idx) => (
                    <p key={idx} className={idx > 0 ? 'hidden lg:block' : undefined}>
                      {p}
                    </p>
                  ))}
                  {activeItem?.cancellationSummary && (
                    <p className="hidden text-[13px] text-[#6b7280] lg:block">{activeItem.cancellationSummary}</p>
                  )}
                </div>

                {/* Underlined helper links matching Whitewater's "Click here for..." pattern */}
                <div className="mt-4 hidden space-y-1.5 text-[13.5px] text-[#374151] lg:block">
                  <p>
                    View{' '}
                    <Link
                      href={parkMeta.parkPath}
                      onClick={closeModal}
                      className="font-medium text-[#163822] underline decoration-[#163822]/55 underline-offset-4 hover:decoration-[#163822]"
                    >
                      park details &amp; policies
                    </Link>{' '}
                    for {parkMeta.name}.
                  </p>
                  <p>
                    Or{' '}
                    <a
                      href={activeItem?.directUrl || parkMeta.directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-booking-direct="true"
                      data-fh-direct="true"
                      className="font-medium text-[#163822] underline decoration-[#163822]/55 underline-offset-4 hover:decoration-[#163822]"
                    >
                      open directly on booking site
                    </a>
                    .
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN (~58% — 7 of 12 cols): Step 1 Option Cards OR Step 2 In-House Calendar */}
              <div className="flex flex-col lg:col-span-7">
                {step === 1 ? (
                  <>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[18px] font-semibold text-[#1c2520]">{step1Heading}</h3>
                      <span className="text-[12.5px] font-medium text-[#6b7280]">
                        Step 1 of 3 · {parkMeta.name}
                      </span>
                    </div>

                    {/* Smart filter chips when a park category has many cabins/sites */}
                    {filterOptions.length > 0 && (
                      <div className="mb-3.5 flex flex-wrap gap-1.5">
                        {filterOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFilterChip(opt.id)}
                            className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                              filterChip === opt.id
                                ? 'border-[#163822] bg-[#163822] text-white'
                                : 'border-[#d1d5db] bg-white text-[#374151] hover:border-[#163822]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Option Rows Stack */}
                    <div
                      data-ubm-scroll=""
                      className="space-y-2.5 overflow-y-auto pr-0.5 lg:max-h-[435px]"
                    >
                      {loadingCatalog ? (
                        <div className="space-y-3">
                          {[0, 1, 2].map((s) => (
                            <div
                              key={s}
                              className="h-[88px] animate-pulse rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9]"
                            />
                          ))}
                        </div>
                      ) : filteredCategoryItems.length === 0 ? (
                        <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f9fafb] p-5 text-[14px] text-[#4b5563]">
                          No offerings matched that filter. Choose another category or{' '}
                          <a
                            href={parkMeta.directUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-booking-direct="true"
                            data-fh-direct="true"
                            className="font-semibold text-[#163822] underline"
                          >
                            view full availability
                          </a>
                          .
                        </div>
                      ) : (
                        filteredCategoryItems.map((item) => {
                          const isSelected = activeItem?.id === item.id
                          const qty = quantities[item.id] ?? 0
                          return (
                            <div
                              key={item.id}
                              data-ubm-card=""
                              onClick={() => {
                                setSelectedItemId(item.id)
                                setPhotoIdx(0)
                                setGuests((g) => Math.min(Math.max(1, g), Math.max(1, item.capacity)))
                                if (item.selectionMode === 'quantity' && qty === 0) {
                                  setQuantities((prev) => ({ ...prev, [item.id]: 1 }))
                                }
                              }}
                              className={`flex cursor-pointer items-center justify-between gap-4 rounded-[12px] border px-5 py-4 transition-colors ${
                                isSelected
                                  ? 'border-[#163822] bg-[#f7faf8] ring-1 ring-[#163822]/15'
                                  : 'border-[#e5e7eb] bg-white'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-[15px] font-medium leading-snug text-[#1c2520]">
                                  {item.title}
                                </p>
                                {item.subtitle && (
                                  <p className="mt-0.5 text-[12.5px] leading-snug text-[#6b7280]">
                                    {item.subtitle}
                                  </p>
                                )}
                                <p className="mt-1.5 text-[15px] font-semibold text-[#163822]">
                                  {item.priceLabel}
                                </p>
                              </div>

                              {/* Right Control: Whitewater pill [ - 0 + ] stepper OR Select / Guest stepper */}
                              {item.selectionMode === 'quantity' ? (
                                <div
                                  data-ubm-stepper=""
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex h-[38px] shrink-0 items-center overflow-hidden rounded-full border border-[#d1d5db] bg-white"
                                >
                                  <button
                                    type="button"
                                    aria-label={`Decrease quantity for ${item.title}`}
                                    disabled={qty <= 0}
                                    onClick={() => handleAdjustQuantity(item, -1)}
                                    className="inline-flex h-[38px] w-[38px] items-center justify-center text-[17px] font-medium text-[#1c2520] transition-colors hover:bg-[#f3f4f6] disabled:opacity-35"
                                  >
                                    −
                                  </button>
                                  <span className="min-w-[28px] text-center text-[14px] font-semibold tabular-nums text-[#1c2520]">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Increase quantity for ${item.title}`}
                                    disabled={qty >= (item.capacity || 20)}
                                    onClick={() => handleAdjustQuantity(item, 1)}
                                    className="inline-flex h-[38px] w-[38px] items-center justify-center text-[17px] font-medium text-[#1c2520] transition-colors hover:bg-[#f3f4f6] disabled:opacity-35"
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex shrink-0 items-center gap-2"
                                >
                                  {isSelected && (
                                    <div
                                      data-ubm-stepper=""
                                      aria-label="Guest count"
                                      className="hidden h-[38px] items-center overflow-hidden rounded-full border border-[#d1d5db] bg-white sm:inline-flex"
                                    >
                                      <button
                                        type="button"
                                        aria-label="Decrease guests"
                                        disabled={guests <= 1}
                                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                                        className="inline-flex h-[38px] w-[34px] items-center justify-center text-[16px] text-[#1c2520] hover:bg-[#f3f4f6] disabled:opacity-35"
                                      >
                                        −
                                      </button>
                                      <span className="min-w-[54px] px-1 text-center text-[12.5px] font-semibold tabular-nums text-[#1c2520]">
                                        {guests} {guests === 1 ? 'guest' : 'guests'}
                                      </span>
                                      <button
                                        type="button"
                                        aria-label="Increase guests"
                                        disabled={guests >= Math.max(1, item.capacity)}
                                        onClick={() => setGuests((g) => Math.min(Math.max(1, item.capacity), g + 1))}
                                        className="inline-flex h-[38px] w-[34px] items-center justify-center text-[16px] text-[#1c2520] hover:bg-[#f3f4f6] disabled:opacity-35"
                                      >
                                        +
                                      </button>
                                    </div>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedItemId(item.id)
                                      setPhotoIdx(0)
                                      setGuests((g) => Math.min(Math.max(1, g), Math.max(1, item.capacity)))
                                    }}
                                    className={`inline-flex h-[38px] items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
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
                              )}
                            </div>
                          )
                        })
                      )}
                    </div>

                    {/* Whitewater-style bottom-right Back / Next action bar */}
                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#f3f4f6] pt-5">
                      <button
                        type="button"
                        data-ubm-back=""
                        onClick={closeModal}
                        className="inline-flex h-[44px] items-center justify-center rounded-[8px] border border-[#1c2520] bg-white px-6 text-[14px] font-semibold text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        data-ubm-next=""
                        disabled={!canAdvanceStep1}
                        onClick={() => {
                          if (activeItem?.selectionMode === 'quantity' && (quantities[activeItem.id] ?? 0) === 0) {
                            const firstNonZero = categoryItems.find((it) => (quantities[it.id] ?? 0) > 0)
                            if (firstNonZero) {
                              setSelectedItemId(firstNonZero.id)
                              setPhotoIdx(0)
                            }
                          }
                          setStep(2)
                        }}
                        className="inline-flex h-[44px] items-center justify-center rounded-[8px] bg-[#163822] px-10 text-[14px] font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Next
                      </button>
                    </div>
                  </>
                ) : (
                  /* STEP 2: 100% In-House Live Availability Calendar, Dates & Time Slots */
                  <>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[18px] font-semibold text-[#1c2520]">
                        {activeItem?.engine === 'escape-pass'
                          ? 'Choose Your 2027 Season Pass Details'
                          : activeItem?.engine === 'fareharbor'
                          ? 'Choose Your Date & Time'
                          : 'Choose Your Stay Dates'}
                      </h3>
                      <span className="text-[12.5px] font-medium text-[#6b7280]">
                        Step 2 of 3 · {activeItem?.title}
                      </span>
                    </div>

                    {/* A. FAREHARBOR LIVE CALENDAR & TIME SLOTS */}
                    {activeItem?.engine === 'fareharbor' && (
                      <div className="space-y-3">
                        {fhLoadingAvail ? (
                          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9] p-6 text-center">
                            <div
                              data-ubm-spinner=""
                              className="h-8 w-8 animate-spin rounded-full border-2 border-[#163822]/20 border-t-[#163822]"
                            />
                            <p className="text-[14px] font-medium text-[#1c2520]">
                              Checking live FareHarbor availability...
                            </p>
                          </div>
                        ) : fhNextDate === null ? (
                          <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9] p-6">
                            <p className="text-[15px] font-semibold text-[#1c2520]">
                              Seasonal Booking Window
                            </p>
                            <p className="mt-2 text-[14px] leading-relaxed text-[#4b5563]">
                              {activeItem.title} does not have single-slot dates posted online for the current off-season window yet. Continue to open the live FareHarbor calendar for this offering, or call{' '}
                              <a
                                href={parkMeta.phoneHref}
                                className="font-semibold text-[#163822] underline underline-offset-4"
                              >
                                {parkMeta.phone}
                              </a>{' '}
                              for 2027 dates.
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-3.5">
                              {/* Month header */}
                              <div className="mb-2 flex items-center justify-between">
                                <button
                                  type="button"
                                  aria-label="Previous month"
                                  onClick={() => handleFhMonthShift(-1)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[#1c2520] hover:border-[#163822] hover:text-[#163822]"
                                >
                                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                  </svg>
                                </button>
                                <p className="text-[15px] font-semibold text-[#1c2520]">
                                  {MONTH_NAMES[fhMonth - 1]} {fhYear}
                                </p>
                                <button
                                  type="button"
                                  aria-label="Next month"
                                  onClick={() => handleFhMonthShift(1)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[#1c2520] hover:border-[#163822] hover:text-[#163822]"
                                >
                                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                  </svg>
                                </button>
                              </div>

                              {/* Weekday headers */}
                              <div className="mb-1.5 grid grid-cols-7 text-center text-[11.5px] font-semibold uppercase tracking-wide text-[#6b7280]">
                                {WEEKDAYS.map((w) => (
                                  <span key={w} className="py-1">
                                    {w}
                                  </span>
                                ))}
                              </div>

                              {/* Calendar day grid */}
                              <div className="grid grid-cols-7 gap-1">
                                {fhDays.map((day) => {
                                  const selected = fhSelectedDate === day.date
                                  const enabled = day.inMonth && day.isBookable
                                  return (
                                    <button
                                      key={day.date}
                                      type="button"
                                      disabled={!enabled}
                                      onClick={() => {
                                        if (!enabled || !activeItem.shortname || !activeItem.itemPk) return
                                        setFhSelectedDate(day.date)
                                        void loadFareHarborSlots(activeItem.shortname, activeItem.itemPk, day.date)
                                      }}
                                      className={`flex h-8 items-center justify-center rounded-[8px] text-[13px] font-medium tabular-nums transition-colors ${
                                        !day.inMonth
                                          ? 'text-transparent pointer-events-none'
                                          : selected
                                          ? 'bg-[#163822] font-semibold text-white shadow-sm'
                                          : enabled
                                          ? 'bg-[#eef5f0] font-semibold text-[#163822] hover:bg-[#163822] hover:text-white'
                                          : 'text-[#c0c5c2] cursor-not-allowed'
                                      }`}
                                    >
                                      {day.dayNumber}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>

                            {/* Live Departure / Time Slots */}
                            <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9] p-3.5">
                              <p className="text-[13.5px] font-semibold text-[#1c2520]">
                                {fhSelectedDate
                                  ? `Available Departures — ${formatReadableDate(fhSelectedDate)}`
                                  : 'Select a highlighted date above'}
                              </p>
                              {fhLoadingSlots ? (
                                <p className="mt-2.5 text-[13px] text-[#6b7280]">Loading live times...</p>
                              ) : fhSlots.length === 0 ? (
                                <p className="mt-2 text-[13px] text-[#6b7280]">
                                  Select any highlighted green date on the calendar to see available times.
                                </p>
                              ) : (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {fhSlots.map((slot) => {
                                    const active = fhSelectedSlot?.id === slot.id
                                    return (
                                      <button
                                        key={slot.id}
                                        type="button"
                                        onClick={() => setFhSelectedSlot(slot)}
                                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-[8px] border px-4 py-2 text-[14px] font-semibold transition-colors ${
                                          active
                                            ? 'border-[#163822] bg-[#163822] text-white'
                                            : 'border-[#d1d5db] bg-white text-[#1c2520] hover:border-[#163822] hover:text-[#163822]'
                                        }`}
                                      >
                                        <span>{slot.timeLabel}</span>
                                        {typeof slot.remainingCapacity === 'number' && slot.remainingCapacity > 0 && (
                                          <span className={`text-[11.5px] font-normal ${active ? 'text-white/80' : 'text-[#6b7280]'}`}>
                                            {slot.remainingCapacity} left
                                          </span>
                                        )}
                                      </button>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* B. ESCAPE.BASERVES.COM LODGING DATES, CALENDAR & LIVE QUOTE */}
                    {activeItem?.engine === 'escape' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                            <label htmlFor="ubm-escape-checkin" className="cursor-pointer">
                              Check-in (2027)
                            </label>
                            <CalendarDateField
                              id="ubm-escape-checkin"
                              ariaLabel="Check-in date"
                              min="2027-01-01"
                              value={checkIn}
                              rangeStart={checkIn}
                              rangeEnd={checkOut > checkIn ? checkOut : undefined}
                              onChange={(v) => {
                                if (!v) return
                                setCheckIn(v)
                                const parts = v.split('-').map(Number)
                                if (parts.length === 3) {
                                  setEscapeViewYear(parts[0])
                                  setEscapeViewMonth(parts[1])
                                }
                                if (checkOut <= v) setCheckOut(addDaysIso(v, 2))
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                            <label htmlFor="ubm-escape-checkout" className="cursor-pointer">
                              Check-out (2027)
                            </label>
                            <CalendarDateField
                              id="ubm-escape-checkout"
                              ariaLabel="Check-out date"
                              min={addDaysIso(checkIn, 1)}
                              value={checkOut}
                              rangeStart={checkIn}
                              rangeEnd={checkOut > checkIn ? checkOut : undefined}
                              isRangeEnd
                              onChange={(v) => {
                                if (v) setCheckOut(v)
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-1 text-[12.5px] font-semibold text-[#374151]">
                            <span>Guests (max {activeItem.capacity})</span>
                            <div
                              data-ubm-stepper=""
                              className="inline-flex h-11 items-center justify-between overflow-hidden rounded-full border border-[#d1d5db] bg-white px-1"
                            >
                              <button
                                type="button"
                                aria-label="Decrease guests"
                                disabled={guests <= 1}
                                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[17px] text-[#1c2520] hover:bg-[#f3f4f6] disabled:opacity-35"
                              >
                                −
                              </button>
                              <span className="text-[14px] font-semibold tabular-nums text-[#1c2520]">
                                {guests}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase guests"
                                disabled={guests >= activeItem.capacity}
                                onClick={() => setGuests((g) => Math.min(activeItem.capacity, g + 1))}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[17px] text-[#1c2520] hover:bg-[#f3f4f6] disabled:opacity-35"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Interactive 2027 Calendar Picker */}
                        <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-3.5">
                          <div className="mb-2 flex items-center justify-between">
                            <button
                              type="button"
                              aria-label="Previous month"
                              onClick={() => handleEscapeMonthShift(-1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[#1c2520] hover:border-[#163822]"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                              </svg>
                            </button>
                            <p className="text-[14.5px] font-semibold text-[#1c2520]">
                              {MONTH_NAMES[escapeViewMonth - 1]} {escapeViewYear}
                            </p>
                            <button
                              type="button"
                              aria-label="Next month"
                              onClick={() => handleEscapeMonthShift(1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[#1c2520] hover:border-[#163822]"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                              </svg>
                            </button>
                          </div>

                          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">
                            {WEEKDAYS.map((w) => (
                              <span key={w} className="py-1">
                                {w}
                              </span>
                            ))}
                          </div>
                          <div className="grid grid-cols-7 gap-1">
                            {escapeMonthCells.map((cell) => {
                              const isEndpoint = cell.date === checkIn || cell.date === checkOut
                              const inRange = cell.date > checkIn && cell.date < checkOut
                              const isBlocked = !escapeMonthAllBlocked && blockedDates.has(cell.date)
                              return (
                                <button
                                  key={cell.date}
                                  type="button"
                                  disabled={!cell.inMonth || isBlocked}
                                  onClick={() => handleEscapeDayClick(cell.date)}
                                  className={`flex h-8 items-center justify-center rounded-[8px] text-[13px] font-medium tabular-nums transition-colors ${
                                    !cell.inMonth
                                      ? 'text-transparent pointer-events-none'
                                      : isEndpoint
                                      ? 'bg-[#163822] font-semibold text-white'
                                      : inRange
                                      ? 'bg-[#e3ede6] font-semibold text-[#163822]'
                                      : isBlocked
                                      ? 'text-[#c0c5c2] line-through cursor-not-allowed'
                                      : 'text-[#1c2520] hover:bg-[#eef5f0]'
                                  }`}
                                >
                                  {cell.dayNumber}
                                </button>
                              )
                            })}
                          </div>
                          {escapeMonthAllBlocked && (
                            <p className="mt-2.5 text-[12px] text-[#6b7280]">
                              Live 2027 seasonal dates are verified on the next checkout step. Questions? Call{' '}
                              <a href={parkMeta.phoneHref} className="font-semibold text-[#163822] underline">
                                {parkMeta.phone}
                              </a>
                              .
                            </p>
                          )}
                        </div>

                        {/* Live Price Breakdown Card */}
                        <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9] p-3.5">
                          <div className="flex items-center justify-between text-[13.5px] text-[#374151]">
                            <span>
                              {activeItem.title} ({nightsBetweenIso(checkIn, checkOut)}{' '}
                              {nightsBetweenIso(checkIn, checkOut) === 1 ? 'night' : 'nights'})
                            </span>
                            <span className="font-semibold text-[#1c2520]">
                              {loadingQuote
                                ? 'Calculating...'
                                : quote
                                ? formatMoney(quote.basePrice)
                                : formatMoney((activeItem.price ?? 0) * nightsBetweenIso(checkIn, checkOut))}
                            </span>
                          </div>
                          {quote && !quote.isEstimate && (
                            <div className="mt-1.5 space-y-1 text-[13px] text-[#6b7280]">
                              {quote.cleaningFee > 0 && (
                                <div className="flex justify-between">
                                  <span>Cleaning fee</span>
                                  <span>{formatMoney(quote.cleaningFee)}</span>
                                </div>
                              )}
                              {quote.platformFee > 0 && (
                                <div className="flex justify-between">
                                  <span>Processing fee</span>
                                  <span>{formatMoney(quote.platformFee)}</span>
                                </div>
                              )}
                              {quote.taxAmount > 0 && (
                                <div className="flex justify-between">
                                  <span>Estimated taxes</span>
                                  <span>{formatMoney(quote.taxAmount)}</span>
                                </div>
                              )}
                            </div>
                          )}
                          <div className="mt-2.5 flex items-center justify-between border-t border-[#e5e7eb] pt-2.5 text-[15px] font-semibold text-[#163822]">
                            <span>{quote && !quote.isEstimate ? 'Estimated Total' : 'Estimated Subtotal'}</span>
                            <span>
                              {quote
                                ? formatMoney(quote.total)
                                : formatMoney((activeItem.price ?? 0) * nightsBetweenIso(checkIn, checkOut))}
                            </span>
                          </div>
                          {quote?.depositAmount ? (
                            <p className="mt-1 text-right text-[12px] text-[#6b7280]">
                              Deposit due at checkout: {formatMoney(quote.depositAmount)}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {/* C. 2027 DAY-USE PASSES DATE & SUBTOTAL */}
                    {activeItem?.engine === 'escape-pass' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-[#e5e7eb] bg-white p-5 sm:grid-cols-2">
                          <div className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#374151]">
                            <label htmlFor="ubm-pass-date" className="cursor-pointer">
                              2027 Season Start Date
                            </label>
                            <CalendarDateField
                              id="ubm-pass-date"
                              ariaLabel="2027 Season Start Date"
                              min="2027-01-01"
                              max="2027-12-31"
                              value={passDate}
                              onChange={(v) => {
                                if (v) setPassDate(v)
                              }}
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#374151]">
                            <span>Number of Passes</span>
                            <div
                              data-ubm-stepper=""
                              className="inline-flex h-11 items-center justify-between overflow-hidden rounded-full border border-[#d1d5db] bg-white px-1"
                            >
                              <button
                                type="button"
                                aria-label="Decrease passes"
                                disabled={Math.max(1, activeQuantity || 1) <= 1}
                                onClick={() => handleAdjustQuantity(activeItem, -1)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[17px] text-[#1c2520] hover:bg-[#f3f4f6] disabled:opacity-35"
                              >
                                −
                              </button>
                              <span className="text-[14px] font-semibold tabular-nums text-[#1c2520]">
                                {Math.max(1, activeQuantity || 1)}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase passes"
                                onClick={() => handleAdjustQuantity(activeItem, 1)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[17px] text-[#1c2520] hover:bg-[#f3f4f6]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-[12px] border border-[#e5e7eb] bg-[#f8faf9] p-5">
                          <div className="flex items-center justify-between text-[14.5px] text-[#374151]">
                            <span>
                              {activeItem.title} × {Math.max(1, activeQuantity || 1)}
                            </span>
                            <span className="text-[16px] font-semibold text-[#163822]">
                              {formatMoney((activeItem.price ?? 65) * Math.max(1, activeQuantity || 1))}
                            </span>
                          </div>
                          <p className="mt-2 text-[13px] leading-relaxed text-[#6b7280]">
                            Your vehicle license plate number, state, and secure card payment are completed on the next step with instant emailed confirmation.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Step 2 Bottom-Right Back / Next — Continue to Payment */}
                    <div className="mt-4 flex items-center justify-end gap-3 border-t border-[#f3f4f6] pt-4">
                      <button
                        type="button"
                        data-ubm-back=""
                        onClick={() => setStep(1)}
                        className="inline-flex h-[44px] items-center justify-center rounded-[8px] border border-[#1c2520] bg-white px-6 text-[14px] font-semibold text-[#1c2520] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#163822]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        data-ubm-next=""
                        disabled={!canAdvanceStep2}
                        onClick={() => {
                          setIframeLoaded(false)
                          setStep(3)
                        }}
                        className="inline-flex h-[44px] items-center justify-center rounded-[8px] bg-[#163822] px-8 text-[14px] font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163822] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Next — Continue to Payment
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
