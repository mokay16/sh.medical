'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@/components/ui'

/**
 * Slides of cards that move sideways by swipe, arrows or dots. As a slide arrives, its photos and text ease into place.
 * It never moves by itself, and it is a plain sideways scroller without JavaScript or with reduced motion.
 */
export function CardSlider({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [{ count, index }, setSlide] = useState({ count: 0, index: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const count = Math.max(1, Math.round(el.scrollWidth / el.clientWidth))
      const index = Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth))
      setSlide((s) => (s.count === count && s.index === index ? s : { count, index }))
    }
    const size = new ResizeObserver(update)
    size.observe(el)
    el.addEventListener('scroll', update, { passive: true })

    // Cards count as arrived only while their slide is showing, so the motion replays on every slide change.
    const cards = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.target as HTMLElement).toggleAttribute('data-on', e.isIntersecting)),
      { root: el, rootMargin: '9999px 0px', threshold: 0.35 },
    )
    el.querySelectorAll('.pop-card').forEach((c) => cards.observe(c))
    // Hold the first slide's motion until the slider itself is on screen.
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.setAttribute('data-seen', '')
        seen.disconnect()
      },
      { rootMargin: '0px 0px -15% 0px' },
    )
    seen.observe(el)
    // Photos on later slides would otherwise start loading only once they slide in.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
        near.disconnect()
      },
      { rootMargin: '600px 0px' },
    )
    near.observe(el)
    el.setAttribute('data-anim', '')
    return () => {
      size.disconnect()
      cards.disconnect()
      seen.disconnect()
      near.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])

  const go = (to: number) => {
    const el = ref.current
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollTo({ left: to * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <div className="pop-slider" role="group" aria-roledescription="carousel" aria-label={label}>
      <div ref={ref} className="pop-track">
        {children}
      </div>
      <div className="pop-nav" hidden={count < 2}>
        <button type="button" className="pop-arrow" aria-label="Previous departments" aria-disabled={index === 0} onClick={() => index > 0 && go(index - 1)}>
          <Icon name="arrow_forward" size={22} />
        </button>
        <div className="pop-dots">
          {Array.from({ length: count }, (_, i) => (
            <button key={i} type="button" aria-label={`Slide ${i + 1} of ${count}`} aria-current={i === index || undefined} onClick={() => go(i)} />
          ))}
        </div>
        <button type="button" className="pop-arrow" aria-label="Next departments" aria-disabled={index === count - 1} onClick={() => index < count - 1 && go(index + 1)}>
          <Icon name="arrow_forward" size={22} />
        </button>
      </div>
    </div>
  )
}
