'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, Maximize2 } from 'lucide-react'
import { formatPrice, HOME_CONTENT, MODELS } from '@/lib/models'

const FEATURED_MODELS = HOME_CONTENT.models.featuredModelIds.map((id) => {
  const model = MODELS.find((item) => item.id === id)
  if (!model) throw new Error(`Unknown featured model "${id}".`)
  return model
})

export function FeaturedModelsCarousel() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const updateActiveIndex = () => {
      const card = track.querySelector<HTMLElement>('[data-model-slide]')
      if (!card) return
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
      const step = card.getBoundingClientRect().width + gap
      if (step <= 0) return
      const nextIndex = Math.round(track.scrollLeft / step)
      setActiveIndex(Math.min(FEATURED_MODELS.length - 1, Math.max(0, nextIndex)))
    }

    track.addEventListener('scroll', updateActiveIndex, { passive: true })
    const observer = new ResizeObserver(updateActiveIndex)
    observer.observe(track)
    track.querySelectorAll('[data-model-slide]').forEach((card) => observer.observe(card))
    updateActiveIndex()

    return () => {
      track.removeEventListener('scroll', updateActiveIndex)
      observer.disconnect()
    }
  }, [])

  const move = (direction: -1 | 1) => {
    const track = trackRef.current
    const card = track?.querySelector<HTMLElement>('[data-model-slide]')
    if (!track || !card) return

    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth'
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior })
  }

  return (
    <section aria-labelledby="featured-models-title" className="mt-10 md:mt-14">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div data-reveal>
          <h3 id="featured-models-title" className="display text-2xl sm:text-3xl">
            {HOME_CONTENT.models.featuredHeading}
          </h3>
        </div>

        <div
          role="group"
          aria-label="Controles del carrusel"
          className="hidden shrink-0 gap-2 sm:flex lg:hidden"
        >
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={activeIndex === 0}
            aria-label="Ver modelos anteriores"
            className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={activeIndex >= FEATURED_MODELS.length - 1}
            aria-label="Ver modelos siguientes"
            className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-label="Modelos más vendidos de CONTE"
        tabIndex={0}
        className="flex flex-col gap-4 sm:flex-row sm:snap-x sm:snap-mandatory sm:overflow-x-auto sm:overscroll-x-contain sm:pb-3 sm:[scrollbar-width:none] sm:[&::-webkit-scrollbar]:hidden"
      >
        {FEATURED_MODELS.map((model, index) => (
          <article
            key={model.id}
            data-model-slide
            aria-label={`${model.name}, modelo ${index + 1} de ${FEATURED_MODELS.length}`}
            className="group flex w-full shrink-0 flex-col overflow-hidden rounded-pop border border-border bg-card text-card-foreground shadow-lg shadow-black/5 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-[86%] sm:snap-start md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
          >
            <Link
              href={`/modelos/${model.id}`}
              aria-label={`Ver detalles del modelo ${model.name}`}
              className="relative block aspect-[4/3] overflow-hidden bg-steel"
            >
              <Image
                src={model.image}
                alt={`Vivienda modelo ${model.name}`}
                fill
                sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 86vw"
                quality={75}
                loading="lazy"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="eyebrow absolute left-4 top-4 rounded-full border border-white/20 bg-steel/75 px-3 py-2 text-steel-foreground backdrop-blur-md">
                {model.deliveryDays} días
              </span>
            </Link>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <h4 className="display text-2xl leading-tight sm:text-3xl">{model.name}</h4>
                <p className="shrink-0 text-right">
                  <span className="eyebrow block text-[0.6rem] text-muted-foreground">Desde</span>
                  <span className="display text-sm sm:text-base">
                    {formatPrice(model.price, model.currency)}
                  </span>
                </p>
              </div>

              <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
                {model.tagline}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="size-3.5" aria-hidden />
                  {model.area} m²
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="size-3.5" aria-hidden />
                  {model.bedrooms} dorm.
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="size-3.5" aria-hidden />
                  {model.bathrooms} baño{model.bathrooms === 1 ? '' : 's'}
                </span>
              </div>

              <Link
                href={`/modelos/${model.id}`}
                className="eyebrow group/link mt-5 inline-flex min-h-11 items-center justify-between gap-3 rounded-lg bg-primary py-1 pl-4 pr-1 text-primary-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                Ver detalles
                <span className="grid size-9 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover/link:rotate-45">
                  <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
