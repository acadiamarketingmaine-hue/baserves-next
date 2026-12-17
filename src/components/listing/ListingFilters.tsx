'use client'

/**
 * Coordinates desktop Filters popover and phone full-screen Filters sheet:
 * focus entry, Tab trapping (phone modal), scroll lock and floater clearance.
 */

import { useEffect, useRef, type ReactNode } from 'react'
import type {
  ListingRegionOption,
  ListingSort,
  ListingStateOption,
} from '@/lib/listing-filter'
import type { FilterGroupSection } from './listing-derived'
import type { DriveOriginState } from './useDriveTimes'
import ListingFiltersDesktop from './ListingFiltersDesktop'
import ListingFiltersSheet from './ListingFiltersSheet'

export type { FilterGroupSection }

export interface ListingFiltersProps {
  open: boolean
  isDesktop: boolean
  onClose: () => void
  onClearAll: () => void
  shownCount: number
  noun: [string, string]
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
  onSelectSort: (sort: ListingSort) => void
  enableDriveTimes: boolean
  driveOrigin: DriveOriginState | null
  onLocateMe: () => void
  onClearDriveTimes: () => void
  extraSections?: ReactNode
}

export default function ListingFilters(props: ListingFiltersProps) {
  const { open, isDesktop, shownCount, noun, stateOptions, driveOrigin } = props
  const panelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const raf = window.requestAnimationFrame(() => {
      const root = panelRef.current
      if (!root) return
      const first = root.querySelector<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]',
      )
      ;(first ?? root).focus({ preventScroll: true })
    })

    if (isDesktop) return () => window.cancelAnimationFrame(raf)

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.setAttribute('data-ba-dest-open', '1')
    return () => {
      window.cancelAnimationFrame(raf)
      document.body.style.overflow = prevOverflow
      document.documentElement.removeAttribute('data-ba-dest-open')
    }
  }, [open, isDesktop])

  useEffect(() => {
    if (!open || isDesktop) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const root = panelRef.current
      if (!root) return
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, isDesktop])

  if (!open) return null

  const showLabel = `Show ${shownCount} ${shownCount === 1 ? noun[0] : noun[1]}`
  const sortOptions: Array<{ id: ListingSort; label: string }> = [
    { id: 'featured', label: 'Featured' },
    { id: 'az', label: 'A to Z' },
    ...(stateOptions.length > 1 ? [{ id: 'state' as const, label: 'State' }] : []),
    ...(driveOrigin ? [{ id: 'nearest' as const, label: 'Nearest' }] : []),
  ]

  if (isDesktop) {
    return (
      <ListingFiltersDesktop
        panelRef={panelRef}
        onClose={props.onClose}
        onClearAll={props.onClearAll}
        showLabel={showLabel}
        groups={props.groups}
        selectedFeatures={props.selectedFeatures}
        featureCounts={props.featureCounts}
        onToggleFeature={props.onToggleFeature}
        selectedState={props.selectedState}
        regionOptions={props.regionOptions}
        onSelectState={props.onSelectState}
        extraSections={props.extraSections}
      />
    )
  }

  return (
    <ListingFiltersSheet
      panelRef={panelRef}
      onClose={props.onClose}
      onClearAll={props.onClearAll}
      showLabel={showLabel}
      groups={props.groups}
      selectedFeatures={props.selectedFeatures}
      featureCounts={props.featureCounts}
      onToggleFeature={props.onToggleFeature}
      selectedState={props.selectedState}
      stateOptions={props.stateOptions}
      allStatesCount={props.allStatesCount}
      regionOptions={props.regionOptions}
      onSelectState={props.onSelectState}
      sort={props.sort}
      sortOptions={sortOptions}
      onSelectSort={props.onSelectSort}
      enableDriveTimes={props.enableDriveTimes}
      driveOrigin={props.driveOrigin}
      onLocateMe={props.onLocateMe}
      onClearDriveTimes={props.onClearDriveTimes}
      extraSections={props.extraSections}
    />
  )
}
