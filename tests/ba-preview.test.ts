import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BA_V2_PREPAINT } from '../src/lib/ba-preview-script.ts'

/** Runs the inline switch script against a minimal fake browser whose <html> carries the server's mark. */
function run(search: string, cookie = '') {
  const attrs: Record<string, string> = { 'data-ba-v2': '1' }
  const doc = {
    cookie,
    documentElement: {
      setAttribute: (k: string, v: string) => (attrs[k] = v),
      removeAttribute: (k: string) => delete attrs[k],
    },
  }
  // Mimic the browser: assigning a cookie string adds or clears ba_v.
  Object.defineProperty(doc, 'cookie', {
    get: () => cookie,
    set: (v: string) => {
      cookie = /max-age=0/.test(v) ? '' : v.split(';')[0]
    },
  })
  const win = { scrollY: 0, addEventListener: () => {} }
  new Function('location', 'document', 'window', BA_V2_PREPAINT)({ search }, doc, win)
  return { attrs, cookie }
}

test('default visitors get the collection design and no cookie', () => {
  const r = run('')
  assert.equal(r.attrs['data-ba-v2'], '1')
  assert.equal(r.cookie, '')
})

test('?v=1 shows the previous design and remembers it', () => {
  const r = run('?v=1')
  assert.equal(r.attrs['data-ba-v2'], undefined)
  assert.match(r.cookie, /^ba_v=1/)
})

test('the cookie alone keeps the previous design for later pages', () => {
  assert.equal(run('', 'ba_v=1').attrs['data-ba-v2'], undefined)
})

test('?v=2 returns to the collection design and clears the cookie', () => {
  const r = run('?v=2', 'ba_v=1')
  assert.equal(r.attrs['data-ba-v2'], '1')
  assert.equal(r.cookie, '')
})

test('an old preview cookie and other v values change nothing', () => {
  assert.equal(run('', 'ba_v=2').attrs['data-ba-v2'], '1')
  assert.equal(run('?v=3').attrs['data-ba-v2'], '1')
})
