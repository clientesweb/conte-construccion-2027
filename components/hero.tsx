'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { HOME_CONTENT, MODELS, formatPrice, getModelById } from '@/lib/models'
import { MODEL_TOUR_OPEN_EVENT } from '@/lib/events'
import { useSelection } from './selection-provider'
import { PlanTour } from './plan-tour-fullscreen'

const startingModel = MODELS.reduce((lowest, model) =>
  model.price < lowest.price ? model : lowest,
)
const startingPrice = formatPrice(startingModel.price, startingModel.currency)
const heroImage = getModelById(HOME_CONTENT.hero.imageModelId)
const tourModel = getModelById(HOME_CONTENT.tourModelId)

type NavigatorConnection = EventTarget & {
  saveData?: boolean
  effectiveType?: string
}

type NetworkNavigator = Navigator & {
  connection?: NavigatorConnection
}

export function Hero() {
  const { model } = useSelection()
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [videoPlaying, setVideoPlaying] = useState(false)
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
            src={heroImage.image}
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
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-steel/90 via-steel/15 to-steel/35" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-steel/75 via-steel/20 to-transparent" />
      <div aria-hidden data-hero-shade className="absolute inset-0 bg-steel opacity-0" />

      <div
        data-hero-content
        className="container-x relative z-10 flex flex-1 flex-col justify-between pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.75rem))] pt-[calc(5.5rem+env(safe-area-inset-top))] md:justify-end md:pb-14 md:pt-32 lg:justify-center lg:px-16 lg:pb-32 xl:px-24"
      >
        <div className="md:contents" style={{ containerType: 'inline-size' }}>
          <h1
            className="display max-w-6xl pl-2 text-[clamp(1.4rem,8.8cqi,3.5rem)] leading-[0.98] tracking-tight md:pl-0 md:text-[clamp(3.5rem,min(8vw,11vh),7rem)]"
            style={{ fontStretch: '118%' }}
          >
            <span className="line-mask">
              <span data-line-inner className="block">
                {HOME_CONTENT.hero.headline[0]}
              </span>
            </span>
            <span className="line-mask">
              <span data-line-inner className="block">
                {HOME_CONTENT.hero.headline[1].replace(
                  '{days}',
                  String(startingModel.deliveryDays),
                )}
              </span>
            </span>
          </h1>
          <div className="relative ml-2 mt-3 inline-flex w-fit max-w-full self-start px-[0.3em] py-[0.12em] text-[clamp(1.1rem,6.2cqi,2rem)] leading-none md:ml-0 md:mt-4 md:text-[clamp(1.75rem,4.2vw,4.5rem)]">
            <span
              aria-hidden
              data-price-highlight
              className="absolute inset-0 origin-left bg-primary"
              style={{ borderRadius: '0.3em' }}
            />
            <span
              data-price-text
              className="display relative whitespace-nowrap text-primary-foreground"
              style={{ fontStretch: '118%' }}
            >
              {HOME_CONTENT.hero.pricePrefix} {startingPrice}
            </span>
          </div>
        </div>

        <div data-hero className="ml-2 mt-7 flex flex-col items-start gap-2.5 sm:ml-0 sm:flex-row sm:items-center sm:gap-3 md:mt-10">
          <a
            href="#modelos"
            className="eyebrow group inline-flex min-h-12 w-fit max-w-full items-center justify-between gap-4 rounded-lg border border-transparent bg-primary py-1 pl-5 pr-1 text-primary-foreground transition-all hover:bg-steel-foreground active:scale-[0.97] sm:gap-6 sm:pl-7 sm:pr-2"
          >
            {HOME_CONTENT.hero.modelsAction}
            <span className="grid size-9 place-items-center rounded-full bg-steel text-steel-foreground transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </a>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`Recorrer virtualmente la vivienda ${tourModel.name}`}
            onClick={(event) =>
              window.dispatchEvent(
                new CustomEvent(MODEL_TOUR_OPEN_EVENT, { detail: event.currentTarget }),
              )
            }
            className="eyebrow group inline-flex min-h-12 w-fit max-w-full items-center justify-between gap-4 rounded-lg border border-steel-foreground/35 bg-steel/30 py-1 pl-5 pr-1 text-steel-foreground backdrop-blur-sm transition-colors hover:bg-steel-foreground hover:text-steel active:scale-[0.97] sm:gap-6 sm:pl-7 sm:pr-2"
          >
            Recorré la vivienda {tourModel.name}
            <span className="grid size-9 place-items-center rounded-full bg-steel text-steel-foreground transition-transform duration-300 group-hover:scale-110">
              <Play className="size-4 fill-current" aria-hidden />
            </span>
          </button>
        </div>
        </div>
      <PlanTour showTrigger={false} />
    </section>
  )
}
