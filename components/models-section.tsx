'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Bath, BedDouble, Check, Maximize2 } from 'lucide-react'
import { DEFAULT_MODEL_ID, MODELS, formatPrice } from '@/lib/models'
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
      className="relative scroll-mt-16 bg-background py-20 md:scroll-mt-[72px] md:py-28 lg:py-36"
    >
      <div className="container-x">
        <Heading className="text-4xl sm:text-6xl lg:text-7xl">Elegí tu modelo</Heading>

        <div ref={viewer} data-reveal className="mt-10 md:mt-14">
          <div className="grid border border-border bg-card lg:grid-cols-12">
            <div
              ref={stage}
              className="relative order-1 aspect-[16/10] scroll-mt-20 overflow-hidden bg-steel lg:order-none lg:col-span-8 lg:row-start-1 lg:aspect-auto lg:min-h-[560px]"
            >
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
                key={model.id}
                src={model.image}
                alt={`Render de la vivienda modelo ${model.name}, de ${model.area} metros cuadrados`}
                fill
                sizes="(min-width: 1024px) 66vw, 100vw"
                quality={80}
                priority={model.id === DEFAULT_MODEL_ID}
                onLoad={handleImageLoad}
                className={cn('object-cover', loadedId !== model.id && 'opacity-0')}
              />
            </div>

            <div
              className="order-2 flex flex-col gap-6 p-6 md:p-8 lg:order-none lg:col-span-4 lg:row-start-1"
              aria-live="polite"
            >
              <div data-model-info className="flex flex-col gap-1">
                <p className="eyebrow text-muted-foreground lg:hidden">Modelo seleccionado</p>
                <h3 className="display text-5xl md:text-6xl" style={{ fontStretch: '115%' }}>
                  <Link
                    href={`/modelos/${model.id}`}
                    prefetch
                    onClick={(event) => startModelTransition(event, model)}
                    className="transition-colors hover:text-primary"
                  >
                    {model.name}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground sm:text-base">
                  Entrega estimada en {model.deliveryDays} días
                </p>
              </div>

              <dl data-model-info className="grid grid-cols-3 border-y border-border">
                <Spec icon={<Maximize2 className="size-4" aria-hidden />} value={String(model.area)} unit="m²" label="Superficie" />
                <Spec icon={<BedDouble className="size-4" aria-hidden />} value={String(model.bedrooms)} label={model.bedrooms === 1 ? 'Dorm.' : 'Dorms.'} bordered />
                <Spec icon={<Bath className="size-4" aria-hidden />} value={String(model.bathrooms)} label={model.bathrooms === 1 ? 'Baño' : 'Baños'} bordered />
                <div className="col-span-3 flex flex-col gap-3 border-t border-border pt-3">
                  <dt className="sr-only">Instalación</dt>
                  <dd className="flex items-center gap-3 text-sm font-medium">
                    <Check
                      className="size-6 shrink-0 rounded-full bg-primary p-1 text-primary-foreground"
                      aria-hidden
                    />
                    <span>Instalamos en todo el país</span>
                  </dd>
                  <dt className="eyebrow text-muted-foreground">
                    Terminación exterior · {color.name}
                  </dt>
                  <dd>
                    <FinishColorPicker colorId={color.id} onSelect={setColorId} />
                  </dd>
                </div>
              </dl>

              <div data-model-info className="mt-auto flex flex-col gap-3">
                <p className="flex items-baseline justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Desde</span>
                  <span className="display text-3xl md:text-4xl" style={{ fontStretch: '112%' }}>
                    {formatPrice(model.price, model.currency)}
                  </span>
                </p>
                <Link
                  href={`/modelos/${model.id}`}
                  prefetch
                  onClick={(event) => startModelTransition(event, model)}
                  className="eyebrow group inline-flex min-h-14 items-center justify-between gap-6 bg-primary px-6 py-5 text-primary-foreground transition-colors hover:bg-foreground hover:text-background active:scale-[0.98]"
                >
                  Ver detalle de la vivienda
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
            </div>

            <div
              className="order-3 mx-6 mb-6 mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:order-none lg:col-span-12 lg:row-start-2 lg:mx-0 lg:mb-0 lg:mt-6 lg:grid-cols-6"
              role="group"
              aria-label="Elegir otro modelo"
            >
              <p className="eyebrow col-span-full text-muted-foreground lg:hidden">
                Elegí otro modelo
              </p>
              {MODELS.filter((item) => item.id !== model.id).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectModel(item.id)}
                  aria-label={`Mostrar ${item.name}, ${item.area} metros cuadrados`}
                  className="group relative flex min-w-0 flex-col border border-border p-2 text-left transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:border-0 lg:p-0"
                >
                  <span className="relative block aspect-[4/3] w-full overflow-hidden bg-steel">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 12vw, 25vw"
                      quality={60}
                      loading="lazy"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </span>
                  <span className="mt-2 hidden h-0.5 w-full bg-border transition-colors group-hover:bg-primary lg:block" />
                  <span className="mt-2 flex min-w-0 items-baseline justify-between gap-2">
                    <span className="truncate text-xs font-semibold uppercase tracking-wide sm:text-sm">
                      {item.name}
                    </span>
                    <span className="eyebrow shrink-0 text-[0.65rem] text-muted-foreground sm:text-xs">
                      {item.area} m²
                    </span>
                  </span>
                </button>
              ))}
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
  bordered,
}: {
  icon: React.ReactNode
  value: string
  unit?: string
  label: string
  bordered?: boolean
}) {
  return (
    <div className={cn('flex flex-col gap-2 py-4', bordered && 'border-l border-border pl-4')}>
      <dt className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="eyebrow text-[0.65rem] tracking-[0.06em]">{label}</span>
      </dt>
      <dd className="display text-3xl" style={{ fontStretch: '110%' }}>
        {value}
        {unit && <span className="ml-1 text-base">{unit}</span>}
      </dd>
    </div>
  )
}
