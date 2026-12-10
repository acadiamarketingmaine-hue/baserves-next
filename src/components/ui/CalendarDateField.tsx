'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export interface CalendarDateFieldProps {
  id?: string
  name?: string
  /** ISO YYYY-MM-DD or empty string */
  value: string
  onChange: (iso: string) => void
  /** Earliest selectable ISO YYYY-MM-DD */
  min?: string
  /** Latest selectable ISO YYYY-MM-DD */
  max?: string
  /** Optional stay check-in ISO date for visual range highlighting */
  rangeStart?: string
  /** Optional stay check-out ISO date for visual range highlighting */
  rangeEnd?: string
  /** Whether this field represents the end of a range (enables hover preview from rangeStart) */
  isRangeEnd?: boolean
  placeholder?: string
  invalid?: boolean
  required?: boolean
  allowClear?: boolean
  /** Shows month + year select dropdowns in header (helpful for Date of Birth) */
  yearDropdown?: boolean
  yearMin?: number
  yearMax?: number
  ariaLabel?: string
  ariaDescribedBy?: string
  /** Optional custom data-* attribute key for E2E/DOM selectors (e.g. 'data-recgov-checkin') */
  dataAttr?: string
  className?: string
  /** Optional compact styling variant for tighter inline cards */
  compact?: boolean
  /** 'slash' renders the trigger as MM/DD/YYYY. Default keeps the long weekday format. */
  displayFormat?: 'default' | 'slash'
  /** 'yosemite' renders a flat sharp white rectangle trigger with a gold calendar icon. */
  triggerVariant?: 'default' | 'yosemite'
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
] as const

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

function parseIso(iso: string | undefined): { y: number; m: number; d: number } | null {
  if (!iso) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim())
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null
  return { y, m: mo, d }
}

function toIso(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function todayLocalIso(): string {
  const n = new Date()
  return toIso(n.getFullYear(), n.getMonth() + 1, n.getDate())
}

function formatTriggerDate(iso: string): string {
  const p = parseIso(iso)
  if (!p) return ''
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d, 12, 0, 0))
  const dow = SHORT_DAYS[dt.getUTCDay()]
  const mon = SHORT_MONTHS[p.m - 1]
  return `${dow}, ${mon} ${p.d}, ${p.y}`
}

function formatSlashDate(iso: string): string {
  const p = parseIso(iso)
  if (!p) return ''
  return `${String(p.m).padStart(2, '0')}/${String(p.d).padStart(2, '0')}/${String(p.y).padStart(4, '0')}`
}

function formatShortDate(iso: string): string {
  const p = parseIso(iso)
  if (!p) return ''
  return `${SHORT_MONTHS[p.m - 1]} ${p.d}, ${p.y}`
}

function buildCalendarCells(year: number, month: number): Array<{ iso: string | null; day: number | null }> {
  const firstDow = new Date(Date.UTC(year, month - 1, 1, 12, 0, 0)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month, 0, 12, 0, 0)).getUTCDate()
  const cells: Array<{ iso: string | null; day: number | null }> = []
  for (let i = 0; i < firstDow; i++) {
    cells.push({ iso: null, day: null })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ iso: toIso(year, month, d), day: d })
  }
  while (cells.length % 7 !== 0) {
    cells.push({ iso: null, day: null })
  }
  return cells
}

export default function CalendarDateField({
  id,
  name,
  value,
  onChange,
  min,
  max,
  rangeStart,
  rangeEnd,
  isRangeEnd = false,
  placeholder = 'Select date',
  invalid = false,
  required = false,
  allowClear = false,
  yearDropdown = false,
  yearMin = 1935,
  yearMax = new Date().getFullYear() + 3,
  ariaLabel,
  ariaDescribedBy,
  dataAttr,
  className = '',
  compact = false,
  displayFormat = 'default',
  triggerVariant = 'default',
}: CalendarDateFieldProps) {
  const autoId = useId()
  const fieldId = id || autoId
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const [open, setOpen] = useState(false)
  const [hoveredIso, setHoveredIso] = useState<string | null>(null)
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null)

  const initialAnchor = useMemo(() => {
    const parsed = parseIso(value) || parseIso(rangeStart) || parseIso(min) || parseIso(todayLocalIso())
    if (parsed) return { y: parsed.y, m: parsed.m }
    return { y: 2027, m: 6 }
  }, [value, rangeStart, min])

  const [viewYear, setViewYear] = useState(initialAnchor.y)
  const [viewMonth, setViewMonth] = useState(initialAnchor.m)

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const popWidth = Math.min(324, vw - 24)
    const estimatedHeight = 368

    let left = rect.left
    if (left + popWidth > vw - 12) {
      left = Math.max(12, rect.right - popWidth)
    }
    if (left < 12) left = 12

    const spaceBelow = vh - rect.bottom - 10
    const spaceAbove = rect.top - 10
    let top = rect.bottom + 6
    if (spaceBelow < estimatedHeight && spaceAbove > spaceBelow) {
      top = Math.max(12, rect.top - estimatedHeight - 6)
    } else if (top + estimatedHeight > vh - 12) {
      top = Math.max(12, vh - estimatedHeight - 12)
    }

    setPos({ top, left, width: popWidth })
  }, [])

  const openPopover = useCallback(() => {
    const target = parseIso(value) || parseIso(rangeStart) || parseIso(min) || parseIso(todayLocalIso())
    if (target) {
      setViewYear(target.y)
      setViewMonth(target.m)
    }
    setHoveredIso(null)
    updatePosition()
    setOpen(true)
  }, [value, rangeStart, min, updatePosition])

  const toggleOpen = useCallback(() => {
    if (open) {
      setOpen(false)
    } else {
      openPopover()
    }
  }, [open, openPopover])

  useEffect(() => {
    if (!open) return
    updatePosition()
    const onResize = () => updatePosition()
    const onScroll = (e: Event) => {
      const target = e.target as Node | null
      if (target && popoverRef.current?.contains(target)) return
      updatePosition()
    }
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (triggerRef.current?.contains(target)) return
      if (popoverRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, true)
    document.addEventListener('mousedown', onPointerDown, true)
    document.addEventListener('touchstart', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll, true)
      document.removeEventListener('mousedown', onPointerDown, true)
      document.removeEventListener('touchstart', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [open, updatePosition])

  const minParsed = parseIso(min)
  const maxParsed = parseIso(max)

  const canGoPrev = useMemo(() => {
    if (!minParsed) return viewYear > yearMin || viewMonth > 1
    return viewYear > minParsed.y || (viewYear === minParsed.y && viewMonth > minParsed.m)
  }, [minParsed, viewYear, viewMonth, yearMin])

  const canGoNext = useMemo(() => {
    if (!maxParsed) return viewYear < yearMax || viewMonth < 12
    return viewYear < maxParsed.y || (viewYear === maxParsed.y && viewMonth < maxParsed.m)
  }, [maxParsed, viewYear, viewMonth, yearMax])

  const goPrevMonth = () => {
    if (!canGoPrev) return
    if (viewMonth === 1) {
      setViewYear((y) => y - 1)
      setViewMonth(12)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goNextMonth = () => {
    if (!canGoNext) return
    if (viewMonth === 12) {
      setViewYear((y) => y + 1)
      setViewMonth(1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const cells = useMemo(() => buildCalendarCells(viewYear, viewMonth), [viewYear, viewMonth])
  const todayIso = useMemo(() => todayLocalIso(), [])

  const years = useMemo(() => {
    if (!yearDropdown) return []
    const lo = minParsed ? Math.max(yearMin, minParsed.y) : yearMin
    const hi = maxParsed ? Math.min(yearMax, maxParsed.y) : yearMax
    const arr: number[] = []
    for (let y = hi; y >= lo; y--) arr.push(y)
    return arr
  }, [yearDropdown, yearMin, yearMax, minParsed, maxParsed])

  const handleSelectDay = (iso: string) => {
    onChange(iso)
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  const effectiveRangeEnd =
    isRangeEnd && rangeStart && hoveredIso && hoveredIso > rangeStart ? hoveredIso : rangeEnd

  const extraDataProps = dataAttr ? { [dataAttr]: value } : {}

  const displayLabel = value
    ? displayFormat === 'slash'
      ? formatSlashDate(value)
      : formatTriggerDate(value)
    : placeholder
  const isYosemite = triggerVariant === 'yosemite'

  return (
    <div className="relative w-full">
      {name && <input type="hidden" name={name} value={value} required={required} />}
      <button
        ref={triggerRef}
        id={fieldId}
        type="button"
        data-ba-cal-trigger=""
        data-ba-cal-open={open ? 'true' : 'false'}
        data-ba-cal-value={value}
        {...extraDataProps}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={ariaDescribedBy}
        onClick={toggleOpen}
        className={
          isYosemite
            ? `flex h-[48px] w-full cursor-pointer items-center justify-between gap-2 rounded-[2px] border border-white bg-white px-3.5 text-left text-[16px] font-bold tracking-[0.02em] tabular-nums transition-colors hover:bg-[#fafbfa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a227] sm:text-[13.5px] lg:h-[50px] ${
                invalid ? 'outline outline-2 outline-[#b91c1c]' : ''
              } ${value ? 'text-[#1a1f1c]' : 'text-[#6b7280]'} ${className}`
            : `flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] border bg-white text-left font-medium transition-colors outline-none focus:outline-none focus-visible:outline-none ${
                compact ? 'min-h-[42px] px-3 py-1.5 text-[14.5px]' : 'min-h-[44px] px-3.5 py-2 text-[15px]'
              } ${
                invalid
                  ? 'border-[#b91c1c] ring-2 ring-[#b91c1c]/15'
                  : open
                    ? 'border-[#163822] ring-2 ring-[#163822]/18'
                    : 'border-[#d1d5db] hover:border-[#163822]/65 focus-visible:border-[#163822] focus-visible:ring-2 focus-visible:ring-[#163822]/18'
              } ${value ? 'text-[#1c2520]' : 'text-[#6b7280]'} ${className}`
        }
      >
        <span className="truncate tabular-nums">{displayLabel}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={isYosemite ? 1.9 : 1.65}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
            isYosemite ? 'text-[#c9a227]' : open ? 'text-[#163822]' : 'text-[#4b564f]'
          }`}
        >
          <rect x="2.75" y="4.25" width="14.5" height="13" rx="2" />
          <path d="M6.25 2.5v3.25M13.75 2.5v3.25M2.75 8.5h14.5" />
          <circle cx="7" cy="12" r="0.85" fill="currentColor" stroke="none" />
          <circle cx="10" cy="12" r="0.85" fill="currentColor" stroke="none" />
          <circle cx="13" cy="12" r="0.85" fill="currentColor" stroke="none" />
        </svg>
      </button>

      {open &&
        pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-modal="false"
            aria-label={ariaLabel || 'Choose date'}
            data-ba-cal-popover=""
            style={{
              position: 'fixed',
              top: `${pos.top}px`,
              left: `${pos.left}px`,
              width: `${pos.width}px`,
              zIndex: 10060,
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="overflow-hidden rounded-[10px] border border-[#163822]/22 bg-white shadow-[0_24px_60px_rgba(8,22,13,0.28)]"
          >
            {/* Header band */}
            <div className="ba-dark-topo flex items-center justify-between gap-2 border-b-[2px] border-[#c9a227] bg-[#163822] px-3.5 py-3 text-white">
              <button
                type="button"
                onClick={goPrevMonth}
                disabled={!canGoPrev}
                aria-label="Previous month"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 5L7.5 10l5 5" />
                </svg>
              </button>

              {yearDropdown ? (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Select month"
                    value={viewMonth}
                    onChange={(e) => setViewMonth(Number(e.target.value))}
                    className="h-8 rounded-[5px] border border-white/25 bg-[#102919] px-2 text-[13px] font-bold text-white outline-none focus:border-[#c9a227]"
                  >
                    {MONTH_NAMES.map((mn, idx) => (
                      <option key={mn} value={idx + 1}>
                        {mn.slice(0, 3)}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Select year"
                    value={viewYear}
                    onChange={(e) => setViewYear(Number(e.target.value))}
                    className="h-8 rounded-[5px] border border-white/25 bg-[#102919] px-2 text-[13px] font-bold tabular-nums text-white outline-none focus:border-[#c9a227]"
                  >
                    {years.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="ba-poster-display select-none text-[14.5px] font-extrabold uppercase tracking-[0.06em] text-white">
                  {MONTH_NAMES[viewMonth - 1]} {viewYear}
                </p>
              )}

              <button
                type="button"
                onClick={goNextMonth}
                disabled={!canGoNext}
                aria-label="Next month"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 5l5 5-5 5" />
                </svg>
              </button>
            </div>

            {/* Weekday row */}
            <div className="grid grid-cols-7 px-3 pb-1 pt-3 text-center">
              {WEEKDAYS.map((wd) => (
                <span
                  key={wd}
                  className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4b564f]"
                >
                  {wd}
                </span>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1 px-3 pb-3 pt-1">
              {cells.map((cell, idx) => {
                if (!cell.iso || cell.day === null) {
                  return <span key={`empty-${idx}`} aria-hidden="true" className="h-9" />
                }
                const iso = cell.iso
                const disabled = (!!min && iso < min) || (!!max && iso > max)
                const isSelected = value === iso
                const isStart = !!rangeStart && iso === rangeStart
                const isEnd = !!effectiveRangeEnd && iso === effectiveRangeEnd
                const inRange =
                  !!rangeStart &&
                  !!effectiveRangeEnd &&
                  rangeStart < effectiveRangeEnd &&
                  iso > rangeStart &&
                  iso < effectiveRangeEnd
                const isToday = iso === todayIso

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    data-ba-cal-day={iso}
                    aria-pressed={isSelected}
                    onMouseEnter={() => {
                      if (!disabled) setHoveredIso(iso)
                    }}
                    onMouseLeave={() => setHoveredIso(null)}
                    onClick={() => {
                      if (!disabled) handleSelectDay(iso)
                    }}
                    className={`flex h-9 w-full items-center justify-center text-[13.5px] tabular-nums transition-colors ${
                      disabled
                        ? 'cursor-not-allowed rounded-[6px] text-[#c5ccc7] opacity-55'
                        : isSelected || isStart || isEnd
                          ? 'rounded-[6px] bg-[#163822] font-bold text-white shadow-sm'
                          : inRange
                            ? 'rounded-[4px] bg-[#e8f2ec] font-semibold text-[#163822] hover:bg-[#d7e8dd]'
                            : isToday
                              ? 'rounded-[6px] font-bold text-[#163822] ring-1 ring-inset ring-[#c9a227] hover:bg-[#eef5f0]'
                              : 'rounded-[6px] font-medium text-[#1c2520] hover:bg-[#eef5f0] hover:text-[#163822]'
                    }`}
                  >
                    {cell.day}
                  </button>
                )
              })}
            </div>

            {/* Footer bar */}
            <div className="flex items-center justify-between gap-2 border-t border-[#e5eae7] bg-[#f8faf9] px-3.5 py-2.5 text-[12px]">
              <div className="min-w-0 truncate text-[#4b564f]">
                {rangeStart && rangeEnd && rangeEnd > rangeStart ? (
                  <span className="font-semibold text-[#163822]">
                    {formatShortDate(rangeStart)} &ndash; {formatShortDate(rangeEnd)}
                  </span>
                ) : value ? (
                  <span className="font-semibold text-[#163822]">{formatShortDate(value)}</span>
                ) : (
                  <span>Choose a date</span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {allowClear && value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('')
                      setOpen(false)
                    }}
                    className="rounded-[4px] px-2 py-1 text-[11.5px] font-bold uppercase tracking-[0.07em] text-[#5a625b] hover:bg-[#e5eae7] hover:text-[#1c2520]"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-[4px] px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#163822] hover:bg-[#e8f2ec]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
