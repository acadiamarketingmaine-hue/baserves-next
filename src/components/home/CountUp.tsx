'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/components/a11y'

/**
 * A figure that counts up once, the first time it scrolls into view.
 *
 * The server renders the true number, so crawlers, no-JS visitors and anyone
 * who wants less motion (OS setting or the Reader Assist "Stop animations"
 * toggle) always read the real figure. Only when the number starts below the
 * fold does it reset to 0 and count up on arrival. A screen reader gets the
 * final number from the hidden copy, never the running count.
 */
export default function CountUp({ value, durationMs = 1100 }: { value: number; durationMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(value)

  useEffect(() => {
    if (reduced) {
      setShown(value)
      return
    }
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    // Already on screen (or scrolled past) at load: keep the true number.
    if (el.getBoundingClientRect().top < window.innerHeight) return

    setShown(0)
    let raf = 0
    let started = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return
        started = true
        io.disconnect()
        const t0 = performance.now()
        const tick = (now: number) => {
          const p = Math.min((now - t0) / durationMs, 1)
          setShown(Math.round(value * (1 - Math.pow(1 - p, 3))))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value, durationMs, reduced])

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {shown}
      </span>
      <span className="sr-only">{value}</span>
    </>
  )
}
