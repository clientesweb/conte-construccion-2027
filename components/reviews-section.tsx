'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MessageSquarePlus,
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
  const [rating, setRating] = useState(5)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reviewCardRef = useRef<HTMLDivElement>(null)
  const submitTimer = useRef<number | null>(null)
  const activeReview = DEMO_REVIEWS[activeIndex] ?? DEMO_REVIEWS[0]
  const previousReviewId = useRef(activeReview.id)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(
    () => () => {
      if (submitTimer.current !== null) window.clearTimeout(submitTimer.current)
    },
    [],
  )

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

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    if (!name.trim() || !text.trim()) {
      setStatus('Completá tu nombre y tu reseña para continuar.')
      return
    }

    setStatus('')
    setIsSubmitting(true)
    submitTimer.current = window.setTimeout(() => {
      submitTimer.current = null
      setIsSubmitting(false)
      setName('')
      setText('')
      setRating(5)
      setFormOpen(false)
      setStatus('Tu reseña fue enviada. ¡Gracias por compartir tu experiencia!')
    }, 900)
  }

  const changeReview = (direction: -1 | 1) => {
    setActiveIndex((index) => (index + direction + DEMO_REVIEWS.length) % DEMO_REVIEWS.length)
  }

  return (
    <section
      id="opiniones"
      className="relative overflow-hidden bg-steel py-10 text-steel-foreground md:py-14"
    >
      <div
        aria-hidden
        className="hatch pointer-events-none absolute inset-x-0 top-0 h-2 text-steel-foreground/10 md:h-3"
      />

      <div className="container-x">
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label="Opiniones de clientes"
          className="mx-auto max-w-4xl"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setFocused(false)
            }
          }}
        >
          <div
            ref={reviewCardRef}
            data-reveal
            className="relative border border-steel-border bg-background px-5 py-6 text-foreground sm:px-8 sm:py-8 md:px-10 md:py-9"
            aria-live={focused ? 'polite' : 'off'}
          >
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-primary" />
            <div className="flex items-center justify-between gap-4">
              <div
                role="img"
                aria-label={`${activeReview.rating} de 5 estrellas`}
                className="flex gap-1 text-primary"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    className={`size-4 ${index < activeReview.rating ? 'fill-current' : 'text-border'}`}
                    aria-hidden
                  />
                ))}
              </div>
              <span className="flex items-center gap-3">
                <span className="eyebrow text-xs text-muted-foreground">
                  {activeIndex + 1} / {DEMO_REVIEWS.length}
                </span>
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-[auto_1fr] sm:gap-5">
              <Quote className="size-7 fill-primary/10 text-primary sm:mt-1 sm:size-9" aria-hidden />
              <blockquote className="display text-xl leading-snug sm:text-2xl md:text-3xl">
                “{activeReview.text}”
              </blockquote>
            </div>
            {activeReview.name && (
              <p className="mt-5 text-sm font-semibold text-muted-foreground sm:pl-14">
                {activeReview.name}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setFormOpen((open) => !open)
                setStatus('')
              }}
              aria-expanded={formOpen}
              aria-controls="review-form"
              className="eyebrow inline-flex min-h-11 items-center gap-2 border border-steel-border px-4 py-3 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
            >
              <MessageSquarePlus className="size-4" aria-hidden />
              {formOpen ? 'Cerrar' : 'Dejá tu reseña'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeReview(-1)}
                aria-label="Ver reseña anterior"
                className="flex size-11 items-center justify-center border border-steel-border transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => changeReview(1)}
                aria-label="Ver siguiente reseña"
                className="flex size-11 items-center justify-center border border-steel-border transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          </div>

          {formOpen && (
            <form
              id="review-form"
              onSubmit={submitReview}
              className="mt-5 grid gap-4 border border-steel-border bg-steel/70 p-5 sm:grid-cols-2 sm:gap-5 md:p-6"
            >
              <label className="flex flex-col gap-2">
                <span className="eyebrow text-steel-muted">Tu nombre</span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  disabled={isSubmitting}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Nombre y apellido"
                  className="h-12 border border-steel-border bg-background px-3 text-base text-foreground outline-none transition-colors focus:border-primary"
                />
              </label>

              <fieldset>
                <legend className="eyebrow mb-2 text-steel-muted">Tu calificación</legend>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1
                    return (
                      <button
                        key={value}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setRating(value)}
                        aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                        aria-pressed={rating === value}
                        className="flex size-10 items-center justify-center transition-transform hover:scale-110"
                      >
                        <Star
                          className={`size-5 ${
                            value <= rating ? 'fill-primary text-primary' : 'text-steel-muted'
                          }`}
                          aria-hidden
                        />
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <label className="flex flex-col gap-2 sm:col-span-2">
                <span className="eyebrow text-steel-muted">Tu reseña</span>
                <textarea
                  required
                  maxLength={600}
                  rows={3}
                  value={text}
                  disabled={isSubmitting}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Contanos cómo fue tu experiencia..."
                  className="resize-y border border-steel-border bg-background px-3 py-3 text-base leading-relaxed text-foreground outline-none transition-colors focus:border-primary"
                />
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="eyebrow inline-flex min-h-12 items-center justify-center gap-2 bg-primary px-5 py-3 text-primary-foreground transition-colors hover:bg-steel-foreground disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:justify-self-start"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                    Enviando reseña...
                  </>
                ) : (
                  'Enviar reseña'
                )}
              </button>
            </form>
          )}
          {status && (
            <p role="status" className="mt-4 text-sm text-steel-muted">
              {status}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
