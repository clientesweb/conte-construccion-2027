'use client'

import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'

export function IncludedMotion() {
  useGSAP(() => {
    const list = document.getElementById('incluye-lista')
    const section = list?.closest<HTMLElement>('section')
    if (!list || !section) return

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const rows = gsap.utils.toArray<HTMLElement>('[data-incluye-row]', list)
      const parts = new Map<HTMLElement, { badge: HTMLElement | null; path: SVGPathElement | null }>()

      rows.forEach((row) => {
        const badge = row.querySelector<HTMLElement>('[data-check]')
        const path = row.querySelector<SVGPathElement>('[data-check-path]')
        parts.set(row, { badge, path })
        if (badge) gsap.set(badge, { scale: 0 })
        if (path) gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 })
      })

      if (rows.length) {
        ScrollTrigger.batch(rows, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            const timeline = gsap.timeline()
            batch.forEach((row, index) => {
              const partsForRow = parts.get(row as HTMLElement)
              if (!partsForRow) return

              const at = index * 0.09
              if (partsForRow.badge) {
                timeline.to(
                  partsForRow.badge,
                  { scale: 1, duration: 0.45, ease: 'back.out(2.4)' },
                  at,
                )
              }
              if (partsForRow.path) {
                timeline.to(
                  partsForRow.path,
                  { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' },
                  at + 0.12,
                )
              }
            })
          },
        })
      }
    })

    mm.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
      const bars = gsap.utils.toArray<HTMLElement>('[data-incluye-progress]', section)

      if (!bars.length) return

      gsap.fromTo(
        bars,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: MOTION.easing.linear,
          scrollTrigger: {
            trigger: list,
            start: 'top 65%',
            end: 'bottom 80%',
            scrub: 0.3,
          },
        },
      )
    })

    return () => mm.revert()
  }, [])

  return null
}
