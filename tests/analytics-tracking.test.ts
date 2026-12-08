/**
 * Runs the exact <head> tracking bootstrap (src/lib/analytics.ts) against a
 * minimal fake window/document and asserts the two things that decide whether
 * a phone lead is counted: the gtag stub + consent default it sets up, and the
 * one delegated listener that reports every `tel:` tap.
 */
import test from 'node:test'
import assert from 'node:assert/strict'

import { analyticsBootstrap } from '../src/lib/analytics.ts'

type Push = unknown[]

function runBootstrap(script: string, storedConsent?: string) {
  const dataLayer: Push[] = []
  const listeners: Array<(e: unknown) => void> = []
  const windowObj = {
    dataLayer,
    localStorage: {
      getItem: (k: string) => (k === 'pro_cookie_consent_v1' ? (storedConsent ?? null) : null),
    },
  }
  const documentObj = {
    addEventListener: (type: string, fn: (e: unknown) => void) => {
      if (type === 'click') listeners.push(fn)
    },
  }
  // eslint-disable-next-line no-new-func
  const run = new Function('window', 'document', script)
  run(windowObj, documentObj)
  return { dataLayer, listeners, windowObj }
}

const telLink = (href: string, text = 'Call +1 207 307-7903') => ({
  getAttribute: (name: string) => (name === 'href' ? href : null),
  textContent: text,
})

const clickOn = (link: unknown) => ({ target: { closest: () => link } })

test('bootstrap defines the gtag stub and a granted consent default', () => {
  const { dataLayer, windowObj } = runBootstrap(analyticsBootstrap())
  assert.equal(typeof (windowObj as any).gtag, 'function')
  const consent = dataLayer.find((entry) => entry[0] === 'consent' && entry[1] === 'default')
  assert.ok(consent, 'consent default is pushed before anything else')
  assert.deepEqual((consent as any)[2], {
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
  })
})

test('a saved "essential only" choice turns analytics and ads storage off', () => {
  const { dataLayer } = runBootstrap(
    analyticsBootstrap(),
    JSON.stringify({ essential: true, analytics: false, marketing: false }),
  )
  const consent = dataLayer.find((entry) => entry[0] === 'consent') as any
  assert.equal(consent[2].analytics_storage, 'denied')
  assert.equal(consent[2].ad_storage, 'denied')
})

test('a phone tap is reported once, with a normalized number', () => {
  const { dataLayer, listeners } = runBootstrap(analyticsBootstrap())
  assert.equal(listeners.length, 1)
  listeners[0](clickOn(telLink('tel:+12073077903')))
  const events = dataLayer.filter((entry) => entry[0] === 'event') as any[]
  assert.equal(events.length, 1)
  assert.equal(events[0][1], 'phone_call')
  assert.equal(events[0][2].phone_number, '+12073077903')
  assert.equal(events[0][2].link_url, 'tel:+12073077903')
})

test('a click that is not a phone link reports nothing', () => {
  const { dataLayer, listeners } = runBootstrap(analyticsBootstrap())
  listeners[0]({ target: { closest: () => null } })
  assert.equal(dataLayer.filter((entry) => entry[0] === 'event').length, 0)
})

test('no ids configured means no config call and no Ads conversion', () => {
  const { dataLayer } = runBootstrap(analyticsBootstrap({ ga4Id: '', adsId: '', phoneLabel: '' }))
  assert.equal(dataLayer.filter((entry) => entry[0] === 'config').length, 0)
  assert.equal(dataLayer.filter((entry) => entry[1] === 'conversion').length, 0)
})

test('configured ids wire GA4 config and the Ads phone conversion', () => {
  const script = analyticsBootstrap({
    ga4Id: 'G-TEST12345',
    adsId: 'AW-123456789',
    phoneLabel: 'AbCdEf',
  })
  const { dataLayer, listeners } = runBootstrap(script)
  const config = dataLayer.find((entry) => entry[0] === 'config') as any
  assert.equal(config[1], 'G-TEST12345')
  listeners[0](clickOn(telLink('tel:+12073077903')))
  const conversion = dataLayer.find((entry) => entry[1] === 'conversion') as any
  assert.equal(conversion[2].send_to, 'AW-123456789/AbCdEf')
})

test('a placeholder Ads id is never sent', () => {
  const { dataLayer, listeners } = runBootstrap(
    analyticsBootstrap({ ga4Id: '', adsId: 'AW_CONVERSION_ID', phoneLabel: 'X' }),
  )
  listeners[0](clickOn(telLink('tel:+12073077903')))
  assert.equal(dataLayer.filter((entry) => entry[1] === 'conversion').length, 0)
})
