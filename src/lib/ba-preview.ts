'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * True when this browser has the collection design preview switched on (see
 * ba-preview-script.ts). Always false on the server and during hydration, so
 * the default page is identical for everyone.
 */
export function useBaV2(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute('data-ba-v2') === '1',
    () => false,
  )
}
