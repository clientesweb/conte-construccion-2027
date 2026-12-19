'use client'

import { gsap, MOTION, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/gsap'
import { SCROLL_TO_EVENT } from '@/lib/events'

type ScrollToDetail = { target: HTMLElement; hash: string }

/**
 * Comportamientos globales de scroll, guiados por atributos de datos:
 *  - data-reveal            entrada con fade + desplazamiento (en lote, con stagger)
 *  - data-parallax="n"      parallax de imagen (n = % de desplazamiento)
 *  - data-count="n"         contador animado (data-from, data-prefix, data-suffix)
 *  - data-line="x|y"        línea que se dibuja con el scroll
 *  - #scroll-progress       barra de progreso de lectura
 * También gestiona el scroll suave a anclas internas.
 */
export function ScrollMotion() {
  useGSAP(() => {
    let mm: ReturnType<typeof gsap.matchMedia> | undefined

    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]')
      const hash = anchor?.getAttribute('href')
      if (event.defaultPrevented || !anchor || !hash || hash === '#') return
      const target = document.getElementById(hash.slice(1))
      if (!target) return
      event.preventDefault()
      window.dispatchEvent(new CustomEvent(SCROLL_TO_EVENT, { detail: { target, hash } }))
    }

    const onScrollTo = (event: Event) => {
      const detail = (event as CustomEvent<ScrollToDetail>).detail
      if (!detail?.target?.isConnected) return
      const { target, hash } = detail
      const headerOffset = document.querySelector<HTMLElement>('header')?.offsetHeight ?? 0
      const targetOffset = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
      const targetY =
        window.scrollY + target.getBoundingClientRect().top - Math.max(headerOffset, targetOffset)
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      })
      history.replaceState(null, '', hash)
    }

    document.addEventListener('click', onClick)
    window.addEventListener(SCROLL_TO_EVENT, onScrollTo)
    const refresh = () => ScrollTrigger.refresh()

    const start = () => {
      mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const expandElements = gsap.utils.toArray<HTMLElement>('[data-expand]')

        ScrollTrigger.batch('[data-reveal]', {
          start: 'clamp(top 90%)',
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { opacity: 0, y: 36 },
              {
                opacity: 1,
                y: 0,
                duration: MOTION.duration.reveal,
                ease: MOTION.easing.standard,
                stagger: 0.09,
                overwrite: true,
              },
            ),
        })

        gsap.utils.toArray<HTMLElement>('[data-heading]').forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 88%',
            once: true,
            onEnter: () =>
              gsap.fromTo(
                el.querySelectorAll('[data-word]'),
                { yPercent: 115, y: 0 },
                {
                  yPercent: 0,
                  y: 0,
                  duration: MOTION.duration.heading,
                  ease: MOTION.easing.expressive,
                  stagger: 0.07,
                },
              ),
          })
        })

        // Los paneles de color se abren al entrar, como una cortina que se expande.
        expandElements.forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: `inset(${Math.min(56, Math.max(24, window.innerHeight * 0.05))}px 2.5% 0 2.5%)` },
            {
              clipPath: 'inset(0)',
              ease: MOTION.easing.linear,
              scrollTrigger: {
                trigger: el,
                start: 'top 98%',
                end: 'top 30%',
                scrub: true,
                onLeave: () => {
                  el.dataset.expanded = 'true'
                  gsap.set(el, { clipPath: 'none' })
                },
                onEnterBack: () => {
                  delete el.dataset.expanded
                },
                onLeaveBack: () => {
                  delete el.dataset.expanded
                },
              },
            },
          )
        })

        const desktopMotion = gsap.matchMedia()
        desktopMotion.add('(min-width: 1024px)', () => {
          gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
            const image = el.querySelector('img')
            if (image) {
              gsap.fromTo(
                image,
                { scale: 1.14 },
                {
                  scale: 1,
                  duration: MOTION.duration.image,
                  ease: MOTION.easing.standard,
                  scrollTrigger: { trigger: el.parentElement, start: 'top 88%', once: true },
                },
              )
            }
            const amount = Number(el.dataset.parallax) || 8
            gsap.fromTo(
              el,
              { yPercent: -amount },
              {
                yPercent: amount,
                ease: MOTION.easing.linear,
                scrollTrigger: {
                  trigger: el.parentElement,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              },
            )
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const end = Number(el.dataset.count)
          const start = Number(el.dataset.from ?? 0)
          const prefix = el.dataset.prefix ?? ''
          const suffix = el.dataset.suffix ?? ''
          const state = { value: start }
          el.textContent = `${prefix}${start}${suffix}`
          gsap.to(state, {
            value: end,
            duration: MOTION.duration.counter,
            ease: MOTION.easing.soft,
            scrollTrigger: { trigger: el, start: 'top 96%', once: true },
            onUpdate: () => {
              el.textContent = `${prefix}${Math.round(state.value)}${suffix}`
            },
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-line]').forEach((el) => {
          const vertical = el.dataset.line === 'y'
          gsap.fromTo(
            el,
            vertical ? { scaleY: 0 } : { scaleX: 0 },
            {
              ...(vertical ? { scaleY: 1 } : { scaleX: 1 }),
              ease: MOTION.easing.linear,
              scrollTrigger: {
                trigger: el.parentElement,
                start: 'top 75%',
                end: 'bottom 55%',
                scrub: true,
              },
            },
          )
        })

        gsap.to('#scroll-progress', {
          scaleX: 1,
          ease: MOTION.easing.linear,
          scrollTrigger: { start: 0, end: 'max', scrub: 0.25 },
        })

        return () => {
          desktopMotion.revert()
          expandElements.forEach((el) => delete el.dataset.expanded)
        }
      })

      window.addEventListener('load', refresh)
      document.fonts?.ready.then(refresh)
    }

    const html = document.documentElement
    const waitForPreloader = html.classList.contains('preloading') && !html.classList.contains('preload-reveal')
    if (waitForPreloader) {
      window.addEventListener('conte:preloader-reveal', start, { once: true })
    } else {
      start()
    }

    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener(SCROLL_TO_EVENT, onScrollTo)
      window.removeEventListener('conte:preloader-reveal', start)
      window.removeEventListener('load', refresh)
      mm?.revert()
    }
  }, [])

  return null
}
