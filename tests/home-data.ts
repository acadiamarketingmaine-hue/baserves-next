// Reads the two published lists out of HomeClient.tsx so the finder and portfolio
// tests run against the real data, not a copy that could drift from it.
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/components/HomeClient.tsx', import.meta.url), 'utf8')

function arrayLiteral(name: string): unknown[] {
  const start = src.indexOf(`const ${name} = [`)
  if (start < 0) throw new Error(`HomeClient.tsx has no "const ${name} = ["`)
  const end = src.indexOf('\n]\n', start)
  const body = src.slice(src.indexOf('[', start), end + 2)
  return new Function(`return ${body}`)() as unknown[]
}

export const statesData = arrayLiteral('statesData') as import('../src/lib/campsite-finder.ts').FinderState[]
export const allLocations = arrayLiteral('allLocations') as import('../src/lib/campsite-finder.ts').FinderLocation[]
