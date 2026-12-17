'use client'

/**
 * Full-screen phone Filters sheet (portaled to document.body) matching
 * NationalExplorerMap.tsx's phone sheet verbatim.
 */

import type { ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon, LocateIcon } from '@/components/maps/explorer-kit'
import type {
  ListingRegionOption,
  ListingSort,
  ListingStateOption,
} from '@/lib/listing-filter'
import type { FilterGroupSection } from './listing-derived'
import type { DriveOriginState } from './useDriveTimes'
import { LISTING_PLAIN_BTN, LISTING_PRIMARY_BTN } from './listing-ui'

export interface PhoneFiltersSheetProps {
  panelRef: RefObject<HTMLDivElement>
  onClose: () => void
  onClearAll: () => void
  showLabel: string
  groups: readonly FilterGroupSection[]
  selectedFeatures: readonly string[]
  featureCounts: Record<string, number>
  onToggleFeature: (id: string) => void
  selectedState: string
  stateOptions: readonly ListingStateOption[]
  allStatesCount: number
  regionOptions: ReadonlyArray<ListingRegionOption & { count: number }>
  onSelectState: (stateKey: string) => void
  sort: ListingSort
  sortOptions: ReadonlyArray<{ id: ListingSort; label: string }>
  onSelectSort: (sort: ListingSort) => void
  enableDriveTimes: boolean
  driveOrigin: DriveOriginState | null
  onLocateMe: () => void
  onClearDriveTimes: () => void
  extraSections?: ReactNode
}

function CheckMark() {
  return (
    <svg className="h-3 w-3 text-white" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  )
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
        checked ? 'border-[#163822]' : 'border-[#b7bfba]'
      }`}
    >
      {checked ? <span className="h-2.5 w-2.5 rounded-full bg-[#163822]" /> : null}
    </span>
  )
}

export default function ListingFiltersSheet({
  panelRef,
  onClose,
  onClearAll,
  showLabel,
  groups,
  selectedFeatures,
  featureCounts,
  onToggleFeature,
  selectedState,
  stateOptions,
  allStatesCount,
  regionOptions,
  onSelectState,
  sort,
  sortOptions,
  onSelectSort,
  enableDriveTimes,
  driveOrigin,
  onLocateMe,
  onClearDriveTimes,
  extraSections,
}: PhoneFiltersSheetProps) {
  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={panelRef}
      tabIndex={-1}
      data-ba-listing-sheet=""
      className="fixed inset-0 z-[10070] flex flex-col bg-white font-[Montserrat,Inter,system-ui,sans-serif] text-[#1c2520] focus:outline-none"
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#e5e8e6] px-4">
        <h2 className="text-[17px] font-semibold text-[#1c2520]">Filters</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] text-[#1c2520] hover:bg-[#f1f3f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
        {enableDriveTimes ? (
          <section className="border-b border-[#eceeed] py-5">
            <h3 className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">
              Drive times
            </h3>
            <p className="mb-3 text-[14px] text-[#3d4a42]">
              {driveOrigin ? (
                <>
                  Sorted by drive time from <strong className="font-semibold">{driveOrigin.shortLabel}</strong>.
                </>
              ) : (
                'Type a city or ZIP in the search box, or use your location.'
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onLocateMe()
                  onClose()
                }}
                className={`${LISTING_PLAIN_BTN} h-11`}
              >
                <LocateIcon className="h-4 w-4" /> Use my location
              </button>
              {driveOrigin ? (
                <button type="button" onClick={onClearDriveTimes} className={`${LISTING_PLAIN_BTN} h-11`}>
                  Clear drive times
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        {groups.map((group) => (
          <section key={group.id} className="border-b border-[#eceeed] py-5">
            <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">
              {group.label}
            </h3>
            <div role="group" aria-label={group.label}>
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
                    className={`flex min-h-[48px] w-full items-center justify-between text-left text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] ${
                      disabled ? 'cursor-not-allowed text-[#6b746f] opacity-55' : 'cursor-pointer text-[#1c2520]'
                    }`}
                  >
                    <span>
                      {opt.label} <span className="tabular-nums text-[#6b746f]">({count})</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border-2 ${
                        on ? 'border-[#163822] bg-[#163822]' : 'border-[#b7bfba] bg-white'
                      }`}
                    >
                      {on ? <CheckMark /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {stateOptions.length > 1 ? (
          <section className="border-b border-[#eceeed] py-5">
            <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">State</h3>
            <div role="radiogroup" aria-label="State">
              <button
                type="button"
                role="radio"
                aria-checked={selectedState === ''}
                onClick={() => onSelectState('')}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[15px] text-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
              >
                <span>
                  All states <span className="tabular-nums text-[#6b746f]">({allStatesCount})</span>
                </span>
                <RadioDot checked={selectedState === ''} />
              </button>
              {regionOptions.map((r) => {
                const key = `region:${r.id}`
                const on = selectedState === key
                const disabled = !on && r.count === 0
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => onSelectState(key)}
                    className={`flex min-h-[48px] w-full items-center justify-between text-left text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] ${
                      disabled ? 'cursor-not-allowed text-[#6b746f] opacity-55' : 'cursor-pointer text-[#1c2520]'
                    }`}
                  >
                    <span>
                      {r.label} <span className="tabular-nums text-[#6b746f]">({r.count})</span>
                    </span>
                    <RadioDot checked={on} />
                  </button>
                )
              })}
              {stateOptions.map((st) => {
                const on = selectedState === st.slug
                const disabled = !on && st.count === 0
                return (
                  <button
                    key={st.slug}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => onSelectState(st.slug)}
                    className={`flex min-h-[48px] w-full items-center justify-between text-left text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] ${
                      disabled ? 'cursor-not-allowed text-[#6b746f] opacity-55' : 'cursor-pointer text-[#1c2520]'
                    }`}
                  >
                    <span>
                      {st.name} <span className="tabular-nums text-[#6b746f]">({st.count})</span>
                    </span>
                    <RadioDot checked={on} />
                  </button>
                )
              })}
            </div>
          </section>
        ) : null}

        <section className={extraSections ? 'border-b border-[#eceeed] py-5' : 'py-5'}>
          <h3 className="mb-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">Sort</h3>
          <div role="radiogroup" aria-label="Sort results">
            {sortOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={sort === opt.id}
                onClick={() => onSelectSort(opt.id)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-left text-[15px] text-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
              >
                <span>{opt.label}</span>
                <RadioDot checked={sort === opt.id} />
              </button>
            ))}
          </div>
        </section>

        {extraSections ? <section className="py-5">{extraSections}</section> : null}
      </div>

      <div
        className="flex shrink-0 items-center justify-between gap-3 border-t border-[#e5e8e6] bg-white px-4 py-3"
        style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex h-11 cursor-pointer items-center px-1 text-[15px] font-semibold text-[#1c2520] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822]"
        >
          Clear all
        </button>
        <button type="button" onClick={onClose} className={`${LISTING_PRIMARY_BTN} h-12 px-6`}>
          {showLabel}
        </button>
      </div>
    </div>,
    document.body,
  )
}
