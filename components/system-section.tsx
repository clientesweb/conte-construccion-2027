'use client'

import Image from 'next/image'
import { ArrowDown, ChevronDown, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { SHARED_CONSTRUCTION_DETAILS } from '@/lib/model-details'
import { cn } from '@/lib/utils'
import { Heading } from './heading'
import { SelectionInquiryLink } from './selection-inquiry-link'

type Layer = {
  name: string
  detail: string
  weight: number
  slab: string
}

// De exterior a interior
const LAYERS: Layer[] = [
  {
    name: 'Revestimiento Revear',
    detail: 'Texturado, en el color que elijas.',
    weight: 8,
    slab: 'bg-steel-foreground',
  },
  {
    name: 'Fibrocemento Eternit 6 mm',
    detail: 'Placa cementicia resistente.',
    weight: 12,
    slab: 'bg-steel-muted',
  },
  {
    name: 'Membrana hidrófuga Wichi',
    detail: 'Impermeable y respirable.',
    weight: 4,
    slab: 'bg-primary',
  },
  {
    name: 'Placa OSB',
    detail: 'Cierre estructural.',
    weight: 14,
    slab: 'bg-steel-foreground/45',
  },
  {
    name: 'Madera 3″ × 1″ y lana de vidrio',
    detail: 'Panel preensamblado con aislación.',
    weight: 40,
    slab: 'hatch border border-steel-foreground/40 text-steel-foreground/55',
  },
  {
    name: 'Placa de yeso Durlock 9 mm',
    detail: 'Interior listo para pintar.',
    weight: 16,
    slab: 'bg-steel-foreground/85',
  },
]

const SYSTEM_DESCRIPTION =
  'Cada panel integra estructura, aislación y revestimientos, y llega preensamblado para montarse en tu terreno.'

export function SystemSection({ compact = false }: { compact?: boolean }) {
  const [openDetail, setOpenDetail] = useState<string | null>(null)

  return (
    <section id="nuestro-sistema" data-expand className="relative bg-steel text-steel-foreground">
      <div
        className={cn(
          'container-x',
          compact ? 'py-16 md:py-20' : 'pb-16 pt-20 md:pb-24 md:pt-28 lg:pt-32',
        )}
      >
        <div
          className={cn(
            'grid lg:grid-cols-12 lg:items-center lg:gap-16',
            compact ? 'gap-8' : 'gap-10',
          )}
        >
          <div className="lg:col-span-5">
            <Heading className="text-4xl sm:text-5xl">Paneles hechos en fábrica</Heading>
            <p
              data-reveal
              className="mt-5 max-w-sm text-pretty text-base leading-relaxed text-steel-muted md:mt-6 md:text-lg"
            >
              {SYSTEM_DESCRIPTION}
            </p>
          </div>

          <div data-reveal className="relative aspect-[16/10] overflow-hidden bg-steel-border lg:col-span-7">
            <div
              data-parallax={compact ? undefined : '7'}
              className={compact ? 'absolute inset-0' : 'absolute inset-x-0 -top-[10%] h-[120%]'}
            >
              <Image
                src="/images/sistema-paneles.png"
                alt="Paneles de madera preensamblados con placas OSB sobre mesas de trabajo, dentro de la fábrica"
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                quality={75}
                className="object-cover"
              />
            </div>
            <div className="absolute right-3 top-3 z-10 md:right-6 md:top-6">
              <TrajectorySeal />
            </div>
          </div>
        </div>
      </div>

      <LayerSectionHeading />
      <WallLayersShowcase />

      <ConstructionDetailsDisclosure
        openDetail={openDetail}
        onDetailToggle={setOpenDetail}
        idPrefix={compact ? 'home-construction-detail' : 'model-construction-detail'}
      />
    </section>
  )
}

function TrajectorySeal() {
  return (
    <div
      role="img"
      aria-label="Más de 15 años de trayectoria, desde 2010"
      className="relative flex size-20 items-center justify-center rounded-full border-4 border-steel bg-primary text-primary-foreground shadow-xl sm:size-28"
    >
      <svg
        aria-hidden
        viewBox="0 0 200 200"
        className="absolute inset-0 size-full fill-current motion-safe:animate-[spin_30s_linear_infinite]"
      >
        <defs>
          <path id="system-seal-ring" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
        </defs>
        <text className="font-sans" fontSize="15" fontWeight="800" letterSpacing="1.5">
          <textPath href="#system-seal-ring" textLength="486" lengthAdjust="spacing">
            AÑOS DE TRAYECTORIA • DESDE 2010 •
          </textPath>
        </text>
      </svg>
      <span className="display text-xl sm:text-2xl md:text-3xl" style={{ fontStretch: '120%' }}>
        +15
      </span>
    </div>
  )
}

function ConstructionDetailsDisclosure({
  openDetail,
  onDetailToggle,
  idPrefix,
}: {
  openDetail: string | null
  onDetailToggle: (update: (current: string | null) => string | null) => void
  idPrefix: string
}) {
  const [visible, setVisible] = useState(false)
  const detailsId = `${idPrefix}-details`

  return (
    <div className="container-x border-t border-steel-border py-8 md:py-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="eyebrow text-primary">¿Querés saber más?</p>
          <p className="mt-2 max-w-xl text-pretty text-steel-muted">
            Conocé en detalle los materiales y las terminaciones de nuestros paneles.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <button
            type="button"
            aria-expanded={visible}
            aria-controls={detailsId}
            onClick={() => setVisible((current) => !current)}
            className="eyebrow inline-flex min-h-14 shrink-0 items-center justify-between gap-5 border border-steel-border px-5 py-4 text-steel-foreground transition-colors hover:border-primary hover:text-primary active:scale-[0.98]"
          >
            {visible ? 'Ocultar detalles' : 'Ver detalles constructivos'}
            <ChevronDown
              className={`size-4 transition-transform duration-300 ${visible ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>
          <SelectionInquiryLink
            label="Quiero mi casa"
            className="px-5 py-4"
          />
        </div>
      </div>

      <div
        id={detailsId}
        aria-hidden={!visible}
        inert={!visible}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows') {
            ScrollTrigger.refresh()
          }
        }}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-500 ease-out',
          visible ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <h3 className="display mt-8 border-t border-steel-border pt-7 text-2xl sm:text-3xl">
            Detalles constructivos
          </h3>
          <ConstructionDetails
            openDetail={openDetail}
            onToggle={onDetailToggle}
            visible={visible}
            idPrefix={idPrefix}
          />
        </div>
      </div>
    </div>
  )
}

function ConstructionDetails({
  openDetail,
  onToggle,
  visible,
  idPrefix,
}: {
  openDetail: string | null
  onToggle: (update: (current: string | null) => string | null) => void
  visible: boolean
  idPrefix: string
}) {
  return (
    <div className="grid gap-x-12 md:grid-cols-2 md:py-4">
      {SHARED_CONSTRUCTION_DETAILS.map((detail, index) => {
        const isOpen = openDetail === detail.title
        const triggerId = `${idPrefix}-trigger-${index}`
        const panelId = `${idPrefix}-panel-${index}`

        return (
          <article
            key={detail.title}
            style={{ transitionDelay: visible ? `${index * 55}ms` : '0ms' }}
            className={cn(
              'border-b border-steel-border transition-[opacity,transform] duration-500',
              visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
            )}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => onToggle((current) => (current === detail.title ? null : detail.title))}
              className="flex min-h-14 w-full items-center gap-4 py-4 text-left"
            >
              <span className="eyebrow text-primary">{String(index + 1).padStart(2, '0')}</span>
              <span className="flex-1 text-base font-bold uppercase tracking-wide md:text-lg">
                {detail.title}
              </span>
              <Plus
                className={cn('size-5 shrink-0 text-primary transition-transform duration-300', isOpen && 'rotate-45')}
                aria-hidden
              />
            </button>
            <div
              id={panelId}
              inert={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-out',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="pb-5 leading-relaxed text-steel-muted">{detail.description}</p>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function LayerSectionHeading() {
  return (
    <div className="container-x pb-6 pt-10 md:pb-10 md:pt-14">
      <Heading as="h3" className="text-3xl sm:text-4xl">
        Capa por capa, de afuera hacia adentro
      </Heading>
      <p data-reveal className="mt-4 flex items-center gap-2 text-sm text-steel-muted md:text-base">
        <ArrowDown className="size-4 shrink-0 text-primary" aria-hidden />
        Seguí bajando para recorrer cada capa.
      </p>
    </div>
  )
}

function WallLayersShowcase() {
  const pinRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = pinRef.current
      if (!root) return

      const mm = gsap.matchMedia()

      mm.add(
        {
          desktop: '(min-width: 1024px) and (min-height: 560px)',
          mobile: '(max-width: 1023px) and (min-height: 540px)',
          motion: '(prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { desktop, mobile, motion } = context.conditions as Record<string, boolean>
          if (!motion || (!desktop && !mobile)) return

          const list = root.querySelector<HTMLElement>('[data-layer-list]')
          const items = Array.from(root.querySelectorAll<HTMLElement>('[data-layer]'))
          const slabs = Array.from(root.querySelectorAll<HTMLElement>('[data-slab]'))
          const bar = root.querySelector<HTMLElement>('[data-pin-progress]')
          const barX = root.querySelector<HTMLElement>('[data-pin-progress-x]')
          let current = -1

          const setActive = (index: number) => {
            if (index === current) return
            current = index
            items.forEach((el, i) => {
              el.dataset.state = i === index ? 'active' : 'idle'
              if (i === index) el.setAttribute('aria-current', 'step')
              else el.removeAttribute('aria-current')
            })
            slabs.forEach((el, i) => (el.dataset.state = i === index ? 'active' : 'idle'))
          }

          if (list) list.dataset.stack = mobile ? 'true' : 'false'
          setActive(0)

          ScrollTrigger.create({
            trigger: root,
            start: 'top top',
            end: `+=${LAYERS.length * (mobile ? 40 : 45)}%`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              setActive(Math.min(LAYERS.length - 1, Math.floor(self.progress * LAYERS.length)))
              const progress = Math.max(0.02, self.progress)
              if (bar) gsap.set(bar, { scaleY: progress })
              if (barX) gsap.set(barX, { scaleX: progress })
            },
          })

          return () => {
            if (list) list.dataset.stack = 'false'
            items.forEach((el) => {
              el.dataset.state = 'neutral'
              el.removeAttribute('aria-current')
            })
            slabs.forEach((el) => (el.dataset.state = 'neutral'))
          }
        },
      )

      return () => mm.revert()
    },
    { scope: pinRef },
  )

  return (
    <div ref={pinRef} className="border-t border-steel-border">
      <div className="container-x flex min-h-[100svh] flex-col justify-center pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[4.5rem] lg:py-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="relative lg:col-span-5">
            <div aria-hidden className="absolute bottom-0 left-0 top-0 hidden w-px bg-steel-border lg:block">
              <div data-pin-progress className="h-full origin-top scale-y-[0.02] bg-primary" />
            </div>
            <div aria-hidden className="mb-4 h-0.5 bg-steel-border lg:hidden">
              <div data-pin-progress-x className="h-full origin-left scale-x-[0.02] bg-primary" />
            </div>
            <ol data-layer-list data-stack="false" className="flex flex-col data-[stack=true]:grid lg:pl-8">
              {LAYERS.map((layer, index) => (
                <li
                  key={layer.name}
                  data-layer
                  data-state="neutral"
                  className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-steel-border py-4 transition-[color,opacity] duration-500 first:border-t data-[state=idle]:text-steel-foreground/35 in-data-[stack=true]:col-start-1 in-data-[stack=true]:row-start-1 in-data-[stack=true]:border-t in-data-[stack=true]:data-[state=active]:delay-150 in-data-[stack=true]:data-[state=idle]:opacity-0"
                >
                  <span className="eyebrow pt-1.5 text-primary">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="text-base font-semibold uppercase tracking-wide md:text-lg">
                      {layer.name}
                    </h3>
                    <p className="mt-1 text-base text-steel-muted transition-colors duration-500 in-data-[state=idle]:text-steel-foreground/30">
                      {layer.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div data-reveal className="max-lg:order-first lg:col-span-7">
            <div className="eyebrow mb-5 flex items-center justify-between text-steel-muted md:mb-7">
              <span>Exterior</span>
              <span aria-hidden className="mx-4 h-px flex-1 bg-steel-border" />
              <span>Interior</span>
            </div>
            <div
              role="img"
              aria-label="Corte esquemático del muro: revestimiento texturado, fibrocemento, membrana hidrófuga, OSB, entramado de madera con lana de vidrio y placa de yeso"
              className="flex h-[clamp(150px,28svh,340px)] items-end gap-1 sm:h-[clamp(220px,34svh,340px)] lg:h-[min(440px,52vh)]"
            >
              {LAYERS.map((layer, index) => (
                <div
                  key={layer.name}
                  data-slab
                  data-state="neutral"
                  className="group flex h-full flex-col justify-end gap-2"
                  style={{ flexGrow: layer.weight, flexBasis: 0 }}
                >
                  <div
                    className={cn(
                      'relative h-full w-full transition-[translate,opacity,outline-color] duration-500 group-data-[state=active]:-translate-y-3 group-data-[state=idle]:opacity-30 group-data-[state=active]:outline-2 group-data-[state=active]:outline-offset-4 group-data-[state=active]:outline-primary',
                      layer.slab,
                    )}
                  />
                  <span
                    aria-hidden
                    className="eyebrow text-center text-[0.65rem] text-steel-muted transition-colors duration-500 group-data-[state=active]:text-primary"
                  >
                    {index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
