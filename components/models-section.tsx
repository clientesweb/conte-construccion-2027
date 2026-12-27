'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Bath, BedDouble, Maximize2 } from 'lucide-react'
import { HOME_CONTENT, MODELS, formatPrice, getModelImageForFinish } from '@/lib/models'
import { Heading } from './heading'
import { gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import { useSelection } from './selection-provider'
import { FinishColorPicker } from './finish-color-picker'

export function ModelsSection() {
  const { model, color, setModelId, setColorId } = useSelection()
  const stage = useRef<HTMLDivElement>(null)
  const viewer = useRef<HTMLDivElement>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const [loadedId, setLoadedId] = useState(model.id)
  const loadedRef = useRef(loadedId)
  loadedRef.current = loadedId

  const shown = MODELS.find((item) => item.id === loadedId) ?? model
  const imageSrc = getModelImageForFinish(model, color.id)
  const selectModel = (id: string) => {
    setModelId(id)
    if (stage.current && stage.current.getBoundingClientRect().top < 80) {
      stage.current.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }

  useEffect(() => {
    return () => {
      tween.current?.kill()
      tween.current = null
    }
  }, [model.id])

  useGSAP(
    () => {
      if (loadedRef.current === model.id && !tween.current) return
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '[data-model-info]',
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.05,
          ease: MOTION.easing.standard,
          overwrite: true,
        },
      )
    },
    { scope: viewer, dependencies: [model.id] },
  )

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    if (loadedRef.current === model.id) return
    const target = event.currentTarget
    if (prefersReducedMotion()) {
      setLoadedId(model.id)
      return
    }
    tween.current?.kill()
    tween.current = gsap.fromTo(
      target,
      { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
      {
        clipPath: 'inset(0 0% 0 0)',
        duration: 0.9,
        ease: MOTION.easing.transition,
        onComplete: () => {
          tween.current = null
          setLoadedId(model.id)
        },
      },
    )
  }

  return (
    <section
      id="modelos"
      className="relative scroll-mt-16 overflow-hidden bg-background py-16 md:scroll-mt-[80px] md:py-24 lg:py-32"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip">
        <div className="blob absolute -left-24 top-24 size-72 bg-primary/15 md:size-96" />
        <div className="blob absolute -right-20 bottom-40 size-64 bg-sun/60 md:size-80" />
      </div>

      <div className="container-x relative">
        <Heading className="text-4xl sm:text-6xl lg:text-7xl">{HOME_CONTENT.models.heading}</Heading>

        <div ref={viewer} data-reveal className="mt-10 md:mt-14">
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="relative order-1 lg:order-none lg:col-span-8 lg:col-start-1 lg:row-start-1">
              <div
                ref={stage}
                className="model-gallery-fullbleed relative aspect-[4/3] scroll-mt-20 overflow-hidden bg-transparent md:rounded-pop md:bg-steel md:shadow-2xl md:shadow-black/20 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[600px]"
              >
                <div data-parallax="4" className="absolute inset-[-5%] will-change-transform">
                  {shown.id !== model.id && (
                    <Image
                      key={shown.id}
                      src={shown.image}
                      alt=""
                      aria-hidden
                      fill
                      sizes="(min-width: 1024px) 66vw, 100vw"
                      className="object-cover"
                    />
                  )}
                  <Image
                    key={imageSrc}
                    src={imageSrc}
                    alt={`Render de la vivienda modelo ${model.name}, de ${model.area} metros cuadrados${model.finishImages?.[color.id] ? ` con terminación ${color.name}` : ''}`}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    quality={80}
                    onLoad={handleImageLoad}
                    className={cn('object-cover', loadedId !== model.id && 'opacity-0')}
                  />
                </div>
              </div>

            </div>

            <div
              className="card-pop relative z-10 order-2 mx-3 -mt-12 flex min-w-0 flex-col gap-6 rounded-pop bg-card p-4 shadow-2xl shadow-black/15 sm:p-6 md:mx-8 md:p-8 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mx-0 lg:mt-0 lg:self-center lg:rotate-1"
              aria-live="polite"
            >
              <div data-model-info className="flex min-w-0 flex-col gap-2">
                <div className="flex min-w-0 items-baseline justify-between gap-2">
                  <h3
                    className="display min-w-0 flex-1 text-[clamp(1.125rem,5vw,2.25rem)] leading-none sm:text-[clamp(2rem,4vw,2.5rem)]"
                    style={{ fontStretch: '115%' }}
                  >
                    <Link
                      href={`/modelos/${model.id}`}
                      prefetch
                      onClick={(event) => startModelTransition(event, model)}
                      className="block truncate transition-colors hover:text-primary"
                    >
                      {model.name}
                    </Link>
                  </h3>
                  <p className="flex shrink-0 items-baseline gap-1 whitespace-nowrap">
                    <span className="eyebrow text-[0.55rem] text-muted-foreground sm:text-xs">
                      Desde
                    </span>
                    <span
                      className="display text-[clamp(0.75rem,4vw,1.125rem)] sm:text-xl"
                      style={{ fontStretch: '112%' }}
                    >
                      {formatPrice(model.price, model.currency)}
                    </span>
                  </p>
                </div>
                <p className="text-sm text-muted-foreground sm:text-base">
                  Entrega estimada en {model.deliveryDays} días
                </p>
              </div>

              <dl data-model-info className="flex flex-col gap-4">
                <div className="grid min-w-0 grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl bg-muted">
                  <Spec icon={<Maximize2 className="size-4" aria-hidden />} value={String(model.area)} unit="m²" label="Superficie" />
                  <Spec icon={<BedDouble className="size-4" aria-hidden />} value={String(model.bedrooms)} label={model.bedrooms === 1 ? 'Dorm.' : 'Dorms.'} />
                  <Spec
                    icon={<Bath className="size-4" aria-hidden />}
                    value={String(model.bathrooms)}
                    label={model.bathrooms === 1 ? 'Baño' : 'Baños'}
                  />
                </div>
                <div className="flex flex-col gap-3 rounded-pop bg-muted p-4">
                  <dt className="eyebrow text-muted-foreground">
                    Terminación exterior · {color.name}
                  </dt>
                  <dd>
                    <FinishColorPicker
                      colorId={color.id}
                      onSelect={setColorId}
                      model={model}
                    />
                  </dd>
                </div>
              </dl>

              <div data-model-info>
                <Link
                  href={`/modelos/${model.id}`}
                  prefetch
                  onClick={(event) => startModelTransition(event, model)}
                  aria-label={`Ver detalles del modelo ${model.name}`}
                  className="eyebrow group inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-lg bg-primary py-2 pl-5 pr-2 text-primary-foreground transition-all hover:bg-foreground hover:text-background active:scale-[0.97]"
                >
                  Ver detalles
                  <span className="grid size-10 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </Link>
              </div>
            </div>

            <div
              className="order-3 mt-10 lg:order-none lg:col-span-12 lg:row-start-2 lg:mt-24"
              role="group"
              aria-label="Elegir otro modelo"
            >
              <p className="eyebrow mb-4 text-muted-foreground sm:mb-5">Otros modelos</p>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {MODELS.filter((item) => item.id !== model.id).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectModel(item.id)}
                    aria-label={`Mostrar ${item.name}, ${item.area} metros cuadrados, ${item.bedrooms} dormitorios, desde ${formatPrice(item.price, item.currency)}`}
                    className="group min-w-0 rounded-[1.4rem] bg-card p-2.5 text-left shadow-lg shadow-black/10 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:rounded-[1.75rem] sm:p-3.5"
                  >
                    <span className="relative block aspect-[1.48] w-full overflow-hidden rounded-[1.1rem] bg-steel sm:rounded-[1.35rem]">
                      <Image
                        src={item.image}
                        alt={`Vivienda modelo ${item.name}`}
                        fill
                        sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 48vw"
                        quality={70}
                        loading="lazy"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </span>
                    <span
                      className="mt-2.5 block min-w-0 px-0.5 sm:mt-3"
                      style={{ containerType: 'inline-size' }}
                    >
                      <span className="display block min-w-0 text-[clamp(0.7rem,6.5cqi,1.5rem)] leading-tight">
                        <span>{item.name}</span>
                        <span aria-hidden className="mx-1 text-primary">|</span>
                        <span className="whitespace-nowrap">{item.area} m²</span>
                      </span>
                    </span>
                    <span className="mt-2.5 flex min-h-9 items-center justify-center gap-2 rounded-full bg-muted px-2 text-[clamp(0.62rem,2.8vw,1rem)] font-semibold leading-tight sm:mt-3 sm:min-h-11 sm:gap-2.5 sm:px-3">
                      <BedDouble
                        aria-hidden
                        className="size-4 shrink-0 text-primary sm:size-5"
                        strokeWidth={2.5}
                      />
                      <span>
                        {item.bedrooms} dormitorio{item.bedrooms === 1 ? '' : 's'}
                      </span>
                    </span>
                    <span className="display mt-2.5 flex min-h-10 items-center justify-center rounded-xl bg-primary px-2 text-center text-[clamp(0.82rem,3.7vw,1.55rem)] leading-none text-primary-foreground sm:mt-3 sm:min-h-14 sm:rounded-[1.1rem] sm:px-3">
                      {formatPrice(item.price, item.currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function startModelTransition(
  event: React.MouseEvent<HTMLAnchorElement>,
  model: (typeof MODELS)[number],
) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }

  event.preventDefault()
  window.dispatchEvent(
    new CustomEvent('conte:model-transition', {
      detail: { href: `/modelos/${model.id}`, name: model.name },
    }),
  )
}

function Spec({
  icon,
  value,
  unit,
  label,
}: {
  icon: React.ReactNode
  value: string
  unit?: string
  label: string
}) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1.5 px-1 py-2 text-center">
      <dt className="flex min-w-0 items-center justify-center gap-1 text-muted-foreground">
        <span className="hidden shrink-0 sm:block">{icon}</span>
        <span className="eyebrow min-w-0 truncate text-[0.55rem] leading-tight tracking-normal sm:text-[0.7rem] sm:tracking-[0.06em]">
          {label}
        </span>
      </dt>
      <dd
        className="display flex min-w-0 flex-nowrap items-baseline justify-center gap-x-1 whitespace-nowrap text-[clamp(0.8rem,4vw,1.25rem)] sm:text-2xl"
        style={{ fontStretch: '110%' }}
      >
        <span className="min-w-0 break-words">{value}</span>
        {unit && <span className="text-[clamp(0.6rem,3vw,1rem)]">{unit}</span>}
      </dd>
    </div>
  )
}
