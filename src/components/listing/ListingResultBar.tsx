'use client'

/**
 * Result summary line, desktop Sort selector, removable active-filter tags,
 * Clear all button, and the shared nothing-found state.
 */

import { ChevronDownIcon, CloseIcon } from '@/components/maps/explorer-kit'
import type { ListingSort } from '@/lib/listing-filter'
import type { ActiveFilterTag } from './listing-derived'
import type { DriveOriginState } from './useDriveTimes'
import { LISTING_PLAIN_BTN, LISTING_PRIMARY_BTN } from './listing-ui'

export interface ListingResultBarProps {
  sortId: string
  summary: string
  driveOrigin: DriveOriginState | null
  showSort: boolean
  sort: ListingSort
  sortOptions: ReadonlyArray<{ id: ListingSort; label: string }>
  onSortChange: (sort: ListingSort) => void
  activeTags: readonly ActiveFilterTag[]
  hasAnyFilter: boolean
  isModified: boolean
  onRemoveTag: (tag: ActiveFilterTag) => void
  onClearAll: () => void
}

export default function ListingResultBar({
  sortId,
  summary,
  driveOrigin,
  showSort,
  sort,
  sortOptions,
  onSortChange,
  activeTags,
  hasAnyFilter,
  isModified,
  onRemoveTag,
  onClearAll,
}: ListingResultBarProps) {
  return (
    <div className="mt-5 mb-6 border-b border-[#e8ebe9] pb-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p
          role="status"
          aria-live="polite"
          data-ba-listing-summary=""
          className="text-[16px] font-semibold leading-[24px] text-[#1c2520] tabular-nums"
        >
          {summary}
          {driveOrigin ? (
            <span className="ml-2 text-[13.5px] font-normal text-[#5b6660]">
              Nearest first from <strong className="font-semibold text-[#1c2520]">{driveOrigin.shortLabel}</strong>
            </span>
          ) : null}
        </p>

        {showSort ? (
          <div className="relative hidden items-center gap-2 lg:flex">
            <label htmlFor={sortId} className="text-[13.5px] font-medium text-[#5b6660]">
              Sort
            </label>
            <div className="relative">
              <select
                id={sortId}
                data-ba-listing-sort=""
                value={sort}
                onChange={(e) => onSortChange(e.target.value as ListingSort)}
                className="h-9 cursor-pointer appearance-none rounded-[4px] border border-[#cfd6d2] bg-white pl-3 pr-8 text-[13.5px] font-semibold text-[#1c2520] transition-colors hover:border-[#1c2520] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1c2520]">
                <ChevronDownIcon />
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {activeTags.length > 0 || isModified ? (
        <div data-ba-listing-tags="" className="mt-3 flex flex-wrap items-center gap-2">
          {activeTags.map((tag) => (
            <button
              key={tag.key}
              type="button"
              data-ba-listing-tag={tag.key}
              aria-label={tag.ariaRemove}
              onClick={() => onRemoveTag(tag)}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#163822]/25 bg-[#eef3ef] pl-3.5 pr-2.5 text-[13.5px] font-medium text-[#163822] transition-colors hover:border-[#163822] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1 lg:h-8 lg:pl-3 lg:pr-2 lg:text-[13px]"
            >
              <span>{tag.label}</span>
              <CloseIcon className="h-3.5 w-3.5 shrink-0" />
            </button>
          ))}
          {hasAnyFilter ? (
            <button
              type="button"
              data-ba-listing-clear-all=""
              onClick={onClearAll}
              className="inline-flex h-11 cursor-pointer items-center px-1.5 text-[13.5px] font-semibold text-[#1c2520] underline underline-offset-4 hover:text-[#163822] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1 lg:h-8"
            >
              Clear all
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export interface ListingEmptyStateProps {
  onClear: () => void
  /** Show BA corporate phone ONLY on company pages; NEVER on park/forest pages. */
  showCompanyPhone?: boolean
  driveOriginSuggestion?: string | null
  onTryDriveTimes?: () => void
}

export function ListingEmptyState({
  onClear,
  showCompanyPhone = true,
  driveOriginSuggestion,
  onTryDriveTimes,
}: ListingEmptyStateProps) {
  return (
    <div data-ba-listing-empty="" className="rounded-[6px] border border-[#dfe5e1] bg-[#f7f8f6] p-7 md:p-10">
      <p className="text-[22px] font-semibold leading-snug text-[#1c2520]">
        Nothing lists all of those yet.
      </p>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#4a544e]">
        {showCompanyPhone
          ? 'Remove a filter, or call us and we will point you to the right park.'
          : 'Remove a filter or clear your search to see every option here.'}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" data-ba-listing-empty-clear="" onClick={onClear} className={`${LISTING_PRIMARY_BTN} h-11 px-5`}>
          Clear filters
        </button>
        {driveOriginSuggestion && onTryDriveTimes ? (
          <button type="button" onClick={onTryDriveTimes} className={`${LISTING_PLAIN_BTN} h-11`}>
            Drive times from &ldquo;{driveOriginSuggestion}&rdquo;
          </button>
        ) : null}
        {showCompanyPhone ? (
          <a
            href="tel:+12073077903"
            className="inline-flex min-h-[44px] items-center px-2 text-[14px] font-semibold text-[#163822] underline decoration-[#163822] decoration-2 underline-offset-4 hover:text-[#0f2918] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] focus-visible:ring-offset-1"
          >
            +1 207 307-7903
          </a>
        ) : null}
      </div>
    </div>
  )
}
