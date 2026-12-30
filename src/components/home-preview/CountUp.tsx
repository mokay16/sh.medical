'use client'

import { useEffect, useRef } from 'react'

const DURATION = 1600

/**
 * A number that counts up from zero the first time it scrolls into view.
 * The final number is what the server sends and what screen readers hear; with reduced motion it simply stays put.
 */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const final = value.toFixed(decimals)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const show = (n: number) => el.setAttribute('data-now', n.toFixed(decimals))
    show(0)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / DURATION))
          show(value * (1 - (1 - t) ** 3))
          if (t < 1) frame = requestAnimationFrame(tick)
          else el.removeAttribute('data-now')
        }
        frame = requestAnimationFrame(tick)
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      el.removeAttribute('data-now')
    }
  }, [value, decimals])

  return (
    <span ref={ref} className="count-up">
      <span>{final}</span>
    </span>
  )
}
