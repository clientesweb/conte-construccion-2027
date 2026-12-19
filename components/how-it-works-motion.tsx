'use client'

import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'

export function HowItWorksMotion() {
  useGSAP(() => {
    const section = document.getElementById('como-funciona')
    const panel = section?.querySelector<HTMLElement>('[data-step-cta]')
    if (!panel) return

    const button = panel.querySelector<HTMLElement>('[data-step-cta-button]')
    const glow = panel.querySelector<HTMLElement>('[data-step-cta-glow]')
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let timeline: gsap.core.Timeline | null = null
      let revealed = false

      const reveal = () => {
        if (revealed) return
        revealed = true
        timeline = gsap.timeline()
        timeline.fromTo(
          panel,
          { autoAlpha: 0, y: 38, scale: 0.95 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: MOTION.duration.reveal,
            ease: 'back.out(1.5)',
            overwrite: 'auto',
          },
        )
        if (glow) {
          timeline.fromTo(
            glow,
            { scale: 0.55, opacity: 0 },
            { scale: 1, opacity: 0.6, duration: 0.9, ease: MOTION.easing.soft },
            0.12,
          )
        }
        if (button) {
          timeline.fromTo(
            button,
            { scale: 0.92, boxShadow: '0 0 0 rgb(252 88 1 / 0)' },
            {
              scale: 1,
              boxShadow: '0 12px 32px rgb(252 88 1 / 0.32)',
              duration: 0.7,
              ease: 'back.out(1.8)',
            },
            0.34,
          )
        }
      }

      const cleanup = () => {
        timeline?.kill()
        gsap.set(panel, { clearProps: 'all' })
        if (button) gsap.set(button, { clearProps: 'all' })
        if (glow) gsap.set(glow, { clearProps: 'all' })
      }

      if (panel.getBoundingClientRect().top <= window.innerHeight * 0.82) {
        reveal()
        return cleanup
      }

      gsap.set(panel, { autoAlpha: 0, y: 38, scale: 0.95 })
      const trigger = ScrollTrigger.create({
        trigger: panel,
        start: 'top 82%',
        once: true,
        onEnter: reveal,
      })

      return () => {
        trigger.kill()
        cleanup()
      }
    })

    return () => mm.revert()
  }, [])

  return null
}
