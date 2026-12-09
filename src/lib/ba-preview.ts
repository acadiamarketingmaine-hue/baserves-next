'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * True when this browser shows the collection design, which is the live
 * default (see ba-preview-script.ts). True on the server and during
 * hydration; false only in a browser that asked for the previous design
 * with ?v=1, which swaps right after hydration.
 */
export function useBaV2(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute('data-ba-v2') === '1',
    () => true,
  )
}
