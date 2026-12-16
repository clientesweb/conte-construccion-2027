'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { MODELS, formatPrice } from '@/lib/models'
import { modelInquiryUrl } from '@/lib/site'
import { WhatsAppIcon } from './whatsapp-icon'
import { useSelection } from './selection-provider'

const startingModel = MODELS.reduce((lowest, model) =>
  model.price < lowest.price ? model : lowest,
)
const startingPrice = formatPrice(startingModel.price, startingModel.currency)

type NavigatorConnection = EventTarget & {
  saveData?: boolean
  effectiveType?: string
}

type NetworkNavigator = Navigator & {
  connection?: NavigatorConnection
}

export function Hero() {
  const { model, color } = useSelection()
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [videoPlaying, setVideoPlaying] = useState(false)
  const inquiryUrl = modelInquiryUrl(model, color)

  useEffect(() => {
    const element = video.current
    if (!element) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileViewport = window.matchMedia('(max-width: 767px)')
    const connection = (navigator as NetworkNavigator).connection
    let waitingForPreloader = document.documentElement.classList.contains('preloading')
    let heroVisible = root.current
      ? getComputedStyle(root.current).visibility !== 'hidden'
      : true

    const onPreloaderComplete = () => {
      waitingForPreloader = false
      window.removeEventListener('conte:preloader-complete', onPreloaderComplete)
      syncPlayback()
    }

    const onHeroVisibilityChange = (event: Event) => {
      heroVisible = (event as CustomEvent<boolean>).detail
      syncPlayback()
    }

    const shouldSkipVideo = () =>
      connection?.saveData === true ||
      connection?.effectiveType === 'slow-2g' ||
      connection?.effectiveType === '2g'

    const syncPlayback = () => {
      if (
        reducedMotion.matches ||
        shouldSkipVideo() ||
        !heroVisible ||
        document.hidden
      ) {
        setVideoPlaying(false)
        element.pause()
        return
      }

      if (waitingForPreloader) {
        setVideoPlaying(false)
        element.pause()
        return
      }

      const source = mobileViewport.matches ? '/videos/hero-mobile.mp4' : '/videos/hero.mp4'
      if (element.dataset.source !== source) {
        setVideoPlaying(false)
        element.dataset.source = source
        element.src = source
        element.preload = mobileViewport.matches ? 'metadata' : 'auto'
        element.load()
      }

      void element.play().catch((error: unknown) => {
        if (
          error instanceof DOMException &&
          (error.name === 'NotAllowedError' || error.name === 'AbortError')
        ) {
          return
        }
        console.error('No se pudo reproducir el video del hero.', error)
      })
    }

    const onNetworkChange = () => syncPlayback()

    if (waitingForPreloader) {
      window.addEventListener('conte:preloader-complete', onPreloaderComplete)
    }
    window.addEventListener('conte:hero-visibility', onHeroVisibilityChange)
    document.addEventListener('visibilitychange', syncPlayback)
    connection?.addEventListener('change', onNetworkChange)
    syncPlayback()
    reducedMotion.addEventListener('change', syncPlayback)
    mobileViewport.addEventListener('change', syncPlayback)
    return () => {
      window.removeEventListener('conte:preloader-complete', onPreloaderComplete)
      window.removeEventListener('conte:hero-visibility', onHeroVisibilityChange)
      document.removeEventListener('visibilitychange', syncPlayback)
      connection?.removeEventListener('change', onNetworkChange)
      reducedMotion.removeEventListener('change', syncPlayback)
      mobileViewport.removeEventListener('change', syncPlayback)
      element.pause()
    }
  }, [])

  useGSAP(
    () => {
      let mm: ReturnType<typeof gsap.matchMedia> | undefined

      const start = () => {
        mm = gsap.matchMedia()
        mm.add(
          {
            desktop: '(min-width: 768px)',
            mobile: '(max-width: 767px)',
            motion: '(prefers-reduced-motion: no-preference)',
          },
          (context) => {
            const { desktop, mobile, motion } = context.conditions as Record<string, boolean>
            if (!motion || (!desktop && !mobile)) return

            const intro = gsap.timeline({ defaults: { ease: MOTION.easing.expressive } })
            const titleStart = 0.25
            const titleDuration = 1.2
            const titleStagger = 0.12
            const priceRevealDelay = 1.5
            const priceRevealAt = titleStart + titleDuration + titleStagger + priceRevealDelay
            intro.fromTo(
              '[data-hero-img]',
              { scale: desktop ? 1.2 : 1.08 },
              {
                scale: 1.02,
                duration: desktop ? 2.4 : 1.8,
                ease: MOTION.easing.standard,
              },
              0,
            )
            intro
              .fromTo(
                '[data-line-inner]',
                { yPercent: 115, y: 0 },
                { yPercent: 0, y: 0, duration: titleDuration, stagger: titleStagger },
                titleStart,
              )
              .fromTo(
                '[data-hero]',
                { opacity: 0, y: 24 },
                {
                  opacity: 1,
                  y: 0,
                  duration: MOTION.duration.reveal + 0.1,
                  stagger: 0.1,
                },
                0.6,
              )
              .fromTo(
                '[data-price-highlight]',
                { scaleX: 0 },
                { scaleX: 1, duration: 0.45, ease: MOTION.easing.soft },
                priceRevealAt,
              )
              .fromTo(
                '[data-price-text]',
                { clipPath: 'inset(0 100% 0 0)' },
                {
                  clipPath: 'inset(0 0% 0 0)',
                  duration: 0.38,
                  ease: MOTION.easing.soft,
                },
                priceRevealAt + 0.04,
              )

            const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }

            ScrollTrigger.create({
              trigger: root.current,
              start: 'bottom top',
              onEnter: () => {
                gsap.set(root.current, { autoAlpha: 0 })
                window.dispatchEvent(
                  new CustomEvent('conte:hero-visibility', { detail: false }),
                )
              },
              onLeaveBack: () => {
                gsap.set(root.current, { autoAlpha: 1 })
                window.dispatchEvent(
                  new CustomEvent('conte:hero-visibility', { detail: true }),
                )
              },
            })

            if (desktop) {
              gsap.to('[data-hero-bg]', { yPercent: 12, ease: 'none', scrollTrigger: scrub })
            }
            gsap.fromTo(
              '[data-hero-shade]',
              { opacity: 0 },
              { opacity: 0.85, ease: 'none', scrollTrigger: scrub },
            )
            gsap.to('[data-hero-content]', {
              yPercent: -10,
              opacity: 0,
              ease: 'none',
              scrollTrigger: { trigger: root.current, start: '15% top', end: '75% top', scrub: true },
            })
          },
        )
      }

      const html = document.documentElement
      if (html.classList.contains('preloading') && !html.classList.contains('preload-reveal')) {
        window.addEventListener('conte:preloader-reveal', start, { once: true })
      } else {
        start()
      }

      return () => {
        window.removeEventListener('conte:preloader-reveal', start)
        mm?.revert()
      }
    },
    { scope: root },
  )

  return (
    <section
      id="inicio"
      ref={root}
      className="sticky top-0 z-0 flex min-h-[max(100svh,32rem)] flex-col overflow-hidden bg-steel text-steel-foreground"
    >
      <div data-hero-bg className="absolute inset-0">
        <div data-hero-img className="absolute inset-0">
          <Image
            src="/images/models/modena-2d.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            aria-hidden
            className={`object-cover object-center transition-opacity duration-700 ease-out md:object-[62%_50%] ${
              videoPlaying ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <video
            ref={video}
            aria-hidden="true"
            className={`size-full object-cover object-center transition-opacity duration-700 ease-out md:object-[62%_50%] ${
              videoPlaying ? 'opacity-100' : 'opacity-0'
            }`}
            muted
            playsInline
            loop
            preload="none"
            onPlaying={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            onError={(event) => {
              setVideoPlaying(false)
              console.error('No se pudo cargar el video del hero.', event.currentTarget.error)
            }}
          />
        </div>
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-steel via-steel/30 to-steel/30" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-steel/80 via-steel/25 to-transparent" />
      <div aria-hidden data-hero-shade className="absolute inset-0 bg-steel opacity-0" />

      <div
        data-hero-content
        className="container-x relative z-10 flex flex-1 flex-col justify-between pb-[max(3rem,calc(env(safe-area-inset-bottom)+2rem))] pt-[calc(5rem+env(safe-area-inset-top))] md:justify-end md:pb-16 md:pt-32"
      >
        <div className="md:contents" style={{ containerType: 'inline-size' }}>
          <h1
            className="display max-w-5xl text-[clamp(1.6rem,11cqi,3.5rem)] md:text-[clamp(3.5rem,min(8.4vw,13vh),8.25rem)]"
            style={{ fontStretch: '118%' }}
          >
            <span className="line-mask">
              <span data-line-inner className="block">
                Tu casa propia
              </span>
            </span>
            <span className="line-mask">
              <span data-line-inner className="block">
                en {startingModel.deliveryDays} días
              </span>
            </span>
          </h1>
          <div className="relative mt-1 inline-flex w-fit self-start overflow-hidden px-[0.08em] py-[0.06em] text-[clamp(1.1rem,6.2cqi,2rem)] leading-none md:text-[clamp(2rem,5.2vw,5.5rem)]">
            <span
              aria-hidden
              data-price-highlight
              className="absolute inset-0 origin-left bg-primary"
              style={{ borderRadius: '0.18em 0.08em 0.12em 0.04em' }}
            />
            <span
              data-price-text
              className="display relative whitespace-nowrap text-primary-foreground"
              style={{ fontStretch: '118%' }}
            >
              Desde {startingPrice}
            </span>
          </div>
        </div>

        <div data-hero className="flex flex-col gap-3 sm:flex-row md:mt-10 md:justify-start">
          <a
            href="#modelos"
            className="eyebrow group inline-flex min-h-14 items-center justify-between gap-8 bg-primary px-7 py-5 text-primary-foreground transition-colors hover:bg-steel-foreground active:scale-[0.98]"
          >
            Ver modelos
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
          <a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow inline-flex min-h-14 items-center justify-start border border-steel-foreground/30 px-7 py-5 text-steel-foreground/80 transition-colors hover:text-steel-foreground hover:underline hover:underline-offset-4 active:scale-[0.98] sm:border-0"
          >
            <WhatsAppIcon className="mr-2 size-5 shrink-0 text-[#25D366]" />
            Consultar por {model.name}
          </a>
        </div>
      </div>
    </section>
  )
}
