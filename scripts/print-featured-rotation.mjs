#!/usr/bin/env node
/**
 * print-featured-rotation.mjs — prints the Featured Destinations order for the
 * next 14 UTC calendar days, using the actual rotateFeatured() from
 * src/lib/featured-rotation.ts against HOME_LOCATIONS in src/data/home-locations.ts.
 *
 *   node --experimental-strip-types scripts/print-featured-rotation.mjs
 */
import { rotateFeatured, utcDateKey } from '../src/lib/featured-rotation.ts'
import { HOME_LOCATIONS as allLocations } from '../src/data/home-locations.ts'

console.log(`Loaded ${allLocations.length} destinations from src/data/home-locations.ts\n`)

const today = new Date()
for (let i = 0; i < 14; i++) {
  const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i))
  const dateKey = utcDateKey(d)
  const order = rotateFeatured(dateKey, allLocations)
  const leading = order.slice(0, 3).map((l) => `${l.name} (${l.location.match(/,\s*([A-Z]{2})\b/)?.[1] ?? '??'})`)
  console.log(`${dateKey}  leading: ${leading.join(' | ')}`)
}
