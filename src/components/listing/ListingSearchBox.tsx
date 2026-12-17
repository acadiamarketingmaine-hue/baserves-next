'use client'

/**
 * Shared white-pill search box + suggestions listbox matching
 * NationalExplorerMap.tsx pixel-for-pixel.
 */

import { useRef, type RefObject } from 'react'
import { CloseIcon, LocateIcon, SearchIcon } from '@/components/maps/explorer-kit'
import type { ListingItem } from '@/lib/listing-filter'

export type SuggestEntry<T extends ListingItem> =
  | { kind: 'item'; key: string; item: T }
  | { kind: 'drive'; key: string; text: string }

export interface ListingSearchBoxProps<T extends ListingItem> {
  wrapRef: RefObject<HTMLDivElement>
  listId: string
  inputText: string
  queryText: string
  placeholder: string
  ariaLabel: string
  suggestionsHeading: string
  suggestEntries: readonly SuggestEntry<T>[]
  suggestOpen: boolean
  activeSuggest: number
  onSuggestOpenChange: (open: boolean) => void
  onActiveSuggestChange: (index: number) => void
  onInputChange: (next: string) => void
  onClearSearch: () => void
  onPickSuggestion: (entry: SuggestEntry<T>) => void
  onSubmitDriveFallback: () => void
  shownCount: number
  enableDriveTimes: boolean
  hasDriveOrigin: boolean
  driveLoading: boolean
  geoLoading: boolean
  onLocateMe: () => void
}

export default function ListingSearchBox<T extends ListingItem>({
  wrapRef,
  listId,
  inputText,
  queryText,
  placeholder,
  ariaLabel,
  suggestionsHeading,
  suggestEntries,
  suggestOpen,
  activeSuggest,
  onSuggestOpenChange,
  onActiveSuggestChange,
  onInputChange,
  onClearSearch,
  onPickSuggestion,
  onSubmitDriveFallback,
  shownCount,
  enableDriveTimes,
  hasDriveOrigin,
  driveLoading,
  geoLoading,
  onLocateMe,
}: ListingSearchBoxProps<T>) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const itemSuggests = suggestEntries.filter((e) => e.kind === 'item')
  const driveSuggests = suggestEntries.filter((e) => e.kind === 'drive')
  const activeEntry = activeSuggest >= 0 ? suggestEntries[activeSuggest] : undefined

  return (
    <div ref={wrapRef} className="relative min-w-0 flex-1 lg:max-w-[680px]">
      <div
        data-ba-listing-search=""
        className={`flex h-[52px] items-center rounded-full border bg-white pl-4 pr-1 transition-[border-color,box-shadow] focus-within:border-[#1c2520] focus-within:shadow-[0_0_0_1px_#1c2520] lg:h-12 ${
          suggestOpen && suggestEntries.length > 0
            ? 'border-[#1c2520]'
            : 'border-[#cfd6d2] hover:border-[#9aa49e]'
        }`}
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-[#1c2520]" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={suggestOpen && suggestEntries.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeEntry ? `${listId}-${activeEntry.key}` : undefined}
          aria-label={ariaLabel}
          placeholder={placeholder}
          value={inputText}
          onChange={(e) => {
            onInputChange(e.target.value)
            onSuggestOpenChange(true)
            onActiveSuggestChange(-1)
          }}
          onFocus={() => {
            if (queryText) onSuggestOpenChange(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              onSuggestOpenChange(true)
              onActiveSuggestChange(Math.min(suggestEntries.length - 1, activeSuggest + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              onActiveSuggestChange(Math.max(-1, activeSuggest - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              if (activeEntry) {
                onPickSuggestion(activeEntry)
              } else if (enableDriveTimes && queryText.length >= 2 && shownCount === 0) {
                onSuggestOpenChange(false)
                onSubmitDriveFallback()
              } else {
                onSuggestOpenChange(false)
              }
            }
          }}
          style={{ outline: 'none' }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] text-[#1c2520] placeholder:text-[#6b746f] focus:outline-none"
        />
        {inputText ? (
          <button
            type="button"
            onClick={() => {
              onClearSearch()
              onSuggestOpenChange(false)
              onActiveSuggestChange(-1)
              inputRef.current?.focus()
            }}
            aria-label={hasDriveOrigin ? 'Clear drive times' : 'Clear search'}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#1c2520] hover:bg-[#f1f3f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] lg:h-10 lg:w-10"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        ) : null}
        {enableDriveTimes ? (
          <button
            type="button"
            onClick={onLocateMe}
            disabled={geoLoading || driveLoading}
            aria-label="Use my location for drive times"
            title="Use my location for drive times"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#163822] hover:bg-[#eef3ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163822] disabled:opacity-50 lg:h-10 lg:w-10"
          >
            {geoLoading || driveLoading ? (
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#163822]/25 border-t-[#163822]" />
            ) : (
              <LocateIcon />
            )}
          </button>
        ) : null}
      </div>

      {suggestOpen && suggestEntries.length > 0 ? (
        <div
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          data-ba-listing-suggestions=""
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[60] overflow-hidden rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.12)]"
        >
          {itemSuggests.length > 0 ? (
            <div role="group" aria-label={suggestionsHeading}>
              <p className="px-4 pb-1 pt-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">
                {suggestionsHeading}
              </p>
              {itemSuggests.map((entry) => {
                if (entry.kind !== 'item') return null
                const idx = suggestEntries.indexOf(entry)
                return (
                  <div
                    key={entry.key}
                    id={`${listId}-${entry.key}`}
                    role="option"
                    aria-selected={idx === activeSuggest}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPickSuggestion(entry)}
                    onMouseEnter={() => onActiveSuggestChange(idx)}
                    className={`flex min-h-[44px] cursor-pointer flex-col justify-center px-4 py-1.5 ${
                      idx === activeSuggest ? 'bg-[#f1f4f2]' : ''
                    }`}
                  >
                    <span className="text-[14px] font-semibold text-[#1c2520]">{entry.item.name}</span>
                    {entry.item.subtitle ? (
                      <span className="text-[13px] text-[#5b6660]">{entry.item.subtitle}</span>
                    ) : null}
                  </div>
                )
              })}
            </div>
          ) : null}

          {driveSuggests.length > 0 ? (
            <div
              role="group"
              aria-label="Drive times"
              className={itemSuggests.length > 0 ? 'mt-1 border-t border-[#eceeed] pt-1' : ''}
            >
              <p className="px-4 pb-1 pt-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">
                Drive times
              </p>
              {driveSuggests.map((entry) => {
                if (entry.kind !== 'drive') return null
                const idx = suggestEntries.indexOf(entry)
                return (
                  <div
                    key={entry.key}
                    id={`${listId}-${entry.key}`}
                    role="option"
                    aria-selected={idx === activeSuggest}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPickSuggestion(entry)}
                    onMouseEnter={() => onActiveSuggestChange(idx)}
                    className={`flex min-h-[44px] cursor-pointer items-center px-4 py-1.5 text-[14px] text-[#1c2520] ${
                      idx === activeSuggest ? 'bg-[#f1f4f2]' : ''
                    }`}
                  >
                    Drive times from <strong className="ml-1 font-semibold">{entry.text}</strong>
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
