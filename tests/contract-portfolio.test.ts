import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildPortfolio } from '../src/lib/contract-portfolio.ts'
import { statesData } from './home-data.ts'
import { iowaRestAreas } from '../src/data/iowa-rest-areas.ts'
import { utahRestAreas } from '../src/data/utah-rest-areas.ts'

const portfolio = buildPortfolio({
  states: statesData,
  utahRestAreas: utahRestAreas.length,
  iowaRestAreas: iowaRestAreas.length,
})
const group = (id: string) => portfolio.groups.find((g) => g.id === id)!

test('rest area count is the two rest-area data files, matching the 28 + 2 the site already states', () => {
  assert.equal(utahRestAreas.length, 28)
  assert.equal(iowaRestAreas.length, 2)
  assert.equal(group('dot').count, 30)
})

test('forest recreation areas are counted from the published area list', () => {
  // Bankhead 2 + Hoosier 3 + Monongahela 6, the same split ServiceAccordion states.
  assert.equal(group('national-forest').count, 11)
})

test('state parks and municipal counts', () => {
  assert.equal(group('state-parks').count, 3)
  assert.equal(group('municipal').count, 3)
})

test('totals: ten contracts across nine states, four groups', () => {
  assert.equal(portfolio.groups.length, 4)
  assert.equal(portfolio.contracts, 10)
  assert.deepEqual(
    [...portfolio.states].sort(),
    ['Alabama', 'Indiana', 'Iowa', 'Maine', 'Michigan', 'Missouri', 'Rhode Island', 'Utah', 'West Virginia'].sort(),
  )
})

test('every contract listed here is also in the Active Contracts accordion', () => {
  const accordion = readFileSync(new URL('../src/components/ServiceAccordion.tsx', import.meta.url), 'utf8')
  for (const g of portfolio.groups) {
    for (const c of g.contracts) {
      assert.ok(accordion.includes(`name: '${c.name}'`), `${c.name} missing from ServiceAccordion`)
      assert.ok(accordion.includes(`href: '${c.href}'`), `${c.href} missing from ServiceAccordion`)
    }
  }
})

test('gated forests are not listed while the launch switch is off', () => {
  const names = portfolio.groups.flatMap((g) => g.contracts.map((c) => c.name)).join('|')
  assert.ok(!/Allegheny|Ozark|Rogue River/.test(names))
})
