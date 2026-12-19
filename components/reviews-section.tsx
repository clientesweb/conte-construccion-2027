'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
} from 'lucide-react'
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap'

type Review = {
  id: string
  name?: string
  rating: number
  text: string
}

const DEMO_REVIEWS: Review[] = [
  {
    id: 'demo-1',
    rating: 5,
    text: 'Nos acompañaron desde la elección del modelo y nos explicaron cada paso con claridad. Nos sentimos muy bien asesorados.',
  },
  {
    id: 'demo-2',
    rating: 5,
    text: 'Buscábamos una casa práctica para nuestro terreno. Nos gustó el diseño y la atención del equipo durante el montaje.',
  },
  {
    id: 'demo-3',
    rating: 5,
    text: 'Estuvieron atentos a nuestras consultas durante todo el proceso. La experiencia fue clara y ordenada.',
  },
  {
    id: 'demo-4',
    rating: 5,
    text: 'El sistema de paneles hizo que el montaje fuera muy ágil. Nos gustaron mucho las terminaciones de la vivienda.',
  },
  {
    id: 'demo-5',
    rating: 5,
    text: 'Nos ayudaron a elegir una distribución que se adapta a nuestra familia y nos acompañaron en cada decisión.',
  },
]

export function ReviewsSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reviewCardRef = useRef<HTMLDivElement>(null)
  const activeReview = DEMO_REVIEWS[activeIndex] ?? DEMO_REVIEWS[0]
  const previousReviewId = useRef(activeReview.id)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (reducedMotion || hovered || focused || DEMO_REVIEWS.length < 2) return
    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % DEMO_REVIEWS.length)
    }, 6000)
    return () => window.clearInterval(interval)
  }, [focused, hovered, reducedMotion])

  useGSAP(
    () => {
      const card = reviewCardRef.current
      if (previousReviewId.current === activeReview.id) return
      previousReviewId.current = activeReview.id
      if (!card || prefersReducedMotion()) return
      gsap.fromTo(
        card,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION.duration.reveal,
          ease: MOTION.easing.expressive,
        },
      )
    },
    { scope: reviewCardRef, dependencies: [activeReview.id], revertOnUpdate: true },
  )

  const changeReview = (direction: -1 | 1) => {
    setActiveIndex((index) => (index + direction + DEMO_REVIEWS.length) % DEMO_REVIEWS.length)
  }

  return (
    <section
      id="opiniones"
      aria-label="Opiniones de clientes"
      className="relative overflow-hidden bg-background py-10 text-foreground md:py-16"
    >
      <div
        aria-hidden
        className="hatch pointer-events-none absolute inset-x-0 top-0 h-2 text-foreground/10 md:h-3"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-16 size-96 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="container-x">
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label="Opiniones de clientes"
          className="mx-auto max-w-6xl"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setFocused(false)
            }
          }}
        >
          <article
            ref={reviewCardRef}
            data-reveal
            className="card-pop relative flex min-h-[20rem] flex-col overflow-hidden rounded-pop bg-steel p-5 text-steel-foreground shadow-2xl shadow-black/15 sm:min-h-[21rem] sm:p-8 lg:p-10"
            aria-live={focused ? 'polite' : 'off'}
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-primary" />
            <div
              role="img"
              aria-label={`${activeReview.rating} de 5 estrellas`}
              className="flex gap-1 text-sun"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  className={`size-4 ${index < activeReview.rating ? 'fill-current' : 'text-white/20'}`}
                  aria-hidden
                />
              ))}
            </div>

            <div className="relative mt-7 flex-1 sm:mt-9">
              <Quote
                className="absolute -right-1 -top-4 size-14 rotate-180 fill-primary/15 text-primary/30 sm:size-20"
                aria-hidden
              />
              <blockquote className="display relative z-10 max-w-5xl pr-12 text-xl leading-snug sm:text-2xl lg:pr-24 lg:text-4xl">
                “{activeReview.text}”
              </blockquote>
            </div>

            <div className="mt-8 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
              <div className="min-w-0">
                <p className="eyebrow text-xs text-primary">Experiencia de cliente</p>
                {activeReview.name && (
                  <p className="mt-1 truncate text-sm font-semibold">{activeReview.name}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => changeReview(-1)}
                  aria-label="Ver reseña anterior"
                  className="grid size-11 place-items-center rounded-full border border-white/15 transition-colors hover:border-primary hover:bg-primary"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => changeReview(1)}
                  aria-label="Ver reseña siguiente"
                  className="grid size-11 place-items-center rounded-full border border-white/15 transition-colors hover:border-primary hover:bg-primary"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </div>
            </div>
          </article>

        </div>
      </div>
    </section>
  )
}
