'use client'

/**
 * Shared State (and optional Regions) dropdown chip matching
 * NationalExplorerMap.tsx's State menu, with arrow-key navigation and disabled
 * zero-count entries.
 */

import { useEffect, useRef, type RefObject } from 'react'
import { ChevronDownIcon } from '@/components/maps/explorer-kit'
import type { ListingRegionOption, ListingStateOption } from '@/lib/listing-filter'
import { LISTING_CHIP_OFF, LISTING_CHIP_ON } from './listing-ui'

export interface ListingStateMenuProps {
  wrapRef: RefObject<HTMLDivElement>
  btnRef: RefObject<HTMLButtonElement>
  open: boolean
  selectedState: string
  selectedLabel: string
  allCount: number
  stateOptions: readonly ListingStateOption[]
  regionOptions: ReadonlyArray<ListingRegionOption & { count: number }>
  onToggleOpen: () => void
  onSelect: (stateKey: string) => void
}

export default function ListingStateMenu({
  wrapRef,
  btnRef,
  open,
  selectedState,
  selectedLabel,
  allCount,
  stateOptions,
  regionOptions,
  onToggleOpen,
  onSelect,
}: ListingStateMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const raf = window.requestAnimationFrame(() => {
      const target = menuRef.current?.querySelector<HTMLElement>(
        '[role="menuitemradio"][aria-checked="true"], [role="menuitemradio"]:not([disabled])',
      )
      target?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(raf)
  }, [open])

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]:not([disabled])') ?? [],
    )
    if (items.length === 0) return
    const idx = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      items[(idx + 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      items[(idx - 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      items[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      items[items.length - 1]?.focus()
    }
  }

  return (
    <div ref={wrapRef} className="relative hidden sm:block">
      <button
        ref={btnRef}
        type="button"
        data-ba-listing-state-btn=""
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={onToggleOpen}
        className={selectedState ? LISTING_CHIP_ON : LISTING_CHIP_OFF}
      >
        <span>{selectedLabel}</span>
        <ChevronDownIcon />
      </button>

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Choose a state"
          onKeyDown={onMenuKeyDown}
          data-ba-listing-state-menu=""
          className="absolute left-0 top-[calc(100%+6px)] z-[60] max-h-[360px] w-[250px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-[4px] border border-[#d6dcd8] bg-white py-1.5 shadow-[0_8px_24px_rgba(16,24,20,0.12)]"
        >
          <button
            type="button"
            role="menuitemradio"
            aria-checked={selectedState === ''}
            onClick={() => onSelect('')}
            className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between px-4 text-left text-[14px] hover:bg-[#f1f4f2] focus-visible:bg-[#f1f4f2] focus-visible:outline-none ${
              selectedState === '' ? 'font-semibold text-[#163822]' : 'text-[#1c2520]'
            }`}
          >
            <span>All states</span>
            <span className="tabular-nums text-[#6b746f]">{allCount}</span>
          </button>

          {regionOptions.length > 0 ? (
            <div className="my-1 border-y border-[#eceeed] py-1">
              <p className="px-4 pb-1 pt-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#6b746f]">
                Regions
              </p>
              {regionOptions.map((r) => {
                const key = `region:${r.id}`
                const on = selectedState === key
                const disabled = !on && r.count === 0
                return (
                  <button
                    key={key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => onSelect(key)}
                    className={`flex min-h-[44px] w-full items-center justify-between px-4 text-left text-[14px] focus-visible:outline-none ${
                      disabled
                        ? 'cursor-not-allowed text-[#6b746f] opacity-55'
                        : on
                          ? 'cursor-pointer font-semibold text-[#163822] hover:bg-[#f1f4f2] focus-visible:bg-[#f1f4f2]'
                          : 'cursor-pointer text-[#1c2520] hover:bg-[#f1f4f2] focus-visible:bg-[#f1f4f2]'
                    }`}
                  >
                    <span>{r.label}</span>
                    <span className="tabular-nums text-[#6b746f]">{r.count}</span>
                  </button>
                )
              })}
            </div>
          ) : null}

          {stateOptions.map((st) => {
            const on = selectedState === st.slug
            const disabled = !on && st.count === 0
            return (
              <button
                key={st.slug}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                disabled={disabled}
                onClick={() => onSelect(st.slug)}
                className={`flex min-h-[44px] w-full items-center justify-between px-4 text-left text-[14px] focus-visible:outline-none ${
                  disabled
                    ? 'cursor-not-allowed text-[#6b746f] opacity-55'
                    : on
                      ? 'cursor-pointer font-semibold text-[#163822] hover:bg-[#f1f4f2] focus-visible:bg-[#f1f4f2]'
                      : 'cursor-pointer text-[#1c2520] hover:bg-[#f1f4f2] focus-visible:bg-[#f1f4f2]'
                }`}
              >
                <span>{st.name}</span>
                <span className="tabular-nums text-[#6b746f]">{st.count}</span>
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
