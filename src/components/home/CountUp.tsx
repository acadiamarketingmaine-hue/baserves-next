'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/components/a11y'
import { useBaV2 } from '@/lib/ba-preview'

/**
 * A figure that counts up once, the first time it scrolls into view.
 *
 * The server renders the true number, so crawlers, no-JS visitors and anyone
 * who wants less motion (OS setting or the Reader Assist "Stop animations"
 * toggle) always read the real figure. Only when the number starts below the
 * fold does it reset to 0 and count up on arrival. Under v2 the animation
 * finishes in <=400ms with a completion failsafe so fast scrolling never
 * freezes partial numbers. A screen reader gets the final number from the
 * hidden copy, never the running count.
 */
export default function CountUp({ value, durationMs = 1100 }: { value: number; durationMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const v2 = useBaV2()
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const prefersReduced =
      reduced ||
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)

    if (prefersReduced) {
      setShown(value)
      return
    }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(value)
      return
    }
    // Already on screen (or scrolled past) at load: keep the true number.
    if (el.getBoundingClientRect().top <= window.innerHeight) {
      setShown(value)
      return
    }

    const effectiveDuration = v2 ? Math.min(durationMs, 320) : durationMs
    const floorValue = v2 && value > 0 ? Math.max(1, Math.round(value * 0.4)) : 0
    setShown(floorValue)
    let raf = 0
    let failsafe = 0
    let started = false

    const startCount = () => {
      if (started) return
      started = true
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min((now - t0) / effectiveDuration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        setShown(p >= 1 ? value : Math.round(floorValue + (value - floorValue) * eased))
        if (p < 1) {
          raf = requestAnimationFrame(tick)
        }
      }
      raf = requestAnimationFrame(tick)
      if (v2) {
        failsafe = window.setTimeout(() => {
          cancelAnimationFrame(raf)
          setShown(value)
        }, effectiveDuration + 80)
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (started) return
        if (entry.isIntersecting) {
          io.disconnect()
          startCount()
        } else if (v2 && entry.boundingClientRect.top < window.innerHeight) {
          // Fast-scrolled past the counter before a full frame intersection: snap to truth.
          io.disconnect()
          started = true
          setShown(value)
        }
      },
      v2 ? { threshold: 0, rootMargin: '0px 0px 140px 0px' } : { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      if (failsafe) window.clearTimeout(failsafe)
    }
  }, [value, durationMs, reduced, v2])

  return (
    <>
      <span
        ref={ref}
        aria-hidden="true"
        className="tabular-nums"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {shown}
      </span>
      <span className="sr-only">{value}</span>
    </>
  )
}
