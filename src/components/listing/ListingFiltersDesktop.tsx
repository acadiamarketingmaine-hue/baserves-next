'use client'

/**
 * Desktop Filters popover matching NationalExplorerMap.tsx's exact styling.
 */

import type { ReactNode, RefObject } from 'react'
import type { ListingRegionOption } from '@/lib/listing-filter'
import type { FilterGroupSection } from './listing-derived'
import { LISTING_PRIMARY_BTN } from './listing-ui'

export interface DesktopFiltersProps {
  panelRef: RefObject<HTMLDivElement>
  onClose: () => void
  onClearAll: () => void
  showLabel: string
  groups: readonly FilterGroupSection[]
  selectedFeatures: readonly string[]
  featureCounts: Record<string, number>
  onToggleFeature: (id: string) => void
  selectedState: string
  regionOptions: ReadonlyArray<ListingRegionOption & { count: number }>
  onSelectState: (stateKey: string) => void
  extraSections?: ReactNode
}

function CheckMark() {
  return (
    <svg className="h-3 w-3 text-white" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  )
}

export default function ListingFiltersDesktop({
  panelRef,
  onClose,
  onClearAll,
  showLabel,
  groups,
  selectedFeatures,
  featureCounts,
  onToggleFeature,
  selectedState,
  regionOptions,
  onSelectState,
  extraSections,
}: DesktopFiltersProps) {
  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label="Filters"
      data-ba-listing-popover=""
      className="absolute left-0 top-[calc(100%+8px)] z-[60] w-[560px] max-w-[calc(100vw-32px)] rounded-[4px] border border-[#d6dcd8] bg-white shadow-[0_8px_24px_rgba(16,24,20,0.12)] focus:outline-none"
    >
      <div className="max-h-[min(46vh,380px)] space-y-5 overflow-y-auto overscroll-contain px-5 py-5">
        {groups.map((group, gIdx) => (
          <section
            key={group.id}
            className={gIdx > 0 ? 'border-t border-[#eceeed] pt-4' : ''}
            aria-labelledby={`ba-flt-g-${group.id}`}
          >
            <h3
              id={`ba-flt-g-${group.id}`}
              className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]"
            >
              {group.label}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {group.options.map((opt) => {
                const on = selectedFeatures.includes(opt.id)
                const count = featureCounts[opt.id] ?? 0
                const disabled = !on && count === 0
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => onToggleFeature(opt.id)}
                    className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-[4px] border px-3 py-1.5 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1 ${
                      on
                        ? 'cursor-pointer border-[#163822] bg-[#eef3ef] font-semibold text-[#163822]'
                        : disabled
                          ? 'cursor-not-allowed border-[#eceeed] bg-[#f7f8f7] text-[#6b746f] opacity-55'
                          : 'cursor-pointer border-[#d6dcd8] bg-white text-[#1c2520] hover:border-[#1c2520]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                          on ? 'border-[#163822] bg-[#163822]' : 'border-[#9aa49e] bg-white'
                        }`}
                      >
                        {on ? <CheckMark /> : null}
                      </span>
                      <span className="truncate">{opt.label}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-[13px] text-[#6b746f]">{count}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {regionOptions.length > 0 ? (
          <section className={groups.length > 0 ? 'border-t border-[#eceeed] pt-4' : ''}>
            <h3 className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">
              Region
            </h3>
            <div className="space-y-1.5" role="radiogroup" aria-label="Region">
              {regionOptions.map((r) => {
                const key = `region:${r.id}`
                const on = selectedState === key
                const disabled = !on && r.count === 0
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => onSelectState(on ? '' : key)}
                    className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-[4px] border px-3 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] ${
                      on
                        ? 'cursor-pointer border-[#163822] bg-[#eef3ef] font-semibold text-[#163822]'
                        : disabled
                          ? 'cursor-not-allowed border-[#eceeed] bg-[#f7f8f7] text-[#6b746f] opacity-55'
                          : 'cursor-pointer border-[#d6dcd8] bg-white text-[#1c2520] hover:border-[#1c2520]'
                    }`}
                  >
                    <span>{r.label}</span>
                    <span className="tabular-nums text-[13px] text-[#6b746f]">{r.count}</span>
                  </button>
                )
              })}
            </div>
          </section>
        ) : null}

        {extraSections ? (
          <div className={groups.length > 0 || regionOptions.length > 0 ? 'border-t border-[#eceeed] pt-4' : ''}>
            {extraSections}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#eceeed] bg-white px-5 py-3">
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex h-10 cursor-pointer items-center text-[14px] font-semibold text-[#1c2520] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1"
        >
          Clear all
        </button>
        <button type="button" onClick={onClose} className={`${LISTING_PRIMARY_BTN} h-10`}>
          {showLabel}
        </button>
      </div>
    </div>
  )
}
