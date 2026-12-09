import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BA_V2_PREPAINT } from '../src/lib/ba-preview-script.ts'

/** Runs the inline switch script against a minimal fake browser. */
function run(search: string, cookie = '') {
  const attrs: Record<string, string> = {}
  const doc = {
    cookie,
    documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) },
  }
  const setCookie = doc as { cookie: string }
  // Mimic the browser: assigning a cookie string adds or clears ba_v.
  Object.defineProperty(doc, 'cookie', {
    get: () => cookie,
    set: (v: string) => {
      cookie = /max-age=0/.test(v) ? '' : v.split(';')[0]
    },
  })
  void setCookie
  new Function('location', 'document', BA_V2_PREPAINT)({ search }, doc)
  return { attrs, cookie }
}

test('default visitors get no preview mark and no cookie', () => {
  const r = run('')
  assert.equal(r.attrs['data-ba-v2'], undefined)
  assert.equal(r.cookie, '')
})

test('?v=2 turns the preview on and remembers it', () => {
  const r = run('?v=2')
  assert.equal(r.attrs['data-ba-v2'], '1')
  assert.match(r.cookie, /^ba_v=2/)
})

test('the cookie alone keeps the preview on for later pages', () => {
  assert.equal(run('', 'ba_v=2').attrs['data-ba-v2'], '1')
})

test('?v=1 turns the preview off and clears the cookie', () => {
  const r = run('?v=1', 'ba_v=2')
  assert.equal(r.attrs['data-ba-v2'], undefined)
  assert.equal(r.cookie, '')
})

test('other v values change nothing', () => {
  assert.equal(run('?v=3').attrs['data-ba-v2'], undefined)
})
